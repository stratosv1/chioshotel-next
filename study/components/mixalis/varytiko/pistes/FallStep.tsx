"use client";

// Ένα βήμα θεωρίας σε μία οθόνη: το σχήμα μένει πάντα αριστερά, δεξιά φαίνεται ένα κομμάτι τη φορά.
import { Fragment, useRef, useState, type ReactNode } from "react";
import { MBlock } from "../MathText";
import type { Example, Scene } from "../stories/data";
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

function Worked({ e }: { e: Example }) {
  const [solved, setSolved] = useState(false);
  const head = (t: string) => <p className="mt-4 text-[15px] font-bold text-[#8a5417]">{t}</p>;
  return (
    <div className="text-[16px] leading-7">
      {!solved ? (
        <>
      {head("Τι έγινε")}
      <p>
        <Rich t={e.given} />
      </p>
      {head("Τι ψάχνω")}
      <p className="font-semibold">
        <Rich t={e.find} />
      </p>
      {head("Τι σημαίνει κάθε γράμμα")}
      <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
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
        </>
      ) : (
        <>
      {head(`Ψάχνω: ${e.find}`)}
      {head("Πώς το λύνω")}
      <ol className="mt-1 space-y-3">
        {e.steps.map((st, k) => (
          <li key={st.why}>
            <p>
              <b>{k + 1}.</b> <Rich t={st.why} />
            </p>
            {st.f.map((f) => (
              <p key={f} className="mt-1 rounded-lg bg-[#fbf8f3] px-3 py-1.5 font-semibold">
                <Rich t={f} />
              </p>
            ))}
          </li>
        ))}
      </ol>
      {head("Τι βρήκα")}
      <p>
        <Rich t={e.answer} />
      </p>
        </>
      )}
      <button type="button" onClick={() => setSolved(!solved)} className="mt-4 rounded-2xl border-2 border-[#c9822f] px-5 py-2 font-semibold text-[#8a5417]">
        {solved ? "Δες ξανά την εκφώνηση" : "Δες τη λύση"}
      </button>
    </div>
  );
}

type Part = { id: string; label: string; body: ReactNode };

export function FallStep({ s, title, step, intro, onPrev, onNext }: { s: Scene; title: string; step: string; intro?: string; onPrev?: () => void; onNext: () => void }) {
  const [k, setK] = useState(0);
  const top = useRef<HTMLDivElement>(null);
  const { graph, calc, name } = useFall(s.fall!, k === 2);
  const law = s.law!;
  const parts: Part[] = [
    {
      id: "what",
      label: "Τι γίνεται",
      body: (
        <>
          {intro && (
            <p className="mb-3 rounded-2xl bg-[#fbf8f3] px-4 py-3 text-[16px] leading-7 text-[#4d4138]">
              <Rich t={intro} />
            </p>
          )}
          <p className="text-[17px] leading-8">
            <Rich t={s.story} />
          </p>
          <ul className="mt-4 divide-y divide-black/5 rounded-2xl bg-[#fbf8f3]">
            {s.changes.map((c) => (
              <li key={c.q} className="flex items-start gap-3 px-3 py-2 text-[16px] leading-6">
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
        </>
      ),
    },
    {
      id: "law",
      label: "Ποιος νόμος",
      body: (
        <div className="rounded-2xl bg-[#e8f4f0] px-4 py-4 text-[16px] leading-7">
          <p className="text-[18px] font-bold">
            <Rich t={law.name} />
          </p>
          <p className="mt-1">
            <Rich t={law.when} />
          </p>
          <p className="mt-3 font-semibold">Τι συγκρίνω:</p>
          <ul className="mt-1 list-disc space-y-2 pl-5">
            {law.compare.map((t) => (
              <li key={t}>
                <Rich t={t} />
              </li>
            ))}
          </ul>
        </div>
      ),
    },
    { id: "calc", label: "Υπολογίζω", body: calc },
    {
      id: "write",
      label: "Τι γράφω",
      body: (
        <ol className="space-y-4 rounded-2xl bg-[#eef3fc] px-4 py-4">
          {s.writeSteps!.map((w, n) => (
            <li key={w.f}>
              <p className="text-[16px] leading-7">
                <b>{n + 1}.</b> <Rich t={w.say} />
              </p>
              <p className="mt-1 text-center text-[17px] font-semibold">
                <MBlock t={w.f} />
              </p>
            </li>
          ))}
        </ol>
      ),
    },
    ...s.examples!.map((e, n) => ({
      id: `ex${n}`,
      label: s.examples!.length > 1 ? `Παράδειγμα ${n + 1}` : "Παράδειγμα",
      body: <Worked e={e} />,
    })),
    {
      id: "trap",
      label: "Πρόσεξε",
      body: (
        <div className="space-y-4 text-[16px] leading-7">
          <div className="rounded-2xl border-2 border-[#2c2825] p-4">
            <p className="mb-1 text-[17px] font-semibold">
              <Rich t={s.whyQ} />
            </p>
            <Paras t={s.whyA} />
          </div>
          {s.trap && (
            <div className="rounded-2xl bg-[#fcecea] p-4 text-[#7c1d17]">
              <p className="mb-1 font-bold">⚠️ Παγίδα</p>
              <Paras t={s.trap} />
            </div>
          )}
        </div>
      ),
    },
  ];
  const show = (n: number) => {
    setK(n);
    // Αν έχει κατέβει χαμηλά, γυρίζει στην αρχή του κομματιού.
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: "start" });
  };
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-10">
      <div className="lg:sticky lg:top-4">
        <p className="text-sm font-semibold text-[#857261]">{step}</p>
        <h3 className="mb-3 mt-1 text-2xl font-semibold leading-snug tracking-tight">
          <Rich t={title} />
        </h3>
        {graph}
        {k !== 2 && name && (
          <p className="text-center">
            <button type="button" onClick={() => show(2)} className="py-2 text-[15px] font-semibold text-[#2f5d8a] underline underline-offset-4">
              {name}: δες πώς υπολογίζονται οι ενέργειες
            </button>
          </p>
        )}
      </div>
      <div ref={top} className="scroll-mt-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Κομμάτια του βήματος">
          {parts.map((x, n) => (
            <button key={x.id} type="button" aria-pressed={n === k} onClick={() => show(n)} className={`rounded-full border-2 px-3 py-1.5 text-[14px] font-semibold ${n === k ? "border-[#2c2825] bg-[#2c2825] text-white" : "border-black/10 text-[#4d4138]"}`}>
              {x.label}
            </button>
          ))}
        </div>
        <div key={parts[k].id} className="mt-4">
          {parts[k].body}
        </div>
        <div className="mt-6 flex justify-between gap-3">
          <button type="button" disabled={k === 0 && !onPrev} onClick={() => (k > 0 ? show(k - 1) : onPrev!())} className="rounded-2xl border-2 border-[#2c2825] px-5 py-3 font-semibold disabled:opacity-30">
            ◀ Πίσω
          </button>
          <button type="button" onClick={() => (k + 1 < parts.length ? show(k + 1) : onNext())} className={`rounded-2xl px-5 py-3 font-semibold text-white ${k + 1 < parts.length ? "bg-[#c9822f]" : "bg-[#2c2825]"}`}>
            {k + 1 < parts.length ? `${parts[k + 1].label} ▶` : "Επόμενο βήμα ▶"}
          </button>
        </div>
      </div>
    </div>
  );
}
