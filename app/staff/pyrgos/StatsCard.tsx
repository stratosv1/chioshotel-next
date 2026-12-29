"use client";

import { useCallback, useEffect, useState } from "react";
import { SEASON_NOTE } from "@/lib/pyrgos/season";
import type { StatsResponse } from "@/lib/pyrgos/stats";
import BreakdownButton from "./BreakdownButton";

// Στατιστικά σεζόν, embedded in «Σήμερα» (owner, 2026-12-13) — replaces /staff/statistics.

const MONTHS: Record<number, string> = {
  4: "Απρίλιος", 5: "Μάιος", 6: "Ιούνιος", 7: "Ιούλιος", 8: "Αύγουστος", 9: "Σεπτέμβριος", 10: "Οκτώβριος",
};
const euro = (n: number) => new Intl.NumberFormat("el-GR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
const pct = (n: number) => `${Math.round(n * 100)}%`;
const int = (n: number) => new Intl.NumberFormat("el-GR").format(n);
const signedEuro = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${euro(Math.abs(n))}`;
const signed = (n: number, suffix = "") => `${n > 0 ? "+" : n < 0 ? "−" : ""}${int(Math.abs(n))}${suffix}`;
const roomName = (room: number) => (room === 11 ? "Apt 11" : room >= 8 ? `Διαμ. ${room}` : `Δωμ. ${room}`);
const date = (day: string) =>
  new Intl.DateTimeFormat("el-GR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${day}T12:00:00Z`));
const delta = (n: number) => (n > 0 ? "text-[#15803d]" : n < 0 ? "text-[#b91c1c]" : "text-[#5b6b80]");

const dotted = "underline decoration-dotted underline-offset-4";

type Payload = StatsResponse & { ok: boolean; error?: string };

export default function StatsCard() {
  const [open, setOpen] = useState(false);
  const [season, setSeason] = useState<number | null>(null);
  const [data, setData] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // The menu and old links land on /staff/#statistika with the section open.
  useEffect(() => {
    const show = () => {
      if (window.location.hash !== "#statistika") return;
      setOpen(true);
      document.getElementById("statistika")?.scrollIntoView();
    };
    show();
    window.addEventListener("hashchange", show);
    return () => window.removeEventListener("hashchange", show);
  }, []);

  const load = useCallback(async (wanted: number | null) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/staff/pyrgos/stats/${wanted ? `?season=${wanted}` : ""}`, { cache: "no-store" });
      const json = (await res.json()) as Payload;
      if (!res.ok || !json.ok) throw new Error(json.error || "Τα στατιστικά δεν φόρτωσαν.");
      setData(json);
      setSeason(json.season);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Τα στατιστικά δεν φόρτωσαν.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open && !data && !loading) load(season);
  }, [open, data, loading, load, season]);

  const prev = data?.previous ?? null;
  const t = data?.totals;

  return (
    <section id="statistika" aria-labelledby="stats-title" className="space-y-4 rounded-2xl border border-[#e3e9f0] bg-white p-5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <h2 id="stats-title" className="text-lg font-black">📊 Στατιστικά σεζόν</h2>
        <span className="rounded-full bg-[#e9e4fe] px-4 py-2 text-sm font-bold text-[#3b2f8a]">{open ? "Κλείσιμο" : "Άνοιγμα"}</span>
      </button>

      {open && (
        <>
          {data && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Σεζόν">
              {data.seasons.map((year) => (
                <button
                  key={year}
                  type="button"
                  onClick={() => load(year)}
                  aria-pressed={year === season}
                  className={`min-h-10 rounded-full px-4 text-sm font-bold ${
                    year === season ? "bg-[#5443c9] text-white" : "bg-[#f1f4f8] text-[#334155]"
                  }`}
                >
                  {year}
                  {year === data.currentSeason ? " · τρέχουσα" : ""}
                </button>
              ))}
            </div>
          )}

          {error && <p className="rounded-xl bg-[#fff4dc] px-3 py-2 text-sm font-semibold text-[#92400e]">{error}</p>}
          {loading && <p className="text-sm text-[#5b6b80]">Φόρτωση…</p>}

          {data && t && !loading && (
            <>
              {data.pace && (
                <div className="rounded-2xl border-2 border-[#5443c9] p-4">
                  <h3 className="font-black">Πώς πάω για τη σεζόν {data.season}</h3>
                  <p className="text-xs text-[#5b6b80]">
                    Σήμερα ({date(data.pace.asOf)}) έναντι τέτοια μέρα πέρσι ({date(data.pace.lastYearAsOf)}) για τη σεζόν {data.season - 1}
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    {(
                      [
                        ["Κρατήσεις", data.pace.now.bookings, data.pace.lastYear.bookings, (n: number) => int(n), (n: number) => signed(n)],
                        ["Νύχτες", data.pace.now.nights, data.pace.lastYear.nights, (n: number) => int(n), (n: number) => signed(n)],
                        ["Έσοδα", data.pace.now.gross, data.pace.lastYear.gross, euro, signedEuro],
                      ] as [string, number, number, (n: number) => string, (n: number) => string][]
                    ).map(([label, now, last, fmt, diffFmt]) => (
                      <div key={label} className="rounded-xl bg-[#f6f4ff] px-2 py-3">
                        <div className="text-xs font-bold text-[#5b6b80]">{label}</div>
                        <div className="text-2xl font-black text-[#3b2f8a]">
                          {label === "Έσοδα" ? (
                            <BreakdownButton query={`box=pace&season=${data.season}&when=now`} shown={now} className={dotted}>{fmt(now)}</BreakdownButton>
                          ) : fmt(now)}
                        </div>
                        <div className="text-xs text-[#5b6b80]">
                          πέρσι{" "}
                          {label === "Έσοδα" ? (
                            <BreakdownButton query={`box=pace&season=${data.season}&when=last`} shown={last} className={dotted}>{fmt(last)}</BreakdownButton>
                          ) : fmt(last)}
                        </div>
                        <div className={`text-sm font-bold ${delta(now - last)}`}>{diffFmt(now - last)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Kpi
                  label="Πληρότητα σεζόν"
                  value={pct(t.occupancy)}
                  note={prev ? `${prev.season}: ${pct(prev.totals.occupancy)}` : `${int(t.nights)} / ${int(t.capacity)} νύχτες`}
                  diff={prev ? Math.round((t.occupancy - prev.totals.occupancy) * 100) : null}
                  diffText={(n) => signed(n, " μον.")}
                />
                <Kpi
                  query={`box=stats&season=${data.season}`}
                  shown={t.gross}
                  label="Μικτά έσοδα"
                  value={euro(t.gross)}
                  note={`καθαρά ${euro(t.net)}${prev ? ` · ${prev.season}: ${euro(prev.totals.gross)}` : ""}`}
                  diff={prev ? t.gross - prev.totals.gross : null}
                  diffText={signedEuro}
                />
                <Kpi
                  label="Νύχτες"
                  value={int(t.nights)}
                  note={`${int(t.bookings)} κρατήσεις${prev ? ` · ${prev.season}: ${int(prev.totals.nights)}` : ""}`}
                  diff={prev ? t.nights - prev.totals.nights : null}
                  diffText={(n) => signed(n)}
                />
                <Kpi
                  query={`box=stats&season=${data.season}&metric=adr`}
                  shown={t.adr}
                  label="Μέση τιμή / νύχτα"
                  value={euro(t.adr)}
                  note={prev ? `${prev.season}: ${euro(prev.totals.adr)}` : "μόνο κρατήσεις με τιμή"}
                  diff={prev ? t.adr - prev.totals.adr : null}
                  diffText={signedEuro}
                />
              </div>
              {t.unpriced > 0 && (
                <p className="rounded-xl bg-[#fff4dc] px-3 py-2 text-sm font-semibold text-[#92400e]">
                  {t.unpriced} κρατήσεις χωρίς τιμή: μετράνε στην πληρότητα αλλά όχι στα έσοδα.
                </p>
              )}

              <div>
                <h3 className="mb-2 font-black">Ανά μήνα</h3>
                <ul className="divide-y divide-[#eef2f6]">
                  {data.monthly.map((m) => {
                    const old = prev?.monthly.find((row) => row.month === m.month);
                    const occ = m.capacity ? m.nights / m.capacity : 0;
                    return (
                      <li key={m.month} className="py-2">
                        <div className="flex items-baseline justify-between gap-3 text-sm">
                          <span className="font-bold">{MONTHS[m.month]}</span>
                          <span>
                            <b>{pct(occ)}</b> ·{" "}
                            <BreakdownButton query={`box=stats&season=${data.season}&month=${m.month}`} shown={m.gross} className={dotted}>{euro(m.gross)}</BreakdownButton>
                          </span>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#e9e4fe]">
                          <div className="h-2 rounded-full bg-[#5443c9]" style={{ width: `${Math.min(100, occ * 100)}%` }} />
                        </div>
                        {old && (
                          <div className="mt-1 text-xs text-[#5b6b80]">
                            {prev?.season}: {pct(old.capacity ? old.nights / old.capacity : 0)} · {euro(old.gross)}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div>
                <h3 className="mb-2 font-black">Ανά δωμάτιο</h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                  {[...data.roomStats]
                    .sort((a, b) => b.gross - a.gross)
                    .map((r) => {
                      const old = prev?.roomStats.find((row) => row.room === r.room);
                      return (
                        <BreakdownButton key={r.room} query={`box=stats&season=${data.season}&room=${r.room}`} shown={r.gross} className="flex w-full flex-col items-start rounded-xl border border-[#e3e9f0] p-3">
                          <span className="block text-xs font-bold text-[#5b6b80]">{roomName(r.room)}</span>
                          <span className="block text-xl font-black underline decoration-dotted decoration-1 underline-offset-4">{euro(r.gross)}</span>
                          <span className="block text-xs text-[#5b6b80]">
                            {pct(r.capacity ? r.nights / r.capacity : 0)} · {r.nights} νύχτες
                            {old ? ` · ${prev?.season}: ${euro(old.gross)}` : ""}
                          </span>
                        </BreakdownButton>
                      );
                    })}
                </div>
              </div>

              <div>
                <h3 className="mb-2 font-black">Κανάλια</h3>
                <ul className="divide-y divide-[#eef2f6] text-sm">
                  {data.channels.map((c) => (
                    <li key={c.channel} className="flex items-baseline justify-between gap-3 py-2">
                      <span>
                        <b>{c.channel}</b>
                        <span className="text-xs text-[#5b6b80]"> · {c.bookings} κρατήσεις · {c.nights} νύχτες</span>
                      </span>
                      <span className="text-right">
                        <BreakdownButton query={`box=stats&season=${data.season}&channel=${encodeURIComponent(c.channel)}`} shown={c.gross} className={`font-bold ${dotted}`}>{euro(c.gross)}</BreakdownButton>
                        <span className="block text-xs text-[#5b6b80]">
                          {t.gross ? pct(c.gross / t.gross) : "0%"} · καθαρά {euro(c.net)}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="text-xs leading-5 text-[#5b6b80]">
                Σεζόν 1 Απριλίου–31 Οκτωβρίου. {SEASON_NOTE} Νύχτες και έσοδα μετριούνται ανά βράδυ μέσα στη σεζόν. Μετράνε κρατήσεις Confirmed, New
                και Black, όχι αιτήματα και ακυρώσεις. Καθαρά = μετά την προμήθεια Booking 15% / Expedia 20%.{" "}
                {data.source === "report"
                  ? "Το 2025 βγαίνει από το τελευταίο report πληρωμών του Beds24 (10 δωμάτια, όλες οι χρεώσεις)."
                  : "Από ζωντανά δεδομένα του Πύργου, 11 μονάδες μαζί με το Apt 11."}
                {prev?.source === "report" ? " Η σύγκριση με το 2025 είναι από το report του Beds24, που μετράει όλες τις χρεώσεις." : ""}
                {data.pace ? " «Πώς πάω» = όσες κρατήσεις υπήρχαν εκείνη τη μέρα (μετράνε και όσες ακυρώθηκαν αργότερα· οι ακυρώσεις πριν τις 13/12/2026 δεν έχουν ημερομηνία και δεν μετράνε). Τα έσοδα μετράνε μόνο κρατήσεις με τιμή." : ""}
              </p>
            </>
          )}
        </>
      )}
    </section>
  );
}

function Kpi({
  query,
  shown,
  label,
  value,
  note,
  diff,
  diffText,
}: {
  /** Money figures open the bookings behind them. */
  query?: string;
  shown?: number;
  label: string;
  value: string;
  note: string;
  diff: number | null;
  diffText: (n: number) => string;
}) {
  const box = "rounded-2xl bg-[#f6f4ff] p-4 text-[#1f2a3c]";
  const body = (
    <>
      <span className="block text-sm font-semibold text-[#5b6b80]">{label}</span>
      <span className={`mt-1 block text-2xl font-black ${query ? "underline decoration-dotted decoration-1 underline-offset-4" : ""}`}>{value}</span>
      {diff !== null && <span className={`block text-xs font-bold ${delta(diff)}`}>{diffText(diff)}</span>}
      <span className="block text-xs text-[#5b6b80]">{note}</span>
    </>
  );
  return query ? (
    <BreakdownButton query={query} shown={shown ?? 0} className={`flex w-full flex-col items-start ${box}`}>{body}</BreakdownButton>
  ) : (
    <div className={box}>{body}</div>
  );
}
