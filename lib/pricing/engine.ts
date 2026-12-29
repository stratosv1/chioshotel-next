// Weekly price proposals (owner, 2026-12-30). Pure functions: no database, no Beds24, no network.
// Price limits, base prices and stay history live in the database, never in this file (public repo).

export type PriceCategory = "economy" | "ground_floor" | "first_floor" | "apartment";
export const PRICE_CATEGORIES: PriceCategory[] = ["economy", "ground_floor", "first_floor", "apartment"];

/** Rooms per category, and the category each room belongs to. */
export const CATEGORY_ROOMS: Record<PriceCategory, number[]> = {
  economy: [2, 6],
  ground_floor: [5, 7],
  first_floor: [1, 3, 4],
  apartment: [8, 9, 10],
};
const TOTAL_ROOMS = 10;

/** Ground floor has no price of its own: it follows First floor (see beds24-producer-core.ts). */
export const GROUND_FLOOR_OFFSET = -15;

/** No single approval moves a price by more than this share of today's price (owner default). */
export const MAX_STEP = 0.1;
/** Prices are only lowered for dates this close: an empty date months away is normal. */
export const DISCOUNT_WINDOW_DAYS = 60;
const MIN_CHANGE_EUR = 3;
/** Direct stays this long are group blocks at agreed prices, so they say nothing about demand. */
const GROUP_NIGHTS = 10;
const CLIMATE_FEE = 2;

export type HistoryNight = { date: string; unit: number; channel: string; rate: number; los: number; bookingId: string };
export type InventoryDay = { date: string; room: number; available: boolean; price: number | null; status: string };
export type Limits = Record<PriceCategory, { min: number; max: number }>;
export type PriceEvent = { from: string; to: string; label: string; boost: number };

/** 2027 dates checked 2026-12-30. Easter (2 May) is already priced higher in the owner's own list. */
export const EVENTS: PriceEvent[] = [
  { from: "2027-05-14", to: "2027-05-19", label: "Κουρμπάν Μπαϊράμ στην Τουρκία", boost: 0.08 },
  { from: "2027-06-19", to: "2027-06-20", label: "τριήμερο Αγίου Πνεύματος", boost: 0.05 },
  { from: "2027-08-12", to: "2027-08-15", label: "Δεκαπενταύγουστος", boost: 0.05 },
];

export type Proposal = {
  date: string;
  category: PriceCategory;
  current: number;
  target: number;
  proposed: number;
  reasons: string[];
  booked: number;
  rooms: number;
};

const day = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000;
const isoOf = (n: number) => new Date(n * 86_400_000).toISOString().slice(0, 10);
export const daysBetween = (from: string, to: string) => day(to) - day(from);
const pct = (n: number) => `${Math.round(n * 100)}%`;

export function categoryOfRoom(room: number): PriceCategory | null {
  return PRICE_CATEGORIES.find((c) => CATEGORY_ROOMS[c].includes(room)) ?? null;
}

/** Stretches of the season with similar demand. Null outside the season. */
export function periodOf(date: string): string | null {
  const month = Number(date.slice(5, 7));
  const dom = Number(date.slice(8, 10));
  if (month < 4 || month > 10) return null;
  if (month === 7) return dom < 16 ? "07a" : "07b";
  if (month === 8) return dom <= 22 ? "08a" : "08b";
  return String(month).padStart(2, "0");
}

const median = (values: number[]) => {
  const s = [...values].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

/** Middle nightly price Booking.com guests paid, per category and period, when there are 5+ stays. */
export function paidPrices(history: HistoryNight[]) {
  const stays = new Map<string, Map<string, number>>();
  for (const night of history) {
    const category = categoryOfRoom(night.unit);
    const period = periodOf(night.date);
    if (!category || !period || night.channel !== "Booking.com") continue;
    const key = `${category}|${period}`;
    if (!stays.has(key)) stays.set(key, new Map());
    stays.get(key)!.set(night.bookingId, night.rate - CLIMATE_FEE);
  }
  const out = new Map<string, number>();
  for (const [key, rates] of stays) if (rates.size >= 5) out.set(key, Math.round(median([...rates.values()])));
  return out;
}

/**
 * Share of rooms sold in past years per stretch of the season, group blocks left out of both sides.
 * A stretch is missing when groups held the house most of the time, so there is nothing to learn.
 */
export function pastDemand(history: HistoryNight[]) {
  const nights = new Map<string, { retail: number; group: number }>();
  for (const night of history) {
    if (!categoryOfRoom(night.unit)) continue;
    const cell = nights.get(night.date) ?? { retail: 0, group: 0 };
    if (night.channel === "Απευθείας" && night.los >= GROUP_NIGHTS) cell.group += 1;
    else cell.retail += 1;
    nights.set(night.date, cell);
  }
  const totals = new Map<string, { sold: number; open: number; days: number; usable: number }>();
  for (const year of new Set([...nights.keys()].map((d) => d.slice(0, 4)))) {
    for (let n = day(`${year}-04-01`); n <= day(`${year}-09-30`); n += 1) {
      const date = isoOf(n);
      const period = periodOf(date)!;
      const cell = nights.get(date) ?? { retail: 0, group: 0 };
      const total = totals.get(period) ?? { sold: 0, open: 0, days: 0, usable: 0 };
      const free = Math.max(0, TOTAL_ROOMS - cell.group);
      total.days += 1;
      if (free >= 5) {
        total.usable += 1;
        total.open += free;
        total.sold += Math.min(free, cell.retail);
      }
      totals.set(period, total);
    }
  }
  const out = new Map<string, number>();
  for (const [period, t] of totals) if (t.usable >= t.days * 0.6) out.set(period, t.sold / t.open);
  return out;
}

export type EngineInput = {
  today: string;
  inventory: InventoryDay[];
  history: HistoryNight[];
  /** The owner's own list price per `category|date`, frozen at the first run so weekly steps do not compound. */
  base: Map<string, number>;
  limits: Limits;
  events?: PriceEvent[];
};

export function buildProposals(input: EngineInput): Proposal[] {
  const paid = paidPrices(input.history);
  const demandBy = pastDemand(input.history);
  const events = input.events ?? EVENTS;
  const byDate = new Map<string, InventoryDay[]>();
  for (const row of input.inventory) {
    if (!byDate.has(row.date)) byDate.set(row.date, []);
    byDate.get(row.date)!.push(row);
  }

  const out: Proposal[] = [];
  for (const [date, rows] of [...byDate].sort(([a], [b]) => a.localeCompare(b))) {
    const ahead = daysBetween(input.today, date);
    const period = periodOf(date);
    if (ahead < 1 || !period) continue;
    const houseBooked = rows.filter((r) => r.status === "BOOKED").length;
    const demand = demandBy.get(period) ?? null;
    const event = events.find((e) => date >= e.from && date <= e.to);

    const priced = (["economy", "first_floor", "apartment"] as const).flatMap((category) => {
      const own = rows.filter((r) => CATEGORY_ROOMS[category].includes(r.room));
      // First floor also carries the ground floor's price, so it stays open while either has a room.
      const sellable = category === "first_floor" ? rows.filter((r) => [...CATEGORY_ROOMS.first_floor, ...CATEGORY_ROOMS.ground_floor].includes(r.room)) : own;
      const current = own.find((r) => r.price !== null)?.price;
      if (current == null || !sellable.some((r) => r.available)) return [];
      const list = input.base.get(`${category}|${date}`) ?? current;
      const reasons: string[] = [];

      let anchor = list;
      const guestsPaid = paid.get(`${category}|${period}`);
      if (guestsPaid && guestsPaid > list) {
        anchor = guestsPaid;
        reasons.push(`οι πελάτες της Booking.com πλήρωναν ${guestsPaid} € την ίδια εποχή`);
      }

      let lift = 0;
      if (demand !== null && demand >= 0.75) {
        lift += demand >= 0.95 ? 0.1 : demand >= 0.85 ? 0.06 : 0.03;
        reasons.push(`τα δύο προηγούμενα χρόνια ήταν γεμάτο κατά ${pct(demand)}`);
      }
      if (event) {
        lift += event.boost;
        reasons.push(event.label);
      }

      const booked = own.filter((r) => r.status === "BOOKED").length;
      if (ahead > 30 && own.length - booked === 1 && booked > 0) {
        lift += 0.05;
        reasons.push("έμεινε ένα δωμάτιο στην κατηγορία");
      } else if (ahead > 30 && houseBooked >= 6) {
        lift += 0.05;
        reasons.push(`ήδη κλεισμένα ${houseBooked} από τα ${TOTAL_ROOMS}`);
      }

      if (ahead <= DISCOUNT_WINDOW_DAYS && houseBooked <= 3 && (demand === null || demand < 0.75)) {
        const cut = ahead <= 14 ? 0.15 : ahead <= 30 ? 0.1 : 0.05;
        anchor = list;
        lift = -cut;
        reasons.length = 0;
        reasons.push(`μένουν ${ahead} μέρες και είναι κλεισμένα μόνο ${houseBooked} από τα ${TOTAL_ROOMS}`);
      }

      const { min, max } = input.limits[category];
      const target = Math.round(Math.min(max, Math.max(min, anchor * (1 + lift))));
      const low = Math.ceil(current * (1 - MAX_STEP));
      const high = Math.floor(current * (1 + MAX_STEP));
      const proposed = Math.min(high, Math.max(low, target));
      const changed = Math.abs(proposed - current) >= MIN_CHANGE_EUR;
      return [{ date, category, current, target, proposed: changed ? proposed : current, reasons: changed ? reasons : [], booked, rooms: own.length } as Proposal];
    });
    out.push(...priced);

    const first = priced.find((p) => p.category === "first_floor");
    const ground = rows.filter((r) => CATEGORY_ROOMS.ground_floor.includes(r.room));
    if (first && ground.some((r) => r.available)) {
      out.push({
        ...first,
        category: "ground_floor",
        current: first.current + GROUND_FLOOR_OFFSET,
        target: first.target + GROUND_FLOOR_OFFSET,
        proposed: first.proposed + GROUND_FLOOR_OFFSET,
        reasons: first.proposed === first.current ? [] : ["ακολουθεί τον πρώτο όροφο, 15 € κάτω"],
        booked: ground.filter((r) => r.status === "BOOKED").length,
        rooms: ground.length,
      });
    }
  }
  return out;
}

export type ProposalRange = Omit<Proposal, "date" | "booked"> & { from: string; to: string; nights: number };

/**
 * Neighbouring dates with the same change become one line, so the owner approves ranges, not single nights.
 * A line only carries the reasons that hold for every night in it.
 */
export function groupProposals(proposals: Proposal[]): ProposalRange[] {
  const ranges: ProposalRange[] = [];
  for (const category of PRICE_CATEGORIES) {
    let open: ProposalRange | null = null;
    for (const p of proposals.filter((x) => x.category === category && x.proposed !== x.current)) {
      const shared = open ? open.reasons.filter((r) => p.reasons.includes(r)) : [];
      if (open && shared.length && daysBetween(open.to, p.date) === 1 && open.current === p.current && open.proposed === p.proposed) {
        open.to = p.date;
        open.nights += 1;
        open.reasons = shared;
      } else {
        open = { category, from: p.date, to: p.date, nights: 1, current: p.current, target: p.target, proposed: p.proposed, reasons: [...p.reasons], rooms: p.rooms };
        ranges.push(open);
      }
    }
  }
  return ranges;
}

export type Decision = { category: PriceCategory; from: string; to: string; proposed: number; status: "approved" | "rejected" };

/**
 * Drops what the owner has already answered: an approved price waits for Beds24 to show it, and a
 * rejected one comes back only when the new proposal differs by 3 € or more. `decisions` is newest first.
 */
export function withoutAnswered(proposals: Proposal[], decisions: Decision[]): Proposal[] {
  return proposals.filter((p) => {
    const last = decisions.find((d) => d.category === p.category && p.date >= d.from && p.date <= d.to);
    if (!last) return true;
    if (last.status === "approved") return p.current === last.proposed;
    return Math.abs(p.proposed - last.proposed) >= MIN_CHANGE_EUR;
  });
}

/**
 * The owner's own list price per night. It is frozen, except where today's price is neither the frozen
 * one nor an approved one: then the owner changed it in Beds24 and the new price is the list price.
 */
export function refreshBase(inventory: InventoryDay[], base: Map<string, number>, decisions: Decision[]) {
  const changed = new Map<string, number>();
  for (const row of inventory) {
    const category = categoryOfRoom(row.room);
    if (!category || category === "ground_floor" || row.price === null) continue;
    const key = `${category}|${row.date}`;
    if (changed.has(key)) continue;
    const known = base.get(key);
    const approved = decisions.some(
      (d) => d.status === "approved" && d.category === category && d.proposed === row.price && row.date >= d.from && row.date <= d.to,
    );
    if (known === undefined || (row.price !== known && !approved)) changed.set(key, row.price);
  }
  return changed;
}
