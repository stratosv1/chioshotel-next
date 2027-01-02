"use client";

import { useEffect, useState } from "react";

type Category = "economy" | "first_floor" | "apartment";
type Status = "pending" | "approved" | "rejected";
type Limits = Record<Category, { min: number | string; max: number | string }>;
type Proposal = {
  id: number;
  category: Category;
  from: string;
  to: string;
  nights: number;
  current: number;
  proposed: number;
  reasons: string[];
  status: Status;
};
type Payload = { ok: boolean; error?: string; notice?: string; limits: Limits | null; proposals: Proposal[]; syncedAt: string | null };

const CATEGORIES: { id: Category; label: string; rooms: string }[] = [
  { id: "economy", label: "Οικονομικό", rooms: "δωμάτια 2, 6" },
  { id: "first_floor", label: "Πρώτος όροφος", rooms: "δωμάτια 1, 3, 4" },
  { id: "apartment", label: "Διαμέρισμα", rooms: "8, 9, 10" },
];
const TABS: { id: Status; label: string }[] = [
  { id: "pending", label: "Προς έγκριση" },
  { id: "approved", label: "Εγκεκριμένες" },
  { id: "rejected", label: "Απορρίφθηκαν" },
];
const EMPTY: Limits = { economy: { min: "", max: "" }, first_floor: { min: "", max: "" }, apartment: { min: "", max: "" } };
const GROUND_BELOW_FIRST = 15;

const at = (iso: string) => new Date(`${iso}T12:00:00Z`);
const fmt = (iso: string, options: Intl.DateTimeFormatOptions) => at(iso).toLocaleDateString("el-GR", { timeZone: "UTC", ...options });
const shortDate = (iso: string) => fmt(iso, { day: "numeric", month: "short" });
const rangeLabel = (p: Proposal) => {
  if (p.from === p.to) return shortDate(p.from);
  return p.from.slice(0, 7) === p.to.slice(0, 7) ? `${Number(p.from.slice(8))}–${shortDate(p.to)}` : `${shortDate(p.from)} – ${shortDate(p.to)}`;
};

const card = "rounded-2xl border border-[#e3e9f0] bg-white p-4 sm:p-5";
const button = "min-h-11 rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-50";
const primary = `${button} bg-[#5443c9] text-white`;
const quiet = `${button} border border-[#d5dde6] bg-white text-[#1f2a3c]`;

export default function PricingApp() {
  const [data, setData] = useState<Payload | null>(null);
  const [limits, setLimits] = useState<Limits>(EMPTY);
  const [tab, setTab] = useState<Status>("pending");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function call(body?: unknown) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/staff/pricing/", {
        method: body ? "POST" : "GET",
        cache: "no-store",
        ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
      });
      const next = (await response.json()) as Payload;
      if (!next.ok) {
        setMessage(next.error || "Κάτι δεν πήγε καλά.");
        return;
      }
      setData(next);
      if (next.limits) setLimits(next.limits);
      if (next.notice) setMessage(next.notice);
    } catch {
      setMessage("Δεν υπάρχει σύνδεση. Δοκίμασε ξανά.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    void call();
  }, []);

  const decide = (ids: number[], status: Status) => call({ action: "decide", ids, status });
  const shown = (data?.proposals ?? []).filter((p) => p.status === tab);
  const months = [...new Set(shown.map((p) => p.from.slice(0, 7)))];

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-4 text-[#1f2a3c] sm:p-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">Προτάσεις τιμών</h1>
          <p className="mt-1 text-sm text-[#4b5b70]">
            Ανανεώνονται κάθε Δευτέρα. Η έγκριση αποθηκεύεται εδώ και δεν στέλνει τίποτα στο Beds24.
          </p>
          {data?.syncedAt && (
            <p className="text-sm text-[#4b5b70]">
              Κρατήσεις και τιμές Beds24 έως{" "}
              {new Date(data.syncedAt).toLocaleString("el-GR", { timeZone: "Europe/Athens", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
            </p>
          )}
        </div>
        {data?.limits && (
          <button type="button" className={quiet} disabled={busy} onClick={() => call({ action: "recompute" })}>
            Υπολόγισε ξανά
          </button>
        )}
      </header>

      <p role="status" className={message ? "rounded-xl bg-[#fff4d6] px-4 py-3 text-sm font-bold text-[#6b4a00]" : "sr-only"}>
        {message}
      </p>

      {data && (
        <details className={card} open={!data.limits}>
          <summary className="cursor-pointer font-bold">Όρια τιμών</summary>
          <p className="mt-2 text-sm text-[#4b5b70]">
            Καμία πρόταση δεν βγαίνει έξω από αυτά. Το ισόγειο (5, 7) ακολουθεί τον πρώτο όροφο, {GROUND_BELOW_FIRST} € κάτω.
          </p>
          <form
            className="mt-3 space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              void call({ action: "limits", limits });
            }}
          >
            {CATEGORIES.map((c) => (
              <div key={c.id} className="flex flex-wrap items-center gap-3">
                <span className="w-full text-sm font-bold sm:w-56">
                  {c.label} <span className="font-normal text-[#4b5b70]">({c.rooms})</span>
                </span>
                {(["min", "max"] as const).map((side) => (
                  <label key={side} className="flex items-center gap-2 text-sm">
                    {side === "min" ? "από" : "έως"}
                    <input
                      type="number"
                      inputMode="numeric"
                      required
                      min={20}
                      max={1000}
                      aria-label={`${c.label}, ${side === "min" ? "κατώτατη" : "ανώτατη"} τιμή`}
                      className="h-11 w-24 rounded-xl border border-[#d5dde6] px-3 text-base"
                      value={limits[c.id][side]}
                      onChange={(event) => setLimits({ ...limits, [c.id]: { ...limits[c.id], [side]: event.target.value } })}
                    />
                    €
                  </label>
                ))}
              </div>
            ))}
            <button type="submit" className={primary} disabled={busy}>
              Αποθήκευση και υπολογισμός
            </button>
          </form>
        </details>
      )}

      {data?.limits && (
        <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Κατάσταση προτάσεων">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tab === t.id}
              className={`${button} whitespace-nowrap ${tab === t.id ? "bg-[#e9e4fe] text-[#3b2f8a]" : "bg-white text-[#4b5b70]"}`}
              onClick={() => setTab(t.id)}
            >
              {t.label} ({data.proposals.filter((p) => p.status === t.id).length})
            </button>
          ))}
        </div>
      )}

      {!data && busy && <p className={card}>Φορτώνει…</p>}
      {data?.limits && !shown.length && (
        <p className={card}>{tab === "pending" ? "Καμία πρόταση αυτή την εβδομάδα. Οι τιμές μένουν όπως είναι." : "Τίποτα εδώ ακόμα."}</p>
      )}

      {data?.limits &&
        months.map((month) => {
          const rows = shown.filter((p) => p.from.startsWith(month));
          return (
            <section key={month} className={card}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-black">{fmt(`${month}-01`, { month: "long", year: "numeric" })}</h2>
                {tab === "pending" && rows.length > 1 && (
                  <button type="button" className={quiet} disabled={busy} onClick={() => decide(rows.map((p) => p.id), "approved")}>
                    Έγκριση και των {rows.length}
                  </button>
                )}
              </div>
              <ul className="mt-2 divide-y divide-[#e3e9f0]">
                {rows.map((p) => {
                  const name = CATEGORIES.find((c) => c.id === p.category)?.label ?? p.category;
                  const label = `${name}, ${rangeLabel(p)}`;
                  return (
                    <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                      <div className="min-w-0 flex-1 basis-64">
                        <div className="flex flex-wrap items-baseline gap-x-3">
                          <strong>{rangeLabel(p)}</strong>
                          <span className="text-sm text-[#4b5b70]">{name}</span>
                          <span className="tabular-nums">
                            {p.current} → <strong>{p.proposed} €</strong>
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-[#4b5b70]">
                          {p.reasons.join(" · ")}
                          {p.category === "first_floor" && ` · το ισόγειο πάει ${p.current - GROUND_BELOW_FIRST} → ${p.proposed - GROUND_BELOW_FIRST} €`}
                        </p>
                      </div>
                      {tab === "pending" ? (
                        <div className="flex gap-2">
                          <button type="button" className={primary} disabled={busy} aria-label={`Έγκριση: ${label}`} onClick={() => decide([p.id], "approved")}>
                            Έγκριση
                          </button>
                          <button type="button" className={quiet} disabled={busy} aria-label={`Απόρριψη: ${label}`} onClick={() => decide([p.id], "rejected")}>
                            Απόρριψη
                          </button>
                        </div>
                      ) : (
                        <button type="button" className={quiet} disabled={busy} aria-label={`Αναίρεση: ${label}`} onClick={() => decide([p.id], "pending")}>
                          Αναίρεση
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
    </main>
  );
}
