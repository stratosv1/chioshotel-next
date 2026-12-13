import "server-only";
import { neon } from "@neondatabase/serverless";
import type { Beds24ApiV2Booking } from "@/lib/beds24/api-v2-booking";
import { isBeds24CancellationStatus } from "@/lib/booking-core/reconcile-booking-event";

/**
 * Reports a booking made on the website (Beds24 booking engine) to GA4 as a "purchase",
 * through the Measurement Protocol, so GA4 shows real bookings and revenue per source.
 *
 * The website puts the visitor's GA ids into the Beds24 referer: "iframe~<client_id>~<session_id>".
 * OTA bookings (Booking.com, Expedia…) and staff bookings are never sent.
 * Each booking is sent once (table ga4_purchases). Without GA4_MP_API_SECRET nothing is sent.
 */

const MEASUREMENT_ID = "G-844GGQ1TC7";
const WEBSITE_REFERER = /^(iframe|website|web-|offer)/i;

function text(value: unknown) {
  return String(value ?? "").trim();
}

export function parseWebsiteReferer(referer: unknown) {
  const raw = text(referer);
  if (!WEBSITE_REFERER.test(raw)) return null;
  const [source, clientId, sessionId] = raw.split("~");
  return {
    source,
    clientId: /^\d+\.\d+$/.test(clientId || "") ? clientId : null,
    sessionId: /^\d+$/.test(sessionId || "") ? sessionId : null,
  };
}

export async function reportWebsitePurchase(booking: Beds24ApiV2Booking | null | undefined) {
  const apiSecret = process.env.GA4_MP_API_SECRET?.trim();
  if (!apiSecret || !booking) return { sent: false, reason: apiSecret ? "no_booking" : "no_secret" };

  const bookingId = text(booking.id);
  const website = parseWebsiteReferer(booking.referer);
  if (!bookingId || !website) return { sent: false, reason: "not_website_booking" };
  if (isBeds24CancellationStatus(text(booking.status))) return { sent: false, reason: "cancelled" };
  // Only new bookings: an old booking that is merely modified now must not count as a new sale.
  const bookedAt = Date.parse(text(booking.bookingTime));
  if (Number.isFinite(bookedAt) && Date.now() - bookedAt > 7 * 86_400_000) return { sent: false, reason: "old_booking" };

  const value = Number(booking.price ?? booking.totalPrice ?? 0) || 0;
  const sql = neon(process.env.DATABASE_URL!);
  await sql`create table if not exists public.ga4_purchases (
    booking_id text primary key,
    referer text,
    value numeric,
    sent_at timestamptz not null default now()
  )`;
  const inserted = await sql`
    insert into public.ga4_purchases (booking_id, referer, value)
    values (${bookingId}, ${text(booking.referer)}, ${value})
    on conflict (booking_id) do nothing
    returning booking_id`;
  if (inserted.length === 0) return { sent: false, reason: "already_sent" };

  const clientId = website.clientId || `${bookingId}.${Math.floor(Date.now() / 1000)}`;
  const nights =
    booking.arrival && booking.departure
      ? Math.max(1, Math.round((Date.parse(text(booking.departure)) - Date.parse(text(booking.arrival))) / 86_400_000))
      : undefined;
  const body = {
    client_id: clientId,
    events: [
      {
        name: "purchase",
        params: {
          transaction_id: bookingId,
          value,
          currency: "EUR",
          booking_source: website.source,
          attributed: website.clientId ? "yes" : "no",
          nights,
          guests: Number(booking.numAdult || 0) + Number(booking.numChild || 0) || undefined,
          ...(website.sessionId ? { session_id: website.sessionId } : {}),
          engagement_time_msec: 1,
          items: [
            {
              item_id: text(booking.roomId) || "room",
              item_name: text(booking.roomName) || `Room ${text(booking.roomId)}`,
              price: value,
              quantity: 1,
            },
          ],
        },
      },
    ],
  };

  try {
    const response = await fetch(
      `https://www.google-analytics.com/mp/collect?measurement_id=${MEASUREMENT_ID}&api_secret=${encodeURIComponent(apiSecret)}`,
      { method: "POST", body: JSON.stringify(body) },
    );
    if (!response.ok) throw new Error(`ga4_mp_http_${response.status}`);
    return { sent: true, reason: "ok" };
  } catch (error) {
    // Let the next webhook for this booking try again.
    await sql`delete from public.ga4_purchases where booking_id = ${bookingId}`;
    console.error("GA4 purchase report failed", error);
    return { sent: false, reason: "send_failed" };
  }
}
