import "server-only";
import type { Beds24ApiV2Booking } from "@/lib/beds24/api-v2-booking";
import { confirmBeds24Inquiry, liveOverlap, lockBeds24Unit } from "@/lib/pyrgos/beds24-write";
import { roomNumberFromApi } from "@/lib/pyrgos/bookings";

/** Beds24 Auto Actions filter on this exact text: do not change it here alone. */
export const BOOK_NOW_REFERER = "Book now site";
/** Start of the staff note on every Book now inquiry; Beds24 adds its card note above it. */
export const BOOK_NOW_NOTE = "Book now από το site";
/** Beds24 writes this in the booking notes when the guest has entered a card. */
const CARD_NOTE = "Card Collect Accepted";
const text = (value: unknown) => String(value ?? "").trim();

export const isInquiry = (status: unknown) => text(status).toLowerCase() === "inquiry";

/** A Book now inquiry whose card never came, cancelled later by Beds24: it was never a booking. */
export function isAbandonedBookNow(booking: Beds24ApiV2Booking | null) {
  if (!booking || text(booking.status).toLowerCase() !== "cancelled") return false;
  return text(booking.refererEditable) === BOOK_NOW_REFERER && !text(booking.notes).includes(CARD_NOTE);
}

/**
 * Owner rule (2026-12-25): no booking without a card. A Book now inquiry becomes a confirmed booking
 * only when Beds24 has noted the card and the exact room is still free. No money has been charged,
 * so if the room was sold meanwhile the inquiry stays as it is and staff are told.
 */
export async function settleBookNowInquiry(booking: Beds24ApiV2Booking): Promise<"not_ours" | "no_card" | "confirmed" | "confirmed_unlocked" | "taken"> {
  // API V2 answers referer "API" for bookings made through it (seen 2026-12-25); ours is in refererEditable.
  const notes = text(booking.notes);
  if (text(booking.refererEditable) !== BOOK_NOW_REFERER && !notes.includes(BOOK_NOW_NOTE)) return "not_ours";
  if (!notes.includes(CARD_NOTE)) return "no_card";
  const id = text(booking.id);
  const room = roomNumberFromApi(booking);
  if (!room) throw new Error(`Book now ${id}: unknown room`);
  if (await liveOverlap(room, text(booking.arrival).slice(0, 10), text(booking.departure).slice(0, 10), [id])) return "taken";
  await confirmBeds24Inquiry(id, room);
  // The guest bought this exact room, not a category: nobody may move the booking (owner, 2026-12-25).
  // The booking already stands, so a lock that fails is only reported.
  try {
    await lockBeds24Unit(id);
  } catch (error) {
    console.error("Book now: room could not be locked", id, error);
    return "confirmed_unlocked";
  }
  return "confirmed";
}
