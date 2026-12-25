// Book now → Beds24 (owner, 2026-12-25): the guest picks an exact room on our site and Beds24 only
// takes the guest details and the card. We never see or store card data.

import { PYRGOS_ROOMS } from "@/lib/pyrgos/rooms";

const PROPERTY_ID = "117813";

/** Beds24 voucher ("Room only %") for each step of the direct-booking discount. */
const VOUCHERS: Record<number, string> = {
  10: "VHD10-M4K",
  12: "VHD12-R7T",
  15: "VHD15-W2P",
  17: "VHD17-H9X",
};

const REFERER_PREFIX = "BookNow-R";

export function hasVoucherFor(percent: number) {
  return percent in VOUCHERS;
}

export function beds24CheckoutUrl(input: { room: number; checkin: string; nights: number; guests: number; discountPercent: number; language: string }) {
  const room = PYRGOS_ROOMS.find((item) => item.number === input.room);
  const voucher = VOUCHERS[input.discountPercent];
  if (!room?.roomId || !voucher) return null;
  const params = new URLSearchParams({
    propid: PROPERTY_ID,
    roomid: String(room.roomId),
    [`br1-${room.roomId}`]: "Book",
    checkin: input.checkin,
    numnight: String(input.nights),
    numadult: String(input.guests),
    numchild: "0",
    lang: input.language,
    voucher,
    // Beds24 keeps this with the booking: it is how we know which exact room the guest chose.
    referer: `${REFERER_PREFIX}${room.number}`,
  });
  return `https://beds24.com/booking2.php?${params.toString()}`;
}

/** The room the guest chose, from the referer Beds24 stored with the booking. */
export function roomFromReferer(referer: unknown): number | null {
  const match = new RegExp(`${REFERER_PREFIX}(\\d{1,2})\\b`).exec(String(referer ?? ""));
  const number = match ? Number(match[1]) : 0;
  return number >= 1 && number <= 10 ? number : null;
}
