"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { Breakdown, BreakdownLine } from "@/lib/pyrgos/breakdown";
import MoneyDialog from "./MoneyDialog";

const money = (n: number) => new Intl.NumberFormat("el-GR", { style: "currency", currency: "EUR" }).format(n);
const rounded = (n: number) => new Intl.NumberFormat("el-GR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
const roomName = (room: number | null) => (room === null ? "χωρίς δωμάτιο" : room === 11 ? "Apt 11" : room >= 8 ? `Διαμ. ${room}` : `Δωμ. ${room}`);
const date = (day: string) => day.slice(2).split("-").reverse().join("/");
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** A money figure that opens the records behind it. `shown` is the number on screen, to compare. */
export default function BreakdownButton({ query, shown, className, children }: { query: string; shown: number; className: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Δες από πού βγαίνει"
        aria-haspopup="dialog"
        className={`cursor-pointer text-left transition hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5443c9] ${className}`}
      >
        {children}
      </button>
      {open && <BreakdownWindow query={query} shown={shown} onClose={() => setOpen(false)} />}
    </>
  );
}

function BreakdownWindow({ query, shown, onClose }: { query: string; shown: number; onClose: () => void }) {
  const [data, setData] = useState<Breakdown | null>(null);
  const [error, setError] = useState("");
  const [onlyFlagged, setOnlyFlagged] = useState(false);
  const [byAmount, setByAmount] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let alive = true;
    fetch(`/api/staff/pyrgos/breakdown/?${query}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (!alive) return;
        if (json.ok) setData(json.data);
        else setError(json.error || "Δεν φόρτωσε η ανάλυση.");
      })
      .catch(() => alive && setError("Δεν φόρτωσε η ανάλυση."));
    return () => {
      alive = false;
    };
  }, [query]);

  const flagged = data?.lines.filter((line) => line.flags.length).length ?? 0;
  const visible = useMemo(() => {
    const words = plain(search).split(/\s+/).filter(Boolean);
    const list = (data?.lines ?? []).filter((line) => {
      if (onlyFlagged && !line.flags.length) return false;
      const text = plain(`${line.name} ${roomName(line.room)} ${line.channel} ${date(line.checkin)} ${line.bookingId ?? ""}`);
      return words.every((word) => text.includes(word));
    });
    return byAmount ? [...list].sort((a, b) => b.gross - a.gross) : list;
  }, [data, onlyFlagged, byAmount, search]);

  const matches = data ? Math.abs(data.value - shown) <= data.tolerance : false;
  const chip = (on: boolean) => `min-h-10 rounded-full px-4 text-sm font-bold ${on ? "bg-[#5443c9] text-white" : "bg-[#f1f4f8] text-[#334155]"}`;

  return (
    <MoneyDialog title={data?.title ?? "Φόρτωση…"} onClose={onClose}>
      {error && <p role="alert" className="rounded-xl bg-[#fff4dc] px-3 py-2 text-sm font-semibold text-[#92400e]">{error}</p>}
      {!data && !error && <p className="text-sm text-[#5b6b80]">Φόρτωση…</p>}
      {data && (
        <>
          <div className="rounded-2xl bg-[#f6f4ff] p-4">
            <div className="text-3xl font-black">{money(data.value)}</div>
            <p className="mt-1 text-sm">
              {data.metric === "adr"
                ? `${money(data.gross)} ÷ ${data.nights} βράδια`
                : data.hasCommission
                  ? `Μικτά ${money(data.gross)} − προμήθειες ${money(data.commission)} = καθαρά ${money(data.net)}`
                  : `Άθροισμα από ${data.lines.length} ${data.lines.length === 1 ? "χρέωση" : "χρεώσεις"}`}
            </p>
            <p className={`mt-2 text-sm font-bold ${matches ? "text-[#15803d]" : "text-[#b42318]"}`}>
              {matches
                ? `✓ Συμφωνεί με το ποσό στην οθόνη (${rounded(shown)})`
                : `⚠️ Στην οθόνη γράφει ${rounded(shown)}. Μάλλον άλλαξε κάτι στο μεταξύ: ανανέωσε τη σελίδα.`}
            </p>
          </div>

          <ul className="list-disc space-y-1 pl-5 text-sm text-[#4b5b70]">
            {data.rules.map((rule) => <li key={rule}>{rule}</li>)}
          </ul>

          {data.lines.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" aria-pressed={!onlyFlagged} onClick={() => setOnlyFlagged(false)} className={chip(!onlyFlagged)}>Όλες ({data.lines.length})</button>
              {flagged > 0 && (
                <button type="button" aria-pressed={onlyFlagged} onClick={() => setOnlyFlagged(true)} className={chip(onlyFlagged)}>⚠️ Θέλουν έλεγχο ({flagged})</button>
              )}
              <button type="button" onClick={() => setByAmount((on) => !on)} className={chip(false)}>{byAmount ? "Σειρά: ποσό" : "Σειρά: άφιξη"}</button>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Όνομα, δωμάτιο, κανάλι"
                aria-label="Αναζήτηση στις εγγραφές"
                className="min-h-10 min-w-0 flex-1 basis-44 rounded-full border border-[#dbe3ec] px-4 text-sm"
              />
            </div>
          )}

          {data.lines.length === 0 && <p className="text-sm text-[#5b6b80]">Καμία εγγραφή δεν μετράει εδώ, γι’ αυτό το ποσό είναι 0 €.</p>}
          {data.lines.length > 0 && visible.length === 0 && <p className="text-sm text-[#5b6b80]">Δεν βρέθηκε εγγραφή.</p>}
          <Lines lines={visible} />

          {data.excluded.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-black">Δεν μετράνε στο ποσό</h3>
              {data.excluded.map((group) => (
                <details key={group.label} className="rounded-xl border border-[#e3e9f0] px-3">
                  <summary className="min-h-11 cursor-pointer py-2.5 text-sm font-bold">{group.label} ({group.lines.length})</summary>
                  {group.note && <p className="pb-2 text-sm text-[#4b5b70]">{group.note}</p>}
                  <Lines lines={group.lines} muted />
                </details>
              ))}
            </div>
          )}
        </>
      )}
    </MoneyDialog>
  );
}

function Lines({ lines, muted = false }: { lines: BreakdownLine[]; muted?: boolean }) {
  return (
    <ul className="divide-y divide-[#eef2f6]">
      {lines.map((line) => {
        const body = (
          <>
            <span className="min-w-0">
              <strong className="block break-words">{line.name}</strong>
              <span className="block text-xs text-[#4b5b70]">
                {roomName(line.room)} · {date(line.checkin)} → {date(line.checkout)} · {line.channel}
                {line.bookedAt ? ` · κλείστηκε ${date(line.bookedAt)}` : ""}
              </span>
              {line.how && <span className="block text-xs text-[#5b6b80]">{line.how}</span>}
              {line.counted !== null && <span className="block text-xs font-bold text-[#3b2f8a]">Μετράνε {line.counted} από τα {line.nights} βράδια</span>}
              {line.flags.map((flag) => <span key={flag} className="block text-xs font-bold text-[#92400e]">⚠️ {flag}</span>)}
            </span>
            <span className="text-right tabular-nums">
              <strong className={muted ? "text-[#5b6b80]" : ""}>{money(line.gross)}</strong>
              {line.commission > 0 && (
                <span className="block text-xs text-[#5b6b80]">−{money(line.commission)}<br />καθαρά {money(line.net)}</span>
              )}
            </span>
          </>
        );
        const grid = "grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2.5 text-sm";
        return (
          <li key={line.key}>
            {line.bookingId ? (
              <a
                href={`/staff/pyrgos/plano?open=${encodeURIComponent(line.bookingId)}&from=${line.checkin}`}
                target="_blank"
                rel="noopener"
                title="Άνοιγμα κράτησης σε νέα καρτέλα"
                className={`${grid} -mx-2 rounded-xl px-2 hover:bg-[#f4f7fa]`}
              >
                {body}
              </a>
            ) : (
              <div className={grid}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
