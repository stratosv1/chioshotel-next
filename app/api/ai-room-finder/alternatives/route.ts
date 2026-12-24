import { neon } from "@neondatabase/serverless";
import { NextRequest, NextResponse } from "next/server";
import { loadOfferRules, priceRowWithOffers } from "@/lib/offers/room-finder-offers";
import { localizeRoomOffer } from "@/lib/ai-assistant/room-card-catalog";
import { daysBetweenIsoDates, isStrictIsoDate, parseStrictIsoDate, todayInAthensIso } from "@/lib/ai-assistant/room-finder-date";
import type { AssistantLanguage } from "@/lib/ai-assistant/types";
import { checkPublicRateLimit } from "@/lib/ai-assistant/public-rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const supported = new Set<AssistantLanguage>(["el", "en", "de", "fr", "it", "es", "tr"]);
const SHIFTS = [-1, 1, -2, 2, -3, 3] as const;
const MAX_WINDOWS = 3;
const MIN_NIGHTS_FOR_SHORTER_STAY = 3;
// Reception looks for nearby accommodation only for a short gap (owner, 2026-12-24).
const MAX_MISSING_NIGHTS = 3;
const MAX_OFFERS_PER_WINDOW = 4;

function shiftIsoDate(value: string, days: number) {
  const date = parseStrictIsoDate(value);
  if (!date) return "";
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function rounded(value: unknown) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.round(parsed * 100) / 100 : 0;
}

/** The room that covers most of the exact stay, when only a few nights are missing. */
function smallestGap(rows: any[], nights: number) {
  const rooms = new Map<number, string[]>();
  for (const row of rows) {
    const missing = rooms.get(Number(row.room_number)) || [];
    if (!row.free) missing.push(String(row.stay_date));
    rooms.set(Number(row.room_number), missing);
  }
  const [best] = [...rooms.entries()]
    .filter(([, missing]) => missing.length > 0
      && missing.length <= MAX_MISSING_NIGHTS
      && nights - missing.length > missing.length)
    .sort((left, right) => left[1].length - right[1].length || left[0] - right[0]);
  return best ? { roomNumber: best[0], dates: best[1], nights } : null;
}

export async function GET(request: NextRequest) {
  try {
    const rateLimit = await checkPublicRateLimit(request, "room-finder:alternatives", { perMinute: 60, perHour: 300 });
    if (rateLimit.limited) {
      return NextResponse.json(
        { success: false, code: "RATE_LIMITED", message: "Too many requests. Please try again shortly." },
        { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds), "Cache-Control": "no-store" } },
      );
    }

    const checkin = request.nextUrl.searchParams.get("checkin") || "";
    const checkout = request.nextUrl.searchParams.get("checkout") || "";
    const guests = Number.parseInt(request.nextUrl.searchParams.get("guests") || "0", 10);
    const requestedLanguage = request.nextUrl.searchParams.get("lang") as AssistantLanguage | null;
    const language: AssistantLanguage = requestedLanguage && supported.has(requestedLanguage) ? requestedLanguage : "en";

    if (
      !isStrictIsoDate(checkin)
      || !isStrictIsoDate(checkout)
      || checkout <= checkin
      || !Number.isInteger(guests)
      || guests < 1
      || guests > 5
    ) {
      return NextResponse.json(
        { success: false, code: "INVALID_REQUEST", message: "Invalid nearby-date request." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    const nights = daysBetweenIsoDates(checkin, checkout);
    if (!Number.isInteger(nights) || nights < 1 || nights > 30) {
      return NextResponse.json(
        { success: false, code: "INVALID_STAY", message: "Unsupported stay length." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing");
    const sql = neon(process.env.DATABASE_URL);
    const today = todayInAthensIso();

    // One night less, on the guest's own dates (owner, 2026-12-24). A room that is
    // booked for the exact stay can match only one of the two shorter windows.
    const shorterCandidates = nights >= MIN_NIGHTS_FOR_SHORTER_STAY
      ? [
        { shift: 0, nightsLess: 1, checkin, checkout: shiftIsoDate(checkout, -1) },
        { shift: 0, nightsLess: 1, checkin: shiftIsoDate(checkin, 1), checkout },
      ]
      : [];
    const shiftedCandidates = SHIFTS
      .map(shift => ({
        shift,
        nightsLess: 0,
        checkin: shiftIsoDate(checkin, shift),
        checkout: shiftIsoDate(checkout, shift),
      }));
    const candidates = [...shorterCandidates, ...shiftedCandidates]
      .filter(candidate => candidate.checkin && candidate.checkout && candidate.checkin >= today);

    const alternatives: Array<{
      checkin: string;
      checkout: string;
      shiftDays: number;
      nightsLess: number;
      offers: any[];
    }> = [];
    let unverifiedWindows = 0;
    // Windows past the last synced inventory day are not bookable online
    // yet; they are skipped instead of counting as "could not verify".
    const windowRows = await sql`select max(stay_date)::text as last_date from booking_core.inventory`;
    const lastDate = String((windowRows[0] as any)?.last_date || "").slice(0, 10);

    // Check nearest windows first and stop once enough useful periods are found.
    // This avoids the previous 6-way parallel fan-out against Neon on every fallback request.
    // Weekend / weekday / room offers price the alternative dates too (owner, 2026-12-02).
    const offerRules = await loadOfferRules();
    for (const candidate of candidates) {
      if (lastDate && daysBetweenIsoDates(lastDate, candidate.checkout) > 1) continue;
      const statusRows = await sql`select * from booking_core.inventory_status(${candidate.checkin}::date, ${candidate.checkout}::date)`;
      const status = String((statusRows[0] as any)?.status || "DATA_UNAVAILABLE");
      if (status !== "READY") {
        unverifiedWindows += 1;
        continue;
      }

      const rows = await sql`select * from booking_core.search_availability(${candidate.checkin}::date, ${candidate.checkout}::date, ${guests})`;
      const offers = (rows as any[])
        .map(row => ({ row, promo: priceRowWithOffers(row, offerRules, language) }))
        .map(({ row, promo }) => localizeRoomOffer({
          roomId: String(row.room_id),
          unitId: String(row.unit_id),
          roomNumber: Number(row.room_number),
          name: String(row.display_name),
          category: String(row.room_type),
          floor: String(row.floor),
          maxGuests: Number(row.max_guests),
          nights: Number(row.nights),
          originalTotal: rounded(row.original_total),
          directTotal: promo ? promo.directTotal : rounded(row.direct_total),
          saving: promo ? promo.saving : rounded(row.savings),
          ...(promo ? { promoLabel: promo.promoLabel, promoPercent: promo.promoPercent } : {}),
          breakfastTotalIfAdded: rounded(row.breakfast_total_if_added),
          guestNote: row.guest_note ? String(row.guest_note) : null,
          sourceGeneratedAt: row.source_generated_at,
          syncedAt: row.synced_at,
        }, language))
        .sort((left: any, right: any) => Number(left.directTotal) - Number(right.directTotal))
        .slice(0, MAX_OFFERS_PER_WINDOW);

      if (offers.length > 0) {
        alternatives.push({
          checkin: candidate.checkin,
          checkout: candidate.checkout,
          shiftDays: candidate.shift,
          nightsLess: candidate.nightsLess,
          offers,
        });
      }

      if (alternatives.filter(alternative => !alternative.nightsLess).length >= MAX_WINDOWS) break;
    }

    if (alternatives.length === 0 && unverifiedWindows > 0) {
      return NextResponse.json(
        {
          success: false,
          code: "ALTERNATIVES_DATA_UNAVAILABLE",
          message: "Nearby dates could not all be verified from live inventory.",
        },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }

    const nightRows = await sql`
      select room_number, stay_date::text as stay_date,
        coalesce(available and base_price > 0, false) as free
      from booking_core.nightly_quotes(${checkin}::date, ${checkout}::date, ${guests})
      order by room_number, stay_date
    `.catch(error => {
      // The nearby dates above still stand without this extra.
      console.error("AI Room Finder missing nights lookup failed", error);
      return [];
    });
    const missingNights = smallestGap(nightRows as any[], nights);

    return NextResponse.json(
      { success: true, requested: { checkin, checkout, guests }, language, alternatives, missingNights },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("AI Room Finder nearby-date search failed", error);
    return NextResponse.json(
      { success: false, code: "ALTERNATIVES_UNAVAILABLE", message: "Nearby-date search failed." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
