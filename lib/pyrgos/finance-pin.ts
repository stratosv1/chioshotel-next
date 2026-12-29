import "server-only";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getSql } from "./store";

// Second lock inside the staff area (owner, 2026-12-29): the day's work is open after the staff
// login, but revenue, statistics, expenses and payroll need a PIN. The owner sets the PIN on the
// page; only its hash is stored. The staff login in proxy.ts still guards everything.

const COOKIE = "staff_finance";
const OPEN_SECONDS = 60 * 60;
const MAX_TRIES = 5;
const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

export type PinState = { configured: boolean; unlocked: boolean; until: number | null };

let ready = false;
async function ensureTable() {
  if (ready) return;
  const sql = getSql();
  const rows = (await sql`select to_regclass('public.staff_finance_pin') as t`) as { t: string | null }[];
  if (!rows[0]?.t) {
    await sql`create table if not exists public.staff_finance_pin (
      id int primary key default 1 check (id = 1),
      pin_hash text not null,
      fails int not null default 0,
      last_try timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )`;
  }
  ready = true;
}

const hashPin = (pin: string, salt = randomBytes(16).toString("hex")) => `${salt}:${scryptSync(pin, salt, 32).toString("hex")}`;
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
// Signed with the stored hash, so changing the PIN closes every open session.
const sign = (until: number, pinHash: string) => createHmac("sha256", pinHash).update(`finance:${until}`).digest("hex");

async function storedHash() {
  await ensureTable();
  const rows = (await getSql()`select pin_hash from public.staff_finance_pin where id = 1`) as { pin_hash: string }[];
  return rows[0]?.pin_hash ?? null;
}

function openUntil(request: NextRequest, pinHash: string) {
  const [until, signature] = (request.cookies.get(COOKIE)?.value ?? "").split(".");
  const time = Number(until);
  return signature && Number.isInteger(time) && time > Date.now() && same(signature, sign(time, pinHash)) ? time : null;
}

export async function getPinState(request: NextRequest): Promise<PinState> {
  const pinHash = await storedHash();
  const until = pinHash ? openUntil(request, pinHash) : null;
  return { configured: Boolean(pinHash), unlocked: until !== null, until };
}

/** Null when the PIN has been entered; otherwise the answer to send back instead of the numbers. */
export async function financeLocked(request: NextRequest) {
  const text = "Χρειάζεται PIN. Άνοιξε ξανά τη σελίδα και γράψε το.";
  try {
    if ((await getPinState(request)).unlocked) return null;
    return NextResponse.json({ ok: false, locked: true, error: text, message: text }, { status: 403, headers });
  } catch (error) {
    // Never show numbers when the lock itself cannot be checked.
    console.error("[finance-pin] check failed", error);
    const failed = "Δεν μπόρεσα να ελέγξω το PIN. Δοκίμασε ξανά.";
    return NextResponse.json({ ok: false, error: failed, message: failed }, { status: 503, headers });
  }
}

function openedResponse(pinHash: string) {
  const until = Date.now() + OPEN_SECONDS * 1000;
  const response = NextResponse.json({ ok: true, configured: true, unlocked: true, until }, { headers });
  response.cookies.set(COOKIE, `${until}.${sign(until, pinHash)}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: OPEN_SECONDS });
  return response;
}

export function lockedResponse() {
  const response = NextResponse.json({ ok: true, configured: true, unlocked: false, until: null }, { headers });
  response.cookies.set(COOKIE, "", { httpOnly: true, sameSite: "strict", path: "/", maxAge: 0 });
  return response;
}

const refuse = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status, headers });

/** First PIN, or a new one while the numbers are open. */
export async function setPin(request: NextRequest, pin: string) {
  if (!/^\d{4,8}$/.test(pin)) return refuse("Το PIN θέλει 4 έως 8 ψηφία.", 400);
  const state = await getPinState(request);
  if (state.configured && !state.unlocked) return refuse("Γράψε πρώτα το PIN που ισχύει.", 403);
  const pinHash = hashPin(pin);
  const rows = state.configured
    ? await getSql()`update public.staff_finance_pin set pin_hash = ${pinHash}, fails = 0, updated_at = now() where id = 1 returning id`
    : await getSql()`insert into public.staff_finance_pin (id, pin_hash) values (1, ${pinHash}) on conflict (id) do nothing returning id`;
  return rows.length ? openedResponse(pinHash) : refuse("Έχει ήδη οριστεί PIN.", 409);
}

/** Every try is counted before it is checked: five wrong ones pause the lock for 15 minutes. */
export async function enterPin(pin: string) {
  await ensureTable();
  const rows = (await getSql()`
    update public.staff_finance_pin set
      fails = case when last_try < now() - interval '15 minutes' then 1 else fails + 1 end,
      last_try = case when fails >= ${MAX_TRIES} and last_try >= now() - interval '15 minutes' then last_try else now() end
    where id = 1 returning pin_hash, fails`) as { pin_hash: string; fails: number }[];
  const row = rows[0];
  if (!row) return refuse("Δεν έχει οριστεί PIN.", 409);
  if (row.fails > MAX_TRIES) return refuse("Πολλές λάθος προσπάθειες. Δοκίμασε ξανά σε 15 λεπτά.", 429);
  if (!same(hashPin(pin, row.pin_hash.split(":")[0]), row.pin_hash)) return refuse("Λάθος PIN.", 403);
  await getSql()`update public.staff_finance_pin set fails = 0 where id = 1`;
  return openedResponse(row.pin_hash);
}
