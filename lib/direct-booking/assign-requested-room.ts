import "server-only";
import type { Beds24ApiV2Booking } from "@/lib/beds24/api-v2-booking";
import { roomFromReferer } from "@/lib/direct-booking/beds24-checkout";
import { liveOverlap, modifyBeds24Booking } from "@/lib/pyrgos/beds24-write";
import { roomByNumber } from "@/lib/pyrgos/rooms";

export type RoomAssignment = "not_requested" | "already_there" | "moved" | "room_taken" | "failed";

/**
 * Beds24 sells categories and puts a new booking in any free unit. Moves a NEW booking from our Book now
 * page to the exact room the guest chose. Only within the same category and only if that room is free;
 * otherwise the booking stays where Beds24 put it. The caller must only use this for bookings we have
 * not seen before, so a later manual move by the owner is never undone.
 */
export async function assignRequestedRoom(booking: Beds24ApiV2Booking | null): Promise<RoomAssignment> {
  const wanted = roomFromReferer(booking?.referer);
  const room = roomByNumber(wanted);
  if (!booking?.id || !room) return "not_requested";
  if (/cancel|inquiry/i.test(String(booking.status ?? ""))) return "not_requested";
  if (Number(booking.roomId) !== room.roomId) return "not_requested";
  if (Number(booking.unitId) === room.unitId) return "already_there";
  try {
    const arrival = String(booking.arrival ?? "").slice(0, 10);
    const departure = String(booking.departure ?? "").slice(0, 10);
    if (!arrival || !departure) return "failed";
    if (await liveOverlap(room.number, arrival, departure, [String(booking.id)])) return "room_taken";
    await modifyBeds24Booking(String(booking.id), { room: room.number });
    booking.unitId = room.unitId;
    return "moved";
  } catch (error) {
    console.error("Book now: could not move the booking to the chosen room", booking.id, error);
    return "failed";
  }
}
