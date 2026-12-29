import "server-only";
import { COMMISSION_RATE, REVENUE_STATUSES, ensureBookingsTable, type PyrgosChannel } from "./bookings";
import { ensureLedgerTables } from "./ledger";
import {
  FIRST_LIVE_SEASON,
  REPORT_SEASON,
  athensDay,
  commissionOf,
  countedNights,
  currentSeasonFor,
  onTheBooks,
  reportStays,
} from "./stats";
import { SEASON_NOTE, countFrom, countTo } from "./season";
import { ensurePyrgosTables, getSql } from "./store";

// «Από πού βγαίνει» (owner, 2026-12-25): a click on any money figure lists every record behind
// it, so he can check the quality of the data. Read-only. The filters here must stay the same as
// in today.ts / stats.ts / bookingsSummary(); the dialog compares the sum with the figure on screen.

export type BreakdownLine = {
  key: string;
  bookingId: string | null;
  name: string;
  room: number | null;
  checkin: string;
  checkout: string;
  nights: number;
  /** Nights that count here (statistics count per night); null = the whole booking counts. */
  counted: number | null;
  channel: string;
  bookedAt: string | null;
  gross: number;
  commission: number;
  net: number;
  /** How the amount was formed, in plain words. */
  how: string;
  flags: string[];
};
export type BreakdownGroup = { label: string; note: string; lines: BreakdownLine[] };
export type Breakdown = {
  title: string;
  metric: "net" | "gross" | "adr";
  value: number;
  /** Allowed rounding distance between `value` and the figure on screen. */
  tolerance: number;
  gross: number;
  commission: number;
  net: number;
  nights: number;
  hasCommission: boolean;
  rules: string[];
  lines: BreakdownLine[];
  excluded: BreakdownGroup[];
};

type Row = {
  bookingId: string;
  status: string;
  name: string;
  room: number | null;
  checkin: string;
  checkout: string;
  nights: number;
  price: number | null;
  commission: number | null;
  channel: string;
  bookedAt: string | null;
  cancelledAt: string | null;
  priceSource: string | null;
};

const euro = (n: number) => `${n.toLocaleString("el-GR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
const cents = (n: number) => Math.round(n * 100) / 100;
const sum = (list: number[]) => list.reduce((total, n) => total + n, 0);
const counts = (status: string) => (REVENUE_STATUSES as readonly string[]).includes(status);

const EXCLUDED: Record<string, string> = {
  cancelled: "Ακυρωμένες",
  request: "Αιτήματα",
  inquiry: "Ερωτήματα",
  test: "Δοκιμαστικές στο Beds24",
};
const PRICE_SOURCE: Record<string, string> = {
  owner: "τιμή που όρισες εσύ",
  pyrgos: "τιμή από τον Πύργο",
  beds24_api: "τιμή από το Beds24",
  beds24_bookings: "τιμή από το Beds24",
};

/** Bookings by check-in inside [from, to), or (overlap) with any night inside it. All statuses. */
async function readRows(from: string, to: string, overlap = false): Promise<Row[]> {
  await ensureBookingsTable();
  const rows = (await getSql()`
    select booking_id, status, first_name, last_name, room_number, nights, price, commission, channel, price_source,
      to_char(checkin, 'YYYY-MM-DD') as checkin, to_char(checkout, 'YYYY-MM-DD') as checkout,
      to_char(booked_at at time zone 'Europe/Athens', 'YYYY-MM-DD') as booked_at,
      to_char(cancelled_at at time zone 'Europe/Athens', 'YYYY-MM-DD') as cancelled_at
    from public.pyrgos_bookings
    where checkin < ${to}::date
      and case when ${overlap}::boolean then checkout > ${from}::date else checkin >= ${from}::date end
    order by checkin, room_number, booking_id
  `) as any[];
  return rows.map((row) => ({
    bookingId: String(row.booking_id),
    status: String(row.status),
    name: `${row.first_name ?? ""} ${row.last_name ?? ""}`.trim(),
    room: row.room_number === null ? null : Number(row.room_number),
    checkin: row.checkin,
    checkout: row.checkout,
    nights: Number(row.nights),
    price: row.price === null ? null : Number(row.price),
    commission: row.commission === null ? null : Number(row.commission),
    channel: String(row.channel),
    bookedAt: row.booked_at ?? null,
    cancelledAt: row.status === "cancelled" ? (row.cancelled_at ?? "unknown") : null,
    priceSource: row.price_source ?? null,
  }));
}

function toLine(row: Row, counted: number | null = null): BreakdownLine {
  const share = counted === null || row.nights <= 0 ? 1 : counted / row.nights;
  const price = row.price ?? 0;
  const commission = commissionOf(row);
  const flags: string[] = [];
  if (!price) flags.push("Χωρίς τιμή, μετράει 0 €");
  if (/\btest\b|dokimi|δοκιμ|voulamandis|βουλαμανδ/i.test(row.name)) flags.push("Μήπως είναι δοκιμή;");
  if (row.room === null) flags.push("Χωρίς δωμάτιο");
  const agreed = COMMISSION_RATE[row.channel as PyrgosChannel] ?? 0;
  if (price && row.commission !== null && Math.abs(row.commission / price - agreed) > 0.02) {
    flags.push(`Προμήθεια ${Math.round((row.commission / price) * 100)}% αντί για ${Math.round(agreed * 100)}%`);
  }
  const how = [
    price && row.nights > 0 ? `${euro(price)} για ${row.nights} ${row.nights === 1 ? "βράδυ" : "βράδια"}` : "",
    PRICE_SOURCE[row.priceSource ?? ""] ?? "",
    commission ? (row.commission !== null ? "προμήθεια από το Beds24" : `προμήθεια με υπολογισμό ${Math.round(agreed * 100)}%`) : "",
  ];
  return {
    key: row.bookingId,
    bookingId: row.bookingId,
    name: row.name || "Χωρίς όνομα",
    room: row.room,
    checkin: row.checkin,
    checkout: row.checkout,
    nights: row.nights,
    counted: counted === row.nights ? null : counted,
    channel: row.channel,
    bookedAt: row.bookedAt,
    gross: price * share,
    commission: commission * share,
    net: (price - commission) * share,
    how: how.filter(Boolean).join(" · "),
    flags,
  };
}

/** Two counted bookings in the same room on the same nights: one of them is probably wrong. */
function flagOverlaps(lines: BreakdownLine[]) {
  const byRoom = new Map<number, BreakdownLine[]>();
  for (const line of lines) if (line.room !== null) byRoom.set(line.room, [...(byRoom.get(line.room) ?? []), line]);
  for (const list of byRoom.values()) {
    for (const a of list) {
      const other = list.find((b) => b !== a && b.checkin < a.checkout && a.checkin < b.checkout);
      if (other) a.flags.push(`Ίδιο δωμάτιο και μέρες με: ${other.name}`);
    }
  }
}

function excludedGroups(rows: Row[]): BreakdownGroup[] {
  const groups = new Map<string, BreakdownGroup>();
  for (const row of rows) {
    const label = counts(row.status) ? "Χωρίς δωμάτιο" : (EXCLUDED[row.status] ?? `Κατάσταση «${row.status}»`);
    const group = groups.get(label) ?? { label, note: "", lines: [] };
    group.lines.push({ ...toLine(row), flags: [] });
    groups.set(label, group);
  }
  return [...groups.values()];
}

function finish(
  base: Pick<Breakdown, "title" | "metric" | "rules" | "excluded"> & { tolerance?: number; hasCommission?: boolean },
  lines: BreakdownLine[],
): Breakdown {
  const gross = sum(lines.map((l) => l.gross));
  const net = sum(lines.map((l) => l.net));
  const pricedNights = sum(lines.filter((l) => l.gross > 0).map((l) => l.counted ?? l.nights));
  const value = base.metric === "net" ? net : base.metric === "gross" ? gross : pricedNights ? gross / pricedNights : 0;
  return {
    ...base,
    tolerance: base.tolerance ?? 0.51,
    hasCommission: base.hasCommission ?? true,
    value: cents(value),
    gross: cents(gross),
    net: cents(net),
    commission: cents(gross - net),
    nights: base.metric === "adr" ? pricedNights : sum(lines.map((l) => l.counted ?? l.nights)),
    lines: lines.map((l) => ({ ...l, gross: cents(l.gross), commission: cents(l.commission), net: cents(l.net) })),
  };
}

const RULE_STATUS = "Μετράνε οι κρατήσεις Confirmed, New και Black. Όχι ακυρώσεις και αιτήματα.";
const RULE_NET = "Καθαρά = τιμή κράτησης μείον προμήθεια. Αν το Beds24 δεν δίνει προμήθεια: Booking 15%, Expedia 20%.";
const RULE_EXTRAS = "Οι έξτρα χρεώσεις του Πύργου (πρωινά, μαρμελάδες, κλιματικό τέλος) δεν προστίθενται εδώ.";

async function byCheckin(title: string, period: string, from: string, to: string, metric: "net" | "gross") {
  const rows = await readRows(from, to);
  const lines = rows.filter((row) => counts(row.status)).map((row) => toLine(row));
  flagOverlaps(lines);
  return finish(
    {
      title,
      metric,
      rules: [`${period} Κάθε κράτηση μετράει ολόκληρη στη μέρα άφιξης.`, RULE_STATUS, RULE_NET, RULE_EXTRAS],
      excluded: excludedGroups(rows.filter((row) => !counts(row.status))),
    },
    lines,
  );
}

async function upsells(kind: "breakfast" | "marmalade", season: number) {
  await Promise.all([ensureBookingsTable(), ensureLedgerTables(), ensurePyrgosTables()]);
  const from = countFrom(season);
  const to = countTo(season);
  const [rows, charges, ticked] = await Promise.all([
    readRows(from, to),
    // Same words as the boxes in today.ts: breakfast first, everything else that matches is marmalade.
    getSql()`
      select c.id, c.booking_id, c.description, c.qty, c.unit_price, c.beds24,
        to_char(c.created_at at time zone 'Europe/Athens', 'YYYY-MM-DD') as at,
        case when c.description ~* '(πρωιν|Πρωιν|ΠΡΩΙΝ|breakfast)' then 'breakfast' else 'marmalade' end as kind
      from public.pyrgos_booking_charges c
      join public.pyrgos_bookings b on b.booking_id = c.booking_id
      where c.deleted_at is null and b.checkin >= ${from}::date and b.checkin < ${to}::date
        and c.description ~* '(πρωιν|Πρωιν|ΠΡΩΙΝ|breakfast|μαρμελ|Μαρμελ|ΜΑΡΜΕΛ|marmalade)'
      order by b.checkin, c.created_at` as Promise<any[]>,
    getSql()`
      select e.booking_id from public.pyrgos_booking_extras e
      join public.pyrgos_bookings b on b.booking_id = e.booking_id
      where e.breakfast and b.checkin >= ${from}::date and b.checkin < ${to}::date` as Promise<any[]>,
  ]);
  const byId = new Map(rows.map((row) => [row.bookingId, row]));
  const mine = charges.filter((charge) => charge.kind === kind);
  const line = (charge: any): BreakdownLine => {
    const row = byId.get(String(charge.booking_id))!;
    const amount = Number(charge.qty) * Number(charge.unit_price);
    return {
      ...toLine(row),
      key: `c${charge.id}`,
      gross: amount,
      commission: 0,
      net: amount,
      bookedAt: null,
      how: `${charge.description} · ${Number(charge.qty)} × ${euro(Number(charge.unit_price))}`,
      flags: charge.beds24 === "failed" ? ["Δεν γράφτηκε στο Beds24"] : [],
    };
  };
  const known = mine.filter((charge) => byId.has(String(charge.booking_id)));
  const isCounted = (charge: any) => counts(byId.get(String(charge.booking_id))!.status);
  const off = known.filter((charge) => !isCounted(charge)).map(line);
  const excluded: BreakdownGroup[] = off.length ? [{ label: "Χρεώσεις σε κρατήσεις που δεν μετράνε", note: "Ακυρώσεις ή αιτήματα.", lines: off }] : [];
  if (kind === "breakfast") {
    const charged = new Set(mine.map((charge) => String(charge.booking_id)));
    const missing = ticked
      .map((row) => byId.get(String(row.booking_id)))
      .filter((row): row is Row => Boolean(row && counts(row.status) && !charged.has(row.bookingId)));
    if (missing.length) {
      excluded.unshift({
        label: "Έχουν τσεκαρισμένο πρωινό αλλά καμία χρέωση",
        note: "Δεν μετράνε στο ποσό. Αν το πρωινό είναι μέσα στην τιμή δωματίου, είναι σωστό. Αλλιώς λείπει η χρέωση.",
        lines: missing.map((row) => ({ ...toLine(row), gross: 0, commission: 0, net: 0, how: "", flags: [] })),
      });
    }
  }
  return finish(
    {
      title: `${kind === "breakfast" ? "☕ Πρωινά" : "🍊 Μαρμελάδες"} σεζόν 04–10/${season}`,
      metric: "gross",
      hasCommission: false,
      rules: [
        `Οι χρεώσεις που γράφτηκαν στις κρατήσεις του Πύργου, με άφιξη στη σεζόν 1/4 έως 31/10/${season}. ${SEASON_NOTE}`,
        "Ποσό = ποσότητα × τιμή. Χρεώσεις που διαγράφηκαν δεν μετράνε.",
      ],
      excluded,
    },
    known.filter(isCounted).map(line),
  );
}

const MONTHS = ["", "Ιανουάριος", "Φεβρουάριος", "Μάρτιος", "Απρίλιος", "Μάιος", "Ιούνιος", "Ιούλιος", "Αύγουστος", "Σεπτέμβριος", "Οκτώβριος", "Νοέμβριος", "Δεκέμβριος"];

type StatsFilter = { season: number; month?: number; room?: number; channel?: string; metric: "gross" | "adr"; asOf?: string; title?: string };

async function stats({ season, month, room, channel, metric, asOf, title }: StatsFilter) {
  const report = season === REPORT_SEASON;
  const all: Row[] = report
    ? (await reportStays(season)).map((stay, i) => ({
        ...stay,
        bookingId: stay.bookingId ?? `r${i}`,
        status: "confirmed",
        name: stay.bookingId ? `Κράτηση ${stay.bookingId}` : "Χωρίς όνομα",
        cancelledAt: null,
        priceSource: null,
      }))
    : season >= FIRST_LIVE_SEASON
      ? await readRows(countFrom(season), countTo(season), true)
      : [];
  const inScope = all
    .filter((row) => (!room || row.room === room) && (!channel || row.channel === channel))
    .map((row) => ({ row, nights: countedNights(row, season, month) }))
    .filter((item) => item.nights > 0);
  const isCounted = (row: Row) =>
    row.room !== null && (asOf ? (counts(row.status) || row.status === "cancelled") && onTheBooks(row, asOf) : counts(row.status));
  const lines = inScope.filter((item) => isCounted(item.row)).map((item) => {
    const line = toLine(item.row, item.nights);
    if (asOf && item.row.cancelledAt) line.flags.push("Ακυρώθηκε αργότερα");
    // The report has no names, so a line cannot open a booking of the plan.
    return report ? { ...line, bookingId: null } : line;
  });
  flagOverlaps(lines);
  const scope = [month ? MONTHS[month] : "", room ? (room === 11 ? "Apt 11" : `Δωμάτιο ${room}`) : "", channel ?? ""].filter(Boolean).join(" · ");
  return finish(
    {
      title: title ?? `${metric === "adr" ? "Μέση τιμή / νύχτα" : "Μικτά έσοδα"} ${season}${scope ? ` · ${scope}` : ""}`,
      metric,
      // The season totals on screen add up months that are already rounded to the euro.
      tolerance: month || room || channel || metric === "adr" ? 0.51 : 4.5,
      rules: [
        `Σεζόν 1/4 έως 31/10/${season}. ${SEASON_NOTE} Μετράει κάθε βράδυ μέσα στο διάστημα: τιμή κράτησης ÷ βράδια × βράδια που πέφτουν εδώ.`,
        ...(metric === "adr" ? ["Μέση τιμή = μικτά ÷ βράδια, μόνο για κρατήσεις με τιμή."] : []),
        asOf
          ? `Όσες κρατήσεις υπήρχαν στις ${asOf.split("-").reverse().join("/")}. Μετράνε και όσες ακυρώθηκαν αργότερα.`
          : report
            ? "Από το τελευταίο report πληρωμών του Beds24 για το 2025, που δεν έχει ονόματα πελατών."
            : RULE_STATUS,
        ...(report ? [] : [RULE_NET, RULE_EXTRAS]),
      ],
      excluded: asOf ? [] : excludedGroups(inScope.filter((item) => !isCounted(item.row)).map((item) => item.row)),
    },
    lines,
  );
}

const nextMonth = (month: string) => {
  const [year, m] = month.split("-").map(Number);
  return new Date(Date.UTC(year, m, 1)).toISOString().slice(0, 10);
};

/** Null when the parameters do not describe a known figure. */
export async function getBreakdown(params: URLSearchParams): Promise<Breakdown | null> {
  const box = params.get("box");
  const day = params.get("day") ?? "";
  const number = (key: string, min: number, max: number) => {
    const n = Number(params.get(key));
    return Number.isInteger(n) && n >= min && n <= max ? n : undefined;
  };

  if (box === "month" || box === "season" || box === "ahead" || box === "breakfast" || box === "marmalade") {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(`${day}T12:00:00Z`))) return null;
    const season = currentSeasonFor(day);
    if (box === "breakfast" || box === "marmalade") return upsells(box, season);
    if (box === "month") {
      const month = day.slice(0, 7);
      const name = `${MONTHS[Number(month.slice(5))]} ${month.slice(0, 4)}`;
      return byCheckin(`Έσοδα · ${name}`, `Αφίξεις μέσα στον μήνα (${name}).`, `${month}-01`, nextMonth(month), "net");
    }
    if (box === "season") {
      return byCheckin(`Έσοδα σεζόν 04–10/${season}`, `Αφίξεις από 1/4 έως 31/10/${season}. ${SEASON_NOTE}`, countFrom(season), countTo(season), "net");
    }
    const label = day.split("-").reverse().join("/");
    return byCheckin(`Έσοδα από ${label} και μετά`, `Αφίξεις από ${label} και μετά.`, day, "2100-01-01", "net");
  }

  if (box === "year") {
    const year = number("year", 2000, 2099);
    if (!year) return null;
    const metric = params.get("metric") === "gross" ? "gross" : "net";
    return byCheckin(`${metric === "gross" ? "Μικτά" : "Καθαρά"} έτους ${year}`, `Αφίξεις μέσα στο ${year}, όλοι οι μήνες.`, `${year}-01-01`, `${year + 1}-01-01`, metric);
  }

  const season = number("season", REPORT_SEASON, 2099);
  if (!season) return null;
  if (box === "stats") {
    return stats({
      season,
      month: number("month", 4, 10),
      room: number("room", 1, 11),
      channel: params.get("channel") || undefined,
      metric: params.get("metric") === "adr" ? "adr" : "gross",
    });
  }
  if (box === "pace") {
    const today = athensDay();
    const last = params.get("when") === "last";
    const target = last ? season - 1 : season;
    const asOf = last ? `${Number(today.slice(0, 4)) - 1}${today.slice(4)}` : today;
    return stats({ season: target, metric: "gross", asOf, title: `Έσοδα σεζόν ${target}, όπως ήταν στις ${asOf.split("-").reverse().join("/")}` });
  }
  return null;
}
