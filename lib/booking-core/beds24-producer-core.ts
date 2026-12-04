import { createHash } from "node:crypto";

// Pure core (no database, no secrets; testable with node). Server wrapper: beds24-producer.ts.
//
// Booking Core snapshot built straight from Beds24, without the Google Apps Script
// (owner, 2026-12-04: drop the Script station from Beds24 → Script → Vercel → Neon).
//
// A faithful port of the Apps Script «Voulamandis Wizard API» (apps-script/src):
// refreshSystem → applyBeds24ApiPrices_ → applyFixedPrices_ → getBookings_ →
// buildOccupiedMap_ / buildUnitsList_ → buildAvailabilityRows_ → buildBookingCoreRowsFromAvailability_.
// The output rows and fingerprint must equal the Script's, so the two can run side by side
// until the switch. The price CSV from Google Drive is not used any more (prices come only
// from the Beds24 API since 2026-10; the owner confirmed it is not needed).
//
// Beds24 knows room CATEGORIES (roomId) with UNITS inside (unitId), not room numbers 1–11.
// The room number exists only in UNITS below.

const API = "https://api.beds24.com/v2";
const PROPERTY_ID = "117813";
const CALENDAR_DAYS_BACK = 60;
const CALENDAR_DAYS_AHEAD = 540;

/** Categories priced from Beds24 (price1). */
const PRICED_ROOM_IDS = ["265595", "267788", "268803", "626129"];
/** Ground floor (626129) without its own daily price = First floor (267788) − €15. */
const DERIVED_PRICE_RULES: Record<string, { fromRoomId: string; offset: number }> = {
  "626129": { fromRoomId: "267788", offset: -15 },
};
/** Fixed price on every date (Apt 11). */
const FIXED_PRICES: Record<string, number> = { "345347": 90 };
/** Bookings with these statuses do not take the room. */
const IGNORED_BOOKING_STATUSES = ["cancelled", "inquiry"];

const ROOM_TYPE_NAMES: Record<string, string> = {
  "265595": "Apartment",
  "267788": "First Floor Double Room",
  "268803": "Economy Double Room",
  "626129": "Ground Floor Room",
  "345347": "Apt 11",
};

/** The one list of units: room number ↔ Beds24 category (roomId) + unit (unitId). */
export const UNITS = [
  { number: 1, roomId: "267788", unitId: "1" },
  { number: 2, roomId: "268803", unitId: "1" },
  { number: 3, roomId: "267788", unitId: "2" },
  { number: 4, roomId: "267788", unitId: "3" },
  { number: 5, roomId: "626129", unitId: "1" },
  { number: 6, roomId: "268803", unitId: "2" },
  { number: 7, roomId: "626129", unitId: "2" },
  { number: 8, roomId: "265595", unitId: "1" },
  { number: 9, roomId: "265595", unitId: "2" },
  { number: 10, roomId: "265595", unitId: "3" },
  { number: 11, roomId: "345347", unitId: "1" },
] as const;

export type CoreRow = {
  date: string;
  roomId: string;
  roomName: string;
  unitId: string;
  unitName: string;
  label: string;
  price: number | null;
  available: boolean;
  status: string;
  reason: string;
  bookingId: string;
};

export type ProducerResult = {
  rows: CoreRow[];
  fingerprint: string;
  window: { from: string; to: string };
  lastPricedDate: string;
  counts: { bookings: number; apiPriced: number; derivedPriced: number; noAvailDays: number; beds24Calls: number };
};

// ---------- dates (Europe/Athens calendar days, like the Script's time zone) ----------

export const athensToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Athens" }).format(new Date());

function addDays(day: string, n: number) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** The Script's parseIsoDate_: only a real yyyy-MM-dd. */
function isoDay(value: unknown): string | null {
  const m = String(value ?? "").trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12));
  return d.getUTCFullYear() === Number(m[1]) && d.getUTCMonth() === Number(m[2]) - 1 && d.getUTCDate() === Number(m[3]) ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

// ---------- Beds24 ----------

type Page = { data?: any[]; pages?: { nextPageExists?: boolean; nextPageLink?: string }; success?: boolean };

/** Swappable for tests (apps-script/test fakes). */
export type FetchLike = (url: string, init: { headers: Record<string, string>; cache: "no-store"; signal?: AbortSignal }) => Promise<{ status: number; text(): Promise<string> }>;
let fetchImpl: FetchLike = (url, init) => fetch(url, init);

async function beds24Get(url: string, token: string, label: string): Promise<Page | any[]> {
  const response = await fetchImpl(url, { headers: { accept: "application/json", token }, cache: "no-store", signal: AbortSignal.timeout(25_000) });
  const body = await response.text();
  if (response.status >= 300) throw new Error(`Beds24 API ${response.status} (${label}): ${body.slice(0, 300)}`);
  return JSON.parse(body);
}

const items = (parsed: any): any[] => (Array.isArray(parsed) ? parsed : Array.isArray(parsed?.data) ? parsed.data : []);
const nextPage = (parsed: any): string | null => (parsed?.pages?.nextPageExists && parsed?.pages?.nextPageLink ? parsed.pages.nextPageLink : null);

/** roomId → date → calendar range object (price1, numAvail…). */
async function fetchCalendar(token: string, roomIds: string[], startDate: string, endDate: string, calls: { n: number }) {
  let url: string | null =
    `${API}/inventory/rooms/calendar?` +
    roomIds.map((id) => `roomId=${encodeURIComponent(id)}`).join("&") +
    `&startDate=${startDate}&endDate=${endDate}&includePrices=true&includeNumAvail=true`;
  const result: Record<string, Record<string, any>> = {};
  let pages = 0;
  while (url) {
    if (++pages > 30) throw new Error("Πάρα πολλές σελίδες από το Beds24 calendar API");
    calls.n++;
    const parsed: any = await beds24Get(url, token, "calendar");
    if (parsed && parsed.success === false) throw new Error(`Beds24 calendar API: ${JSON.stringify(parsed).slice(0, 300)}`);
    for (const item of items(parsed)) {
      const roomId = String(item?.roomId || "");
      if (!roomId) continue;
      result[roomId] ??= {};
      for (const range of Array.isArray(item.calendar) ? item.calendar : []) {
        const from = isoDay(range.from || range.date);
        const to = isoDay(range.to || range.date);
        if (!from || !to) continue;
        for (let d = from; d <= to; d = addDays(d, 1)) result[roomId][d] = range;
      }
    }
    url = nextPage(parsed);
  }
  return result;
}

async function fetchBookings(token: string, fromDate: string, toDate: string, calls: { n: number }) {
  let url: string | null = `${API}/bookings?propertyId=${PROPERTY_ID}&departureFrom=${fromDate}&arrivalTo=${toDate}`;
  const all: any[] = [];
  let pages = 0;
  while (url) {
    if (++pages > 100) throw new Error("Πάρα πολλές σελίδες από το Beds24 bookings API");
    calls.n++;
    const parsed = await beds24Get(url, token, `bookings ${fromDate}..${toDate}`);
    all.push(...items(parsed));
    url = nextPage(parsed);
  }
  const seen = new Set<string>();
  return all.filter((b) => {
    const id = String(b && (b.id || b.bookId) ? b.id || b.bookId : "");
    if (!id || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

// ---------- the Script's logic ----------

/** The Script's safeSheetCell_ followed by the core reader's strip of a leading «'». */
function cell(value: unknown, maxLen = 1000): string {
  if (value === null || value === undefined) return "";
  let text = typeof value === "object" ? JSON.stringify(value) : String(value);
  if (text.length > maxLen) text = `${text.substring(0, maxLen)}... [TRUNCATED]`;
  return text.trim();
}

type Occ = { bookingId: string };

function buildOccupiedMap(bookings: any[]) {
  const map = new Map<string, Occ>();
  const unassigned: { roomId: string; nights: string[]; occ: Occ }[] = [];
  for (const b of bookings) {
    if (!b?.roomId || !b.arrival || !b.departure) continue;
    if (IGNORED_BOOKING_STATUSES.includes(String(b.status || "").toLowerCase())) continue;
    const arr = isoDay(b.arrival);
    const dep = isoDay(b.departure);
    if (!arr || !dep) continue;
    const occ = { bookingId: cell(b.id || b.bookId, 100) };
    const nights: string[] = [];
    for (let d = arr; d < dep; d = addDays(d, 1)) nights.push(d);
    // Booking without a unit (unitId 0/empty): placed afterwards in a free unit of the same category.
    if (!Number(b.unitId)) {
      unassigned.push({ roomId: String(b.roomId), nights, occ });
      continue;
    }
    for (const n of nights) map.set(`${n}|${b.roomId}|${b.unitId}`, occ);
  }
  for (const u of unassigned) placeUnassigned(map, u.roomId, u.nights, u.occ);
  return map;
}

function placeUnassigned(map: Map<string, Occ>, roomId: string, nights: string[], occ: Occ) {
  const unitIds = UNITS.filter((u) => u.roomId === roomId).map((u) => u.unitId as string);
  if (!unitIds.length) {
    console.warn(`[booking-core] booking ${occ.bookingId} without unit for unknown roomId ${roomId}`);
    return;
  }
  const isFree = (unitId: string, night: string) => !map.has(`${night}|${roomId}|${unitId}`);
  const whole = unitIds.find((unitId) => nights.every((n) => isFree(unitId, n)));
  for (const n of nights) {
    const unitId = whole || unitIds.find((id) => isFree(id, n));
    if (unitId) map.set(`${n}|${roomId}|${unitId}`, occ);
    else console.warn(`[booking-core] booking ${occ.bookingId}: no free unit of ${roomId} on ${n}`);
  }
}

function buildUnitsList(bookings: any[]) {
  const map = new Map<string, { roomId: string; roomName: string; unitId: string; unitName: string }>();
  for (const u of UNITS) map.set(`${u.roomId}|${u.unitId}`, { roomId: u.roomId, roomName: ROOM_TYPE_NAMES[u.roomId] || "", unitId: u.unitId, unitName: String(u.number) });
  for (const b of bookings) {
    if (!b?.roomId || !b.unitId) continue;
    const key = `${b.roomId}|${b.unitId}`;
    if (!map.has(key)) map.set(key, { roomId: String(b.roomId), roomName: ROOM_TYPE_NAMES[String(b.roomId)] || "", unitId: String(b.unitId), unitName: String(b.unitId) });
  }
  return [...map.values()].sort((a, b) => (Number(a.roomId) !== Number(b.roomId) ? Number(a.roomId) - Number(b.roomId) : Number(a.unitId) - Number(b.unitId)));
}

/** The Script's computeBookingCoreFingerprint_ (sha256 hex of the same JSON). */
export function fingerprintRows(rows: CoreRow[]) {
  const json = JSON.stringify(
    rows.map((row) => [row.date, row.roomId, row.roomName, row.unitId, row.unitName, row.label, row.price, row.available === true, row.status, row.reason, row.bookingId || ""]),
  );
  return createHash("sha256").update(json, "utf8").digest("hex");
}

/** Builds the full Booking Core snapshot from Beds24 (≈3–6 Beds24 calls). Throws instead of guessing. */
export async function buildSnapshotFromBeds24(token: string, options: { fetch?: FetchLike; today?: string } = {}): Promise<ProducerResult> {
  if (options.fetch) fetchImpl = options.fetch;
  const calls = { n: 0 };
  const today = options.today ?? athensToday();
  const startDate = today;
  const endDate = addDays(today, CALENDAR_DAYS_AHEAD);

  // 1. Prices (Beds24 price1; Ground floor derived; Apt 11 fixed)
  const roomIds = [...new Set([...PRICED_ROOM_IDS, ...Object.keys(DERIVED_PRICE_RULES), ...Object.values(DERIVED_PRICE_RULES).map((r) => r.fromRoomId)])].sort(
    (a, b) => Number(a) - Number(b),
  );
  const api = await fetchCalendar(token, roomIds, startDate, endDate, calls);
  const missing = roomIds.filter((id) => !api[id] || Object.keys(api[id]).length === 0);
  if (missing.length) throw new Error(`Beds24 API χωρίς δεδομένα για δωμάτια ${missing.join(", ")}`);

  const prices: Record<string, Record<string, number>> = {};
  const noAvail = new Set<string>();
  let apiPriced = 0;
  let derivedPriced = 0;
  for (const roomId of roomIds) {
    prices[roomId] ??= {};
    const rule = DERIVED_PRICE_RULES[roomId];
    for (const [date, day] of Object.entries(api[roomId])) {
      let price = Number(day?.price1) || 0;
      if (price > 0) apiPriced++;
      else if (rule) {
        const src = api[rule.fromRoomId]?.[date];
        const srcPrice = src ? Number(src.price1) || 0 : 0;
        if (srcPrice > 0) {
          price = round2(srcPrice + Number(rule.offset || 0));
          derivedPriced++;
        }
      }
      prices[roomId][date] = price > 0 ? price : 0;
      if (day?.numAvail !== undefined && day?.numAvail !== null && Number(day.numAvail) <= 0) noAvail.add(`${roomId}|${date}`);
    }
  }

  let lastPricedDate = "";
  for (const byDate of Object.values(prices)) for (const [date, price] of Object.entries(byDate)) if (Number(price) > 0 && date > lastPricedDate) lastPricedDate = date;
  if (!lastPricedDate) throw new Error("Δεν βρέθηκαν τιμές από το Beds24 API.");

  const priceDates = [...new Set(Object.values(prices).flatMap((byDate) => Object.keys(byDate)))].sort();
  for (const [roomId, fixed] of Object.entries(FIXED_PRICES)) {
    prices[roomId] ??= {};
    for (const date of priceDates) prices[roomId][date] = fixed;
  }

  // 2. Bookings
  const fromDate = addDays(today, -CALENDAR_DAYS_BACK);
  const bookings = await fetchBookings(token, fromDate, endDate, calls);

  // 3. Rows
  const occupied = buildOccupiedMap(bookings);
  const units = buildUnitsList(bookings);
  const dateSet = new Set(priceDates);
  for (let i = -CALENDAR_DAYS_BACK; i <= CALENDAR_DAYS_AHEAD; i++) dateSet.add(addDays(today, i));
  const dates = [...dateSet].sort();

  const rows: CoreRow[] = [];
  for (const u of units) {
    const roomId = cell(u.roomId, 100);
    const roomName = cell(u.roomName, 200);
    const unitId = cell(u.unitId, 100);
    const unitName = cell(u.unitName, 200);
    for (const date of dates) {
      const occ = occupied.get(`${date}|${u.roomId}|${u.unitId}`);
      const rawPrice = prices[u.roomId]?.[date] ? Number(prices[u.roomId][date]) : 0;
      const reason = occ ? "BOOKED" : !rawPrice || noAvail.has(`${u.roomId}|${date}`) ? "CLOSED" : "PRICE_OK";
      // Same conversion as the Script's core reader (text → number, ≤ 0 → null).
      const parsed = Number(String(rawPrice).replace(",", "."));
      const price = Number.isFinite(parsed) && parsed > 0 ? round2(parsed) : null;
      const available = reason === "PRICE_OK";
      if (available && price === null) throw new Error("Availability contains sellable rows without required reference prices");
      rows.push({
        date,
        roomId,
        roomName,
        unitId,
        unitName,
        label: `${roomName} / ${unitName}`,
        price,
        available,
        status: available ? String(price) : reason || "CLOSED",
        reason,
        bookingId: reason === "BOOKED" && occ ? occ.bookingId : "",
      });
    }
  }
  if (!rows.length) throw new Error("No canonical booking rows found");
  rows.sort((a, b) => (a.date !== b.date ? (a.date < b.date ? -1 : 1) : Number(a.roomId) !== Number(b.roomId) ? Number(a.roomId) - Number(b.roomId) : Number(a.unitId) - Number(b.unitId)));

  return {
    rows,
    fingerprint: fingerprintRows(rows),
    window: { from: dates[0], to: dates[dates.length - 1] },
    lastPricedDate,
    counts: { bookings: bookings.length, apiPriced, derivedPriced, noAvailDays: noAvail.size, beds24Calls: calls.n },
  };
}

// ---------- side-by-side check against the Script's push ----------

export type ShadowDiff = { key: string; field: string; script: unknown; site: unknown };

/** Compares the site's rows with the rows the Script just pushed (date|roomId|unitId). */
export function compareWithScript(scriptRows: any[], site: CoreRow[]) {
  const norm = (r: any) => ({
    price: r.price === null || r.price === undefined || r.price === "" ? null : Number(r.price),
    available: r.available === true || String(r.available).toLowerCase() === "true",
    reason: String(r.reason ?? "").toUpperCase(),
    bookingId: String(r.bookingId ?? ""),
    unitName: String(r.unitName ?? ""),
  });
  const ours = new Map(site.map((r) => [`${r.date}|${r.roomId}|${r.unitId}`, norm(r)]));
  const theirs = new Map(scriptRows.map((r) => [`${r.date}|${r.roomId}|${r.unitId}`, norm(r)]));
  const diffs: ShadowDiff[] = [];
  let onlyScript = 0;
  let onlySite = 0;
  for (const [key, s] of theirs) {
    const o = ours.get(key);
    if (!o) {
      onlyScript++;
      if (diffs.length < 15) diffs.push({ key, field: "row", script: "υπάρχει", site: "λείπει" });
      continue;
    }
    for (const field of ["price", "available", "reason", "bookingId", "unitName"] as const) {
      if (s[field] !== o[field]) {
        if (diffs.length < 15) diffs.push({ key, field, script: s[field], site: o[field] });
        else break;
      }
    }
  }
  for (const key of ours.keys()) if (!theirs.has(key)) onlySite++;
  let differing = 0;
  for (const [key, s] of theirs) {
    const o = ours.get(key);
    if (o && (s.price !== o.price || s.available !== o.available || s.reason !== o.reason || s.bookingId !== o.bookingId || s.unitName !== o.unitName)) differing++;
  }
  return { scriptRows: theirs.size, siteRows: ours.size, differing, onlyScript, onlySite, sample: diffs };
}
