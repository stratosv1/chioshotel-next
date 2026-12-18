"use client";

import { useMemo, useState } from "react";
import type { Civ } from "@/lib/sideris/history-types";
import { CIV_INFO, COMPARE, GROUP_B_POOL, INFLUENCE, SORT_ITEMS } from "@/lib/sideris/history-extra";
import { Btn, Card, OpenAnswer, SectionTitle, Src, shuffle, useProgress } from "./common";

const CIVS: Civ[] = ["k", "m", "y"];

function CompareTable() {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  return (
    <div className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
      {COMPARE.map((row) => (
        <div key={row.id} className="border-b border-black/10 last:border-b-0">
          <div className="grid md:grid-cols-[150px_1fr_1fr_1fr]">
            <div className="flex items-center gap-2 bg-[#faf7f2] p-3 md:items-start">
              <span className="text-xl" aria-hidden>
                {row.icon}
              </span>
              <span className="font-serif text-lg font-semibold leading-tight">{row.theme}</span>
            </div>
            {CIVS.map((c) => (
              <div key={c} className="border-t border-black/5 p-3 md:border-l md:border-t-0">
                <p className="mb-1 flex items-center gap-1.5 text-xs font-bold" style={{ color: CIV_INFO[c].ink }}>
                  <span className="inline-block h-2 w-2 rounded-full" style={{ background: CIV_INFO[c].color }} />
                  {CIV_INFO[c].name}
                </p>
                <ul className="space-y-1.5 text-[14.5px] leading-6">
                  {row.cells[c].map((cell) => (
                    <li key={cell.text} className={cell.src ? "" : "italic text-[#8a7d70]"}>
                      {cell.text}
                      <Src>{cell.src}</Src>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-black/5 bg-[#fbfaf7] px-3 py-2">
            <button type="button" onClick={() => setOpen((o) => ({ ...o, [row.id]: !o[row.id] }))} className="text-sm font-semibold text-[#1d2a44] hover:underline">
              {open[row.id] ? "▾" : "▸"} Πώς το γράφω στο τεστ
            </button>
            {open[row.id] && <p className="sx-pop mt-1 text-[15px] leading-7 text-[#2c2825]">{row.takeaway}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}

function SortGame() {
  const { miss, fixMiss } = useProgress();
  const [deck, setDeck] = useState(() => shuffle(SORT_ITEMS));
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<Civ | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const item = deck[i];
  const done = i >= deck.length;

  const answer = (c: Civ) => {
    if (pick) return;
    setPick(c);
    const key = `sort:${item.text}`;
    if (c === item.civ) {
      setScore((s) => s + 1);
      setStreak((s) => s + 1);
      fixMiss(key);
    } else {
      setStreak(0);
      miss(key);
    }
  };

  if (done) {
    return (
      <Card>
        <p className="font-serif text-2xl font-semibold">
          {score}/{deck.length} σωστά
        </p>
        <p className="mt-1 text-[#6b625b]">{score === deck.length ? "Τέλειο! Τα ξεχωρίζεις όλα." : "Ξαναπαίξε για να τα πετύχεις όλα."}</p>
        <Btn
          kind="primary"
          className="mt-3"
          onClick={() => {
            setDeck(shuffle(SORT_ITEMS));
            setI(0);
            setScore(0);
            setStreak(0);
            setPick(null);
          }}
        >
          Ξανά
        </Btn>
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex items-center justify-between text-sm text-[#6b625b]">
        <span>
          {i + 1}/{deck.length} · σωστά {score}
        </span>
        {streak >= 3 && <span className="sx-bounce font-semibold text-[#b5562a]">Σερί {streak} 🔥</span>}
      </div>
      <p className="mt-3 font-serif text-xl font-semibold leading-snug sm:text-2xl">«{item.text}»</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {CIVS.map((c) => {
          const isRight = pick && c === item.civ;
          const isWrong = pick === c && c !== item.civ;
          return (
            <button
              key={c}
              type="button"
              onClick={() => answer(c)}
              className={`min-h-12 rounded-xl border-2 px-3 py-2 font-semibold transition ${isWrong ? "sx-shake" : ""}`}
              style={{
                borderColor: CIV_INFO[c].color,
                background: isRight ? CIV_INFO[c].color : isWrong ? "#fbe9e7" : CIV_INFO[c].soft,
                color: isRight ? "#fff" : CIV_INFO[c].ink,
              }}
            >
              {CIV_INFO[c].name}
            </button>
          );
        })}
      </div>
      {pick && (
        <div className="sx-pop mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-[#6b625b]">
            {pick === item.civ ? "Σωστά." : `Ανήκει στον ${CIV_INFO[item.civ].name}.`} <Src>{item.src}</Src>
          </p>
          <Btn
            kind="primary"
            onClick={() => {
              setPick(null);
              setI((n) => n + 1);
            }}
          >
            Επόμενο →
          </Btn>
        </div>
      )}
    </Card>
  );
}

export function Compare() {
  const writeQs = useMemo(() => GROUP_B_POOL.filter((q) => !("source" in q)), []);
  return (
    <section className="space-y-10">
      <div>
        <SectionTitle
          kicker="Η καρδιά της προετοιμασίας"
          title="Σύγκρινε τους τρεις πολιτισμούς"
          lead="Κάθε φράση είναι από το κείμενο, με τη σελίδα ή «Σημειώσεις». Όπου το βιβλίο δεν λέει κάτι, το γράφει: στο τεστ μη συμπληρώνεις από το μυαλό σου. Στο τέλος κάθε θέματος, «Πώς το γράφω στο τεστ» δίνει τη διαφορά έτοιμη."
        />
        <CompareTable />
      </div>

      <div>
        <SectionTitle title="Τι πήραν οι Μυκηναίοι από τους Μινωίτες;" lead="Συχνή ερώτηση: η επίδραση και η πρωτοτυπία." />
        <div className="grid gap-4 md:grid-cols-2">
          <Card civ="m">
            <p className="font-semibold" style={{ color: CIV_INFO.m.ink }}>
              Από τους Μινωίτες
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px] leading-6">
              {INFLUENCE.borrowed.map((b) => (
                <li key={b.text}>
                  {b.text}
                  <Src>{b.src}</Src>
                </li>
              ))}
            </ul>
          </Card>
          <Card civ="y">
            <p className="font-semibold" style={{ color: CIV_INFO.y.ink }}>
              Δικά τους
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px] leading-6">
              {INFLUENCE.own.map((b) => (
                <li key={b.text}>
                  {b.text}
                  <Src>{b.src}</Src>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <div>
        <SectionTitle title="Σε ποιον πολιτισμό ανήκει;" lead="Μια φράση από το βιβλίο, τρεις επιλογές. Γρήγορο και χρήσιμο για τις αντιστοιχίσεις." />
        <SortGame />
      </div>

      <div>
        <SectionTitle title="Γράψε τη σύγκριση" lead="Ερωτήσεις σύγκρισης όπως στα διαγωνίσματα. Γράψε, άνοιξε το πρότυπο και τσέκαρε τι έγραψες." />
        <div className="space-y-4">
          {writeQs.map((q, i) => (
            <Card key={q.prompt} civ="all">
              <p className="font-serif text-lg font-semibold leading-snug">{q.prompt}</p>
              <OpenAnswer id={`cmp:${i}`} a={q.a} points={q.points} />
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
