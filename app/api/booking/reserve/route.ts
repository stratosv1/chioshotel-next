import { neon } from "@neondatabase/serverless";
import { NextRequest, NextResponse } from "next/server";
import { isAllowedSiteOrigin } from "@/lib/ai-assistant/email-endpoint-guard";
import { checkGlobalHourlyLimit, checkPublicRateLimit } from "@/lib/ai-assistant/public-rate-limit";
import { breakfastTotal, CITY_TAX_PER_NIGHT, MAX_ONLINE_GUESTS } from "@/lib/direct-booking/limits";
import { cancelBeds24Booking, createBeds24Booking, ensureInvoiceBase, liveOverlap } from "@/lib/pyrgos/beds24-write";
import { applyBreakfastToNewBooking } from "@/lib/pyrgos/breakfast";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const LANGUAGES = new Set(["en", "el", "fr", "de", "it", "es", "tr", "pl"]);
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (value: unknown, max: number) => String(value ?? "").replace(/[\u0000-\u001f\u007f<>]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const answer = (body: Record<string, unknown>, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Beds24's own page that only asks for the card of an existing booking: no amount, no charge, no Stripe. */
const cardUrl = (bookingId: string, language: string) =>
  `https://beds24.com/bookpay.php?${new URLSearchParams({ bookid: bookingId, g: "cc", pay: "na", lang: language })}`;

/**
 * Book now (owner, 2026-12-25): creates the booking straight in the exact room the guest chose, then
 * hands the guest to Beds24 for the card. Card data never reaches this site.
 * The booking is "confirmed" at once: in this Beds24 account a "request" does NOT close the room
 * (tested 2026-12-25: inventory stayed 2 with a request, went to 1 when confirmed).
 */
export async function POST(request: NextRequest) {
  if (!isAllowedSiteOrigin(request)) return answer({ ok: false, code: "FORBIDDEN" }, 403);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return answer({ ok: false, code: "BAD_REQUEST" }, 400);
  // Hidden field people never see; form-filling robots do.
  if (clean(body.website, 50)) return answer({ ok: false, code: "BAD_REQUEST" }, 400);

  const checkin = clean(body.checkin, 10);
  const checkout = clean(body.checkout, 10);
  const room = Number(body.room);
  const guests = Number(body.guests);
  const children = Number(body.children ?? 0);
  const language = LANGUAGES.has(String(body.lang)) ? String(body.lang) : "en";
  const firstName = clean(body.firstName, 60);
  const lastName = clean(body.lastName, 60);
  const email = clean(body.email, 120).toLowerCase();
  const phone = clean(body.phone, 30);
  const arrivalTime = clean(body.arrivalTime, 30);
  const message = clean(body.message, 500);
  const breakfast = body.breakfast === true;
  const expectedTotal = Number(body.expectedTotal);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Athens" }).format(new Date());

  if (!ISO.test(checkin) || !ISO.test(checkout) || checkin < today || checkout <= checkin) return answer({ ok: false, code: "BAD_DATES" }, 400);
  if (!Number.isInteger(room) || room < 1 || room > 10) return answer({ ok: false, code: "BAD_ROOM" }, 400);
  if (!Number.isInteger(guests) || guests < 1 || guests > MAX_ONLINE_GUESTS) return answer({ ok: false, code: "REQUEST_ONLY" }, 400);
  if (!Number.isInteger(children) || children < 0 || children >= guests) return answer({ ok: false, code: "BAD_GUESTS" }, 400);
  if (!firstName || !lastName || !EMAIL.test(email) || phone.replace(/\D/g, "").length < 8) return answer({ ok: false, code: "BAD_DETAILS" }, 400);

  // Every booking closes a room on all channels, so the limits are tight.
  const { limited } = await checkPublicRateLimit(request, "book-now:reserve", { perMinute: 3, perHour: 6 });
  if (limited || !(await checkGlobalHourlyLimit("book-now:reserve", 20))) return answer({ ok: false, code: "TOO_MANY" }, 429);

  try {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) throw new Error("DATABASE_URL is missing");
    const sql = neon(databaseUrl);
    const [status] = (await sql`select status from booking_core.inventory_status(${checkin}::date, ${checkout}::date)`) as any[];
    if (status?.status !== "READY") return answer({ ok: false, code: "TRY_AGAIN" }, 503);
    const rows = (await sql`select * from booking_core.search_availability(${checkin}::date, ${checkout}::date, ${guests})`) as any[];
    const quote = rows.find((row) => Number(row.room_number) === room);
    if (!quote) return answer({ ok: false, code: "TAKEN" }, 409);

    const nights = Number(quote.nights);
    const stay = Math.round(Number(quote.direct_total) * 100) / 100;
    const breakfastAmount = breakfast ? breakfastTotal(nights, guests - children, children) : 0;
    const total = Math.round((stay + CITY_TAX_PER_NIGHT * nights + breakfastAmount) * 100) / 100;
    // The guest agreed to the price on the screen; if it changed meanwhile, show the new one first.
    if (!(stay > 0) || Math.abs(total - expectedTotal) >= 0.01) return answer({ ok: false, code: "PRICE_CHANGED" }, 409);

    // Only the live site writes to Beds24. A preview runs the checks and stops here; it also has no
    // Beds24 credentials, so there the live overlap check cannot run and the answer says so.
    const live = process.env.VERCEL_ENV === "production" || process.env.BOOK_NOW_LIVE === "1";
    // Only the read token can list bookings: the write token gets HTTP 401 there (seen 2026-12-25).
    const canAskBeds24 = Boolean(process.env.BEDS24_API_TOKEN?.trim());
    if ((live || canAskBeds24) && (await liveOverlap(room, checkin, checkout))) return answer({ ok: false, code: "TAKEN" }, 409);
    if (!live) return answer({ ok: true, dryRun: true, beds24Checked: canAskBeds24, total });

    const { id } = await createBeds24Booking({
      room,
      arrival: checkin,
      departure: checkout,
      firstName,
      lastName,
      email,
      phone,
      country: "",
      adults: guests - children,
      children,
      total: stay,
      // Two Beds24 Auto Actions depend on this exact text: 659144 cancels after one hour without a card,
      // 659145 emails the guest once Beds24 has noted "Card Collect Accepted".
      referer: "Book now site",
      language,
      guestMessage: [arrivalTime && `Arrival: ${arrivalTime}`, message].filter(Boolean).join("\n"),
      notes: `Book now από το site: Δωμάτιο ${room}, σύνολο €${total}. Περιμένει κάρτα.`,
    });

    // Two guests in the same second: the later booking gives way.
    const rival = await liveOverlap(room, checkin, checkout, [id]).catch(() => null);
    if (rival && Number(rival.id) < Number(id)) {
      await cancelBeds24Booking(id);
      return answer({ ok: false, code: "TAKEN" }, 409);
    }

    // The booking exists: a charge line that fails must not stop the guest.
    await ensureInvoiceBase(id, nights).catch((error) => console.error("Book now: charge lines failed", id, error));
    if (breakfast) await applyBreakfastToNewBooking({ bookingId: id, amount: breakfastAmount, nights, guests });

    return answer({ ok: true, bookingId: id, url: cardUrl(id, language), total });
  } catch (error) {
    console.error("Book now reserve failed", error);
    return answer({ ok: false, code: "TRY_AGAIN" }, 503);
  }
}
