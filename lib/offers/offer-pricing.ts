// Offer rules and price maths shared by the staff area, the deals pages and the AI Room Finder.
// Pure (no database, no "server-only") so it can be checked in isolation.
//
// Owner decisions (2026-12-02):
// - "Weekend" = the nights of Friday and Saturday (arrive Friday, leave Sunday).
//   "Weekdays" = the nights of Sunday to Thursday.
// - When an offer and the direct-booking discount both apply, the bigger one wins, per night
//   (they never add up).
// - The AI Room Finder shows the reduced price, marked as an offer.

export type PeriodKind = "weekend" | "weekdays";
export type OfferCategory = "economy" | "first_floor" | "ground_floor" | "apartment";

export const OFFER_CATEGORIES: OfferCategory[] = ["economy", "first_floor", "ground_floor", "apartment"];

/** Room numbers per category (fixed, owner 2026-10-15). Apt 11 is never sold online. */
export const CATEGORY_ROOMS: Record<OfferCategory, number[]> = {
  economy: [2, 6],
  first_floor: [1, 3, 4],
  ground_floor: [5, 7],
  apartment: [8, 9, 10],
};

export function categoryOfRoom(room: number): OfferCategory | null {
  for (const category of OFFER_CATEGORIES) if (CATEGORY_ROOMS[category].includes(room)) return category;
  return null;
}

export type PeriodOffer = {
  id: number;
  kind: PeriodKind;
  /** Months as "YYYY-MM". */
  months: string[];
  /** Empty = every room. */
  categories: OfferCategory[];
  discount: number;
  active: boolean;
};

/** An offer on one room for set dates (from the Πύργος plan). */
export type RoomDateOffer = { room: number; from: string; to: string; discount: number };

export type OfferRules = { period: PeriodOffer[]; rooms: RoomDateOffer[] };

export type OfferSource = PeriodKind | "room";

const isDay = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);

/** Friday and Saturday nights. */
export function isWeekendNight(day: string) {
  const weekday = new Date(`${day}T12:00:00Z`).getUTCDay();
  return weekday === 5 || weekday === 6;
}

/** The best offer for one night of one room, or null. */
export function offerForNight(rules: OfferRules, room: number, day: string): { percent: number; source: OfferSource } | null {
  if (!isDay(day)) return null;
  const category = categoryOfRoom(room);
  const month = day.slice(0, 7);
  let best: { percent: number; source: OfferSource } | null = null;
  for (const offer of rules.period) {
    if (!offer.active || !offer.months.includes(month)) continue;
    if (offer.categories.length && (!category || !offer.categories.includes(category))) continue;
    const weekend = isWeekendNight(day);
    if ((offer.kind === "weekend") !== weekend) continue;
    if (!best || offer.discount > best.percent) best = { percent: offer.discount, source: offer.kind };
  }
  for (const offer of rules.rooms) {
    if (offer.room !== room || day < offer.from || day >= offer.to) continue;
    if (!best || offer.discount > best.percent) best = { percent: offer.discount, source: "room" };
  }
  return best;
}

export type NightPrice = { date: string; effectivePrice: number | string | null };

export type OfferQuote = {
  directTotal: number;
  saving: number;
  /** Biggest offer percent used. */
  percent: number;
  /** Nights where the offer beat the direct-booking discount. */
  offerNights: number;
  nights: number;
  source: OfferSource;
};

const round2 = (value: number) => Math.round(value * 100) / 100;

/**
 * Re-prices one room for a stay: on each night the bigger of the direct-booking discount
 * (`directPercent`) and the offer for that night applies. Returns null when no offer beats
 * the direct-booking discount on any night, so the caller keeps its own price.
 */
export function quoteWithOffers(
  rules: OfferRules,
  room: number,
  nightly: NightPrice[],
  originalTotal: number,
  directPercent: number,
): OfferQuote | null {
  if (!nightly.length || (!rules.period.length && !rules.rooms.length)) return null;
  let total = 0;
  let offerNights = 0;
  let percent = 0;
  const sources = new Map<OfferSource, number>();
  for (const night of nightly) {
    const price = Number(night.effectivePrice);
    if (!Number.isFinite(price)) return null;
    const offer = offerForNight(rules, room, String(night.date).slice(0, 10));
    let applied = directPercent;
    if (offer && offer.percent > directPercent) {
      applied = offer.percent;
      offerNights += 1;
      percent = Math.max(percent, offer.percent);
      sources.set(offer.source, (sources.get(offer.source) ?? 0) + 1);
    }
    total += price * (1 - applied / 100);
  }
  if (!offerNights) return null;
  const source = [...sources.entries()].sort((a, b) => b[1] - a[1])[0][0];
  const directTotal = round2(total);
  return { directTotal, saving: round2(originalTotal - directTotal), percent, offerNights, nights: nightly.length, source };
}

/** Months of an offer that have not ended yet (Athens date "YYYY-MM-DD" as today). */
export function upcomingMonths(months: string[], today: string) {
  const current = today.slice(0, 7);
  return [...new Set(months)].filter((month) => /^\d{4}-\d{2}$/.test(month) && month >= current).sort();
}
