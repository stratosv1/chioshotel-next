// Numbers of the owner dashboard at /staff (owner, 2026-12-29). Pure functions, no database.
// Everything is compared: this season as of today, last season on the same calendar date, last
// season as it finally closed, and the season before that, closed (owner, 2026-12-31). Only real bookings: no forecasts (owner's rule).
// - A booking was "on the books" on a date by its booking date alone, minus what was already
//   cancelled then. Same rule as «Πώς πάω» in lib/pyrgos/stats.ts.
// - Season = April–October, with March and November folded in (season.ts); nights and money are
//   counted per night. Free nights are April–October only.

import { SEASON_MONTHS, countFrom, countTo, seasonFrom, seasonMonth, seasonTo } from "./season";

const CORE_ROOMS = 10; // Rooms 1–10: Apt 11 has no Beds24 inventory, so it is left out of free nights.

export type Seller = "Booking" | "Expedia" | "Private" | "Ανδρέας";
export const SELLERS: Seller[] = ["Booking", "Expedia", "Private", "Ανδρέας"];
export type RoomType = "economy" | "first_floor" | "ground_floor" | "apartment" | "apt11";
const ROOM_TYPES: RoomType[] = ["economy", "first_floor", "ground_floor", "apartment", "apt11"];

export type NumberStay = {
  room: number;
  type: RoomType;
  checkin: string;
  checkout: string;
  nights: number;
  price: number | null;
  commission: number;
  seller: Seller;
  /** ISO country code, or null when nobody recorded it. */
  country: string | null;
  bookedAt: string | null;
  /** Athens date, "unknown" for old cancellations without a date, null for live bookings. */
  cancelledAt: string | null;
};
export type ExtraKind = "breakfast" | "marmalade";
export type NumberCharge = { kind: ExtraKind; season: number; day: string; amount: number };
export type OpenNights = { month: number; open: number; closed: number };

/** now = this season today · same = last season on the same date · final = last season, closed · older = the season before it, closed. */
export type Triple<T = number> = { now: T; same: T; final: T; older: T };
type Window = keyof Triple;
const WINDOWS: Window[] = ["now", "same", "final", "older"];

export type DashboardNumbers = {
  season: number;
  asOf: string;
  lastYearAsOf: string;
  /** False when there is nothing on record two seasons back: its column is hidden. */
  hasOlder: boolean;
  revenue: Triple;
  net: Triple;
  bookings: Triple;
  nights: Triple;
  unpriced: number;
  months: { month: number; nights: Triple; revenue: Triple; open: number; closed: number }[];
  open: number;
  closed: number;
  /** Nights of rooms 1–10 from today on without a booking, closed ones included. */
  unbooked: { now: number; same: number };
  sellers: { seller: Seller; revenue: Triple; share: Triple<number | null>; stay: Triple<number | null>; bookings: Triple; unpriced: number }[];
  types: { type: RoomType; net: Triple<number | null> }[];
  countries: { country: string | null; revenue: Triple }[];
  extras: Record<ExtraKind, { now: number; same: number | null; final: number | null }>;
};

const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const daysIn = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();
const pad = (n: number) => String(n).padStart(2, "0");

/** Same calendar date one year earlier (29 February falls back to 28). */
export function yearBefore(day: string) {
  const year = Number(day.slice(0, 4)) - 1;
  const month = Number(day.slice(5, 7));
  return `${year}-${pad(month)}-${pad(Math.min(Number(day.slice(8, 10)), daysIn(year, month)))}`;
}

function onBooks(stay: NumberStay, asOf: string) {
  if (!stay.bookedAt || stay.bookedAt > asOf) return false;
  return !stay.cancelledAt || (stay.cancelledAt !== "unknown" && stay.cancelledAt > asOf);
}

type Night = { day: string; month: number };
function seasonNights(stay: NumberStay, season: number): Night[] {
  const from = countFrom(season);
  const to = countTo(season);
  const nights: Night[] = [];
  for (let day = stay.checkin > from ? stay.checkin : from; day < stay.checkout && day < to; day = addDays(day, 1)) {
    nights.push({ day, month: seasonMonth(day) });
  }
  return nights;
}

function summarise(stays: NumberStay[], season: number, asOf: string) {
  const zero = () => ({ revenue: 0, net: 0, bookings: 0, nights: 0, pricedNights: 0, fullNights: 0, unpriced: 0 });
  const total = zero();
  const months = new Map(SEASON_MONTHS.map((m) => [m, zero()]));
  const sellers = new Map(SELLERS.map((s) => [s, zero()]));
  const types = new Map(ROOM_TYPES.map((t) => [t, zero()]));
  const countries = new Map<string | null, number>();
  let coreAhead = 0;
  for (const stay of stays) {
    const nights = seasonNights(stay, season);
    if (!nights.length || stay.nights <= 0) continue;
    const priced = stay.price !== null;
    const gross = priced ? stay.price! / stay.nights : 0;
    const net = priced ? (stay.price! - stay.commission) / stay.nights : 0;
    for (const bucket of [total, sellers.get(stay.seller)!, types.get(stay.type)!]) {
      bucket.bookings += 1;
      bucket.fullNights += stay.nights;
      if (!priced) bucket.unpriced += 1;
      bucket.nights += nights.length;
      bucket.revenue += gross * nights.length;
      bucket.net += net * nights.length;
      if (priced) bucket.pricedNights += nights.length;
    }
    for (const night of nights) {
      const month = months.get(night.month)!;
      month.nights += 1;
      month.revenue += gross;
      if (stay.room <= CORE_ROOMS && night.day >= asOf && night.day >= seasonFrom(season) && night.day < seasonTo(season)) coreAhead += 1;
    }
    countries.set(stay.country, (countries.get(stay.country) ?? 0) + gross * nights.length);
  }
  return { total, months, sellers, types, countries, coreAhead };
}

function capacityAhead(season: number, asOf: string) {
  const start = asOf > seasonFrom(season) ? asOf : seasonFrom(season);
  const nights = Math.max(0, Math.round((Date.parse(`${seasonTo(season)}T12:00:00Z`) - Date.parse(`${start}T12:00:00Z`)) / 86_400_000));
  return nights * CORE_ROOMS;
}

export function computeNumbers(input: {
  season: number;
  today: string;
  current: NumberStay[];
  previous: NumberStay[];
  older: NumberStay[];
  openNights: OpenNights[];
  extras: NumberCharge[];
}): DashboardNumbers {
  const { season, today } = input;
  const lastYearAsOf = yearBefore(today);
  const by = {
    // What exists today is on the books today, also the rare booking without a booking date.
    now: summarise(input.current.filter((s) => !s.cancelledAt), season, today),
    same: summarise(input.previous.filter((s) => onBooks(s, lastYearAsOf)), season - 1, lastYearAsOf),
    final: summarise(input.previous.filter((s) => !s.cancelledAt), season - 1, lastYearAsOf),
    older: summarise(input.older.filter((s) => !s.cancelledAt), season - 2, lastYearAsOf),
  };
  const triple = <T,>(pick: (part: ReturnType<typeof summarise>) => T) =>
    Object.fromEntries(WINDOWS.map((w) => [w, pick(by[w])])) as Triple<T>;
  const round = Math.round;

  const countryKeys = [...new Set(WINDOWS.flatMap((w) => [...by[w].countries.keys()]))];
  const extra = (kind: ExtraKind) => {
    const charges = input.extras.filter((c) => c.kind === kind);
    const total = (year: number, until?: string) =>
      round(charges.filter((c) => c.season === year && (!until || c.day <= until)).reduce((sum, c) => sum + c.amount, 0));
    const recorded = charges.some((c) => c.season === season - 1);
    return { now: total(season), same: recorded ? total(season - 1, lastYearAsOf) : null, final: recorded ? total(season - 1) : null };
  };

  const months = SEASON_MONTHS.map((month) => {
    const open = input.openNights.find((row) => row.month === month);
    return {
      month,
      nights: triple((p) => p.months.get(month)!.nights),
      revenue: triple((p) => round(p.months.get(month)!.revenue)),
      open: open?.open ?? 0,
      closed: open?.closed ?? 0,
    };
  });

  return {
    season,
    asOf: today,
    lastYearAsOf,
    hasOlder: by.older.total.bookings > 0,
    revenue: triple((p) => round(p.total.revenue)),
    net: triple((p) => round(p.total.net)),
    bookings: triple((p) => p.total.bookings),
    nights: triple((p) => p.total.nights),
    unpriced: by.now.total.unpriced,
    months,
    open: months.reduce((sum, m) => sum + m.open, 0),
    closed: months.reduce((sum, m) => sum + m.closed, 0),
    unbooked: {
      now: capacityAhead(season, today) - by.now.coreAhead,
      same: capacityAhead(season - 1, lastYearAsOf) - by.same.coreAhead,
    },
    sellers: SELLERS.map((seller) => ({
      seller,
      revenue: triple((p) => round(p.sellers.get(seller)!.revenue)),
      share: triple((p) => (p.total.revenue ? p.sellers.get(seller)!.revenue / p.total.revenue : null)),
      stay: triple((p) => {
        const s = p.sellers.get(seller)!;
        return s.bookings ? s.fullNights / s.bookings : null;
      }),
      bookings: triple((p) => p.sellers.get(seller)!.bookings),
      unpriced: by.now.sellers.get(seller)!.unpriced,
    })),
    types: ROOM_TYPES.map((type) => ({
      type,
      net: triple((p) => {
        const t = p.types.get(type)!;
        return t.pricedNights ? round(t.net / t.pricedNights) : null;
      }),
    })),
    countries: countryKeys
      .map((country) => ({ country, revenue: triple((p) => round(p.countries.get(country) ?? 0)) }))
      .sort((a, b) => b.revenue.now - a.revenue.now || b.revenue.final - a.revenue.final),
    extras: { breakfast: extra("breakfast"), marmalade: extra("marmalade") },
  };
}
