"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

// Weekend / weekday offers by month (owner, 2026-12-02). Saved offers show at once on the
// deals pages (7 languages) and the AI Room Finder quotes the reduced price.

type Kind = "weekend" | "weekdays";
type Category = "economy" | "first_floor" | "ground_floor" | "apartment";

type PeriodOffer = {
  id: number;
  kind: Kind;
  months: string[];
  categories: Category[];
  discount: number;
  active: boolean;
  live: boolean;
  over: boolean;
};

type Draft = { id?: number; kind: Kind; months: string[]; categories: Category[]; discount: string; active: boolean };

const API = "/api/staff/offers/period/";

const KIND_LABEL: Record<Kind, { title: string; nights: string }> = {
  weekend: { title: "Σαββατοκύριακα", nights: "νύχτες Παρασκευής & Σαββάτου" },
  weekdays: { title: "Καθημερινές", nights: "νύχτες Κυριακής – Πέμπτης" },
};

const CATEGORY_LABEL: Record<Category, string> = {
  economy: "Economy (2, 6)",
  first_floor: "1ος όροφος (1, 3, 4)",
  ground_floor: "Ισόγειο (5, 7)",
  apartment: "Διαμερίσματα (8, 9, 10)",
};

const QUICK_DISCOUNTS = [10, 15, 20, 25, 30];

function monthLabel(month: string) {
  const text = new Intl.DateTimeFormat("el-GR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${month}-15T12:00:00Z`));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function shortMonth(month: string) {
  const text = new Intl.DateTimeFormat("el-GR", { month: "short", timeZone: "UTC" }).format(new Date(`${month}-15T12:00:00Z`));
  return `${text.charAt(0).toUpperCase()}${text.slice(1)} ${month.slice(2, 4)}`;
}

/** The current month and the next 17. */
function monthChoices(today: string) {
  const [y, m] = today.split("-").map(Number);
  return Array.from({ length: 18 }, (_, i) => {
    const date = new Date(Date.UTC(y, m - 1 + i, 1));
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}

const emptyDraft = (): Draft => ({ kind: "weekend", months: [], categories: [], discount: "20", active: true });

const chip = (on: boolean) =>
  `min-h-10 rounded-full border px-3.5 text-sm font-bold transition ${on ? "border-[#5443c9] bg-[#5443c9] text-white" : "border-[#cfd9e4] bg-white text-[#334155]"}`;

export default function PeriodOffersPanel({
  onMail,
  campaignLine,
  reloadToken = 0,
}: {
  /** Opens the email campaign drawer for an offer (key "period:<id>"). */
  onMail?: (key: string, title: string) => void;
  /** Shows whether the offer has been emailed, to whom, how far along. */
  campaignLine?: (key: string) => ReactNode;
  reloadToken?: number;
} = {}) {
  const [offers, setOffers] = useState<PeriodOffer[]>([]);
  const [today, setToday] = useState(() => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Athens" }).format(new Date()));
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const apply = useCallback((json: any) => {
    if (!json?.ok) {
      setError(json?.error || "Κάτι πήγε στραβά.");
      return false;
    }
    setOffers(json.offers ?? []);
    if (json.today) setToday(json.today);
    return true;
  }, []);

  useEffect(() => {
    fetch(API, { cache: "no-store" })
      .then((r) => r.json())
      .then(apply)
      .catch(() => setError("Δεν φορτώθηκαν οι προσφορές Σαββατοκύριακου / καθημερινών."));
  }, [apply, reloadToken]);

  const months = useMemo(() => monthChoices(today), [today]);

  async function send(init: RequestInit, url = API) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch(url, { cache: "no-store", ...init });
      const json = await res.json().catch(() => ({ ok: false, error: "Σφάλμα σύνδεσης." }));
      return apply(json);
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (!draft) return;
    const ok = await send({
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...draft, discount: Number(draft.discount) }),
    });
    if (ok) {
      setDraft(null);
      setNotice("Αποθηκεύτηκε. Φαίνεται στη σελίδα προσφορών και το AI Room Finder δίνει ήδη τη μειωμένη τιμή.");
    }
  }

  async function toggle(offer: PeriodOffer) {
    await send({
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...offer, active: !offer.active }),
    });
  }

  async function remove(offer: PeriodOffer) {
    if (!window.confirm(`Διαγραφή: ${KIND_LABEL[offer.kind].title} ${offer.months.map(shortMonth).join(", ")} −${offer.discount}%;`)) return;
    if (await send({ method: "DELETE" }, `${API}?id=${offer.id}`)) setNotice("Η προσφορά διαγράφηκε.");
  }

  const toggleIn = <T,>(list: T[], value: T) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  return (
    <section className="mb-6 rounded-2xl border border-[#c7bff7] bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">Σαββατοκύριακα & καθημερινές</h2>
          <p className="mt-1 max-w-[720px] text-sm text-[#5b6b80]">
            Έκπτωση ανά μήνα για όλα ή για συγκεκριμένα δωμάτια. Δημοσιεύεται στη σελίδα προσφορών και το AI Room Finder δείχνει τη
            μειωμένη τιμή. Αν η έκπτωση απευθείας κράτησης είναι μεγαλύτερη, ισχύει εκείνη — δεν προστίθενται.
          </p>
        </div>
        {!draft ? (
          <button type="button" onClick={() => setDraft(emptyDraft())} className="rounded-full bg-[#5443c9] px-5 py-2.5 text-sm font-black text-white shadow">
            + Νέα προσφορά Σ/Κ ή καθημερινών
          </button>
        ) : null}
      </div>

      {notice ? <div className="mt-3 rounded-xl bg-emerald-100 px-4 py-3 text-sm font-bold text-emerald-900">{notice}</div> : null}
      {error ? <div className="mt-3 rounded-xl bg-red-100 px-4 py-3 text-sm font-bold text-red-900">{error}</div> : null}

      {draft ? (
        <div className="mt-4 grid gap-5 rounded-2xl bg-[#f6f4ff] p-4">
          <div>
            <p className="mb-2 text-xs font-black uppercase tracking-wide text-[#5b6b80]">1 · Πότε</p>
            <div className="flex flex-wrap gap-2">
              {(["weekend", "weekdays"] as Kind[]).map((kind) => (
                <button key={kind} type="button" onClick={() => setDraft({ ...draft, kind })} className={chip(draft.kind === kind)}>
                  {KIND_LABEL[kind].title} <span className="font-medium opacity-80">· {KIND_LABEL[kind].nights}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-black uppercase tracking-wide text-[#5b6b80]">2 · Μήνες (ένας ή περισσότεροι)</p>
            <div className="flex flex-wrap gap-2">
              {months.map((month) => (
                <button key={month} type="button" onClick={() => setDraft({ ...draft, months: toggleIn(draft.months, month) })} className={chip(draft.months.includes(month))}>
                  {shortMonth(month)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-black uppercase tracking-wide text-[#5b6b80]">3 · Δωμάτια</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setDraft({ ...draft, categories: [] })} className={chip(draft.categories.length === 0)}>
                Όλα
              </button>
              {(Object.keys(CATEGORY_LABEL) as Category[]).map((category) => (
                <button key={category} type="button" onClick={() => setDraft({ ...draft, categories: toggleIn(draft.categories, category) })} className={chip(draft.categories.includes(category))}>
                  {CATEGORY_LABEL[category]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-black uppercase tracking-wide text-[#5b6b80]">4 · Έκπτωση</p>
            <div className="flex flex-wrap items-center gap-2">
              {QUICK_DISCOUNTS.map((value) => (
                <button key={value} type="button" onClick={() => setDraft({ ...draft, discount: String(value) })} className={chip(draft.discount === String(value))}>
                  {value}%
                </button>
              ))}
              <label className="inline-flex items-center gap-1.5 text-sm font-bold text-[#334155]">
                άλλο
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={70}
                  value={draft.discount}
                  onChange={(e) => setDraft({ ...draft, discount: e.target.value })}
                  className="h-10 w-20 rounded-xl border border-[#cfd9e4] bg-white px-3 text-sm"
                  aria-label="Έκπτωση %"
                />
                %
              </label>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-bold text-[#334155]">
            <input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} className="h-5 w-5" />
            Ενεργή (live στο site και στο AI Room Finder)
          </label>

          {draft.months.length ? (
            <p className="rounded-xl bg-white px-4 py-3 text-sm text-[#334155]">
              <strong>{KIND_LABEL[draft.kind].title}</strong> ({KIND_LABEL[draft.kind].nights}) · {draft.months.slice().sort().map(monthLabel).join(", ")} ·{" "}
              <strong>−{draft.discount || "?"}%</strong> ·{" "}
              {draft.categories.length ? draft.categories.map((c) => CATEGORY_LABEL[c]).join(", ") : "όλα τα δωμάτια"}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={save} className="min-h-11 rounded-full bg-[#5443c9] px-6 text-sm font-black text-white shadow disabled:opacity-50">
              {busy ? "Αποθήκευση…" : draft.id ? "Αποθήκευση αλλαγών" : "Αποθήκευση & δημοσίευση"}
            </button>
            <button type="button" disabled={busy} onClick={() => setDraft(null)} className="min-h-11 rounded-full border border-[#cfd9e4] bg-white px-5 text-sm font-bold text-[#334155]">
              Άκυρο
            </button>
          </div>
        </div>
      ) : null}

      {offers.length ? (
        <ul className="mt-4 grid gap-2">
          {offers.map((offer) => (
            <li key={offer.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e3e9f0] px-4 py-3">
              <div className="min-w-0">
                <p className="font-black">
                  {KIND_LABEL[offer.kind].title} · −{offer.discount}%{" "}
                  <span
                    className={`ml-1 rounded-full px-2 py-0.5 text-xs font-black ${
                      offer.over ? "bg-[#e3e9f0] text-[#334155]" : offer.live ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {offer.over ? "Έληξε" : offer.live ? "Live" : "Ανενεργή"}
                  </span>
                </p>
                <p className="text-sm text-[#5b6b80]">
                  {offer.months.map(shortMonth).join(", ")} · {offer.categories.length ? offer.categories.map((c) => CATEGORY_LABEL[c]).join(", ") : "όλα τα δωμάτια"}
                </p>
                {campaignLine ? campaignLine(`period:${offer.id}`) : null}
              </div>
              <div className="flex flex-wrap gap-2">
                {offer.live && onMail ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onMail(`period:${offer.id}`, `${KIND_LABEL[offer.kind].title} · ${offer.months.map(shortMonth).join(", ")} · −${offer.discount}%`)}
                    className="rounded-full bg-[#5443c9] px-4 py-1.5 text-sm font-black text-white shadow-sm"
                  >
                    ✉️ Αποστολή σε πελάτες
                  </button>
                ) : null}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setDraft({ id: offer.id, kind: offer.kind, months: offer.months, categories: offer.categories, discount: String(offer.discount), active: offer.active })}
                  className="rounded-full border border-[#cfd9e4] px-4 py-1.5 text-sm font-bold"
                >
                  Αλλαγή
                </button>
                {!offer.over ? (
                  <button type="button" disabled={busy} onClick={() => toggle(offer)} className="rounded-full border border-[#cfd9e4] px-4 py-1.5 text-sm font-bold">
                    {offer.active ? "Παύση" : "Ενεργοποίηση"}
                  </button>
                ) : null}
                <button type="button" disabled={busy} onClick={() => remove(offer)} className="rounded-full border border-red-200 px-4 py-1.5 text-sm font-bold text-red-800">
                  Διαγραφή
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : !draft ? (
        <p className="mt-3 text-sm text-[#5b6b80]">Δεν υπάρχει ακόμα προσφορά Σαββατοκύριακου ή καθημερινών.</p>
      ) : null}
    </section>
  );
}
