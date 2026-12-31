import "server-only";
import { phoneGroup } from "@/lib/crm/bulk-email";
import { updateMoney } from "./actions";
import { ensureBookingsTable, REVENUE_STATUSES } from "./bookings";
import { computeNumbers, type DashboardNumbers, type NumberCharge, type NumberStay, type OpenNights, type RoomType, type Seller } from "./dashboard-numbers";
import { ensureLedgerTables, getCharges, getMoney } from "./ledger";
import { getBookingDetail } from "./plan";
import { CLIMATE_FEE_PER_NIGHT, roomByNumber } from "./rooms";
import { countFrom, countTo, seasonFrom, seasonTo } from "./season";
import { REPORT_SEASON, athensDay, commissionOf, currentSeasonFor, reportStays } from "./stats";
import { getSql } from "./store";
import { getToday, type TodayData, type TodayStay } from "./today";

// Owner dashboard at /staff (owner, 2026-12-29): the day first (who leaves and whether they paid,
// who arrives, which beds to make), then the season against last year. Read-only except «Εξοφλήθηκε».

export type Payment = { state: "paid" | "owes" | "agency" | "unknown"; amount: number | null };
/** Where the booking came from (owner, 2026-12-29: must show on every arrival). */
export type Source = Seller | "Airbnb";
export type SourcedStay = TodayStay & { source: Source | null };
export type LeavingStay = SourcedStay & { payment: Payment };
export type DashboardDay = {
  day: string;
  leaving: LeavingStay[];
  arriving: SourcedStay[];
  /** Who sleeps here tonight: today's arrivals and the guests staying on, by room. */
  tonight: SourcedStay[];
  nextLeaving: string | null;
  nextArriving: string | null;
} & Pick<TodayData, "holds" | "reminders" | "missing" | "feed">;

// Alexandria Institute (Andreas): his calendar writes "Alexandria Institute" as the Beds24 referer;
// the 2026 groups were typed by hand with Referrer "andreas" (kept only in the imported row).
function sellerOf(channel: string, referrer: string | null): Seller {
  if (channel === "Alexandria" || /andreas|alexandria/i.test(referrer ?? "")) return "Ανδρέας";
  return channel === "Booking" || channel === "Expedia" ? channel : "Private";
}

const DIAL: [string, string][] = [
  ["357", "CY"], ["358", "FI"], ["359", "BG"], ["972", "IL"], ["30", "GR"], ["90", "TR"], ["49", "DE"], ["44", "GB"], ["33", "FR"], ["39", "IT"],
  ["31", "NL"], ["32", "BE"], ["34", "ES"], ["40", "RO"], ["41", "CH"], ["43", "AT"], ["45", "DK"], ["46", "SE"], ["47", "NO"], ["48", "PL"], ["61", "AU"],
];

/** Country as recorded, else from the phone's dialling code. Unclear phones stay unknown. */
function countryOf(country: string | null, phone: string | null) {
  const code = String(country ?? "").trim().toUpperCase();
  if (/^[A-Z]{2}$/.test(code)) return code === "UK" ? "GB" : code;
  const raw = String(phone ?? "").trim();
  if (/^(\+|00)/.test(raw)) {
    const digits = raw.replace(/[^0-9]/g, "").replace(/^00/, "");
    return DIAL.find(([prefix]) => digits.startsWith(prefix))?.[1] ?? null;
  }
  const group = phoneGroup(raw);
  if (group === "tr") return "TR";
  if (group === "el") return raw.replace(/[^0-9]/g, "").startsWith("357") ? "CY" : "GR";
  return null;
}

const amount = (value: unknown) => (value === null || value === undefined || value === "" || !Number.isFinite(Number(value)) ? null : Number(value));

async function seasonStays(season: number): Promise<NumberStay[]> {
  const rows = (await getSql()`
    select p.room_number, to_char(p.checkin, 'YYYY-MM-DD') as checkin, to_char(p.checkout, 'YYYY-MM-DD') as checkout,
      p.nights, p.price, p.commission, p.channel, p.country, p.phone, p.status,
      to_char(p.booked_at at time zone 'Europe/Athens', 'YYYY-MM-DD') as booked_at,
      to_char(p.cancelled_at at time zone 'Europe/Athens', 'YYYY-MM-DD') as cancelled_at,
      coalesce(p.referer, '') || ' ' || coalesce(s.raw_json::jsonb #>> '{initial_csv,Referrer}', s.raw_json::jsonb #>> '{csv,Referrer}', '') as referrer
    from public.pyrgos_bookings p
    left join public.beds24_bookings s on s.booking_id = p.booking_id
    where p.status = any(${[...REVENUE_STATUSES, "cancelled"]}::text[]) and p.room_number is not null
      and p.checkin < ${countTo(season)}::date and p.checkout > ${countFrom(season)}::date
  `) as any[];
  return rows.map((row) => {
    const price = amount(row.price);
    const room = Number(row.room_number);
    return {
      room,
      type: (roomByNumber(room)?.category ?? "apt11") as RoomType,
      checkin: row.checkin,
      checkout: row.checkout,
      nights: Number(row.nights),
      price,
      commission: commissionOf({ price, commission: amount(row.commission), channel: String(row.channel) }),
      seller: sellerOf(String(row.channel), row.referrer),
      country: countryOf(row.country, row.phone),
      bookedAt: row.booked_at ?? null,
      cancelledAt: row.status === "cancelled" ? (row.cancelled_at ?? "unknown") : null,
    };
  });
}

/** 2025 comes from the Beds24 payments report, as in «Στατιστικά σεζόν»; country and Andreas from the same booking in our base. */
async function closedReportStays(season: number): Promise<NumberStay[]> {
  const stays = await reportStays(season);
  const ids = stays.map((stay) => stay.bookingId).filter((id): id is string => Boolean(id));
  if (!ids.length) return [];
  const rows = (await getSql()`
    select p.booking_id, p.country, p.phone,
      coalesce(p.referer, '') || ' ' || coalesce(s.raw_json::jsonb #>> '{initial_csv,Referrer}', s.raw_json::jsonb #>> '{csv,Referrer}', '') as referrer
    from public.pyrgos_bookings p left join public.beds24_bookings s on s.booking_id = p.booking_id
    where p.booking_id = any(${ids}::text[])
  `) as any[];
  const byId = new Map(rows.map((row) => [String(row.booking_id), row]));
  return stays.map((stay) => {
    const row = byId.get(stay.bookingId ?? "");
    return {
      room: stay.room,
      type: (roomByNumber(stay.room)?.category ?? "apt11") as RoomType,
      checkin: stay.checkin,
      checkout: stay.checkout,
      nights: stay.nights,
      price: stay.price,
      commission: commissionOf(stay),
      seller: sellerOf(stay.channel, row?.referrer ?? null),
      country: countryOf(row?.country ?? null, row?.phone ?? null),
      bookedAt: null,
      cancelledAt: null,
    };
  });
}

/** Revenue boxes the owner taps to see the bookings behind them: whole bookings, by arrival day. */
export type MoneyBox = { gross: number; net: number; bookings: number; unpriced: number };
export type MoneyBoxes = { month: MoneyBox; season: MoneyBox; ahead: MoneyBox };

async function getMoneyBoxes(today: string, season: number): Promise<MoneyBoxes> {
  const month = today.slice(0, 7);
  const rows = (await getSql()`
    select to_char(checkin, 'YYYY-MM-DD') as checkin, channel, price, commission from public.pyrgos_bookings
    where status = any(${[...REVENUE_STATUSES]}::text[]) and checkin >= least(${`${month}-01`}::date, ${countFrom(season)}::date)
  `) as any[];
  const box = (counts: (checkin: string) => boolean): MoneyBox => {
    const mine = rows.filter((row) => counts(row.checkin)).map((row) => ({ price: amount(row.price), commission: amount(row.commission), channel: String(row.channel) }));
    return {
      gross: Math.round(mine.reduce((sum, row) => sum + (row.price ?? 0), 0)),
      net: Math.round(mine.reduce((sum, row) => sum + (row.price ?? 0) - (commissionOf(row) ?? 0), 0)),
      bookings: mine.length,
      unpriced: mine.filter((row) => !row.price).length,
    };
  };
  return {
    month: box((day) => day.startsWith(month)),
    season: box((day) => day >= countFrom(season) && day < countTo(season)),
    ahead: box((day) => day >= today),
  };
}

export async function getDashboardNumbers(): Promise<DashboardNumbers & { boxes: MoneyBoxes }> {
  await Promise.all([ensureBookingsTable(), ensureLedgerTables()]);
  const sql = getSql();
  const today = athensDay();
  const season = currentSeasonFor(today);
  const [boxes, current, previous, older, cells, charges] = await Promise.all([
    getMoneyBoxes(today, season),
    seasonStays(season),
    seasonStays(season - 1),
    season - 2 === REPORT_SEASON ? closedReportStays(season - 2) : seasonStays(season - 2),
    // Free nights from today on, as Beds24 sells them now (rooms 1–10).
    sql`select extract(month from i.stay_date)::int as month,
        count(*) filter (where i.reason = 'PRICE_OK')::int as open,
        count(*) filter (where i.reason = 'CLOSED')::int as closed
      from booking_core.inventory i
      where i.booking_id is null and i.stay_date >= greatest(${today}::date, ${seasonFrom(season)}::date) and i.stay_date < ${seasonTo(season)}::date
        and not exists (select 1 from public.pyrgos_bookings p
          where p.status = any(${[...REVENUE_STATUSES]}::text[]) and p.room_number = i.room_number
            and p.checkin <= i.stay_date and p.checkout > i.stay_date)
      group by 1` as Promise<any[]>,
    // Same words as «Σήμερα» and the breakdown: breakfast first, everything else that matches is marmalade.
    sql`select extract(year from b.checkin)::int as season, c.qty * c.unit_price as amount,
        to_char(c.created_at at time zone 'Europe/Athens', 'YYYY-MM-DD') as day,
        case when c.description ~* '(πρωιν|Πρωιν|ΠΡΩΙΝ|breakfast)' then 'breakfast' else 'marmalade' end as kind
      from public.pyrgos_booking_charges c join public.pyrgos_bookings b on b.booking_id = c.booking_id
      where c.deleted_at is null and b.status = any(${[...REVENUE_STATUSES]}::text[])
        and extract(year from b.checkin) in (${season}, ${season - 1}) and extract(month from b.checkin) between 3 and 11
        and c.description ~* '(πρωιν|Πρωιν|ΠΡΩΙΝ|breakfast|μαρμελ|Μαρμελ|ΜΑΡΜΕΛ|marmalade)'` as Promise<any[]>,
  ]);
  const numbers = computeNumbers({
    season,
    today,
    current,
    previous,
    older,
    openNights: cells.map((row): OpenNights => ({ month: Number(row.month), open: Number(row.open), closed: Number(row.closed) })),
    extras: charges.map((row): NumberCharge => ({ kind: row.kind, season: Number(row.season), day: row.day, amount: Number(row.amount) || 0 })),
  });
  return { ...numbers, boxes };
}

const bookingRows = (ids: string[]) =>
  getSql()`select p.booking_id, p.price, p.nights, p.channel,
      coalesce(p.referer, '') || ' ' || coalesce(s.raw_json::jsonb #>> '{initial_csv,Referrer}', s.raw_json::jsonb #>> '{csv,Referrer}', '') as referrer
    from public.pyrgos_bookings p left join public.beds24_bookings s on s.booking_id = p.booking_id
    where p.booking_id = any(${ids}::text[])` as Promise<any[]>;

/** Same sum as «Υπόλοιπο» inside a booking: stay + ΤΑΚΚ + charges − deposit. */
async function paymentsFor(ids: string[], rows: any[]) {
  const result = new Map<string, Payment>();
  if (!ids.length) return result;
  const [money, charges] = await Promise.all([getMoney(ids), getCharges(ids)]);
  for (const row of rows) {
    const id = String(row.booking_id);
    if (!ids.includes(id)) continue;
    const saved = money.get(id);
    if (saved?.paid) {
      result.set(id, { state: "paid", amount: null });
      continue;
    }
    if (sellerOf(String(row.channel), row.referrer) === "Ανδρέας") {
      result.set(id, { state: "agency", amount: null });
      continue;
    }
    const stay = saved?.totalPrice ?? amount(row.price);
    if (stay === null) {
      result.set(id, { state: "unknown", amount: null });
      continue;
    }
    const extra = (charges.get(id) ?? []).reduce((sum, charge) => sum + charge.amount, 0);
    const owes = Math.round((stay + Number(row.nights) * CLIMATE_FEE_PER_NIGHT + extra - (saved?.deposit ?? 0)) * 100) / 100;
    result.set(id, owes <= 0 ? { state: "paid", amount: null } : { state: "owes", amount: owes });
  }
  return result;
}

export async function getDashboardDay(day: string): Promise<DashboardDay> {
  const [today, next] = await Promise.all([
    getToday(day),
    ensureBookingsTable().then(
      () => getSql()`select to_char(min(checkin) filter (where checkin > ${day}::date), 'YYYY-MM-DD') as arriving,
          to_char(min(checkout) filter (where checkout > ${day}::date), 'YYYY-MM-DD') as leaving
        from public.pyrgos_bookings where status = any(${[...REVENUE_STATUSES]}::text[]) and room_number is not null` as Promise<any[]>,
    ),
  ]);
  const ids = [...new Set([...today.leaving, ...today.arriving, ...today.staying].map((stay) => stay.bookingId))];
  const rows = ids.length ? await bookingRows(ids) : [];
  const payments = await paymentsFor(today.leaving.map((stay) => stay.bookingId), rows);
  const sources = new Map(rows.map((row): [string, Source] => [String(row.booking_id), row.channel === "Airbnb" ? "Airbnb" : sellerOf(String(row.channel), row.referrer)]));
  // A booking not yet in the control tower base falls back to the channel read from its email.
  const withSource = (stay: TodayStay): SourcedStay => ({ ...stay, source: sources.get(stay.bookingId) ?? (stay.channel ? sellerOf(stay.channel, null) : null) });
  return {
    day,
    leaving: today.leaving.map((stay) => ({ ...withSource(stay), payment: payments.get(stay.bookingId) ?? { state: "unknown", amount: null } })),
    arriving: today.arriving.map(withSource),
    tonight: [...today.arriving, ...today.staying].map(withSource).sort((a, b) => a.room - b.room),
    holds: today.holds,
    reminders: today.reminders,
    missing: today.missing,
    feed: today.feed,
    nextArriving: next[0]?.arriving ?? null,
    nextLeaving: next[0]?.leaving ?? null,
  };
}

/** «Εξοφλήθηκε» from the dashboard: same save as inside the booking, nothing else changes. */
export async function markPaid(id: string, paid: boolean) {
  const booking = (await getBookingDetail(id))?.booking;
  if (!booking) return null;
  return updateMoney({ id, priceMode: booking.priceMode, nightPrice: booking.nightPrice, totalPrice: booking.totalPrice, deposit: booking.deposit, paid });
}
