import "server-only";
import { neon } from "@neondatabase/serverless";
import { listLivePlanOffers } from "@/lib/pyrgos/plan-offers";
import {
  OFFER_CATEGORIES,
  upcomingMonths,
  type OfferCategory,
  type OfferRules,
  type PeriodKind,
  type PeriodOffer,
} from "@/lib/offers/offer-pricing";

// Weekend / weekday offers by month, created at /staff/offers (owner, 2026-12-02).
// They show on the deals pages and the AI Room Finder prices them in. Nothing here
// touches Beds24 (no prices, no availability).

type Sql = ReturnType<typeof neon>;
let ready: Promise<void> | null = null;

function getSql(): Sql {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) throw new Error("DATABASE_URL is not configured.");
  return neon(url);
}

async function ensureTable(sql: Sql) {
  if (!ready) {
    ready = (async () => {
      const rows = (await sql`select to_regclass('public.site_period_offers') as t`) as { t: string | null }[];
      if (rows[0]?.t) return;
      await sql`create table if not exists public.site_period_offers (
        id bigserial primary key,
        kind text not null,
        months text[] not null default '{}',
        categories text[] not null default '{}',
        discount int not null,
        active boolean not null default true,
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now()
      )`;
    })().catch((error) => {
      ready = null;
      throw error;
    });
  }
  await ready;
}

export function athensToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Athens" }).format(new Date());
}

function mapRow(row: any): PeriodOffer {
  return {
    id: Number(row.id),
    kind: row.kind === "weekdays" ? "weekdays" : "weekend",
    months: (Array.isArray(row.months) ? row.months : []).map(String).sort(),
    categories: (Array.isArray(row.categories) ? row.categories : []).filter((c: string) =>
      (OFFER_CATEGORIES as string[]).includes(c),
    ) as OfferCategory[],
    discount: Number(row.discount),
    active: Boolean(row.active),
  };
}

export type PeriodOfferInput = Omit<PeriodOffer, "id">;

/** Validates a staff form body; returns a Greek error message or the clean input. */
export function parsePeriodOffer(body: any): PeriodOfferInput | string {
  const kind: PeriodKind | null = body?.kind === "weekend" || body?.kind === "weekdays" ? body.kind : null;
  if (!kind) return "Διάλεξε «Σαββατοκύριακα» ή «Καθημερινές».";
  const months = [...new Set<string>((Array.isArray(body?.months) ? body.months : []).map(String))].filter((m) =>
    /^\d{4}-(0[1-9]|1[0-2])$/.test(m),
  ) as string[];
  if (!months.length) return "Διάλεξε τουλάχιστον έναν μήνα.";
  if (!upcomingMonths(months, athensToday()).length) return "Οι μήνες που διάλεξες έχουν περάσει.";
  const categories = [...new Set<string>((Array.isArray(body?.categories) ? body.categories : []).map(String))].filter((c) =>
    (OFFER_CATEGORIES as string[]).includes(c),
  ) as OfferCategory[];
  const discount = Math.round(Number(body?.discount));
  if (!Number.isFinite(discount) || discount < 1 || discount > 70) return "Η έκπτωση πρέπει να είναι 1–70%.";
  return { kind, months: months.sort(), categories, discount, active: body?.active !== false };
}

export async function listPeriodOffers(): Promise<PeriodOffer[]> {
  const sql = getSql();
  await ensureTable(sql);
  const rows = (await sql`select id, kind, months, categories, discount, active from public.site_period_offers order by id desc`) as any[];
  return rows.map(mapRow);
}

export async function savePeriodOffer(input: PeriodOfferInput, id?: number) {
  const sql = getSql();
  await ensureTable(sql);
  if (id) {
    await sql`update public.site_period_offers set kind = ${input.kind}, months = ${input.months}, categories = ${input.categories},
      discount = ${input.discount}, active = ${input.active}, updated_at = now() where id = ${id}`;
    return id;
  }
  const rows = (await sql`insert into public.site_period_offers (kind, months, categories, discount, active)
    values (${input.kind}, ${input.months}, ${input.categories}, ${input.discount}, ${input.active}) returning id`) as { id: string }[];
  return Number(rows[0].id);
}

export async function deletePeriodOffer(id: number) {
  const sql = getSql();
  await ensureTable(sql);
  await sql`delete from public.site_period_offers where id = ${id}`;
}

/** Active offers with at least one month not yet over, trimmed to those months. */
export async function listLivePeriodOffers(): Promise<PeriodOffer[]> {
  const today = athensToday();
  return (await listPeriodOffers())
    .filter((offer) => offer.active)
    .map((offer) => ({ ...offer, months: upcomingMonths(offer.months, today) }))
    .filter((offer) => offer.months.length > 0);
}

/**
 * Every offer that changes a price: weekend/weekday offers and the room offers from the plan.
 * Never throws: on any error the Room Finder keeps its normal prices.
 */
export async function loadOfferRules(): Promise<OfferRules> {
  const [period, rooms] = await Promise.all([
    listLivePeriodOffers().catch((error) => {
      console.error("Offers: period offers unavailable", error);
      return [] as PeriodOffer[];
    }),
    listLivePlanOffers().catch((error) => {
      console.error("Offers: plan offers unavailable", error);
      return [];
    }),
  ]);
  return {
    period,
    rooms: rooms.map((offer) => ({ room: offer.room, from: offer.from, to: offer.to, discount: offer.discount })),
  };
}
