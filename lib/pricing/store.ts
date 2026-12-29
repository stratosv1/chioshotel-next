import "server-only";
import { neon } from "@neondatabase/serverless";
import {
  buildProposals,
  categoryOfRoom,
  daysBetween,
  groupProposals,
  refreshBase,
  withoutAnswered,
  type Decision,
  type HistoryNight,
  type InventoryDay,
  type Limits,
  type PriceCategory,
} from "@/lib/pricing/engine";

// Price proposals for /staff/pricing (owner, 2026-12-30). Reads Booking Core and the staff season
// reports, writes only its own three tables. Nothing here talks to Beds24.

type Sql = ReturnType<typeof neon>;
let ready: Promise<void> | null = null;

/** Ground floor is missing on purpose: its price always follows First floor. */
export const LIMIT_CATEGORIES = ["economy", "first_floor", "apartment"] as const;
type LimitCategory = (typeof LIMIT_CATEGORIES)[number];
export type StaffLimits = Record<LimitCategory, { min: number; max: number }>;

export type StaffProposal = {
  id: number;
  category: PriceCategory;
  from: string;
  to: string;
  nights: number;
  current: number;
  proposed: number;
  reasons: string[];
  status: "pending" | "approved" | "rejected";
};

function getSql(): Sql {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) throw new Error("DATABASE_URL is not configured.");
  return neon(url);
}

async function ensureTables(sql: Sql) {
  if (!ready) {
    ready = (async () => {
      const rows = (await sql`select to_regclass('public.staff_price_proposals') as t`) as { t: string | null }[];
      if (rows[0]?.t) return;
      await sql`create table if not exists public.staff_price_limits (
        category text primary key,
        min_price int not null,
        max_price int not null,
        updated_at timestamptz not null default now()
      )`;
      await sql`create table if not exists public.staff_price_base (
        category text not null,
        stay_date date not null,
        price numeric not null,
        updated_at timestamptz not null default now(),
        primary key (category, stay_date)
      )`;
      await sql`create table if not exists public.staff_price_proposals (
        id bigserial primary key,
        category text not null,
        date_from date not null,
        date_to date not null,
        nights int not null,
        current_price numeric not null,
        proposed_price numeric not null,
        reasons text[] not null default '{}',
        status text not null default 'pending',
        created_at timestamptz not null default now(),
        decided_at timestamptz
      )`;
    })().catch((error) => {
      ready = null;
      throw error;
    });
  }
  await ready;
}

const athensToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Athens" }).format(new Date());

/** Validates the limits form; returns a Greek error message or the clean limits. */
export function parseLimits(body: any): StaffLimits | string {
  const out = {} as StaffLimits;
  for (const category of LIMIT_CATEGORIES) {
    const min = Math.round(Number(body?.[category]?.min));
    const max = Math.round(Number(body?.[category]?.max));
    if (!Number.isFinite(min) || !Number.isFinite(max) || min < 20 || max > 1000) return "Συμπλήρωσε όλα τα όρια, από 20 έως 1000 €.";
    if (min >= max) return "Η κατώτατη τιμή πρέπει να είναι μικρότερη από την ανώτατη.";
    out[category] = { min, max };
  }
  return out;
}

async function readLimits(sql: Sql): Promise<StaffLimits | null> {
  const rows = (await sql`select category, min_price, max_price from public.staff_price_limits`) as any[];
  const out = {} as StaffLimits;
  for (const category of LIMIT_CATEGORIES) {
    const row = rows.find((r) => r.category === category);
    if (!row) return null;
    out[category] = { min: Number(row.min_price), max: Number(row.max_price) };
  }
  return out;
}

export async function saveLimits(limits: StaffLimits) {
  const sql = getSql();
  await ensureTables(sql);
  await sql.transaction(
    LIMIT_CATEGORIES.map(
      (c) => sql`insert into public.staff_price_limits (category, min_price, max_price) values (${c}, ${limits[c].min}, ${limits[c].max})
        on conflict (category) do update set min_price = excluded.min_price, max_price = excluded.max_price, updated_at = now()`,
    ),
  );
}

/** One row per sold night, each stay's charges spread evenly over its own nights. */
async function readHistory(sql: Sql, beforeSeason: number): Promise<HistoryNight[]> {
  const rows = (await sql`
    select distinct on (report_year) raw_payload->'normalizedBookings' as list from public.staff_statistics_reports
    where is_current = true and report_year < ${beforeSeason} order by report_year, imported_at desc, id desc
  `) as any[];
  const nights: HistoryNight[] = [];
  for (const b of rows.flatMap((r) => (Array.isArray(r.list) ? r.list : []))) {
    const from = String(b.checkIn);
    const los = Math.round(daysBetween(from, String(b.checkOut)));
    const charges = Number(b.charges);
    if (!(los > 0) || !(charges > 0) || !categoryOfRoom(Number(b.unit))) continue;
    for (let i = 0; i < los; i += 1) {
      nights.push({
        date: new Date(Date.parse(`${from}T00:00:00Z`) + i * 86_400_000).toISOString().slice(0, 10),
        unit: Number(b.unit),
        channel: String(b.channel ?? ""),
        rate: charges / los,
        los,
        bookingId: String(b.bookingId),
      });
    }
  }
  return nights;
}

async function readInventory(sql: Sql, today: string): Promise<InventoryDay[]> {
  const rows = (await sql`
    select to_char(stay_date, 'YYYY-MM-DD') as day, room_number, available, base_price, source_status
    from booking_core.inventory where stay_date > ${today}::date and room_number <= 10 order by stay_date, room_number
  `) as any[];
  return rows.map((r) => ({
    date: r.day,
    room: Number(r.room_number),
    available: Boolean(r.available),
    price: r.base_price === null ? null : Number(r.base_price),
    status: r.source_status === "BOOKED" || r.source_status === "CLOSED" ? r.source_status : "OPEN",
  }));
}

async function readDecisions(sql: Sql, today: string): Promise<Decision[]> {
  const rows = (await sql`
    select category, to_char(date_from, 'YYYY-MM-DD') as f, to_char(date_to, 'YYYY-MM-DD') as t, proposed_price, status
    from public.staff_price_proposals where status in ('approved', 'rejected') and date_to >= ${today}::date order by decided_at desc, id desc
  `) as any[];
  return rows.map((r) => ({ category: r.category, from: r.f, to: r.t, proposed: Number(r.proposed_price), status: r.status }));
}

/** Rebuilds the open proposals. Answers the owner has already given stay as they are. */
export async function recomputeProposals(): Promise<{ pending: number } | null> {
  const sql = getSql();
  await ensureTables(sql);
  const limits = await readLimits(sql);
  if (!limits) return null;
  const today = athensToday();
  const [year, month] = today.split("-").map(Number);
  const [inventory, history, decisions, baseRows] = await Promise.all([
    readInventory(sql, today),
    readHistory(sql, month > 10 ? year + 1 : year),
    readDecisions(sql, today),
    sql`select category, to_char(stay_date, 'YYYY-MM-DD') as day, price from public.staff_price_base where stay_date > ${today}::date` as Promise<any[]>,
  ]);
  if (!inventory.length) throw new Error("Booking Core has no future nights.");

  const base = new Map<string, number>(baseRows.map((r) => [`${r.category}|${r.day}`, Number(r.price)]));
  const changedBase = refreshBase(inventory, base, decisions);
  for (const [key, price] of changedBase) base.set(key, price);

  const all: Limits = { ...limits, ground_floor: limits.first_floor };
  const proposals = buildProposals({ today, inventory, history, base, limits: all }).filter((p) => p.category !== "ground_floor");
  const ranges = groupProposals(withoutAnswered(proposals, decisions));

  const baseJson = JSON.stringify([...changedBase].map(([key, price]) => ({ category: key.split("|")[0], day: key.split("|")[1], price })));
  await sql.transaction([
    sql`insert into public.staff_price_base (category, stay_date, price)
      select x.category, x.day, x.price from jsonb_to_recordset(${baseJson}::jsonb) as x(category text, day date, price numeric)
      on conflict (category, stay_date) do update set price = excluded.price, updated_at = now()`,
    sql`delete from public.staff_price_proposals where status = 'pending'`,
    ...ranges.map(
      (r) => sql`insert into public.staff_price_proposals (category, date_from, date_to, nights, current_price, proposed_price, reasons)
        values (${r.category}, ${r.from}, ${r.to}, ${r.nights}, ${r.current}, ${r.proposed}, ${r.reasons})`,
    ),
  ]);
  return { pending: ranges.length };
}

/** Returns how many lines changed: fewer than asked means the list was rebuilt meanwhile. */
export async function decideProposals(ids: number[], status: StaffProposal["status"]) {
  const sql = getSql();
  await ensureTables(sql);
  const rows = (await sql`
    update public.staff_price_proposals set status = ${status}, decided_at = ${status === "pending" ? null : new Date().toISOString()}
    where id = any(${ids}::bigint[]) and status <> ${status} returning id
  `) as any[];
  return rows.length;
}

export async function pricingOverview() {
  const sql = getSql();
  await ensureTables(sql);
  const today = athensToday();
  const [limits, rows, synced] = await Promise.all([
    readLimits(sql),
    sql`select id, category, to_char(date_from, 'YYYY-MM-DD') as f, to_char(date_to, 'YYYY-MM-DD') as t, nights, current_price, proposed_price, reasons, status, created_at
      from public.staff_price_proposals where date_to > ${today}::date order by date_from, category, id` as Promise<any[]>,
    sql`select max(synced_at) as at from booking_core.inventory` as Promise<any[]>,
  ]);
  const proposals: StaffProposal[] = rows.map((r) => ({
    id: Number(r.id),
    category: r.category,
    from: r.f,
    to: r.t,
    nights: Number(r.nights),
    current: Number(r.current_price),
    proposed: Number(r.proposed_price),
    reasons: r.reasons ?? [],
    status: r.status,
  }));
  return { limits, proposals, syncedAt: synced[0]?.at ?? null };
}
