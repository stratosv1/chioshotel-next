import { neon } from "@neondatabase/serverless";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { fetchBeds24BookingById, type Beds24ApiV2BookingLookup } from "@/lib/beds24/api-v2-booking";
import { guestCountry, guestPhone } from "@/lib/crm/beds24-contacts";
import { maybeSendOtaOutreach } from "@/lib/crm/ota-outreach";
import { BOOKING_CORE_DEALS_CACHE_TAG } from "@/lib/booking-core/cache-tags";
import { isAbandonedBookNow, isInquiry, settleBookNowInquiry } from "@/lib/direct-booking/card-first";
import { upsertFromWebhook } from "@/lib/pyrgos/bookings";
import {
  isBeds24CancellationStatus,
  reconcileBookingCoreBookingEvent,
} from "@/lib/booking-core/reconcile-booking-event";

export const runtime = "nodejs";

export type Beds24BookingPayload = {
  booking_id?: string;
  status?: string;
  checkin?: string;
  checkout?: string;
  firstname?: string;
  lastname?: string;
  email?: string;
  property?: string;
  room?: string;
  room_id?: string;
  unit_id?: string;
  unit_name?: string;
  guest_language?: string;
  price?: string;
  [key: string]: unknown;
};

function clean(value: unknown): string {
  return String(value ?? "").trim();
}

function dateOnly(value: unknown): string {
  const raw = clean(value);
  const match = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : "";
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

function nullable(value: string): string | null {
  return value ? value : null;
}

function resolveBookingPayload(
  body: Beds24BookingPayload,
  lookup: Beds24ApiV2BookingLookup,
): Beds24BookingPayload {
  const api = lookup.booking;
  const webhookStatus = clean(body.status);
  const apiStatus = clean(api?.status);
  const cancellationStatus = isBeds24CancellationStatus(webhookStatus)
    ? webhookStatus
    : "";

  const apiEmail = clean(api?.email) || clean(api?.guestEmail);
  const apiRoomName = clean(api?.roomName);
  const apiGuestLanguage = clean(api?.guestLanguage) || clean(api?.language);
  const apiPrice = clean(api?.price) || clean(api?.totalPrice);

  return {
    ...body,
    booking_id: clean(body.booking_id),
    status: cancellationStatus || apiStatus || webhookStatus,
    checkin: dateOnly(api?.arrival) || dateOnly(api?.checkIn) || dateOnly(body.checkin),
    checkout: dateOnly(api?.departure) || dateOnly(api?.checkOut) || dateOnly(body.checkout),
    firstname: clean(api?.firstName) || clean(body.firstname),
    lastname: clean(api?.lastName) || clean(body.lastname),
    email: apiEmail || clean(body.email),
    property: clean(body.property),
    room: apiRoomName || clean(body.room),
    room_id: clean(api?.roomId) || clean(body.room_id),
    unit_id: clean(api?.unitId) || clean(body.unit_id),
    guest_language: apiGuestLanguage || clean(api?.lang) || clean(body.guest_language),
    guest_country: guestCountry(api) ?? "",
    guest_phone: guestPhone(api) ?? "",
    price: apiPrice || clean(body.price),
    api_v2_lookup: {
      attempted: lookup.attempted,
      ok: lookup.ok,
      reason: lookup.reason,
      property_id: clean(api?.propertyId) || null,
      room_id: clean(api?.roomId) || null,
      unit_id: clean(api?.unitId) || null,
      num_adult: clean(api?.numAdult) || null,
      num_child: clean(api?.numChild) || null,
      api_source_id: clean(api?.apiSourceId) || null,
    },
  };
}

async function saveBookingToDatabase(body: Beds24BookingPayload) {
  const databaseUrl = getRequiredEnv("DATABASE_URL");
  const sql = neon(databaseUrl);

  const bookingId = clean(body.booking_id);
  const status = clean(body.status);
  const checkin = clean(body.checkin);
  const checkout = clean(body.checkout);
  const firstname = clean(body.firstname);
  const lastname = clean(body.lastname);
  const email = clean(body.email);
  const property = clean(body.property);
  const room = clean(body.room);
  const guestLanguage = clean(body.guest_language);
  const price = clean(body.price);
  const country = clean(body.guest_country);
  const phone = clean(body.guest_phone);
  const rawJson = JSON.stringify(body);

  const rows = await sql`
    INSERT INTO public.beds24_bookings (
      booking_id,
      status,
      checkin,
      checkout,
      firstname,
      lastname,
      email,
      property,
      room,
      guest_language,
      price,
      country,
      phone,
      raw_json
    )
    VALUES (
      ${bookingId}::text,
      ${nullable(status)}::text,
      ${nullable(checkin)}::date,
      ${nullable(checkout)}::date,
      ${nullable(firstname)}::text,
      ${nullable(lastname)}::text,
      ${nullable(email)}::text,
      ${nullable(property)}::text,
      ${nullable(room)}::text,
      ${nullable(guestLanguage)}::text,
      ${nullable(price)}::text,
      ${nullable(country)}::text,
      ${nullable(phone)}::text,
      ${rawJson}::jsonb
    )
    ON CONFLICT (booking_id)
    DO UPDATE SET
      status = COALESCE(EXCLUDED.status, public.beds24_bookings.status),
      checkin = COALESCE(EXCLUDED.checkin, public.beds24_bookings.checkin),
      checkout = COALESCE(EXCLUDED.checkout, public.beds24_bookings.checkout),
      firstname = COALESCE(EXCLUDED.firstname, public.beds24_bookings.firstname),
      lastname = COALESCE(EXCLUDED.lastname, public.beds24_bookings.lastname),
      email = COALESCE(EXCLUDED.email, public.beds24_bookings.email),
      property = COALESCE(EXCLUDED.property, public.beds24_bookings.property),
      room = COALESCE(EXCLUDED.room, public.beds24_bookings.room),
      guest_language = COALESCE(EXCLUDED.guest_language, public.beds24_bookings.guest_language),
      price = COALESCE(EXCLUDED.price, public.beds24_bookings.price),
      country = COALESCE(EXCLUDED.country, public.beds24_bookings.country),
      phone = COALESCE(EXCLUDED.phone, public.beds24_bookings.phone),
      raw_json = EXCLUDED.raw_json,
      updated_at = NOW()
    WHERE ROW(
      public.beds24_bookings.status,
      public.beds24_bookings.checkin,
      public.beds24_bookings.checkout,
      public.beds24_bookings.firstname,
      public.beds24_bookings.lastname,
      public.beds24_bookings.email,
      public.beds24_bookings.property,
      public.beds24_bookings.room,
      public.beds24_bookings.guest_language,
      public.beds24_bookings.price,
      public.beds24_bookings.raw_json
    ) IS DISTINCT FROM ROW(
      COALESCE(EXCLUDED.status, public.beds24_bookings.status),
      COALESCE(EXCLUDED.checkin, public.beds24_bookings.checkin),
      COALESCE(EXCLUDED.checkout, public.beds24_bookings.checkout),
      COALESCE(EXCLUDED.firstname, public.beds24_bookings.firstname),
      COALESCE(EXCLUDED.lastname, public.beds24_bookings.lastname),
      COALESCE(EXCLUDED.email, public.beds24_bookings.email),
      COALESCE(EXCLUDED.property, public.beds24_bookings.property),
      COALESCE(EXCLUDED.room, public.beds24_bookings.room),
      COALESCE(EXCLUDED.guest_language, public.beds24_bookings.guest_language),
      COALESCE(EXCLUDED.price, public.beds24_bookings.price),
      EXCLUDED.raw_json
    )
    RETURNING booking_id
  `;

  return { changed: (rows as any[]).length > 0 };
}

async function sendBookingEmail(body: Beds24BookingPayload, warning = "") {
  const smtpHost = process.env.SMTP_HOST || "smtp.gmail.com";
  const smtpPort = Number(process.env.SMTP_PORT || "465");
  const smtpUser = getRequiredEnv("SMTP_USER");
  const smtpPass = getRequiredEnv("SMTP_PASS");
  const smtpFrom = process.env.SMTP_FROM || smtpUser;
  const contactTo = process.env.BEDS24_NOTIFY_TO || process.env.CONTACT_TO || "chioshotel@gmail.com";

  const bookingId = clean(body.booking_id);
  const status = clean(body.status);
  const checkin = clean(body.checkin);
  const checkout = clean(body.checkout);
  const firstName = clean(body.firstname);
  const lastName = clean(body.lastname);
  const guestEmail = clean(body.email);
  const property = clean(body.property);
  const room = clean(body.room);
  const roomId = clean(body.room_id);
  const unitId = clean(body.unit_id);
  const guestLanguage = clean(body.guest_language);
  const price = clean(body.price);

  const fullName = `${firstName} ${lastName}`.trim() || "-";

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: { user: smtpUser, pass: smtpPass },
  });

  const textLines = [
    ...(warning ? [warning, ""] : []),
    "Beds24 booking notification",
    "",
    `Booking ID: ${bookingId}`,
    `Status: ${status || "-"}`,
    `Guest: ${fullName}`,
    `Email: ${guestEmail || "-"}`,
    `Check-in: ${checkin || "-"}`,
    `Check-out: ${checkout || "-"}`,
    `Property: ${property || "-"}`,
    `Room: ${room || "-"}`,
    `Room ID: ${roomId || "-"}`,
    `Unit ID: ${unitId || "-"}`,
    `Guest language: ${guestLanguage || "-"}`,
    `Price: ${price || "-"}`,
    "",
    "Raw JSON:",
    JSON.stringify(body, null, 2),
  ];

  const safe = {
    bookingId: escapeHtml(bookingId),
    status: escapeHtml(status || "-"),
    fullName: escapeHtml(fullName),
    guestEmail: escapeHtml(guestEmail || "-"),
    checkin: escapeHtml(checkin || "-"),
    checkout: escapeHtml(checkout || "-"),
    property: escapeHtml(property || "-"),
    room: escapeHtml(room || "-"),
    roomId: escapeHtml(roomId || "-"),
    unitId: escapeHtml(unitId || "-"),
    guestLanguage: escapeHtml(guestLanguage || "-"),
    price: escapeHtml(price || "-"),
    rawJson: escapeHtml(JSON.stringify(body, null, 2)),
  };

  await transporter.sendMail({
    from: `"Voulamandis House Beds24" <${smtpFrom}>`,
    to: contactTo,
    replyTo: guestEmail || smtpFrom,
    subject: warning ? `ΠΡΟΣΟΧΗ: κράτηση ${bookingId}` : `Beds24 booking ${bookingId} - ${status || "update"}`,
    text: textLines.join("\n"),
    html: `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;line-height:1.6;color:#222">
        ${warning ? `<p style="font-size:17px"><strong>${escapeHtml(warning)}</strong></p>` : ""}
        <h2>Beds24 booking notification</h2>
        <p><strong>Booking ID:</strong> ${safe.bookingId}</p>
        <p><strong>Status:</strong> ${safe.status}</p>
        <p><strong>Guest:</strong> ${safe.fullName}</p>
        <p><strong>Email:</strong> ${safe.guestEmail}</p>
        <p><strong>Check-in:</strong> ${safe.checkin}</p>
        <p><strong>Check-out:</strong> ${safe.checkout}</p>
        <p><strong>Property:</strong> ${safe.property}</p>
        <p><strong>Room:</strong> ${safe.room}</p>
        <p><strong>Room ID:</strong> ${safe.roomId}</p>
        <p><strong>Unit ID:</strong> ${safe.unitId}</p>
        <p><strong>Guest language:</strong> ${safe.guestLanguage}</p>
        <p><strong>Price:</strong> ${safe.price}</p>
        <hr />
        <p><strong>Raw JSON:</strong></p>
        <pre style="white-space:pre-wrap;background:#f6f6f6;padding:12px;border-radius:8px">${safe.rawJson}</pre>
      </div>
    `,
  });
}

export async function POST(request: Request) {
  try {
    const expectedSecret = getRequiredEnv("BEDS24_WEBHOOK_SECRET");
    const receivedSecret = request.headers.get("x-webhook-secret") || "";

    if (receivedSecret !== expectedSecret) {
      return NextResponse.json({ ok: false, error: "Unauthorized webhook." }, { status: 401 });
    }

    const body = (await request.json()) as Beds24BookingPayload;
    const bookingId = clean(body.booking_id);

    if (!bookingId) {
      return NextResponse.json({ ok: false, error: "Missing booking_id." }, { status: 400 });
    }

    // The Auto Action is only the trigger. Beds24 API v2 is the authoritative
    // source for room/unit/date/status whenever the API token is available.
    // One webhook causes one booking-specific GET; there is no polling/full scan.
    const apiLookup = await fetchBeds24BookingById(bookingId);
    let resolvedBody = resolveBookingPayload(body, apiLookup);

    let notice = "";
    if (isAbandonedBookNow(apiLookup.booking)) {
      return NextResponse.json({ ok: true, received: true, inquiry: "abandoned", booking_id: bookingId });
    }

    // A Book now inquiry is not a booking: it must not close a room, enter the lists or notify anyone.
    // Other inquiries go on as before. A Book now inquiry whose card has arrived becomes a confirmed booking here and goes on below.
    if (isInquiry(resolvedBody.status)) {
      let outcome: string;
      try {
        if (!apiLookup.booking) throw new Error(apiLookup.reason ?? "lookup failed");
        outcome = await settleBookNowInquiry(apiLookup.booking);
      } catch (inquiryError) {
        console.error("Book now inquiry could not be settled", bookingId, inquiryError);
        outcome = "failed";
      }
      if (outcome === "taken") {
        await sendBookingEmail(resolvedBody, "Ο επισκέπτης έβαλε κάρτα, αλλά το δωμάτιο κλείστηκε στο μεταξύ από αλλού. Δεν έγινε κράτηση και δεν χρεώθηκε τίποτα. Πρέπει να επικοινωνήσεις μαζί του.");
      } else if (outcome === "failed") {
        await sendBookingEmail(resolvedBody, "Δεν μπόρεσα να ελέγξω αν αυτό το αίτημα έχει κάρτα. Άνοιξέ το στο Beds24: αν γράφει Card Collect Accepted, κάν' το Confirmed.");
      }
      if (outcome === "confirmed_unlocked") {
        notice = "Η κράτηση από το site έγινε κανονικά, αλλά το δωμάτιο δεν κλειδώθηκε. Βάλε LOCKUNIT στο Info tab της κράτησης στο Beds24.";
        outcome = "confirmed";
      }
      if (outcome !== "confirmed" && outcome !== "not_ours") return NextResponse.json({ ok: true, received: true, inquiry: outcome, booking_id: bookingId });
      if (outcome === "confirmed") {
        if (apiLookup.booking) apiLookup.booking.status = "confirmed";
        resolvedBody = { ...resolvedBody, status: "confirmed" };
      }
    }

    const stored = await saveBookingToDatabase(resolvedBody);

    // Keep the control tower's booking base current (only writes when something changed).
    try {
      await upsertFromWebhook(apiLookup.booking);
    } catch (pyrgosError) {
      console.error("Beds24 webhook could not update pyrgos_bookings", pyrgosError);
    }
    const bookingCore = await reconcileBookingCoreBookingEvent({
      bookingId,
      status: clean(resolvedBody.status),
      checkin: clean(resolvedBody.checkin),
      checkout: clean(resolvedBody.checkout),
      roomId: clean(resolvedBody.room_id),
      unitId: clean(resolvedBody.unit_id),
    });

    if (bookingCore.rowsReleased > 0 || bookingCore.rowsBooked > 0) {
      try {
        revalidateTag(BOOKING_CORE_DEALS_CACHE_TAG, { expire: 0 });
      } catch (cacheError) {
        console.error("Beds24 webhook could not invalidate Booking Core deals cache", cacheError);
      }
    }

    // Before the owner notification: a failed notification must not cost the guest message.
    await maybeSendOtaOutreach({
      bookingId,
      status: clean(resolvedBody.status),
      email: clean(resolvedBody.email),
      firstName: clean(resolvedBody.firstname),
      language: clean(resolvedBody.guest_language),
      country: clean(resolvedBody.guest_country),
      masterId: clean(apiLookup.booking?.masterId),
    });

    await sendBookingEmail(resolvedBody, notice);

    return NextResponse.json({
      ok: true,
      received: true,
      stored: true,
      bookingChanged: stored.changed,
      emailed: true,
      booking_id: bookingId,
      beds24Api: {
        attempted: apiLookup.attempted,
        ok: apiLookup.ok,
        reason: apiLookup.reason,
        room_id: clean(apiLookup.booking?.roomId) || null,
        unit_id: clean(apiLookup.booking?.unitId) || null,
      },
      bookingCore,
    });
  } catch (error) {
    console.error("Beds24 webhook error:", error);
    const message = error instanceof Error ? error.message : "Unknown Beds24 webhook error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
