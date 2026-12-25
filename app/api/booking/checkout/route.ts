import { neon } from "@neondatabase/serverless";
import { NextRequest, NextResponse } from "next/server";
import { beds24CheckoutUrl } from "@/lib/direct-booking/beds24-checkout";
import { MAX_ONLINE_GUESTS } from "@/lib/direct-booking/limits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LANGUAGES = new Set(["en", "el", "fr", "de", "it", "es", "tr", "pl"]);
const ISO = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Last check before the card step: is the exact room still free, and which discount applies?
 * The discount is decided here from the nights, never by the browser. Answers with the Beds24 link.
 */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const checkin = q.get("checkin") || "";
  const checkout = q.get("checkout") || "";
  const room = Number(q.get("room"));
  const guests = Number(q.get("guests"));
  const language = LANGUAGES.has(q.get("lang") || "") ? String(q.get("lang")) : "en";
  const answer = (body: Record<string, unknown>, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

  if (!ISO.test(checkin) || !ISO.test(checkout) || checkout <= checkin) return answer({ ok: false, code: "BAD_DATES" }, 400);
  if (!Number.isInteger(room) || room < 1 || room > 10) return answer({ ok: false, code: "BAD_ROOM" }, 400);
  if (!Number.isInteger(guests) || guests < 1 || guests > MAX_ONLINE_GUESTS) return answer({ ok: false, code: "REQUEST_ONLY" }, 400);

  try {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) throw new Error("DATABASE_URL is missing");
    const sql = neon(databaseUrl);
    const [status] = (await sql`select status from booking_core.inventory_status(${checkin}::date, ${checkout}::date)`) as any[];
    if (status?.status !== "READY") return answer({ ok: false, code: "TRY_AGAIN" }, 503);
    const rows = (await sql`select * from booking_core.search_availability(${checkin}::date, ${checkout}::date, ${guests})`) as any[];
    const quote = rows.find((row) => Number(row.room_number) === room);
    if (!quote) return answer({ ok: false, code: "TAKEN" }, 409);
    const url = beds24CheckoutUrl({
      room,
      checkin,
      nights: Number(quote.nights),
      guests,
      discountPercent: Number(quote.direct_discount_percent),
      language,
    });
    // No voucher for this percentage (the policy changed): never send the guest to a different price.
    if (!url) return answer({ ok: false, code: "REQUEST_ONLY" }, 409);
    return answer({ ok: true, url, directTotal: Number(quote.direct_total) });
  } catch (error) {
    console.error("Book now checkout failed", error);
    return answer({ ok: false, code: "TRY_AGAIN" }, 503);
  }
}
