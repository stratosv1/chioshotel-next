"use client";

import { useEffect, useState } from "react";
import type { Civ } from "@/lib/sideris/history-types";
import { SECTIONS, DEV_QUESTIONS } from "@/lib/sideris/history-data";
import { CIV_INFO, TIMELINE } from "@/lib/sideris/history-extra";
import { ProgressProvider, useProgress } from "./common";
import { Study } from "./Study";
import { Compare } from "./Compare";
import { Questions, Sources } from "./Questions";
import { Practice } from "./Practice";
import { Cards, Traps } from "./Cards";
import { Exam } from "./Exam";

const TABS = [
  { id: "yli", label: "Ύλη" },
  { id: "sygkrisi", label: "Σύγκριση" },
  { id: "erotiseis", label: "Ερωτήσεις" },
  { id: "piges", label: "Πηγές" },
  { id: "exaskisi", label: "Εξάσκηση" },
  { id: "kartes", label: "Κάρτες" },
  { id: "pagides", label: "Παγίδες" },
  { id: "diagonisma", label: "Διαγώνισμα" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const CIVS: Civ[] = ["k", "m", "y"];

const BAND_DATES: Record<Civ, string> = { k: "3η – 2η χιλιετία π.Χ.", m: "2η χιλιετία π.Χ. (ανάκτορα 1900–1450)", y: "1600 – 1100 π.Χ. (ακμή 14ος–13ος αι.)" };

function Timeline({ civ, onPick }: { civ: Civ | "all"; onPick: (c: Civ | "all") => void }) {
  const span = TIMELINE.to - TIMELINE.from;
  const pct = (yr: number) => ((yr - TIMELINE.from) / span) * 100;
  const ticks = [-3000, -2500, -2000, -1500, -1000];
  return (
    <figure className="mt-6" aria-label="Γραμμή του χρόνου των τριών πολιτισμών">
      <div className="relative">
        {ticks.map((t) => (
          <span key={t} className="absolute bottom-6 top-0 w-px bg-white/10" style={{ left: `${pct(t)}%` }} aria-hidden />
        ))}
        <div className="space-y-2.5">
          {TIMELINE.bands.map((b) => {
            const active = civ === "all" || civ === b.civ;
            return (
              <button
                key={b.civ}
                type="button"
                onClick={() => onPick(civ === b.civ ? "all" : b.civ)}
                aria-pressed={civ === b.civ}
                className={`block w-full text-left transition ${active ? "opacity-100" : "opacity-40"}`}
              >
                <span className="mb-1 block text-xs text-[#cdd5e6] sm:text-sm" style={{ paddingLeft: `${Math.min(pct(b.from), 55)}%` }}>
                  <b className="text-white">{b.label}</b> · {BAND_DATES[b.civ]}
                </span>
                <span className="relative block h-4 sm:h-5">
                  <span
                    className="absolute inset-y-0 rounded-full"
                    style={{ left: `${pct(b.from)}%`, width: `${pct(b.to) - pct(b.from)}%`, background: CIV_INFO[b.civ].color }}
                  />
                  {TIMELINE.events
                    .filter((e) => e.civ === b.civ)
                    .map((e) => (
                      <span
                        key={e.label}
                        title={`${-e.at} π.Χ. · ${e.label}`}
                        className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#1d2a44] bg-white"
                        style={{ left: `${pct(e.at)}%` }}
                      />
                    ))}
                </span>
              </button>
            );
          })}
        </div>
        <div className="relative mt-2 h-5 text-[11px] text-[#b9c3d8] sm:text-xs">
          {ticks.map((t, i) => (
            <span
              key={t}
              className="absolute whitespace-nowrap"
              style={{ left: `${pct(t)}%`, transform: i === ticks.length - 1 ? "translateX(-100%)" : "translateX(-50%)" }}
            >
              {-t}
            </span>
          ))}
        </div>
      </div>
      <figcaption className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#b9c3d8]">
        {TIMELINE.events.map((e) => (
          <span key={e.label}>
            <b className="text-white">{-e.at}</b> {e.label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

function Summary() {
  const { p } = useProgress();
  const secs = SECTIONS.filter((s) => p.known[`sec:${s.id}`]).length;
  const devs = DEV_QUESTIONS.filter((_, i) => p.known[`dev:${i}`]).length;
  const mistakes = Object.keys(p.mistakes).length;
  const last = p.exams[p.exams.length - 1];
  const items = [
    { label: "ενότητες", value: `${secs}/${SECTIONS.length}` },
    { label: "ερωτήσεις", value: `${devs}/${DEV_QUESTIONS.length}` },
    { label: "λάθη για επανάληψη", value: String(mistakes) },
    { label: "τελευταίο διαγώνισμα", value: last ? `${last.score}/20` : "–" },
  ];
  return (
    <dl className="mt-5 grid gap-2 max-sm:grid-cols-[repeat(2,minmax(0,1fr))] sm:grid-cols-[repeat(4,minmax(0,1fr))]">
      {items.map((it) => (
        <div key={it.label} className="rounded-xl bg-white/10 px-3 py-2">
          <dt className="text-xs text-[#b9c3d8]">{it.label}</dt>
          <dd className="font-serif text-xl font-semibold tabular-nums text-white">{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function App() {
  const [tab, setTab] = useState<TabId>("yli");
  const [civ, setCiv] = useState<Civ | "all">("all");

  useEffect(() => {
    const h = window.location.hash.slice(1);
    if (TABS.some((t) => t.id === h)) setTab(h as TabId);
  }, []);

  const go = (id: TabId) => {
    setTab(id);
    history.replaceState(null, "", `#${id}`);
    const el = document.getElementById("istoria-tabs");
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView();
  };

  const usesCiv = !["sygkrisi", "pagides", "diagonisma"].includes(tab);

  return (
    <div>
      <header className="overflow-hidden rounded-3xl bg-[#1d2a44] p-6 text-white shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b9c3d8]">Ιστορία · Α΄ Γυμνασίου · Κεφ. 3–5 · σελ. 21–36</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">Κυκλάδες, Κρήτη, Μυκήνες</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#cdd5e6] sm:text-base">
          Οι τρεις πολιτισμοί της Εποχής του Χαλκού στο Αιγαίο: το κείμενο του βιβλίου, οι σημειώσεις της καθηγήτριας, συγκρίσεις, πηγές και
          διαγωνίσματα στη μορφή της τάξης. Πάτα έναν πολιτισμό στη γραμμή του χρόνου για να δεις μόνο αυτόν.
        </p>
        <Timeline civ={civ} onPick={setCiv} />
        <Summary />
      </header>

      <nav id="istoria-tabs" aria-label="Ενότητες" className="sticky top-0 z-10 -mx-4 mt-4 flex gap-1 overflow-x-auto border-b border-black/10 bg-[#f3efe8]/95 px-4 backdrop-blur sm:mx-0 sm:px-0">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => go(t.id)}
            aria-current={tab === t.id ? "page" : undefined}
            className={`min-h-[52px] shrink-0 border-b-[3px] px-3 text-sm font-semibold transition sm:px-4 sm:text-[15px] ${tab === t.id ? "border-[#1d2a44] text-[#1d2a44]" : "border-transparent text-[#7b6f64] hover:text-[#2c2825]"}`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {usesCiv && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm text-[#6b625b]">Πολιτισμός:</span>
          <button
            type="button"
            onClick={() => setCiv("all")}
            className={`min-h-9 rounded-full px-3 text-sm font-semibold ${civ === "all" ? "bg-[#1d2a44] text-white" : "bg-white text-[#2c2825] ring-1 ring-black/10"}`}
          >
            Όλοι
          </button>
          {CIVS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCiv(c)}
              className="min-h-9 rounded-full px-3 text-sm font-semibold ring-1"
              style={civ === c ? { background: CIV_INFO[c].color, color: "#fff", borderColor: CIV_INFO[c].color } : { background: CIV_INFO[c].soft, color: CIV_INFO[c].ink, boxShadow: "none" }}
            >
              {CIV_INFO[c].name}
            </button>
          ))}
        </div>
      )}

      <div className="mt-6">
        {tab === "yli" && <Study civ={civ} />}
        {tab === "sygkrisi" && <Compare />}
        {tab === "erotiseis" && <Questions civ={civ} />}
        {tab === "piges" && <Sources civ={civ} />}
        {tab === "exaskisi" && <Practice civ={civ} />}
        {tab === "kartes" && <Cards key={civ} civ={civ} />}
        {tab === "pagides" && <Traps />}
        {tab === "diagonisma" && <Exam />}
      </div>
    </div>
  );
}

export function HistoryApp() {
  return (
    <ProgressProvider>
      <App />
    </ProgressProvider>
  );
}
