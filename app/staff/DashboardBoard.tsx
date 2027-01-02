"use client";

import { BedDouble, CalendarCheck, Citrus, Coffee, DoorOpen, Euro, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { DashboardDay, LeavingStay, MoneyBox, MoneyBoxes, Source, SourcedStay } from "@/lib/pyrgos/dashboard";
import type { DashboardNumbers, RoomType, Seller, Triple } from "@/lib/pyrgos/dashboard-numbers";
import { SEASON_NOTE } from "@/lib/pyrgos/season";
import type { TodayStay } from "@/lib/pyrgos/today";
import FinanceGate from "./FinanceGate";
import BreakdownButton from "./pyrgos/BreakdownButton";
import { FeedCard, HoldsCard, MissingCard, RemindersCard } from "./pyrgos/DayNotes";
import ExtrasEditor from "./pyrgos/ExtrasEditor";
import HistoryCard from "./pyrgos/HistoryCard";
import OpenTasksCard from "./pyrgos/OpenTasksCard";
import StatsCard from "./pyrgos/StatsCard";
import { useBeds24Sync } from "./pyrgos/useBeds24Sync";
import SocialCard from "./social/SocialCard";

// Owner dashboard (owner, 2026-12-29). Order of importance: today's departures (paid or not),
// arrivals and beds, then the run rate against the same date last year, then the season's detail.

const THIS_YEAR = "#5b3a29";
const LAST_YEAR = "#d8bf9c";
const OLDER_YEAR = "#2f7fb0";
const SELLER_COLOR: Record<Seller, string> = { Booking: "#2f7fb0", Expedia: "#e0a100", Private: "#7a4fa3", Ανδρέας: "#c4552d" };
const SOURCE_COLOR: Record<Source, string> = { ...SELLER_COLOR, Airbnb: "#2b2118" };
const TYPE_LABEL: Record<RoomType, string> = { economy: "Economy", first_floor: "1ος όροφος", ground_floor: "Ισόγειο", apartment: "Διαμερίσματα", apt11: "Apt 11" };
const MONTHS: Record<number, string> = { 4: "Απρ", 5: "Μάι", 6: "Ιούν", 7: "Ιούλ", 8: "Αύγ", 9: "Σεπ", 10: "Οκτ" };

const TOP_COUNTRIES = 6;
const ROOMS = 11;

const athensToday = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Athens" }).format(new Date());
const shiftDay = (day: string, n: number) => new Date(Date.parse(`${day}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const formatDay = (day: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("el-GR", { ...options, timeZone: "UTC" }).format(new Date(`${day}T12:00:00Z`));
const longDay = (day: string) => formatDay(day, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const shortDay = (day: string) => formatDay(day, { day: "numeric", month: "short", year: "numeric" });
const int = (n: number) => new Intl.NumberFormat("el-GR").format(n);
const euro = (n: number, digits = 0) => new Intl.NumberFormat("el-GR", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: digits }).format(n);
const percent = (n: number | null) => (n === null ? "—" : `${Math.round(n * 100)}%`);
const oneDecimal = (n: number | null) => (n === null ? "—" : new Intl.NumberFormat("el-GR", { maximumFractionDigits: 1 }).format(n));
const roomName = (room: number) => (room === 11 ? "Apt 11" : room >= 8 ? `Διαμ. ${room}` : `Δωμ. ${room}`);
const people = (stay: TodayStay) => (stay.people === null ? "άτομα;" : `${stay.people} ${stay.people === 1 ? "άτομο" : "άτομα"}`);
const countryName = (code: string | null) => {
  if (!code) return "Άγνωστη";
  try {
    return new Intl.DisplayNames(["el"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};

const card = "rounded-2xl border border-[#eadfce] bg-white p-3 shadow-[0_1px_4px_rgba(91,58,41,0.08)]";
const heading = "text-[15px] font-black text-[#2b2118]";
const muted = "text-xs text-[#6d5d4e]";
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5b3a29]";

/** Beds of the day's arrivals, e.g. «2 διπλά · 3 μονά · 1 κούνια». */
function bedTotals(stays: TodayStay[]) {
  const total = { doubles: 0, singles: 0, cots: 0, rollaways: 0, unknown: 0 };
  for (const stay of stays) {
    if (stay.bedSetup === "double") total.doubles += 1;
    else if (stay.bedSetup === "twin") total.singles += 2;
    else if (stay.bedSetup === "double_single") (total.doubles += 1), (total.singles += 1);
    else if (stay.bedSetup === "double_two_singles") (total.doubles += 1), (total.singles += 2);
    else total.unknown += 1;
    if (stay.cot) total.cots += 1;
    if (stay.rollaway) total.rollaways += 1;
  }
  return [
    total.doubles && `${total.doubles} ${total.doubles === 1 ? "διπλό" : "διπλά"}`,
    total.singles && `${total.singles} ${total.singles === 1 ? "μονό" : "μονά"}`,
    total.cots && `${total.cots} ${total.cots === 1 ? "κούνια" : "κούνιες"}`,
    total.rollaways && `${total.rollaways} ${total.rollaways === 1 ? "ράντζο" : "ράντζα"}`,
    total.unknown && `${total.unknown} χωρίς στοιχεία`,
  ].filter(Boolean) as string[];
}

export default function DashboardBoard() {
  const [day, setDay] = useState(athensToday);
  const [today, setToday] = useState<DashboardDay | null>(null);
  const [dayError, setDayError] = useState("");
  const [version, setVersion] = useState(0);
  const [tonightOpen, setTonightOpen] = useState(false);
  const [bedsOf, setBedsOf] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [justPaid, setJustPaid] = useState<string | null>(null);
  const wanted = useRef(day);

  const loadDay = useCallback(async (target: string) => {
    wanted.current = target;
    const json = await fetch(`/api/staff/dashboard/?day=${target}`, { cache: "no-store" }).then((r) => r.json()).catch(() => null);
    if (wanted.current !== target) return;
    if (json?.ok) setToday(json.data);
    setDayError(json?.ok ? "" : json?.error || "Δεν φόρτωσε η ημέρα.");
  }, []);

  useEffect(() => void loadDay(day), [day, loadDay]);
  const { info, syncNow } = useBeds24Sync(() => {
    loadDay(wanted.current);
    setVersion((n) => n + 1);
  });

  async function togglePaid(stay: LeavingStay, paid: boolean) {
    setSaving(stay.bookingId);
    setNotice("");
    const json = await fetch("/api/staff/dashboard/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "paid", bookingId: stay.bookingId, paid }),
    }).then((r) => r.json()).catch(() => null);
    if (!json?.ok) setNotice(json?.error || "Η πληρωμή δεν αποθηκεύτηκε.");
    else if (json.beds24 !== "ok") setNotice("Αποθηκεύτηκε εδώ, αλλά όχι στο Beds24.");
    if (json?.ok) setJustPaid(paid ? stay.bookingId : null);
    await loadDay(wanted.current);
    setSaving(null);
  }

  const data = today?.day === day ? today : null;
  const isToday = day === athensToday();

  return (
    <main className="min-h-screen space-y-3 bg-[#f7f1e7] p-3 text-[#2b2118] sm:p-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black tracking-tight">{isToday ? "Σήμερα" : "Ημέρα"}</h1>
          <p className="text-sm text-[#6d5d4e]">{longDay(day)}</p>
        </div>
        {data && (
          <button type="button" aria-expanded={tonightOpen} aria-controls="tonight" onClick={() => setTonightOpen((open) => !open)} className={`min-h-11 rounded-2xl border border-[#eadfce] bg-white px-4 text-sm font-bold text-[#6d5d4e] ${focus}`}>
            Μένουν απόψε <span className="text-lg font-black text-[#2b2118] underline decoration-dotted decoration-1 underline-offset-4">{data.tonight.length} / {ROOMS}</span> · {percent(data.tonight.length / ROOMS)}
          </button>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={syncNow} className={`${muted} min-h-10 px-2 ${focus}`} title="Συγχρονισμός με Beds24">{info || "Beds24"}</button>
          <DayButton label="Προηγούμενη ημέρα" onClick={() => setDay(shiftDay(day, -1))}>‹</DayButton>
          <input type="date" aria-label="Ημέρα" value={day} onChange={(e) => e.target.value && setDay(e.target.value)} className={`h-10 rounded-full border border-[#e0d2bd] bg-white px-3 text-sm font-semibold ${focus}`} />
          <DayButton label="Επόμενη ημέρα" onClick={() => setDay(shiftDay(day, 1))}>›</DayButton>
          {!isToday && <button type="button" onClick={() => setDay(athensToday())} className={`h-10 rounded-full bg-[#5b3a29] px-4 text-sm font-bold text-white ${focus}`}>Σήμερα</button>}
        </div>
      </header>

      {(dayError || notice) && <p role="alert" className="rounded-xl bg-[#fbe6e0] px-3 py-2 text-sm font-semibold text-[#9b2c1a]">{dayError || notice}</p>}

      {data && tonightOpen && (
        <section id="tonight" aria-label="Μένουν απόψε" className={card}>
          {data.tonight.length === 0 ? (
            <p className="text-sm text-[#6d5d4e]">Δεν μένει κανείς αυτό το βράδυ.</p>
          ) : (
            <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2 xl:grid-cols-3">
              {data.tonight.map((stay) => (
                <li key={`${stay.room}-${stay.bookingId}`}>
                  <Guest stay={stay} detail={[people(stay), stay.checkout && `έως ${formatDay(stay.checkout, { day: "numeric", month: "short" })}`].filter(Boolean).join(" · ")} />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <DayCard title="Φεύγουν" color="#c4552d" count={data ? data.leaving.length : null} note={data ? leavingNote(data.leaving) : ""}>
          {data && data.leaving.length === 0 && <Empty text="Καμία αναχώρηση." next={data.nextLeaving} onOpen={setDay} />}
          {data?.leaving.map((stay) => (
            <li key={`${stay.room}-${stay.bookingId}`} className="flex items-center justify-between gap-2 py-1">
              <Guest stay={stay} />
              <PaymentTag stay={stay} busy={saving === stay.bookingId} canUndo={justPaid === stay.bookingId} onToggle={(paid) => togglePaid(stay, paid)} />
            </li>
          ))}
        </DayCard>
        <DayCard title="Έρχονται" color="#5d7a34" count={data ? data.arriving.length : null} note={data ? arrivingNote(data.arriving) : ""}>
          {data && data.arriving.length === 0 && <Empty text="Καμία άφιξη." next={data.nextArriving} onOpen={setDay} />}
          {data?.arriving.map((stay) => (
            <li key={`${stay.room}-${stay.bookingId}`} className="flex items-center justify-between gap-2 py-1">
              <Guest stay={stay} detail={people(stay)} from={day} />
              <span className={`shrink-0 text-sm font-black ${stay.arrivalTime ? "" : "text-[#8a5a00]"}`}>{stay.arrivalTime ?? "Λείπει ώρα"}</span>
            </li>
          ))}
        </DayCard>
        <DayCard title="Κρεβάτια για στρώσιμο" color="#2f7fb0" count={null} note={data ? bedTotals(data.arriving).join(" · ") : ""}>
          {data && data.arriving.length === 0 && <li className="py-1.5 text-sm text-[#6d5d4e]">Δεν χρειάζεται στρώσιμο για άφιξη.</li>}
          {data?.arriving.map((stay) => (
            <li key={`${stay.room}-${stay.bookingId}`} className="py-1 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-black">{roomName(stay.room)}</span>
                <span className="flex items-center gap-2 text-right">
                  <span>
                    {stay.bedsText || "Χωρίς στοιχεία"}
                    {stay.bedSuggested && <span className={muted}> (πρόταση)</span>}
                  </span>
                  <button type="button" aria-expanded={bedsOf === stay.bookingId} aria-label={`Αλλαγή κρεβατιών: ${roomName(stay.room)}`} onClick={() => setBedsOf(bedsOf === stay.bookingId ? null : stay.bookingId)} className={`min-h-8 rounded-full border border-[#e0d2bd] px-2.5 text-xs font-bold text-[#5b3a29] ${focus}`}>Αλλαγή</button>
                </span>
              </div>
              {bedsOf === stay.bookingId && (
                <ExtrasEditor
                  stay={stay}
                  onClose={() => setBedsOf(null)}
                  onSaved={(beds24ok) => {
                    setBedsOf(null);
                    setNotice(beds24ok ? "" : "Τα κρεβάτια αποθηκεύτηκαν εδώ, αλλά όχι στο Beds24.");
                    loadDay(wanted.current);
                  }}
                />
              )}
            </li>
          ))}
        </DayCard>
      </div>

      {data && (data.holds.length > 0 || data.reminders.length > 0) && (
        <div className={`grid grid-cols-1 items-start gap-3 ${data.holds.length > 0 && data.reminders.length > 0 ? "lg:grid-cols-2" : ""}`}>
          <HoldsCard holds={data.holds} />
          <RemindersCard reminders={data.reminders} day={data.day} />
        </div>
      )}

      {data && (
        <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-3">
          <MissingCard items={data.missing} />
          <FeedCard feed={data.feed} />
          <OpenTasksCard />
        </div>
      )}

      <SocialCard />

      <FinanceGate title="Πληροφορίες">
        <Season version={version} />
      </FinanceGate>
    </main>
  );
}

function leavingNote(stays: LeavingStay[]) {
  const owes = stays.filter((stay) => stay.payment.state === "owes");
  if (!stays.length) return "";
  if (!owes.length) return stays.some((stay) => stay.payment.state === "unknown") ? "κάποιες χωρίς τιμή" : "καμία οφειλή";
  return `${owes.length} ${owes.length === 1 ? "απλήρωτη" : "απλήρωτες"}`;
}

function arrivingNote(stays: TodayStay[]) {
  const guests = stays.reduce((sum, stay) => sum + (stay.people ?? 0), 0);
  return stays.length ? `${stays.length} ${stays.length === 1 ? "δωμάτιο" : "δωμάτια"} · ${guests} άτομα${stays.some((stay) => stay.people === null) ? " +;" : ""}` : "";
}

function DayButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return <button type="button" aria-label={label} onClick={onClick} className={`h-10 w-10 rounded-full border border-[#e0d2bd] bg-white text-lg font-bold ${focus}`}>{children}</button>;
}

function DayCard({ title, color, count, note, children }: { title: string; color: string; count: number | null; note: string; children: ReactNode }) {
  return (
    <section className={`${card} border-t-4`} style={{ borderTopColor: color }}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 className="text-lg font-black">
          {title}
          {count !== null && <span className="ml-2 text-2xl">{count}</span>}
        </h2>
        <span className="text-right text-sm font-bold">{note}</span>
      </div>
      <ul className="mt-1 divide-y divide-[#f1e8da]">{children}</ul>
    </section>
  );
}

function Empty({ text, next, onOpen }: { text: string; next: string | null; onOpen: (day: string) => void }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-1.5 text-sm text-[#6d5d4e]">
      {text}
      {next && <button type="button" onClick={() => onOpen(next)} className={`min-h-9 rounded-full bg-[#f4eadb] px-3 text-xs font-bold text-[#5b3a29] ${focus}`}>Επόμενη: {shortDay(next)}</button>}
    </li>
  );
}

function Guest({ stay, detail, from }: { stay: SourcedStay; detail?: string; from?: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2 text-sm">
      <span className="w-[60px] shrink-0 font-black">{roomName(stay.room)}</span>
      <span className="min-w-0 leading-tight">
        <a href={`/staff/pyrgos/plano?open=${encodeURIComponent(stay.bookingId)}${from ? `&from=${from}` : ""}`} title={stay.name} className={`line-clamp-2 break-words underline decoration-dotted decoration-1 underline-offset-2 ${focus}`}>{stay.name || "Χωρίς όνομα"}</a>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-2">
          <span className="inline-flex items-center gap-1.5 text-[13px] font-black">
            {stay.source && <Swatch color={SOURCE_COLOR[stay.source]} />}
            {stay.source ?? "Άγνωστο κανάλι"}
          </span>
          {detail && <span className={muted}>{detail}</span>}
        </span>
      </span>
    </span>
  );
}

function PaymentTag({ stay, busy, canUndo, onToggle }: { stay: LeavingStay; busy: boolean; canUndo: boolean; onToggle: (paid: boolean) => void }) {
  const { state, amount } = stay.payment;
  const tag = "shrink-0 rounded-full px-2.5 py-1 text-xs font-black";
  if (state === "paid")
    return (
      <span className="flex shrink-0 items-center gap-1.5">
        <span className={`${tag} bg-[#e3efd5] text-[#355017]`}>✓ Πληρωμένη</span>
        {canUndo && <button type="button" disabled={busy} onClick={() => onToggle(false)} className={`min-h-9 px-1 text-xs font-bold text-[#6d5d4e] underline disabled:opacity-50 ${focus}`}>Αναίρεση</button>}
      </span>
    );
  if (state === "agency") return <span className={`${tag} bg-[#f4eadb] text-[#5b3a29]`}>Πληρώνει ο Ανδρέας</span>;
  return (
    <span className="flex shrink-0 items-center gap-1.5">
      <span className={`${tag} ${state === "owes" ? "bg-[#fbe0d8] text-[#9b2c1a]" : "bg-[#f4eadb] text-[#5b3a29]"}`} title="Διαμονή, ΤΑΚΚ και χρεώσεις, μείον προκαταβολή">
        {state === "owes" && amount !== null ? `Οφείλει ${euro(amount, 2)}` : "Χωρίς τιμή"}
      </span>
      <button type="button" disabled={busy} onClick={() => onToggle(true)} aria-label={`Εξοφλήθηκε: ${roomName(stay.room)}, ${stay.name}`} className={`min-h-8 rounded-full border border-[#cfe0ba] bg-white px-2.5 text-xs font-bold text-[#355017] disabled:opacity-50 ${focus}`}>
        {busy ? "…" : "Εξοφλήθηκε"}
      </button>
    </span>
  );
}

// ---------- season against last year ----------

/** Everything about money and statistics: only mounted after the PIN. */
function Season({ version }: { version: number }) {
  const [numbers, setNumbers] = useState<(DashboardNumbers & { boxes: MoneyBoxes }) | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    const json = await fetch("/api/staff/dashboard/", { cache: "no-store" }).then((r) => r.json()).catch(() => null);
    if (json?.ok) setNumbers(json.data);
    setError(json?.ok ? "" : json?.error || "Δεν φόρτωσαν τα νούμερα.");
  }, []);
  useEffect(() => void load(), [load, version]);
  return (
    <div className="space-y-3">
      <nav aria-label="Οικονομικά" className="flex flex-wrap gap-2">
        {[["/staff/expenses/", "Έξοδα"], ["/staff/payroll/", "Μισθοδοσία"]].map(([href, label]) => (
          <a key={href} href={href} className={`inline-flex min-h-11 items-center rounded-full border border-[#e0d2bd] bg-white px-5 text-sm font-bold text-[#5b3a29] hover:bg-[#fbf6ee] ${focus}`}>{label}</a>
        ))}
      </nav>
      {error && <p role="alert" className="rounded-xl bg-[#fbe6e0] px-3 py-2 text-sm font-semibold text-[#9b2c1a]">{error}</p>}
      {!numbers && !error && <p className="text-sm text-[#6d5d4e]">Φόρτωση νούμερων…</p>}
      {numbers && <MoneyRow boxes={numbers.boxes} today={numbers.asOf} season={numbers.season} />}
      {numbers && <Numbers data={numbers} />}
      <StatsCard />
      <HistoryCard onDone={load} />
    </div>
  );
}

/** The revenue boxes of the old «Σήμερα»: tap one to see the bookings it comes from. */
function MoneyRow({ boxes, today, season }: { boxes: MoneyBoxes; today: string; season: number }) {
  const items: { box: string; label: string; color: string; data: MoneyBox }[] = [
    { box: "month", label: `Έσοδα · ${formatDay(today, { month: "long", year: "numeric" })}`, color: "#2f7fb0", data: boxes.month },
    { box: "season", label: `Έσοδα σεζόν 04–10/${season}`, color: "#6d8a3a", data: boxes.season },
    { box: "ahead", label: "Έσοδα από σήμερα και μετά", color: "#c4552d", data: boxes.ahead },
  ];
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {items.map(({ box, label, color, data }) => (
        <section key={box} className={`${card} flex gap-3`}>
          <span aria-hidden="true" className="w-1 shrink-0 rounded-full" style={{ backgroundColor: color }} />
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[#6d5d4e]">{label}</h3>
            <BreakdownButton query={`box=${box}&day=${today}`} shown={data.net} className="text-[28px] font-black leading-tight underline decoration-dotted decoration-1 underline-offset-4">{euro(data.net)}</BreakdownButton>
            <p className={muted}>
              καθαρά · μικτά {euro(data.gross)} · {int(data.bookings)} {data.bookings === 1 ? "κράτηση" : "κρατήσεις"}
              {data.unpriced > 0 && ` · ${data.unpriced} χωρίς τιμή`}
            </p>
          </div>
        </section>
      ))}
    </div>
  );
}

function Numbers({ data }: { data: DashboardNumbers }) {
  const last = data.season - 1;
  const closed = (values: Triple, format: (n: number) => string) => `όλο το ${last}: ${format(values.final)}${data.hasOlder ? ` · ${last - 1}: ${format(values.older)}` : ""}`;
  // Biggest countries of any year first, the rest summed in one line.
  const known = data.countries.filter((row) => row.country).sort((a, b) => Math.max(b.revenue.now, b.revenue.final, b.revenue.older) - Math.max(a.revenue.now, a.revenue.final, a.revenue.older));
  const rest = known.slice(TOP_COUNTRIES);
  const sum = (key: keyof Triple) => rest.reduce((total, row) => total + row.revenue[key], 0);
  const unknown = data.countries.find((row) => !row.country);
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pt-1">
        <h2 className="text-lg font-black">Σεζόν {data.season} σε σχέση με πέρυσι</h2>
        <p className={muted}>
          Κρατήσεις που είχαν γίνει ως {shortDay(data.asOf)}, σε σχέση με όσες είχαν γίνει ως {shortDay(data.lastYearAsOf)} για τη σεζόν {last}
        </p>
        {data.hasOlder && last - 1 === 2025 && <p className={`${muted} w-full`}>Το 2025 βγαίνει από το report πληρωμών του Beds24: όλες οι χρεώσεις, 10 δωμάτια χωρίς το Apt 11.</p>}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <Kpi icon={Euro} label="Τζίρος" color="#c4552d" value={euro(data.revenue.now)} diff={data.revenue.now - data.revenue.same} format={(n) => euro(n)} then={euro(data.revenue.same)} foot={closed(data.revenue, (n) => euro(n))} />
        <Kpi icon={CalendarCheck} label="Κρατήσεις" color="#e0a100" value={int(data.bookings.now)} diff={data.bookings.now - data.bookings.same} format={int} then={int(data.bookings.same)} foot={closed(data.bookings, int)} />
        <Kpi icon={BedDouble} label="Διανυκτερεύσεις" color="#7a4fa3" value={int(data.nights.now)} diff={data.nights.now - data.nights.same} format={int} then={int(data.nights.same)} foot={closed(data.nights, int)} />
        <Kpi icon={DoorOpen} label="Ελεύθερες να πουλήσω" color="#2f7fb0" value={int(data.open)} line={<>Χωρίς κράτηση {int(data.unbooked.now)} <span className="font-semibold text-[#6d5d4e]">πέρυσι {int(data.unbooked.same)}</span></>} foot={`οι ${int(data.closed)} είναι κλειστές (δωμ. 1–10)`} />
        <ExtrasCard data={data} />
      </div>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <MonthsCard data={data} />
        <SellersCard data={data} />
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <section className={card}>
          <h3 className={heading}>Καθαρή τιμή ανά βραδιά</h3>
          <p className={muted}>Μέση τιμή χωρίς προμήθειες</p>
          <TripleTable last={last} older={data.hasOlder} rows={data.types.map((row) => ({ key: row.type, label: TYPE_LABEL[row.type], values: row.net }))} format={(n) => euro(n)} />
        </section>
        <section className={card}>
          <h3 className={heading}>Τζίρος ανά χώρα</h3>
          <p className={muted}>Από τη χώρα ή το τηλέφωνο της κράτησης</p>
          <TripleTable
            last={last}
            older={data.hasOlder}
            rows={[
              ...known.slice(0, TOP_COUNTRIES).map((row) => ({ key: row.country ?? "", label: countryName(row.country), values: row.revenue })),
              ...(rest.length ? [{ key: "rest", label: `Άλλες ${rest.length} χώρες`, values: { now: sum("now"), same: sum("same"), final: sum("final"), older: sum("older") } }] : []),
              ...(unknown ? [{ key: "unknown", label: "Άγνωστη", values: unknown.revenue }] : []),
            ]}
            format={(n) => euro(n)}
          />
        </section>
      </div>
    </>
  );
}

function Kpi({ icon: Icon, label, color, value, diff, format, then, line, foot }: { icon: LucideIcon; label: string; color: string; value: ReactNode; diff?: number; format?: (n: number) => string; then?: string; line?: ReactNode; foot: string }) {
  return (
    <section className={`${card} flex gap-3`}>
      <span aria-hidden="true" className="w-1 shrink-0 rounded-full" style={{ backgroundColor: color }} />
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-bold text-[#6d5d4e]">{label}</h3>
        <div className="flex items-center justify-between gap-2">
          <div className="text-[28px] font-black leading-tight">{value}</div>
          <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: `${color}22`, color }}><Icon size={18} /></span>
        </div>
        {diff !== undefined && format && <Delta diff={diff} format={format} then={then ?? ""} />}
        {line && <p className="text-sm font-black">{line}</p>}
        <p className={muted}>{foot}</p>
      </div>
    </section>
  );
}

const EXTRAS = [
  { kind: "breakfast", label: "Πρωινά", icon: Coffee, color: "#6d8a3a" },
  { kind: "marmalade", label: "Μαρμελάδες", icon: Citrus, color: "#c96a12" },
] as const;

/** Breakfasts and marmalades side by side, each opening the charges behind it. */
function ExtrasCard({ data }: { data: DashboardNumbers }) {
  const last = data.season - 1;
  const missing = EXTRAS.filter(({ kind }) => data.extras[kind].same === null);
  return (
    <section className={`${card} flex flex-col justify-between gap-1`}>
      {EXTRAS.map(({ kind, label, icon: Icon, color }) => {
        const { now, same, final } = data.extras[kind];
        return (
          <div key={kind} className="flex items-center gap-2.5">
            <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: `${color}22`, color }}><Icon size={18} /></span>
            <div className="min-w-0">
              <h3 className="text-sm font-bold leading-tight text-[#6d5d4e]">{label}</h3>
              <BreakdownButton query={`box=${kind}&day=${data.asOf}`} shown={now} className="text-[22px] font-black leading-tight underline decoration-dotted decoration-1 underline-offset-4">{euro(now)}</BreakdownButton>
              {same !== null && <p className={muted}>πέρυσι {euro(same)} · όλο το {last}: {euro(final ?? 0)}</p>}
            </div>
          </div>
        );
      })}
      {missing.length > 0 && <p className={muted}>{missing.length === EXTRAS.length ? `Για το ${last} δεν έχουν καταγραφεί` : `Για το ${last} δεν έχουν καταγραφεί ${missing[0].label.toLowerCase()}`}</p>}
    </section>
  );
}

function Delta({ diff, format, then }: { diff: number; format: (n: number) => string; then: string }) {
  const tone = diff > 0 ? "text-[#3f6b1c]" : diff < 0 ? "text-[#9b2c1a]" : "text-[#6d5d4e]";
  return (
    <p className={`text-sm font-black ${tone}`}>
      {diff > 0 ? "↑ +" : diff < 0 ? "↓ −" : "= "}
      {format(Math.abs(diff))} <span className="font-semibold text-[#6d5d4e]">πέρυσι {then}</span>
    </p>
  );
}

type MonthMetric = "nights" | "revenue";

function MonthsCard({ data }: { data: DashboardNumbers }) {
  const [metric, setMetric] = useState<MonthMetric>("nights");
  const last = data.season - 1;
  const format = metric === "nights" ? int : (n: number) => euro(n);
  const max = Math.max(1, ...data.months.flatMap((m) => [m[metric].now, m[metric].same, m[metric].final, m[metric].older]));
  const height = (n: number) => `${(n / max) * 100}%`;
  const rows: { label: string; swatch?: ReactNode; value: (m: DashboardNumbers["months"][number]) => string; strong?: boolean }[] = [
    { label: `${data.season} ως τώρα`, swatch: <Swatch color={THIS_YEAR} />, value: (m) => format(m[metric].now), strong: true },
    { label: `${last} ίδια μέρα`, swatch: <Swatch color={LAST_YEAR} />, value: (m) => format(m[metric].same) },
    { label: `${last} σύνολο`, swatch: <span aria-hidden="true" className="inline-block w-3 border-t-2 border-dashed border-[#6d5d4e]" />, value: (m) => format(m[metric].final) },
    ...(data.hasOlder ? [{ label: `${last - 1} σύνολο`, swatch: <span aria-hidden="true" className="inline-block w-3 border-t-2 border-dotted" style={{ borderColor: OLDER_YEAR }} />, value: (m: DashboardNumbers["months"][number]) => format(m[metric].older) }] : []),
    { label: "Ελεύθερες τώρα", value: (m) => int(m.open) },
  ];
  return (
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className={heading}>{metric === "nights" ? "Διανυκτερεύσεις" : "Τζίρος"} ανά μήνα</h3>
        <div className="flex rounded-full bg-[#f4eadb] p-1" role="group" aria-label="Τι δείχνει το γράφημα">
          {(["nights", "revenue"] as MonthMetric[]).map((key) => (
            <button key={key} type="button" aria-pressed={metric === key} onClick={() => setMetric(key)} className={`min-h-8 rounded-full px-3 text-xs font-bold ${metric === key ? "bg-[#5b3a29] text-white" : "text-[#5b3a29]"} ${focus}`}>
              {key === "nights" ? "Βραδιές" : "Τζίρος"}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="mt-2 w-full min-w-[560px] table-fixed text-xs">
          <caption className="sr-only">{metric === "nights" ? "Διανυκτερεύσεις" : "Τζίρος"} ανά μήνα, {data.season}, {last}{data.hasOlder && ` και ${last - 1}`}</caption>
          <colgroup><col className="w-28" /></colgroup>
          <thead>
            <tr aria-hidden="true">
              <td />
              {data.months.map((m) => (
                <td key={m.month} className="px-1" title={`${MONTHS[m.month]}: ${data.season} ${format(m[metric].now)} · ${last} ίδια μέρα ${format(m[metric].same)} · ${last} σύνολο ${format(m[metric].final)}${data.hasOlder ? ` · ${last - 1} σύνολο ${format(m[metric].older)}` : ""}`}>
                  <div className="relative flex h-24 items-end justify-center gap-0.5 border-b border-[#d9cbb6] hover:bg-[#fbf6ee]">
                    <span className="w-4 rounded-t" style={{ height: height(m[metric].now), backgroundColor: THIS_YEAR }} />
                    <span className="w-4 rounded-t" style={{ height: height(m[metric].same), backgroundColor: LAST_YEAR }} />
                    {m[metric].final > 0 && <span className="absolute inset-x-2 border-t-2 border-dashed border-[#6d5d4e]" style={{ bottom: height(m[metric].final) }} />}
                    {m[metric].older > 0 && <span className="absolute inset-x-2 border-t-2 border-dotted" style={{ bottom: height(m[metric].older), borderColor: OLDER_YEAR }} />}
                  </div>
                </td>
              ))}
            </tr>
            <tr>
              <th scope="col"><span className="sr-only">Σειρά</span></th>
              {data.months.map((m) => <th key={m.month} scope="col" className="py-1 text-center font-black">{MONTHS[m.month]}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t border-[#f1e8da]">
                <th scope="row" className="whitespace-nowrap py-0.5 text-left font-semibold text-[#6d5d4e]"><span className="mr-1.5 inline-flex w-3 justify-center align-middle">{row.swatch}</span>{row.label}</th>
                {data.months.map((m) => <td key={m.month} className={`text-center tabular-nums ${row.strong ? "font-black" : ""}`}>{row.value(m)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={`${muted} mt-1`}>{SEASON_NOTE}</p>
    </section>
  );
}

function Swatch({ color }: { color: string }) {
  return <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: color }} />;
}

function SellersCard({ data }: { data: DashboardNumbers }) {
  const last = data.season - 1;
  const andreas = data.sellers.find((row) => row.seller === "Ανδρέας");
  return (
    <section className={card}>
      <h3 className={heading}>Κανάλια</h3>
      <div className="mt-1 flex flex-wrap justify-around gap-3">
        <Donut title={`${data.season} ως τώρα`} rows={data.sellers} pick="now" total={data.revenue.now} />
        <Donut title={`${last} σύνολο`} rows={data.sellers} pick="final" total={data.revenue.final} />
        {data.hasOlder && <Donut title={`${last - 1} σύνολο`} rows={data.sellers} pick="older" total={data.revenue.older} />}
      </div>
      <div className="overflow-x-auto">
        <table className="mt-2 w-full text-xs">
          <thead>
            <tr className="text-right text-[#6d5d4e]">
              <th scope="col" className="text-left font-semibold">Τζίρος</th>
              <th scope="col" className="font-semibold">{data.season}</th>
              <th scope="col" className="font-semibold">{last} ίδια μέρα</th>
              <th scope="col" className="font-semibold">{last} σύνολο</th>
              {data.hasOlder && <th scope="col" className="font-semibold">{last - 1} σύνολο</th>}
              <th scope="col" className="font-semibold" title={`Μέση διάρκεια διαμονής: ${data.season} ως τώρα, όλο το ${last}${data.hasOlder ? ` και όλο το ${last - 1}` : ""}`}>Μέση διαμονή</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {data.sellers.map((row) => (
              <tr key={row.seller} className="border-t border-[#f1e8da] text-right">
                <th scope="row" className="whitespace-nowrap py-0.5 text-left font-bold"><span className="mr-1.5"><Swatch color={SELLER_COLOR[row.seller]} /></span>{row.seller}</th>
                <td className="font-black">{euro(row.revenue.now)}</td>
                <td>{euro(row.revenue.same)}</td>
                <td>{euro(row.revenue.final)}</td>
                {data.hasOlder && <td>{euro(row.revenue.older)}</td>}
                <td title={`${data.season}: ${row.bookings.now} κρατήσεις · ${last}: ${row.bookings.final} κρατήσεις${data.hasOlder ? ` · ${last - 1}: ${row.bookings.older} κρατήσεις` : ""}`}><b>{oneDecimal(row.stay.now)}</b> · {oneDecimal(row.stay.final)}{data.hasOlder && ` · ${oneDecimal(row.stay.older)}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {andreas && andreas.unpriced > 0 && <p className={`mt-1 ${muted}`}>{andreas.unpriced} κρατήσεις του Ανδρέα δεν έχουν τιμή, άρα δεν μετράνε στον τζίρο.</p>}
    </section>
  );
}

function Donut({ title, rows, pick, total }: { title: string; rows: DashboardNumbers["sellers"]; pick: keyof Triple; total: number }) {
  const size = 104;
  const stroke = 15;
  const radius = (size - stroke) / 2;
  const around = 2 * Math.PI * radius;
  const shown = rows.filter((row) => (row.share[pick] ?? 0) > 0);
  let start = 0;
  return (
    <figure className="flex items-center gap-2">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${title}: ${shown.map((row) => `${row.seller} ${percent(row.share[pick])}`).join(", ") || "κανένας τζίρος"}`}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#f4eadb" strokeWidth={stroke} />
        {shown.map((row) => {
          const length = (row.share[pick] ?? 0) * around;
          const gap = shown.length > 1 ? 2 : 0;
          const offset = -start;
          start += length;
          return (
            <circle key={row.seller} cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={SELLER_COLOR[row.seller]} strokeWidth={stroke} strokeDasharray={`${Math.max(1, length - gap)} ${around}`} strokeDashoffset={offset} transform={`rotate(-90 ${size / 2} ${size / 2})`}>
              <title>{`${row.seller}: ${euro(row.revenue[pick])} · ${percent(row.share[pick])}`}</title>
            </circle>
          );
        })}
        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" className="fill-[#2b2118] text-[13px] font-black">{euro(total)}</text>
      </svg>
      <figcaption className="text-xs">
        <span className="font-bold">{title}</span>
        {rows.map((row) => (
          <span key={row.seller} className="flex items-center gap-1.5 tabular-nums">
            <Swatch color={SELLER_COLOR[row.seller]} />
            {percent(row.share[pick])}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

function TripleTable({ last, older, rows, format }: { last: number; older: boolean; rows: { key: string; label: string; values: Triple<number | null> }[]; format: (n: number) => string }) {
  const show = (n: number | null) => (n === null ? "—" : format(n));
  return (
    <table className="mt-1 w-full text-xs tabular-nums">
      <thead>
        <tr className="text-right text-[#6d5d4e]">
          <th scope="col"><span className="sr-only">Κατηγορία</span></th>
          <th scope="col" className="pl-2 font-semibold">{last + 1} ως τώρα</th>
          <th scope="col" className="pl-2 font-semibold">{last} ίδια μέρα</th>
          <th scope="col" className="pl-2 font-semibold">{last} σύνολο</th>
          {older && <th scope="col" className="pl-2 font-semibold">{last - 1} σύνολο</th>}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key} className="border-t border-[#f1e8da] text-right">
            <th scope="row" className="py-0.5 text-left font-bold">{row.label}</th>
            <td className="font-black">{show(row.values.now)}</td>
            <td>{show(row.values.same)}</td>
            <td>{show(row.values.final)}</td>
            {older && <td>{show(row.values.older)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
