import "server-only";
import { neon } from "@neondatabase/serverless";
import { askClaudeForJson } from "@/lib/ai/claude-json";
import { fetchBeds24BookingById } from "@/lib/beds24/api-v2-booking";

const beds24BaseUrl = "https://beds24.com/api/v2";
const internalNotesUrl = "https://api.beds24.com/v2/bookings/messages";
const beds24PropertyId = String(process.env.BEDS24_PROPERTY_ID || "117813");
const clean = (value: unknown) => String(value ?? "").trim();

// A refreshed token is valid for 24 h: keep it per warm instance instead of asking Beds24 for a
// new one on every write (each refresh used Beds24 credits; audit 2026-11-27, HTTP 429).
let cachedWriteToken: { token: string; until: number } | null = null;

export async function getBeds24WriteToken() {
  const refreshToken = process.env.BEDS24_REFRESH_TOKEN?.trim();
  if (refreshToken) {
    if (cachedWriteToken && Date.now() < cachedWriteToken.until) return cachedWriteToken.token;
    const ask = () =>
      fetch(`${beds24BaseUrl}/authentication/token`, {
        headers: { accept: "application/json", refreshToken },
        cache: "no-store",
        signal: AbortSignal.timeout(12_000),
      });
    let tokenResponse = await ask();
    let tokenData = await tokenResponse.json().catch(() => null);
    if (tokenResponse.ok && !tokenData?.token) {
      // Seen 2026-11-21: HTTP 200 with an empty body. Transient — ask once more.
      await new Promise((resolve) => setTimeout(resolve, 1500));
      tokenResponse = await ask();
      tokenData = await tokenResponse.json().catch(() => null);
    }
    if (!tokenResponse.ok || !tokenData?.token) {
      throw new Error(`Beds24 write-token refresh failed (${tokenResponse.status}).`);
    }
    const lifetime = Number(tokenData.expiresIn) > 0 ? Number(tokenData.expiresIn) * 1000 : 3_600_000;
    cachedWriteToken = { token: tokenData.token as string, until: Date.now() + Math.min(lifetime - 600_000, 3_600_000) };
    return cachedWriteToken.token;
  }
  const directWriteToken = process.env.BEDS24_WRITE_API_TOKEN?.trim();
  if (directWriteToken) return directWriteToken;
  throw new Error("No Beds24 write credential is configured.");
}

/** Replaces the channel's virtual address, as staff did by hand, so Beds24 flows reach the guest. */
export async function updateBookingEmail(bookingId: string, email: string, token: string) {
  const response = await fetch(`${beds24BaseUrl}/bookings`, {
    method: "POST",
    headers: { accept: "application/json", "Content-Type": "application/json", token },
    body: JSON.stringify([{ id: Number(bookingId), email }]),
    cache: "no-store",
  });
  const result = await response.json().catch(() => null);
  const success = Array.isArray(result) ? result[0]?.success !== false : response.ok;
  if (!response.ok || !success) {
    console.error("[booking-notes] Beds24 email update failed", { bookingId, status: response.status });
    return false;
  }
  return true;
}

export type GuestSummary = { hasInfo: boolean; note: string; arrivalTime: string };

/** One short staff line in Greek, or nothing when the email is only pleasantries. */
export async function summarizeGuestMessage(params: { reply: string; date: string; guest: string }): Promise<GuestSummary> {
  const parsed = await askClaudeForJson({
    purpose: "guest-message-note",
    model: "opus",
    instructions: [[
      "You read a guest's message to a Greek rooms-rental property about their booking.",
      "Keep only what staff need to know: arrival day/date and time, means of transport, flight or ship name, breakfast, taxi or luggage requests, special requests, questions, changes to the stay.",
      "Never invent or infer facts that are not written.",
      "If the message has nothing useful (only thanks or pleasantries, or only an email address), set hasInfo to false and note to an empty string.",
      "Set arrivalTime to the time the guest will arrive at the property as 24h HH:MM, or an empty string if not stated. Never use a departure time.",
      "Otherwise write note as ONE short line in Greek, staff-style, e.g. \"17:20 αεροπλάνο από Αθήνα, ταξί, ζητά βρεφικό κρεβάτι\". Use dd/mm dates without year and 24h times.",
      "If the guest says how or from where they arrive, put that FIRST, before any comma, together with the time: e.g. \"21:25 αεροπλάνο\", \"18:00 πλοίο από Πειραιά\", \"14:00 από άλλο ξενοδοχείο στη Χίο\", \"με αυτοκίνητο από το λιμάνι\".",
      "Only write a date when the guest states the arrival day. Never use the date the message was received (receivedAt) as a date in the note.",
    ].join("\n")],
    content: [{ type: "text", text: JSON.stringify({ receivedAt: params.date, guest: params.guest, reply: params.reply }) }],
    schema: {
      type: "object",
      additionalProperties: false,
      properties: { hasInfo: { type: "boolean" }, note: { type: "string" }, arrivalTime: { type: "string" } },
      required: ["hasInfo", "note", "arrivalTime"],
    },
    timeoutMs: 20_000,
  }) as GuestSummary;
  return { hasInfo: Boolean(parsed.hasInfo), note: clean(parsed.note).replace(/\s+/g, " ").slice(0, 300), arrivalTime: /^\d{2}:\d{2}$/.test(clean(parsed.arrivalTime)) ? clean(parsed.arrivalTime) : "" };
}

export const noteDate = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("el-GR", { day: "2-digit", month: "2-digit", timeZone: "Europe/Athens" });
};

/**
 * The booking's "Internal Notes" in Beds24 (Info tab), oldest first; null when they could not be read.
 * Owner, 2026-12-25: everything internal lives there, never in "Notes" / "Guest Comments".
 */
export async function getInternalNotes(bookingId: string): Promise<string[] | null> {
  const token = process.env.BEDS24_API_TOKEN?.trim();
  if (!token) return null;
  const url = new URL(internalNotesUrl);
  url.searchParams.set("source", "internalNote");
  url.searchParams.set("bookingId", bookingId);
  try {
    const response = await fetch(url, { headers: { accept: "application/json", token }, cache: "no-store", signal: AbortSignal.timeout(8_000) });
    if (!response.ok) return null;
    const payload = (await response.json().catch(() => null)) as any;
    if (!Array.isArray(payload?.data)) return null;
    return payload.data
      .filter((item: any) => item?.source === "internalNote" && clean(item?.bookingId) === bookingId && clean(item?.message))
      .sort((a: any, b: any) => clean(a.time).localeCompare(clean(b.time)))
      .map((item: any) => clean(item.message));
  } catch (error) {
    console.error("[booking-notes] internal notes read failed", error);
    return null;
  }
}

/**
 * Adds one Internal Note. The same endpoint also sends messages to guests, so `source` is
 * hard-coded here: without "internalNote" the text would be delivered to the guest.
 */
export async function writeInternalNote(bookingId: string, note: string, token: string): Promise<"written" | string> {
  const response = await fetch(internalNotesUrl, {
    method: "POST",
    headers: { accept: "application/json", "Content-Type": "application/json", token },
    body: JSON.stringify([{ bookingId: Number(bookingId), message: note, source: "internalNote" }]),
    cache: "no-store",
    signal: AbortSignal.timeout(12_000),
  });
  const result = await response.json().catch(() => null);
  const success = Array.isArray(result) ? result.length > 0 && result[0]?.success !== false : response.ok && result?.success !== false;
  if (!response.ok || !success) {
    console.error("[booking-notes] Beds24 internal note failed", { bookingId, status: response.status });
    return `beds24_http_${response.status}`;
  }
  await mirrorInternalNote(bookingId, note);
  return "written";
}

/** Keeps the copy shown on the control tower plan in step; Beds24 stays the source of truth. */
async function mirrorInternalNote(bookingId: string, note: string) {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return;
  try {
    await neon(url)`update public.pyrgos_bookings set internal_notes = concat_ws(chr(10), nullif(internal_notes, ''), ${note}::text)
      where booking_id = ${bookingId}`;
  } catch (error) {
    console.error("[booking-notes] local copy failed", error);
  }
}

/** Adds a line to the Beds24 Internal Notes, unless the booking already has it (old "Notes" included). */
export async function appendBookingNote(bookingId: string, line: string, dedupeText: string, token: string): Promise<"written" | "already_noted" | "other_property" | string> {
  const lookup = await fetchBeds24BookingById(bookingId);
  if (!lookup.ok || !lookup.booking) return lookup.reason || "lookup_failed";
  if (clean(lookup.booking.propertyId) && clean(lookup.booking.propertyId) !== beds24PropertyId) return "other_property";
  const internal = (await getInternalNotes(bookingId)) ?? [];
  if ([clean(lookup.booking.notes), ...internal].some((text) => text.includes(dedupeText))) return "already_noted";
  return writeInternalNote(bookingId, line, token);
}
