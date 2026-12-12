"use client";

import { useMemo, useState } from "react";
import type { Civ, MatchPair } from "@/lib/sideris/history-types";
import { MATCH_PAIRS, MC_QUESTIONS, TF_STATEMENTS } from "@/lib/sideris/history-data";
import { ALL_FILLS } from "@/lib/sideris/history-lessons";
import { Btn, Card, CivTag, SectionTitle, blankOk, parseBlanks, sample, shuffle, useProgress } from "./common";

/* ───────── αντιστοίχιση ───────── */

/** 4 ζεύγη με διαφορετικά groups και 2–3 περισσευούμενες απαντήσεις από άλλα groups. */
export function buildMatch(pool: MatchPair[], n = 4, extra = 3) {
  const picked: MatchPair[] = [];
  for (const p of shuffle(pool)) {
    if (picked.length >= n) break;
    if (picked.some((q) => q.group === p.group || q.right === p.right)) continue;
    picked.push(p);
  }
  const groups = new Set(picked.map((p) => p.group));
  const rights = new Set(picked.map((p) => p.right));
  const distractors: string[] = [];
  for (const p of shuffle(MATCH_PAIRS)) {
    if (distractors.length >= extra) break;
    if (groups.has(p.group) || rights.has(p.right) || distractors.includes(p.right)) continue;
    distractors.push(p.right);
  }
  const right = shuffle([...picked.map((p) => p.right), ...distractors]);
  return { left: picked.map((p) => p.left), right, answer: picked.map((p) => right.indexOf(p.right)), pairs: picked };
}

export function MatchBlock({
  left,
  right,
  answer,
  onChecked,
  checkLabel = "Έλεγχος",
}: {
  left: string[];
  right: string[];
  answer: number[];
  onChecked?: (correct: number) => void;
  checkLabel?: string;
}) {
  const [sel, setSel] = useState<number[]>(() => left.map(() => -1));
  const [checked, setChecked] = useState(false);
  const letters = "αβγδεζηθ";
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[#8a7d70]">Στήλη Β</p>
          <ol className="space-y-1 text-[15px]">
            {right.map((r, i) => (
              <li key={r}>
                <b>{i + 1}.</b> {r}
              </li>
            ))}
          </ol>
        </div>
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[#8a7d70]">Στήλη Α</p>
          <div className="space-y-2">
            {left.map((l, i) => {
              const ok = checked && sel[i] === answer[i];
              const bad = checked && sel[i] !== answer[i];
              return (
                <div key={l}>
                  <label className="flex items-center gap-2 text-[15px]">
                    <span className="w-full">
                      <b>{letters[i]}.</b> {l}
                    </span>
                    <select
                      value={sel[i]}
                      disabled={checked}
                      onChange={(e) => setSel((s) => s.map((v, j) => (j === i ? Number(e.target.value) : v)))}
                      className={`min-h-11 w-20 shrink-0 rounded-lg border-2 bg-white px-2 text-base ${ok ? "border-[#2f7d4f] bg-[#eaf5ec]" : bad ? "border-[#c0362c] bg-[#fbe9e7]" : "border-black/15"}`}
                    >
                      <option value={-1}>–</option>
                      {right.map((_, j) => (
                        <option key={j} value={j}>
                          {j + 1}
                        </option>
                      ))}
                    </select>
                  </label>
                  {bad && <p className="mt-0.5 text-sm font-semibold text-[#2f7d4f]">Σωστό: {answer[i] + 1}. {right[answer[i]]}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {!checked && (
        <Btn
          kind="primary"
          className="mt-4"
          disabled={sel.some((v) => v < 0)}
          onClick={() => {
            setChecked(true);
            onChecked?.(sel.filter((v, i) => v === answer[i]).length);
          }}
        >
          {checkLabel}
        </Btn>
      )}
    </div>
  );
}

/* ───────── γύρος ασκήσεων ───────── */

type Item =
  | { type: "mc"; key: string; civ: Civ; i: number }
  | { type: "tf"; key: string; civ: Civ; i: number }
  | { type: "fill"; key: string; civ: Civ; i: number }
  | { type: "match"; key: string; civ: Civ | "all"; data: ReturnType<typeof buildMatch> };

export function McView({ i, onDone }: { i: number; onDone: (ok: boolean) => void }) {
  const q = MC_QUESTIONS[i];
  const order = useMemo(() => shuffle(q.options.map((_, j) => j)), [q]);
  const [pick, setPick] = useState<number | null>(null);
  return (
    <div>
      <p className="font-serif text-xl font-semibold leading-snug">{q.q}</p>
      <div className="mt-4 grid gap-2">
        {order.map((j) => {
          const right = pick !== null && j === q.answer;
          const wrong = pick === j && j !== q.answer;
          return (
            <button
              key={j}
              type="button"
              disabled={pick !== null}
              onClick={() => {
                setPick(j);
                onDone(j === q.answer);
              }}
              className={`min-h-12 rounded-xl border-2 px-4 py-2 text-left text-[15.5px] transition ${right ? "border-[#2f7d4f] bg-[#eaf5ec] font-semibold" : wrong ? "sx-shake border-[#c0362c] bg-[#fbe9e7] line-through" : "border-black/10 bg-white hover:border-black/30"}`}
            >
              {q.options[j]}
            </button>
          );
        })}
      </div>
      {pick !== null && <p className="sx-pop mt-3 rounded-xl bg-[#f6f2ea] p-3 text-[15px] leading-6">{q.explain}</p>}
    </div>
  );
}

export function TfView({ i, onDone }: { i: number; onDone: (ok: boolean) => void }) {
  const q = TF_STATEMENTS[i];
  const [pick, setPick] = useState<boolean | null>(null);
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wider text-[#8a7d70]">Σωστό ή Λάθος;</p>
      <p className="mt-1 font-serif text-xl font-semibold leading-snug">{q.text}</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {[true, false].map((v) => {
          const right = pick !== null && v === q.correct;
          const wrong = pick === v && v !== q.correct;
          return (
            <button
              key={String(v)}
              type="button"
              disabled={pick !== null}
              onClick={() => {
                setPick(v);
                onDone(v === q.correct);
              }}
              className={`min-h-12 rounded-xl border-2 px-4 py-2 font-semibold transition ${right ? "border-[#2f7d4f] bg-[#eaf5ec]" : wrong ? "sx-shake border-[#c0362c] bg-[#fbe9e7]" : "border-black/10 bg-white hover:border-black/30"}`}
            >
              {v ? "Σωστό" : "Λάθος"}
            </button>
          );
        })}
      </div>
      {pick !== null && (
        <p className="sx-pop mt-3 rounded-xl bg-[#f6f2ea] p-3 text-[15px] leading-6">
          {q.correct ? "Είναι Σωστό." : `Είναι Λάθος. ${q.fix}`}
        </p>
      )}
    </div>
  );
}

export function FillView({ i, onDone }: { i: number; onDone: (ok: boolean) => void }) {
  const parts = useMemo(() => parseBlanks(ALL_FILLS[i].text), [i]);
  const blanks = parts.filter((p): p is { answers: string[] } => "answers" in p);
  const [vals, setVals] = useState<string[]>(() => blanks.map(() => ""));
  const [checked, setChecked] = useState(false);
  let b = -1;
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wider text-[#8a7d70]">Συμπλήρωσε τα κενά</p>
      <p className="mt-2 text-[17px] leading-[2.4rem]">
        {parts.map((p, k) => {
          if ("t" in p) return <span key={k}>{p.t}</span>;
          b++;
          const idx = b;
          const ok = checked && blankOk(vals[idx], p.answers);
          const bad = checked && !ok;
          return (
            <span key={k} className="inline-flex flex-col align-baseline">
              <input
                value={vals[idx]}
                disabled={checked}
                onChange={(e) => setVals((v) => v.map((x, j) => (j === idx ? e.target.value : x)))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !checked) {
                    setChecked(true);
                    onDone(blanks.every((bl, j) => blankOk(vals[j], bl.answers)));
                  }
                }}
                aria-label={`Κενό ${idx + 1}`}
                autoCapitalize="off"
                autoComplete="off"
                spellCheck={false}
                style={{ width: `${Math.max(5, p.answers[0].length + 2)}ch` }}
                className={`mx-1 rounded-t border-0 border-b-2 bg-[#f6f2ea] px-1.5 text-center text-[16px] outline-none ${ok ? "border-[#2f7d4f] bg-[#eaf5ec]" : bad ? "border-[#c0362c] bg-[#fbe9e7]" : "border-[#9c8c7c] focus:border-[#1d2a44]"}`}
              />
              {bad && <span className="mx-1 text-center text-xs font-semibold leading-4 text-[#2f7d4f]">{p.answers[0]}</span>}
            </span>
          );
        })}
      </p>
      {!checked && (
        <Btn
          kind="primary"
          className="mt-3"
          onClick={() => {
            setChecked(true);
            onDone(blanks.every((bl, j) => blankOk(vals[j], bl.answers)));
          }}
        >
          Έλεγχος
        </Btn>
      )}
    </div>
  );
}

function buildItems(mode: Mode, civ: Civ | "all", mistakes: Record<string, number>): Item[] {
  const inCiv = (c: Civ) => civ === "all" || c === civ;
  const mc = MC_QUESTIONS.map((q, i) => ({ type: "mc" as const, key: `mc:${i}`, civ: q.civ, i })).filter((x) => inCiv(x.civ));
  const tf = TF_STATEMENTS.map((q, i) => ({ type: "tf" as const, key: `tf:${i}`, civ: q.civ, i })).filter((x) => inCiv(x.civ));
  const fill = ALL_FILLS.map((q, i) => ({ type: "fill" as const, key: `fill:${i}`, civ: q.civ, i })).filter((x) => inCiv(x.civ));
  const pool = MATCH_PAIRS.filter((p) => inCiv(p.civ));
  const match = (): Item => ({ type: "match", key: "match", civ, data: buildMatch(pool.length >= 6 ? pool : MATCH_PAIRS) });
  switch (mode) {
    case "mc":
      return sample(mc, 10);
    case "tf":
      return sample(tf, 10);
    case "fill":
      return sample(fill, 6);
    case "match":
      return [match(), match(), match()];
    case "mistakes":
      return shuffle([...mc, ...tf, ...fill].filter((x) => mistakes[x.key])).slice(0, 15);
    default:
      return shuffle([...sample(mc, 4), ...sample(tf, 3), ...sample(fill, 2), match()]);
  }
}

type Mode = "mix" | "mc" | "tf" | "match" | "fill" | "mistakes";
const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: "mix", label: "Μικτός γύρος", hint: "10 ερωτήσεις από όλα τα είδη" },
  { id: "mc", label: "Πολλαπλής επιλογής", hint: "10 ερωτήσεις" },
  { id: "tf", label: "Σωστό / Λάθος", hint: "10 προτάσεις με διόρθωση" },
  { id: "match", label: "Αντιστοίχιση", hint: "3 ασκήσεις, με περισσευούμενα" },
  { id: "fill", label: "Συμπλήρωση κενών", hint: "6 κείμενα του βιβλίου" },
  { id: "mistakes", label: "Τα λάθη μου", hint: "ό,τι έχεις κάνει λάθος" },
];

function Round({ items, mode, onExit }: { items: Item[]; mode: Mode; onExit: () => void }) {
  const { miss, fixMiss, setBest } = useProgress();
  const [i, setI] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setStreakBest] = useState(0);
  const total = items.length;

  if (i >= total) {
    const pct = total ? Math.round((score / total) * 100) : 0;
    return (
      <Card className="text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-[#8a7d70]">Τέλος γύρου</p>
        <p className="sx-bounce mt-2 font-serif text-5xl font-semibold">
          {score}/{total}
        </p>
        <p className="mt-2 text-[#6b625b]">
          {pct === 100 ? "Άψογο!" : pct >= 80 ? "Πολύ καλά." : pct >= 50 ? "Καλά, συνέχισε." : "Θέλει λίγη ακόμη δουλειά."} Καλύτερο σερί: {best}.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Btn kind="primary" onClick={onExit}>
            Νέος γύρος
          </Btn>
        </div>
      </Card>
    );
  }

  const it = items[i];
  const done = (ok: boolean) => {
    setAnswered(true);
    if (ok) {
      setScore((s) => s + 1);
      setStreak((s) => {
        setStreakBest((b) => Math.max(b, s + 1));
        return s + 1;
      });
      if (it.type !== "match") fixMiss(it.key);
    } else {
      setStreak(0);
      if (it.type !== "match") miss(it.key);
    }
    if (i === total - 1) setBest(mode, ok ? score + 1 : score);
  };

  return (
    <div>
      <div className="mb-3 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#e6dfd3]">
          <div className="sx-seg h-full rounded-full bg-[#1d2a44]" style={{ width: `${(i / total) * 100}%` }} />
        </div>
        <span className="text-sm font-semibold tabular-nums text-[#6b625b]">
          {i + 1}/{total}
        </span>
        {streak >= 3 && <span className="sx-bounce text-sm font-semibold text-[#b5562a]">🔥 {streak}</span>}
      </div>
      <Card civ={it.civ}>
        {it.civ !== "all" && <CivTag civ={it.civ} small />}
        <div className="mt-2" key={`${i}-${it.key}`}>
          {it.type === "mc" && <McView i={it.i} onDone={done} />}
          {it.type === "tf" && <TfView i={it.i} onDone={done} />}
          {it.type === "fill" && <FillView i={it.i} onDone={done} />}
          {it.type === "match" && (
            <>
              <p className="mb-3 font-serif text-lg font-semibold">Αντιστοίχισε τη στήλη Α με τη στήλη Β. Στη στήλη Β περισσεύουν σημεία.</p>
              <MatchBlock left={it.data.left} right={it.data.right} answer={it.data.answer} onChecked={(c) => done(c === it.data.left.length)} />
            </>
          )}
        </div>
        {answered && (
          <div className="mt-4 flex justify-end">
            <Btn
              kind="primary"
              onClick={() => {
                setAnswered(false);
                setI((n) => n + 1);
              }}
            >
              {i === total - 1 ? "Αποτέλεσμα" : "Επόμενο →"}
            </Btn>
          </div>
        )}
      </Card>
    </div>
  );
}

export function Practice({ civ }: { civ: Civ | "all" }) {
  const { p } = useProgress();
  const [mode, setMode] = useState<Mode | null>(null);
  const [seed, setSeed] = useState(0);
  const items = useMemo(() => (mode ? buildItems(mode, civ, p.mistakes) : []), [mode, civ, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const mistakeCount = Object.keys(p.mistakes).filter((k) => !k.startsWith("sort:")).length;

  if (mode) {
    return (
      <section>
        <button type="button" onClick={() => setMode(null)} className="mb-3 text-sm font-semibold text-[#5f5045] hover:underline">
          ← Είδη εξάσκησης
        </button>
        {items.length === 0 ? (
          <Card>
            <p>{mode === "mistakes" ? "Δεν έχεις λάθη για επανάληψη. 👏" : "Δεν υπάρχουν ερωτήσεις σε αυτό το φίλτρο."}</p>
          </Card>
        ) : (
          <Round key={seed} items={items} mode={mode} onExit={() => setSeed((s) => s + 1)} />
        )}
      </section>
    );
  }

  return (
    <section>
      <SectionTitle
        kicker="Εξάσκηση"
        title="Σύντομοι γύροι"
        lead={`${MC_QUESTIONS.length} ερωτήσεις πολλαπλής, ${TF_STATEMENTS.length} Σ/Λ, ${MATCH_PAIRS.length} ζεύγη αντιστοίχισης και ${ALL_FILLS.length} κείμενα με κενά. Κάθε λάθος μπαίνει στα «Τα λάθη μου» μέχρι να το πετύχεις.`}
      />
      <div className="grid gap-3 sm:grid-cols-[repeat(2,minmax(0,1fr))] lg:grid-cols-[repeat(3,minmax(0,1fr))]">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setMode(m.id);
              setSeed((s) => s + 1);
            }}
            className="group rounded-2xl border border-black/10 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="block font-serif text-xl font-semibold group-hover:underline">{m.label}</span>
            <span className="mt-1 block text-sm text-[#6b625b]">
              {m.id === "mistakes" ? `${mistakeCount} για επανάληψη` : m.hint}
              {p.best[m.id] !== undefined && m.id !== "mistakes" && ` · ρεκόρ ${p.best[m.id]}`}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
