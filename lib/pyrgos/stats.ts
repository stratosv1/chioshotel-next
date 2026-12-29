import "server-only";
import { getSql } from "./store";
import { COMMISSION_RATE, REVENUE_STATUSES, ensureBookingsTable, type PyrgosChannel } from "./bookings";
import { SEASON_MONTHS, countFrom, countTo, seasonMonth } from "./season";

// Στατιστικά σεζόν μέσα στο «Σήμερα» (owner, 2026-12-13): they replace the separate
// /staff/statistics page, which read a Beds24 payments file uploaded by hand.
// - Season = April–October, March and November folded in (season.ts), all 11 units incl. Apt 11.
// - Live seasons (2026 on) come from the control tower base: confirmed, new and black
//   bookings (owner: black are normal bookings).
// - 2025 comes from the last Beds24 payments report (finished season; the live base has
//   incomplete 2025 data), only 10 rooms existed in that report.
// - Nights AND money are counted per night inside the season, so a month's occupancy and
//   revenue always describe the same nights.

export const FIRST_LIVE_SEASON = 2026;
export const REPORT_SEASON = 2025;

export type StatsTotals = {
  bookings: number;
  nights: number;
  capacity: number;
  occupancy: number;
  gross: number;
  net: number;
  unpriced: number;
  /** Average price per night of the priced bookings. */
  adr: number;
};
export type StatsMonth = { month: number; nights: number; capacity: number; gross: number; net: number };
export type StatsRoom = { room: number; nights: number; capacity: number; gross: number; bookings: number };
export type StatsChannel = { channel: string; bookings: number; nights: number; gross: number; net: number };
export type StatsPace = {
  asOf: string;
  lastYearAsOf: string;
  now: { bookings: number; nights: number; gross: number };
  lastYear: { bookings: number; nights: number; gross: number };
};
export type SeasonStats = {
  season: number;
  source: "live" | "report";
  rooms: number;
  totals: StatsTotals;
  monthly: StatsMonth[];
  roomStats: StatsRoom[];
  channels: StatsChannel[];
};
export type StatsResponse = SeasonStats & {
  seasons: number[];
  currentSeason: number;
  previous: SeasonStats | null;
  pace: StatsPace | null;
};

export type Stay = {
  bookingId?: string;
  room: number;
  checkin: string;
  checkout: string;
  nights: number;
  price: number | null;
  commission: number | null;
  channel: string;
  bookedAt: string | null;
  /** Athens date the booking was cancelled (only for cancelled bookings, known since 2026-12-13). */
  cancelledAt?: string | null;
};

const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (day: string, n: number) => iso(new Date(Date.parse(`${day}T12:00:00Z`) + n * 86_400_000));
const daysIn = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();
const round = (n: number) => Math.round(n);

export function athensDay() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Athens" }).format(new Date());
}

/** From November on, the coming season is next year's (same rule as the «Σήμερα» boxes). */
export function currentSeasonFor(day: string) {
  const year = Number(day.slice(0, 4));
  return Number(day.slice(5, 7)) > 10 ? year + 1 : year;
}

export function commissionOf(stay: Pick<Stay, "price" | "commission" | "channel">) {
  if (stay.price === null) return 0;
  return stay.commission ?? stay.price * (COMMISSION_RATE[stay.channel as PyrgosChannel] ?? 0);
}

/** Nights of a stay that count in the season (or in one month of it) — same window as build(). */
export function countedNights(stay: Pick<Stay, "checkin" | "checkout" | "nights">, season: number, month?: number) {
  const from = countFrom(season);
  const to = countTo(season);
  const start = stay.checkin > from ? stay.checkin : from;
  const end = stay.checkout < to ? stay.checkout : to;
  if (stay.nights <= 0) return 0;
  let nights = 0;
  for (let day = start; day < end; day = addDays(day, 1)) if (!month || seasonMonth(day) === month) nights += 1;
  return nights;
}

function build(season: number, source: "live" | "report", roomCount: number, stays: Stay[]): SeasonStats {
  const from = countFrom(season);
  const to = countTo(season);
  const months = new Map<number, StatsMonth>(
    SEASON_MONTHS.map((month) => [month, { month, nights: 0, capacity: daysIn(season, month) * roomCount, gross: 0, net: 0 }]),
  );
  const seasonNights = SEASON_MONTHS.reduce((sum, month) => sum + daysIn(season, month), 0);
  const rooms = new Map<number, StatsRoom>(
    Array.from({ length: roomCount }, (_, i) => [i + 1, { room: i + 1, nights: 0, capacity: seasonNights, gross: 0, bookings: 0 }]),
  );
  const channels = new Map<string, StatsChannel>();
  let bookings = 0;
  let unpriced = 0;
  let pricedNights = 0;
  let pricedGross = 0;

  for (const stay of stays) {
    const start = stay.checkin > from ? stay.checkin : from;
    const end = stay.checkout < to ? stay.checkout : to;
    if (start >= end || stay.nights <= 0) continue;
    bookings += 1;
    if (stay.price === null) unpriced += 1;
    const perNight = stay.price === null ? 0 : stay.price / stay.nights;
    const netPerNight = stay.price === null ? 0 : (stay.price - commissionOf(stay)) / stay.nights;
    const room = rooms.get(stay.room);
    if (room) room.bookings += 1;
    const channel = channels.get(stay.channel) ?? { channel: stay.channel, bookings: 0, nights: 0, gross: 0, net: 0 };
    channel.bookings += 1;
    for (let day = start; day < end; day = addDays(day, 1)) {
      const month = months.get(seasonMonth(day));
      if (!month) continue;
      month.nights += 1;
      month.gross += perNight;
      month.net += netPerNight;
      if (room) {
        room.nights += 1;
        room.gross += perNight;
      }
      channel.nights += 1;
      channel.gross += perNight;
      channel.net += netPerNight;
      if (stay.price !== null) {
        pricedNights += 1;
        pricedGross += perNight;
      }
    }
    channels.set(stay.channel, channel);
  }

  const monthly = [...months.values()].map((m) => ({ ...m, gross: round(m.gross), net: round(m.net) }));
  const nights = monthly.reduce((sum, m) => sum + m.nights, 0);
  const capacity = monthly.reduce((sum, m) => sum + m.capacity, 0);
  return {
    season,
    source,
    rooms: roomCount,
    totals: {
      bookings,
      nights,
      capacity,
      occupancy: capacity ? nights / capacity : 0,
      gross: monthly.reduce((sum, m) => sum + m.gross, 0),
      net: monthly.reduce((sum, m) => sum + m.net, 0),
      unpriced,
      adr: pricedNights ? round(pricedGross / pricedNights) : 0,
    },
    monthly,
    roomStats: [...rooms.values()].map((r) => ({ ...r, gross: round(r.gross) })),
    channels: [...channels.values()]
      .map((c) => ({ ...c, gross: round(c.gross), net: round(c.net) }))
      .sort((a, b) => b.gross - a.gross),
  };
}

async function liveStays(season: number, withCancelled = false): Promise<Stay[]> {
  await ensureBookingsTable();
  const statuses = withCancelled ? [...REVENUE_STATUSES, "cancelled"] : [...REVENUE_STATUSES];
  const rows = (await getSql()`
    select room_number, to_char(checkin, 'YYYY-MM-DD') as checkin, to_char(checkout, 'YYYY-MM-DD') as checkout,
      nights, price, commission, channel, to_char(booked_at at time zone 'Europe/Athens', 'YYYY-MM-DD') as booked_at,
      status, to_char(cancelled_at at time zone 'Europe/Athens', 'YYYY-MM-DD') as cancelled_at
    from public.pyrgos_bookings
    where status = any(${statuses}::text[]) and room_number is not null
      and checkin < ${countTo(season)}::date and checkout > ${countFrom(season)}::date
  `) as any[];
  return rows.map((row) => ({
    cancelledAt: row.status === "cancelled" ? (row.cancelled_at ?? "unknown") : null,
    room: Number(row.room_number),
    checkin: row.checkin,
    checkout: row.checkout,
    nights: Number(row.nights),
    price: row.price === null ? null : Number(row.price),
    commission: row.commission === null ? null : Number(row.commission),
    channel: String(row.channel),
    bookedAt: row.booked_at ?? null,
  }));
}

function reportChannel(label: string): PyrgosChannel {
  const raw = label.toLowerCase();
  if (raw.includes("booking")) return "Booking";
  if (raw.includes("expedia") || raw.includes("hotels")) return "Expedia";
  if (raw.includes("airbnb")) return "Airbnb";
  return "Απευθείας";
}

export async function reportStays(season: number): Promise<Stay[]> {
  let rows: any[] = [];
  try {
    rows = (await getSql()`
      select raw_payload->'normalizedBookings' as list from public.staff_statistics_reports
      where report_year = ${season} and is_current = true order by imported_at desc, id desc limit 1
    `) as any[];
  } catch (error) {
    console.error("[pyrgos] 2025 report read failed", error);
  }
  const list = Array.isArray(rows[0]?.list) ? (rows[0].list as any[]) : [];
  return list
    .map((b) => {
      const nights = Math.round((Date.parse(`${b.checkOut}T12:00:00Z`) - Date.parse(`${b.checkIn}T12:00:00Z`)) / 86_400_000);
      const charges = Number(b.charges);
      return {
        bookingId: b.bookingId ? String(b.bookingId) : undefined,
        room: Number(b.unit),
        checkin: String(b.checkIn),
        checkout: String(b.checkOut),
        nights,
        price: Number.isFinite(charges) && charges > 0 ? charges : null,
        commission: null,
        channel: reportChannel(String(b.channel ?? "")),
        bookedAt: null,
      };
    })
    .filter((s) => s.nights > 0 && /^\d{4}-\d{2}-\d{2}$/.test(s.checkin));
}

async function seasonStats(season: number) {
  if (season === REPORT_SEASON) {
    const stays = await reportStays(season);
    return stays.length ? { stats: build(season, "report", 10, stays), stays } : null;
  }
  if (season < FIRST_LIVE_SEASON) return null;
  const all = await liveStays(season, true);
  return { stats: build(season, "live", 11, all.filter((s) => !s.cancelledAt)), stays: all };
}

/**
 * What was on the books on `asOf`: booked by that day and not cancelled by that day. A booking
 * cancelled later still counts (it was on the books then). Cancellations from before 2026-12-13
 * have no date ("unknown") and are left out, as before.
 */
export function onTheBooks(s: Pick<Stay, "bookedAt" | "cancelledAt">, asOf: string) {
  return s.bookedAt !== null && s.bookedAt <= asOf && (!s.cancelledAt || (s.cancelledAt !== "unknown" && s.cancelledAt > asOf));
}

function paceTotals(stays: Stay[], season: number, asOf: string) {
  const booked = stays.filter((s) => onTheBooks(s, asOf));
  const stats = build(season, "live", 11, booked);
  return { bookings: stats.totals.bookings, nights: stats.totals.nights, gross: stats.totals.gross };
}

export async function getSeasonStats(requested?: number): Promise<StatsResponse> {
  const today = athensDay();
  const currentSeason = currentSeasonFor(today);
  const seasons = [REPORT_SEASON, ...Array.from({ length: currentSeason - FIRST_LIVE_SEASON + 1 }, (_, i) => FIRST_LIVE_SEASON + i)];
  const season = requested && seasons.includes(requested) ? requested : currentSeason;

  const [main, prev] = await Promise.all([seasonStats(season), seasonStats(season - 1)]);
  const stats = main?.stats ?? build(season, "live", 11, []);

  // Pace: what is on the books today vs. what was on the books the same date last year.
  // Only for the season being sold now, and only when last year is live (has booking dates).
  let pace: StatsPace | null = null;
  if (season >= currentSeason && prev?.stats.source === "live" && main) {
    const lastYearAsOf = `${Number(today.slice(0, 4)) - 1}${today.slice(4)}`;
    pace = {
      asOf: today,
      lastYearAsOf,
      now: paceTotals(main.stays, season, today),
      lastYear: paceTotals(prev.stays, season - 1, lastYearAsOf),
    };
  }

  return { ...stats, seasons, currentSeason, previous: prev?.stats ?? null, pace };
}
