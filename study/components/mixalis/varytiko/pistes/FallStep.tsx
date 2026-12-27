"use client";

// Ένα βήμα θεωρίας σε μία οθόνη: το σχήμα μένει πάντα αριστερά, δεξιά φαίνεται ένα κομμάτι τη φορά.
import { Fragment, useRef, useState, type ReactNode } from "react";
import { MBlock } from "../MathText";
import { WrongThought } from "../Reveal";
import type { Example, Guess, Scene } from "../stories/data";
import { Rich } from "../thema2/Thema2Gym";
import { useFall } from "./FallVis";

const SIGN = {
  up: ["↑", "bg-[#1f8a70]", "μεγαλώνει"],
  down: ["↓", "bg-[#d9342b]", "μικραίνει"],
  zero: ["0", "bg-[#2c2825]", "γίνεται μηδέν"],
  same: ["=", "bg-[#857261]", "μένει ίδιο"],
} as const;

function Paras({ t }: { t: string }) {
  return (
    <div className="space-y-2">
      {t.split("\n").map((p) => (
        <p key={p}>
          <Rich t={p} />
        </p>
      ))}
    </div>
  );
}

/** Ένα παράδειγμα σε μικρές σελίδες: εκφώνηση, γράμματα, μία σελίδα για κάθε πράξη, απάντηση. */
function examplePages(e: Example): ReactNode[] {
  const head = (t: string) => <p className="text-[15px] font-bold text-[#8a5417]">{t}</p>;
  const aim = (
    <p className="mb-3 rounded-lg bg-[#fbf8f3] px-3 py-2 text-[15px] leading-6">
      <b className="text-[#8a5417]">Ψάχνω:</b> <Rich t={e.find} />
    </p>
  );
  return [
    <Fragment key="given">
      {e.title && <p className="mb-2 text-[17px] font-bold">{e.title}</p>}
      {head("Τι έγινε")}
      <p className="mb-4">
        <Rich t={e.given} />
      </p>
      {head("Τι ψάχνω")}
      <p className="text-[17px] font-semibold">
        <Rich t={e.find} />
      </p>
    </Fragment>,
    <Fragment key="symbols">
      {head("Τι σημαίνει κάθε γράμμα που θα χρησιμοποιήσω")}
      <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
        {e.symbols.map(([k, v]) => (
          <Fragment key={k}>
            <dt className="font-bold">
              <Rich t={k} />
            </dt>
            <dd>
              <Rich t={v} />
            </dd>
          </Fragment>
        ))}
      </dl>
    </Fragment>,
    ...e.steps.map((st, k) => (
      <Fragment key={st.why}>
        {aim}
        {head(`Πράξη ${k + 1} από ${e.steps.length}`)}
        <p>
          <Rich t={st.why} />
        </p>
        {st.f.map((f) => (
          <p key={f} className="mt-2 rounded-lg bg-[#eef3fc] px-3 py-2 text-[17px] font-semibold">
            <Rich t={f} />
          </p>
        ))}
      </Fragment>
    )),
    <Fragment key="answer">
      {aim}
      {head("Τι βρήκα")}
      <p className="text-[17px] leading-8">
        <Rich t={e.answer} />
      </p>
    </Fragment>,
  ];
}

/** Χωρίζει ένα μακρύ κείμενο σε σελίδες των n παραγράφων. */
const chunks = (t: string, n: number) => {
  const p = t.split("\n");
  return Array.from({ length: Math.ceil(p.length / n) }, (_, k) => p.slice(k * n, k * n + n).join("\n"));
};

/** Τι μάντεψε σε κάθε βήμα (−1: δεν ξέρω). Κρατιέται όσο είναι ανοιχτή η σελίδα, δεν αποθηκεύεται και δεν βαθμολογείται. */
const GUESSED = new Map<string, number>();

function GuessPart({ g, picked, ended, onPick }: { g: Guess; picked: number | undefined; ended: boolean; onPick: (n: number) => void }) {
  const show = picked !== undefined && ended;
  return (
    <div>
      <p className="text-[15px] font-bold text-[#8a5417]">Πριν δεις την κίνηση: τι νομίζεις;</p>
      <p className="mt-1 text-[17px] font-semibold leading-7">
        <Rich t={g.q} />
      </p>
      <div className="mt-3 grid gap-2">
        {[...g.opts, "Δεν ξέρω, θέλω να το δω."].map((t, i) => {
          const n = i < g.opts.length ? i : -1;
          const mine = picked === n;
          const good = show && n === g.ok;
          if (show && !mine && !good) return null; // μετά μένουν μόνο η δική του και η σωστή
          return (
            <button
              key={t}
              type="button"
              disabled={show}
              aria-pressed={mine}
              onClick={() => onPick(n)}
              className={`rounded-2xl border-2 px-4 py-2 text-left text-[16px] leading-6 ${good ? "border-[#1f8a70] bg-[#e9f6f1]" : mine ? "border-[#c9822f] bg-[#fdf3e6]" : "border-black/10 bg-white"}`}
            >
              <Rich t={t} />
              {mine ? <span className="ml-2 text-[14px] font-semibold text-[#8a5417]">← είπες</span> : null}
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="mt-3 space-y-2">
        {picked === undefined ? (
          <p className="text-[15px] text-[#5c534c]">Δεν βαθμολογείται. Σκέψου και το γιατί.</p>
        ) : !show ? (
          <p className="font-semibold">Ωραία. Πάτα Play ως την τελευταία στάση, για να δεις αν έγινε έτσι.</p>
        ) : (
          <>
            {picked >= 0 && picked !== g.ok ? (
              <p className="rounded-2xl bg-[#fcecea] px-4 py-3 text-[#7c1d17]">
                <b>Τι δεν στέκει στη σκέψη σου: </b>
                <Rich t={g.no[picked]} />
              </p>
            ) : null}
            <p className="rounded-2xl bg-[#e9f6f1] px-4 py-3 text-[#155c4b]">
              <b>{picked === g.ok ? "Το βρήκες. " : "Τι έγινε: "}</b>
              <Rich t={g.why} />
            </p>
          </>
        )}
      </div>
    </div>
  );
}

/** Κάθε κομμάτι έχει μία ή περισσότερες μικρές σελίδες, ώστε να χωράει στην οθόνη. */
type Part = { id: string; label: string; pages: ReactNode[] };

export function FallStep({ s, title, step, intro, onPrev, onNext }: { s: Scene; title: string; step: string; intro?: string; onPrev?: () => void; onNext: () => void }) {
  const guess = s.guess;
  const [picked, setPicked] = useState(() => GUESSED.get(s.when));
  // Το πρώτο κομμάτι είναι η πρόβλεψη. Αν την έχει κάνει ήδη, ξεκινά από το «Τι γίνεται».
  const [k, setK] = useState(guess && picked !== undefined ? 1 : 0);
  const [page, setPage] = useState(0);
  const top = useRef<HTMLDivElement>(null);
  const CALC = guess ? 3 : 2;
  const { graph, calc, ended, name } = useFall(s.fall!, k === CALC, guess && picked === undefined ? () => show(0) : undefined);
  const law = s.law!;
  const LAW = "rounded-2xl bg-[#e8f4f0] px-4 py-4 text-[16px] leading-7";
  const lawHead = (
    <>
      <p className="text-[18px] font-bold">
        <Rich t={law.name} />
      </p>
      <p className="mt-1">
        <Rich t={law.when} />
      </p>
      {law.why && (
        <p className="mt-3">
          <b>Γιατί αυτόν: </b>
          <Rich t={law.why} />
        </p>
      )}
    </>
  );
  const lawCompare = (
    <>
      <p className="font-semibold">Τι συγκρίνω:</p>
      <ul className="mt-1 list-disc space-y-1 pl-5">
        {law.compare.map((t) => (
          <li key={t}>
            <Rich t={t} />
          </li>
        ))}
      </ul>
    </>
  );
  const parts: Part[] = [
    ...(guess
      ? [
          {
            id: "guess",
            label: "Μάντεψε",
            pages: [
              <GuessPart
                key="guess"
                g={guess}
                picked={picked}
                ended={ended}
                onPick={(n) => {
                  GUESSED.set(s.when, n);
                  setPicked(n);
                }}
              />,
            ],
          },
        ]
      : []),
    {
      id: "what",
      label: "Τι γίνεται",
      pages: [
        <Fragment key="story">
          {intro && (
            <p className="mb-3 rounded-2xl bg-[#fbf8f3] px-4 py-2 text-[15px] leading-6 text-[#4d4138]">
              <Rich t={intro} />
            </p>
          )}
          <p className="text-[16px] leading-7">
            <Rich t={s.story} />
          </p>
          <ul className="mt-3 divide-y divide-black/5 rounded-2xl bg-[#fbf8f3]">
            {s.changes.map((c) => (
              <li key={c.q} className="flex items-start gap-3 px-3 py-1.5 text-[15px] leading-6">
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold text-white ${SIGN[c.d][1]}`} aria-label={SIGN[c.d][2]}>
                  {SIGN[c.d][0]}
                </span>
                <span>
                  <b>
                    <Rich t={c.q} />
                  </b>{" "}
                  · <Rich t={c.t} />
                </span>
              </li>
            ))}
          </ul>
        </Fragment>,
      ],
    },
    {
      id: "law",
      label: "Νόμος",
      pages: [
        ...(law.wrong
          ? [
              <div key="law" className={LAW}>
                {lawHead}
              </div>,
              <div key="compare" className={LAW}>
                {lawCompare}
              </div>,
              <WrongThought key="wrong" w={law.wrong} />,
            ]
          : [
              <div key="law" className={LAW}>
                {lawHead}
                <div className="mt-3">{lawCompare}</div>
              </div>,
            ]),
      ],
    },
    { id: "calc", label: "Υπολογίζω", pages: [calc] },
    {
      id: "write",
      label: "Τι γράφω",
      pages: [
        <ol key="write" className="space-y-2 rounded-2xl bg-[#eef3fc] px-4 py-3">
          {s.writeSteps!.map((w, n) => (
            <li key={w.f}>
              <p className="text-[15px] leading-6">
                <b>{n + 1}.</b> <Rich t={w.say} />
              </p>
              <p className="mt-1 text-center text-[17px] font-semibold">
                <MBlock t={w.f} />
              </p>
            </li>
          ))}
          {s.writeKey && (
            <li className="border-t border-black/10 pt-2 text-[14px] leading-6 text-[#4d4138]">
              <b>Δείκτες:</b> <Rich t={s.writeKey} />
            </li>
          )}
        </ol>,
      ],
    },
    ...(s.examples?.length ? [{ id: "ex", label: s.examples.length > 1 ? "Παραδείγματα" : "Παράδειγμα", pages: s.examples.flatMap(examplePages) }] : []),
    {
      id: "trap",
      label: "Πρόσεξε",
      pages: [
        <div key="why" className="rounded-2xl border-2 border-[#2c2825] p-4">
          <p className="mb-1 text-[17px] font-semibold">
            <Rich t={s.whyQ} />
          </p>
          <Paras t={s.whyA} />
        </div>,
        ...chunks(s.trap ?? "", 4)
          .filter(Boolean)
          .map((t) => (
            <div key={t} className="rounded-2xl bg-[#fcecea] p-4 text-[#7c1d17]">
              <p className="mb-1 font-bold">⚠️ Παγίδα</p>
              <Paras t={t} />
            </div>
          )),
      ],
    },
  ];
  const pages = parts[k].pages;
  const show = (n: number, pg = 0) => {
    setK(n);
    setPage(pg);
    // Αν έχει κατέβει χαμηλά, γυρίζει στην αρχή του κομματιού.
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: "start" });
  };
  const next = () => (page + 1 < pages.length ? show(k, page + 1) : k + 1 < parts.length ? show(k + 1) : onNext());
  const prev = () => (page > 0 ? show(k, page - 1) : k > 0 ? show(k - 1, parts[k - 1].pages.length - 1) : onPrev!());
  const nextLabel = page + 1 < pages.length ? "Επόμενο" : k + 1 < parts.length ? parts[k + 1].label : "Επόμενο βήμα";
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-10">
      <div className="lg:sticky lg:top-4">
        <p className="text-sm font-semibold text-[#857261]">{step}</p>
        <h3 className="mb-3 mt-1 text-2xl font-semibold leading-snug tracking-tight">
          <Rich t={title} />
        </h3>
        {graph}
        {k !== CALC && name && (!guess || picked !== undefined) && (
          <p className="text-center">
            <button type="button" onClick={() => show(CALC)} className="py-2 text-[15px] font-semibold text-[#2f5d8a] underline underline-offset-4">
              {name}: δες τους υπολογισμούς
            </button>
          </p>
        )}
      </div>
      <div ref={top} className="flex scroll-mt-4 flex-col lg:min-h-[440px]">
        <div className="flex flex-wrap gap-1" role="group" aria-label="Κομμάτια του βήματος">
          {parts.map((x, n) => (
            <button key={x.id} type="button" aria-pressed={n === k} onClick={() => show(n)} className={`rounded-full border-2 px-2 py-1 text-[13px] font-semibold ${n === k ? "border-[#2c2825] bg-[#2c2825] text-white" : "border-black/10 text-[#4d4138]"}`}>
              {x.label}
            </button>
          ))}
        </div>
        <div key={`${parts[k].id}-${page}`} className="mt-3 flex-1 text-[16px] leading-7">
          {pages[page]}
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <button type="button" disabled={k === 0 && page === 0 && !onPrev} onClick={prev} className="rounded-2xl border-2 border-[#2c2825] px-4 py-2 font-semibold disabled:opacity-30">
            ◀ Πίσω
          </button>
          {pages.length > 1 && (
            <span className="text-sm font-semibold text-[#857261]">
              {page + 1} / {pages.length}
            </span>
          )}
          <button type="button" onClick={next} className={`rounded-2xl px-5 py-2.5 font-semibold text-white ${nextLabel === "Επόμενο βήμα" ? "bg-[#2c2825]" : "bg-[#c9822f]"}`}>
            {nextLabel} ▶
          </button>
        </div>
      </div>
    </div>
  );
}
