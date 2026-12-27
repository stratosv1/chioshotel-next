"use client";

// «Λυμένες ασκήσεις»: η εκφώνηση μένει αριστερά με φωτισμένες τις λέξεις-κλειδιά. Δεξιά, ένα στάδιο
// τη φορά: ο μαθητής απαντά πρώτα, βλέπει γιατί, και μετά ανοίγει το επόμενο.
import { Fragment, useRef, useState } from "react";
import { MBlock } from "../MathText";
import { Reveal } from "../Reveal";
import { Rich as RichText } from "../thema2/Thema2Gym";
import { readOf } from "./family";
import { STAGES, type Solved } from "./lymenes4";
import { OrbitFigure } from "./OrbitFig";
import { PullFigure } from "./PullVis";

/** Άσκηση που είναι ανοιχτή, στάδιο κάθε άσκησης, και απαντήσεις (−1 = «Δεν ξέρω»). */
export type SolvedMemory = { cur: number; at: Record<string, number>; picks: Record<string, number[]> };
const START: SolvedMemory = { cur: 0, at: {}, picks: {} };

/** Αριθμός και μονάδα μένουν στην ίδια γραμμή. */
export const Rich = ({ t }: { t: string }) => <RichText t={t.replace(/([\d⁰¹²³⁴-⁹]) (?=[A-Za-z])/g, "$1\u00a0").replace(/ ?≈ /g, "\u00a0≈\u00a0").replace(/ = (?=0)/g, "\u00a0=\u00a0")} />;

/** Κείμενο του σχήματος, με μικρό δείκτη. */
export function Label({ t }: { t: string }) {
  return t.split(/(_(?:ολ|αρχ|τελ|[Α-Ω∞]))/).map((x, k) =>
    x[0] === "_" ? (
      <tspan key={k} dy="4" fontSize="11">
        {x.slice(1)}
      </tspan>
    ) : (
      <tspan key={k} dy={k ? "-4" : undefined}>
        {x}
      </tspan>
    ),
  );
}

/** Το σχήμα γεμίζει όσο ο μαθητής ερμηνεύει τις λέξεις. */
function Figure({ fig, done }: { fig: Solved["fig"]; done: number }) {
  if ("pull" in fig) return <PullFigure fig={fig} seen={(on) => done > on} />;
  if ("orbit" in fig) return <OrbitFigure fig={fig} seen={(on) => done > on} />;
  const text = { fontSize: 15, fill: "#2c2825" } as const;
  if ("height" in fig) {
    const [h, v] = fig.after;
    return (
      <svg viewBox="0 0 540 150" className="w-full" role="img" aria-label="Το εξάρτημα πάνω από το έδαφος της Σελήνης">
        <rect x="0" y="126" width="540" height="24" fill="#d9d5cf" />
        <text x="12" y="143" {...text}>
          έδαφος της Σελήνης
        </text>
        <circle cx="270" cy="24" r="8" fill="#c2551f" />
        <text x="254" y="29" textAnchor="end" {...text}>
          εξάρτημα
        </text>
        {done > h ? (
          <>
            <path d="M330 24V126M324 24h12M324 126h12" stroke="#2f6bd8" strokeWidth="2" fill="none" />
            <text x="342" y="80" {...text} fill="#24487f">
              {fig.height}
            </text>
          </>
        ) : null}
        {done > v ? (
          <>
            <path d="M270 36V72M263 64l7 10 7-10" stroke="#1f8a70" strokeWidth="3" fill="none" />
            <text x="258" y="66" textAnchor="end" {...text} fill="#155c4b">
              {fig.speed}
            </text>
          </>
        ) : null}
      </svg>
    );
  }
  const X = (r: number | "far") => (r === "far" ? 490 : 44 + 74 * r);
  const seen = fig.points.filter((p) => done > p.after);
  return (
    <svg viewBox="0 0 540 170" className="w-full" role="img" aria-label="Ο πλανήτης και οι θέσεις του σώματος, με αποστάσεις από το κέντρο">
      <circle cx="44" cy="62" r="74" fill="#dbe8f7" stroke="#8fb2e3" strokeWidth="2" />
      <circle cx="44" cy="62" r="3.5" fill="#24487f" />
      <text x="14" y="50" {...text} fill="#24487f">
        κέντρο
      </text>
      <path d="M44 62H530" stroke="#b9b1a8" strokeWidth="1.5" strokeDasharray="5 5" />
      {fig.points.some((p) => p.r === "far") ? <path d="M400 54l-6 16M410 54l-6 16" stroke="#857261" strokeWidth="2" /> : null}
      {seen.map((p, k) => {
        const near = seen.some((x) => x !== p && x.r !== "far" && p.r !== "far" && Math.abs(x.r - p.r) < 0.6);
        const y = 92 + k * 24;
        return (
          <g key={p.name}>
            <circle cx={X(p.r)} cy="62" r="7" fill={p.end ? "#1f8a70" : "#c2551f"} />
            <text x={X(p.r) + (near && !p.end ? 8 : 0)} y={near && p.end ? 24 : 46} textAnchor={p.r === "far" ? "middle" : "start"} {...text} fontWeight="600">
              {p.name}
            </text>
            {p.r === "far" ? (
              <text x={X(p.r)} y="88" textAnchor="middle" {...text} fill="#24487f">
                {p.dim}
              </text>
            ) : (
              <>
                <path d={`M44 ${y}H${X(p.r)}M44 ${y - 5}v10M${X(p.r)} ${y - 5}v10`} stroke="#2f6bd8" strokeWidth="2" fill="none" />
                <text x={X(p.r) + 9} y={y + 5} {...text} fill="#24487f">
                  <Label t={p.dim} />
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Η εκφώνηση. Η λέξη που εξετάζουμε τώρα φωτίζεται πιο έντονα. */
function Text({ t, word }: { t: string; word?: number }) {
  let w = -1;
  return t
    .split(/\[\[(.*?)\]\]/)
    .map((x, k) => {
      if (k % 2 === 0) return <Rich key={k} t={x} />;
      w += 1;
      return (
        <mark key={k} className={`rounded px-1 font-semibold text-inherit ${w === word ? "bg-[#ffd43b] ring-2 ring-[#c9822f]" : "bg-[#fff0b8]"}`}>
          <Rich t={x} />
        </mark>
      );
    });
}

export function Lymenes({ id, items, memory, onRead, onDone }: { id: string; items: Solved[]; memory: Record<string, SolvedMemory>; onRead: (beat: number) => void; onDone: () => void }) {
  const [st, setSt] = useState<SolvedMemory>(memory[id] ?? START);
  const [help, setHelp] = useState("");
  const top = useRef<HTMLDivElement>(null);
  const save = (n: SolvedMemory) => {
    memory[id] = n;
    setSt(n);
  };
  const toTop = () => {
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: "start" });
  };
  const ex = items[st.cur];
  const at = st.at[ex.src] ?? 0;
  const picks = st.picks[ex.src] ?? [];
  const go = (n: number) => {
    save({ ...st, at: { ...st.at, [ex.src]: n } });
    toTop();
  };
  const open = (k: number) => {
    save({ ...st, cur: k });
    toTop();
  };
  const words = [...ex.text.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
  const notes = ex.stages.filter((s, k) => s.note && s.word !== undefined && k < picks.length);
  const end = at >= ex.stages.length;
  const s = ex.stages[Math.min(at, ex.stages.length - 1)];
  const pick = picks[at] as number | undefined;
  const answered = pick !== undefined;
  const right = pick === s.ok;
  const answer = (k: number) => !answered && save({ ...st, picks: { ...st.picks, [ex.src]: [...picks, k] } });
  const firstTry = ex.stages.filter((x, k) => picks[k] === x.ok).length;
  const showSteps = !!s.steps && (answered || help === `${ex.src}-${at}`);

  return (
    <div ref={top} className="scroll-mt-4">
      <div role="group" aria-label="Διάλεξε άσκηση" className={items.length > 1 ? "mb-4 flex flex-wrap gap-1.5" : "hidden"}>
        {items.map((x, k) => (
          <button key={x.src} type="button" aria-pressed={k === st.cur} onClick={() => open(k)} className={`min-h-10 rounded-full border-2 px-3 py-1 text-[13px] font-semibold ${k === st.cur ? "border-[#2c2825] bg-[#2c2825] text-white" : "border-black/10"}`}>
            {(st.at[x.src] ?? 0) >= x.stages.length ? "✓ " : ""}
            {x.title}
          </button>
        ))}
      </div>

      <div className="items-start gap-8 lg:grid lg:grid-cols-2">
        <div>
          <p className="text-xs font-semibold text-[#857261]">Πηγή: {ex.src}</p>
          <p className="mt-1 text-[17px] leading-8">
            <Text t={ex.text} word={end ? undefined : s.word} />
          </p>
          <div className="mt-3">
            <Figure fig={ex.fig} done={picks.length} />
            <p className="text-xs text-[#5b6577]">{picks.length ? "Το σχήμα δεν είναι σε κλίμακα." : "Το σχήμα και οι σημειώσεις γεμίζουν όσο ερμηνεύεις τις λέξεις."}</p>
          </div>
          {notes.length ? (
            <div className="mt-3 rounded-2xl bg-[#fbf8f3] px-4 py-3 text-[16px] leading-7">
              <p className="font-bold">Τι μου λένε οι λέξεις</p>
              <ul>
                {notes.map((n) => (
                  <li key={n.q}>
                    «<Rich t={words[n.word!].replace(/^(.{44}).+$/, "$1…")} />» → <b><Rich t={n.note!} /></b>
                  </li>
                ))}
              </ul>
              <p className="mt-1 text-sm text-[#5c534c]">
                <Rich t={ex.keys} />
              </p>
            </div>
          ) : null}
        </div>

        <div className="mt-5 flex flex-col lg:mt-0 lg:min-h-[500px]">
          <ol className="flex flex-wrap gap-1 text-[13px] font-semibold" aria-label="Η σειρά που ακολουθώ">
            {STAGES.map((name, k) => (
              <li key={name} aria-current={!end && k === s.s ? "step" : undefined} className={`rounded-full px-2 py-1 ${!end && k === s.s ? "bg-[#c2551f] text-white" : end || k < s.s ? "bg-[#e9f6f1] text-[#155c4b]" : "bg-black/5 text-[#5c534c]"}`}>
                {name}
              </li>
            ))}
          </ol>

          {end ? (
            <div className="mt-4 rounded-3xl bg-[#fbf8f3] px-6 py-5 text-[16px] leading-7" aria-live="polite">
              <p className="text-lg font-semibold">
                Η άσκηση λύθηκε. Σωστά με την πρώτη: {firstTry} στα {ex.stages.length}.
              </p>
              <p className="mt-2 rounded-2xl bg-[#fff6d6] px-4 py-2.5">
                <b>Πώς την ξεχωρίζω από τις άλλες: </b>
                <Rich t={ex.tell} />
              </p>
              <p className="mt-3 font-bold">Η σειρά που ακολούθησες, και ταιριάζει σε κάθε άσκηση:</p>
              <ol className="mt-1 list-decimal pl-5">
                <li>Μετέφρασα κάθε λέξη-κλειδί σε φυσική.</li>
                <li>Έγραψα τι ξέρω και τι ζητάω.</li>
                <li>Διάλεξα εργαλείο, και είπα γιατί αυτό.</li>
                <li>Έγραψα την πρώτη γραμμή με σύμβολα, πριν βάλω αριθμούς.</li>
                <li>Έκανα τις πράξεις.</li>
                <li>Έλεγξα αν το αποτέλεσμα στέκει.</li>
              </ol>
            </div>
          ) : (
            <div className="mt-3 text-[16px] leading-7">
              <p className="text-sm font-semibold text-[#857261]">
                {at + 1} από {ex.stages.length}
                {s.part ? ` · Ερώτημα ${s.part}` : ""}
                {s.word !== undefined ? (
                  <>
                    {" "}
                    · Η εκφώνηση λέει «<Rich t={words[s.word]} />»
                  </>
                ) : null}
              </p>
              <p className="mt-1 text-[18px] font-bold leading-8">
                <Rich t={s.q} />
              </p>
              <div role="group" aria-label="Απαντήσεις" className="mt-2 grid gap-2">
                {s.opts.map((t, k) => (
                  <button
                    key={t}
                    type="button"
                    disabled={answered}
                    onClick={() => answer(k)}
                    className={`min-h-11 rounded-2xl border-2 px-4 py-1.5 text-left ${!answered ? "border-black/10 bg-white hover:border-[#c9822f]" : k === s.ok ? "border-[#1f8a70] bg-[#e9f6f1]" : k === pick ? "border-[#d9342b] bg-[#fcecea]" : "border-black/5 opacity-60"}`}
                  >
                    <Rich t={t} />
                  </button>
                ))}
              </div>
              {!answered ? (
                <div className="mt-2 flex flex-wrap gap-x-5">
                  <button type="button" onClick={() => answer(-1)} className="min-h-10 font-semibold text-[#8a5417] underline underline-offset-2">
                    Δεν ξέρω, εξήγησέ μου
                  </button>
                  {s.steps && !showSteps ? (
                    <button type="button" onClick={() => setHelp(`${ex.src}-${at}`)} className="min-h-10 font-semibold text-[#8a5417] underline underline-offset-2">
                      Δείξε μου τις πράξεις μία μία
                    </button>
                  ) : null}
                </div>
              ) : null}
              <div className="mt-3 space-y-2" aria-live="polite">
                {answered && !right && pick >= 0 && s.s !== 2 ? (
                  <p className="rounded-2xl bg-[#fcecea] px-4 py-2.5 text-[#7c1d17]">
                    <b>Όχι αυτό. </b>
                    <Rich t={s.no[pick]} />
                  </p>
                ) : null}
                {answered ? (
                  <p className="rounded-2xl bg-[#e9f6f1] px-4 py-2.5 text-[#155c4b]">
                    <b>{right ? "Σωστά. " : "Γιατί το πράσινο: "}</b>
                    <Rich t={s.why} />
                  </p>
                ) : null}
                {answered && s.s === 2 ? (
                  <div className="rounded-2xl bg-[#fcecea] px-4 py-2.5 text-[#7c1d17]">
                    <p className="font-bold">Γιατί όχι τα άλλα</p>
                    {s.opts.map((t, k) =>
                      k === s.ok ? null : (
                        <p key={t} className="mt-1">
                          <b>
                            {k === pick ? "❌ " : ""}
                            <Rich t={t.split(":")[0]} />:{" "}
                          </b>
                          <Rich t={s.no[k]} />
                        </p>
                      ),
                    )}
                  </div>
                ) : null}
                {showSteps ? (
                  <div className="rounded-2xl bg-[#f6f2ec] px-4 py-3">
                    <p className="mb-1 font-bold">Οι πράξεις, μία μία</p>
                    <Reveal
                      key={`${ex.src}-${at}`}
                      items={s.steps!.map(([why, f]) => (
                        <Fragment key={f}>
                          <Rich t={why} />
                          <span className="block py-1 text-center">
                            <MBlock t={f} />
                          </span>
                        </Fragment>
                      ))}
                    />
                  </div>
                ) : null}
              </div>
            </div>
          )}

          <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
            <button type="button" disabled={at === 0} onClick={() => go(at - 1)} className="min-h-11 rounded-2xl border-2 border-black/15 px-4 py-2 font-semibold disabled:opacity-40">
              ◀ Πίσω
            </button>
            {!end ? (
              <button type="button" disabled={!answered} onClick={() => go(at + 1)} className="min-h-11 rounded-2xl bg-[#c9822f] px-5 py-2 font-semibold text-white disabled:opacity-40">
                Επόμενο ▶
              </button>
            ) : st.cur + 1 < items.length ? (
              <button type="button" onClick={() => open(st.cur + 1)} className="min-h-11 rounded-2xl bg-[#c9822f] px-5 py-2 font-semibold text-white">
                Επόμενη άσκηση ▶
              </button>
            ) : (
              <button type="button" onClick={onDone} className="min-h-11 rounded-2xl bg-[#c9822f] px-5 py-2 font-semibold text-white">
                ✏️ Τώρα μόνος μου ▶
              </button>
            )}
            {end ? (
              <button type="button" onClick={() => save({ ...st, at: { ...st.at, [ex.src]: 0 }, picks: { ...st.picks, [ex.src]: [] } })} className="min-h-11 rounded-2xl border-2 border-black/15 px-4 py-2 font-semibold">
                Ξανά από την αρχή
              </button>
            ) : null}
            <button type="button" onClick={() => onRead(readOf(ex)[0])} className="ml-auto min-h-10 text-sm font-semibold text-[#8a5417] underline underline-offset-2">
              📖 Θεωρία: Βήμα {readOf(ex)[1]}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
