import { neon } from "@neondatabase/serverless";
import { after, NextRequest, NextResponse } from "next/server";
import { isAllowedSiteOrigin } from "@/lib/ai-assistant/email-endpoint-guard";
import { checkGlobalHourlyLimit, checkPublicRateLimit } from "@/lib/ai-assistant/public-rate-limit";
import { canCancelFree, freeCancellationDeadline } from "@/lib/cancellation-policy";
import { BOOK_NOW_NOTE, BOOK_NOW_REFERER } from "@/lib/direct-booking/card-first";
import { alertFailedBookNow } from "@/lib/direct-booking/failure-alert";
import { breakfastTotal, CITY_TAX_PER_NIGHT, MAX_ONLINE_GUESTS } from "@/lib/direct-booking/limits";
import { createBeds24Booking, ensureInvoiceBase, liveOverlap } from "@/lib/pyrgos/beds24-write";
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
 * Book now (owner, 2026-12-25): every booking must have a card. This stores the guest's details in the
 * exact room as an "inquiry", which is not a booking and closes no room, then hands the guest to
 * Beds24 for the card. Once Beds24 has the card, /api/beds24/booking/ turns it into a confirmed
 * booking (lib/direct-booking/card-first.ts). Card data never reaches this site.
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
  // The form cannot be sent without the cancellation checkbox; neither can a request made around it.
  if (body.policyAccepted !== true) return answer({ ok: false, code: "BAD_DETAILS" }, 400);
  if (!firstName || !lastName || !EMAIL.test(email) || phone.replace(/\D/g, "").length < 8) return answer({ ok: false, code: "BAD_DETAILS" }, 400);

  // The guest did everything right and we failed: the owner gets the details by email, after the answer has left.
  const alertOwner = (reason: string) =>
    after(() => alertFailedBookNow({ reason, room, checkin, checkout, guests, children, breakfast, total: expectedTotal, language, firstName, lastName, email, phone, arrivalTime, message }));

  const { limited } = await checkPublicRateLimit(request, "book-now:reserve", { perMinute: 3, perHour: 6 });
  if (limited) return answer({ ok: false, code: "TOO_MANY" }, 429);
  if (!(await checkGlobalHourlyLimit("book-now:reserve", 20))) {
    // Also refused when the database cannot be reached, which would turn every guest away.
    alertOwner("Πάνω από 20 προσπάθειες στο site μέσα στην ώρα, ή η βάση δεν απαντά.");
    return answer({ ok: false, code: "TOO_MANY" }, 429);
  }

  try {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) throw new Error("DATABASE_URL is missing");
    const sql = neon(databaseUrl);
    const [status] = (await sql`select status from booking_core.inventory_status(${checkin}::date, ${checkout}::date)`) as any[];
    if (status?.status !== "READY") {
      alertOwner(`Η διαθεσιμότητα δεν είναι ενημερωμένη (${status?.status ?? "άγνωστο"}).`);
      return answer({ ok: false, code: "TRY_AGAIN" }, 503);
    }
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
      status: "inquiry",
      referer: BOOK_NOW_REFERER,
      language,
      // Everything goes to Internal Notes, the guest's own words too (owner, 2026-12-25).
      notes: [
        `${BOOK_NOW_NOTE}: Δωμάτιο ${room}, σύνολο €${total}. Κλείνει μόλις μπει κάρτα.`,
        `Ο επισκέπτης αποδέχτηκε τους όρους της ειδικής εκπτωτικής τιμής: ${canCancelFree(checkin, today) ? `δωρεάν έως και ${freeCancellationDeadline(checkin)}, μετά 100%` : "χωρίς δωρεάν ακύρωση, χρέωση 100%"}.`,
        arrivalTime && `Ώρα άφιξης: ${arrivalTime}`,
        message && `Μήνυμα επισκέπτη: ${message}`,
      ].filter(Boolean).join("\n"),
    });

    // The details are in: a charge line that fails must not stop the guest.
    await ensureInvoiceBase(id, nights).catch((error) => console.error("Book now: charge lines failed", id, error));
    if (breakfast) await applyBreakfastToNewBooking({ bookingId: id, amount: breakfastAmount, nights, guests });

    return answer({ ok: true, bookingId: id, url: cardUrl(id, language), total });
  } catch (error) {
    console.error("Book now reserve failed", error);
    alertOwner(error instanceof Error ? error.message : String(error));
    return answer({ ok: false, code: "TRY_AGAIN" }, 503);
  }
}
