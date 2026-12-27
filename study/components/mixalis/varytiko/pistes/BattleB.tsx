"use client";

// Η Μάχη ως Θέμα Β: ο μαθητής διαλέγει, γράφει την αιτιολόγηση στο τετράδιο και μετά τη χτίζει
// βήμα βήμα. Αν η επιλογή ήταν σωστή, το μαθαίνει στο τέλος, από την αιτιολόγηση.
import { useRef, useState } from "react";
import { describeSrc } from "../source";
import { Rich as LessonRich } from "./Lymenes";
import { starsOf } from "./Battle";
import type { ThemaB, ThemaPair } from "./maxi4";

/** Στάδιο: 0 επιλογή, 1 γράφω στο τετράδιο, 2 και μετά τα βήματα, στο τέλος η διόρθωση. */
export type ThemaMemory = { i: number; twin: boolean; pick: number | null; at: number; why: number[]; pts: (number | undefined)[]; twinPts: Record<number, number> };
const START: ThemaMemory = { i: 0, twin: false, pick: null, at: 0, why: [], pts: [], twinPts: {} };
/** Ανοίγει μία ερώτηση από αλλού (Παραδείγματα), χωρίς να χάνονται οι μονάδες από τις άλλες. */
export const openPair = (old: ThemaMemory | undefined, i: number): ThemaMemory => ({ ...START, i, pts: old?.pts ?? [], twinPts: old?.twinPts ?? {} });
const LETTERS = ["α", "β", "γ", "δ"];
const sumOf = (pts: (number | undefined)[]) => pts.reduce<number>((a, b) => a + (b ?? 0), 0);

/** Το σύμβολο μένει στην ίδια γραμμή με το «=» και την τιμή του. */
const Rich = ({ t }: { t: string }) => <LessonRich t={t.replace(/(^|[\s(])([^\s=]{1,9}) = /g, "$1$2\u00a0=\u00a0")} />;

const A = 4;
const PER_STEP = 2;
const fullOf = (q: ThemaB) => A + PER_STEP * q.steps.length;

export function BattleB({ id, items, stars, onStars, memory, onRead }: { id: string; items: ThemaPair[]; stars: number; onStars: (n: number) => void; memory: Record<string, ThemaMemory>; onRead: (beat: number) => void }) {
  const [st, setSt] = useState<ThemaMemory>(memory[id] ?? START);
  const top = useRef<HTMLDivElement>(null);
  const save = (n: ThemaMemory) => {
    memory[id] = n;
    setSt(n);
  };
  const go = (n: ThemaMemory) => {
    save(n);
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: "start" });
  };
  const { i, twin, pick, at, why, pts, twinPts } = st;
  const readButton = (q: ThemaB) => (
    <button type="button" onClick={() => onRead(q.beat)} className="min-h-11 rounded-2xl border-2 border-black/15 bg-white px-4 py-2 text-left font-semibold text-[#2c2825]">
      📖 Ξαναδιάβασε: {q.read}
    </button>
  );

  if (i >= items.length) {
    const sum = sumOf(pts);
    const max = items.reduce((a, x) => a + fullOf(x.main), 0);
    const got = starsOf(sum / max);
    return (
      <div ref={top} className="mx-auto max-w-2xl scroll-mt-4 rounded-3xl bg-[#fbf8f3] p-8 text-center">
        <p className="text-4xl tracking-widest text-[#e0a100]">{"★".repeat(got) + "☆".repeat(3 - got)}</p>
        <p className="mt-3 text-xl font-semibold">
          {sum} από τις {max} μονάδες
        </p>
        <p className="mt-1 text-[#5c534c]">{sum / max >= 0.8 ? "Ξέρεις να διαλέγεις και να αιτιολογείς. Πάμε παρακάτω." : "Ξαναδές τις ερωτήσεις όπου έχασες μονάδες και ξαναδοκίμασε. Χρειάζονται 8 στα 10."}</p>
        <ul className="mt-4 space-y-2 text-left">
          {items.map(({ main, twin: t }, k) => ({ main, t, k, got: pts[k] ?? 0 })).map(({ main, t, k, got }) => (
            <li key={main.src} className="rounded-2xl bg-white p-3">
              <p className="flex justify-between gap-3 font-semibold">
                {main.topic}
                <span className={`whitespace-nowrap ${got >= fullOf(main) - PER_STEP ? "text-[#155c4b]" : "text-[#a3271f]"}`}>
                  {got} / {fullOf(main)}
                </span>
              </p>
              {k in twinPts ? (
                <p className="text-sm text-[#5c534c]">
                  Στην παρόμοια πήρες {twinPts[k]} / {fullOf(t)}.
                </p>
              ) : null}
              {got < fullOf(main) - PER_STEP ? <div className="mt-2">{readButton(main)}</div> : null}
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => go(START)} className="mt-5 rounded-2xl bg-[#2c2825] px-6 py-3 font-semibold text-white">
          Ξανά η μάχη
        </button>
      </div>
    );
  }

  const q = twin ? items[i].twin : items[i].main;
  const from = describeSrc(q.src);
  const total = q.steps.length;
  const k = at - 2;
  const end = k >= total;
  const s = q.steps[Math.max(0, Math.min(k, total - 1))];
  const picked = why[k] as number | undefined;
  const answered = picked !== undefined;
  const answer = (n: number) => !answered && save({ ...st, why: [...why, n] });
  const good = q.steps.filter((x, n) => why[n] === x.ok).length;
  const points = pick === q.ok ? A + PER_STEP * good : 0;
  const weak = points < fullOf(q) - PER_STEP;
  const needsTwin = !twin && weak;
  const next = () => {
    const p = twin ? pts : items.map((_, n) => (n === i ? points : pts[n]));
    const t = twin ? { ...twinPts, [i]: points } : twinPts;
    if (needsTwin) return go({ ...START, i, twin: true, pts: p, twinPts: t });
    // Η επόμενη που δεν έχει κάνει. Αν ήρθε από τα Παραδείγματα, γυρίζει και στις προηγούμενες.
    const left = items.map((_, n) => n).filter((n) => p[n] === undefined);
    const to = left.find((n) => n > i) ?? left[0] ?? items.length;
    if (to === items.length) onStars(Math.max(stars, starsOf(sumOf(p) / items.reduce((a, x) => a + fullOf(x.main), 0))));
    go({ ...START, i: to, pts: p, twinPts: t });
  };
  // Οι γραμμές που έχει ήδη κερδίσει. Στη διόρθωση φαίνονται όλες.
  const paper = q.steps.slice(0, end ? total : k + (answered ? 1 : 0)).map((x) => x.line);
  const paperBox = (
    <div className="rounded-2xl border border-[#d8c9b0] bg-[#fffdf7] px-5 py-3">
      <p className="font-bold">{end ? "Έτσι το γράφεις στο γραπτό" : "Το γραπτό σου ως τώρα"}</p>
      {paper.map((t) => (
        <p key={t} className="mt-1">
          <Rich t={t} />
        </p>
      ))}
    </div>
  );

  return (
    <div ref={top} className={`mx-auto scroll-mt-4 ${at === 0 ? "max-w-3xl" : "items-start gap-8 lg:grid lg:grid-cols-2"}`}>
      <div>
        <p className="text-sm font-semibold text-[#857261]">
          {twin ? "Παρόμοια ερώτηση" : `Ερώτηση ${i + 1} από ${items.length}`} · {q.topic}
        </p>
        <p className="mt-1 text-xs font-semibold text-[#857261]">
          Πηγή: {from.from}, {from.num}
        </p>
        <p className="mt-2 text-[18px] leading-8">
          <Rich t={q.text} />
        </p>
        <p className="mt-3 font-bold">
          Α. Διάλεξε τη σωστή απάντηση <span className="font-normal text-[#5c534c]">({A} μονάδες)</span>
        </p>
        <div className="mt-2 grid gap-2">
          {q.opts.map((t, n) => (
            <button
              key={`${q.src}-${n}`}
              type="button"
              aria-pressed={n === pick}
              disabled={why.length > 0}
              onClick={() => save({ ...st, pick: n, at: 1 })}
              className={`flex gap-3 rounded-2xl border-2 px-4 py-2.5 text-left text-[16px] leading-7 ${
                end ? (n === q.ok ? "border-[#1f8a70] bg-[#e9f6f1]" : n === pick ? "border-[#d9342b] bg-[#fcecea]" : "border-black/5 opacity-60") : n === pick ? "border-[#c9822f] bg-[#fff6e8]" : why.length > 0 ? "border-black/5 opacity-60" : "border-black/10 bg-white hover:border-[#c9822f]"
              }`}
            >
              <b>{LETTERS[n]}</b>
              <span>
                <Rich t={t} />
              </span>
            </button>
          ))}
        </div>
        {at === 0 ? <p className="mt-3 text-[15px] text-[#5c534c]">Μετά θα αιτιολογήσεις. Εκεί είναι οι πιο πολλές μονάδες: {PER_STEP * total} από τις {fullOf(q)}.</p> : null}
        {end ? (
          <div className="mt-3 rounded-2xl bg-[#fcecea] px-4 py-2.5 text-[16px] leading-7 text-[#7c1d17]">
            <p className="font-bold">Γιατί όχι οι άλλες</p>
            {q.opts.map((t, n) =>
              n === q.ok ? null : (
                <p key={t} className="mt-1">
                  <b>
                    ({LETTERS[n]}){n === pick ? " Αυτό διάλεξες." : ""}{" "}
                  </b>
                  <Rich t={q.no[n]} />
                </p>
              ),
            )}
          </div>
        ) : at > 0 ? (
          <p className="mt-2 text-[15px] text-[#5c534c]">Διάλεξες το ({LETTERS[pick!]}). Αν είναι σωστό, θα το δεις από την αιτιολόγηση.</p>
        ) : null}
      </div>

      {at > 0 ? (
        <div className="mt-5 flex flex-col text-[16px] leading-7 lg:mt-0 lg:min-h-[480px]">
          <p className="font-bold">
            Β. Αιτιολόγησε την επιλογή σου <span className="font-normal text-[#5c534c]">({PER_STEP * total} μονάδες)</span>
          </p>

          {at === 1 ? (
            <div className="mt-3 rounded-3xl bg-[#fbf8f3] px-6 py-5">
              <p className="text-lg font-semibold">✍️ Γράψε πρώτα μόνος σου, στο τετράδιο</p>
              <p className="mt-2">Μια καλή αιτιολόγηση απαντά σε τρία πράγματα:</p>
              <ol className="mt-1 list-decimal pl-5">
                <li>Ποιον νόμο ή τύπο χρησιμοποιώ;</li>
                <li>Γιατί επιτρέπεται να τον χρησιμοποιήσω εδώ;</li>
                <li>Πώς φτάνω από εκεί στην απάντηση;</li>
              </ol>
              <p className="mt-2 text-[#5c534c]">Αν κολλήσεις, προχώρα. Θα τη χτίσουμε μαζί, βήμα βήμα.</p>
            </div>
          ) : end ? (
            <div className="mt-3 space-y-3" aria-live="polite">
              <p className={`rounded-2xl px-4 py-2.5 ${pick === q.ok ? "bg-[#e9f6f1] text-[#155c4b]" : "bg-[#fcecea] text-[#7c1d17]"}`}>
                <b>
                  {points} από τις {fullOf(q)} μονάδες.{" "}
                </b>
                {pick === q.ok ? `Επιλογή ${A}, αιτιολόγηση ${PER_STEP * good} στις ${PER_STEP * total}.` : "Με λάθος επιλογή η αιτιολόγηση δεν παίρνει μονάδες."}
              </p>
              {paperBox}
              <p>Σύγκρινέ το με αυτό που έγραψες στο τετράδιο. Τι σου έλειπε;</p>
              <p className="text-xs text-[#5b6577]">Η αιτιολόγηση και οι μονάδες κάθε βήματος είναι δικές μας, όχι επίσημες.</p>
            </div>
          ) : (
            <div className="mt-2">
              <p className="text-sm font-semibold text-[#857261]">
                Βήμα {k + 1} από {total}
              </p>
              <p className="mt-1 text-[18px] font-bold leading-8">
                <Rich t={s.q} />
              </p>
              <div role="group" aria-label="Απαντήσεις" className="mt-2 grid gap-2">
                {s.opts.map((t, n) => (
                  <button
                    key={t}
                    type="button"
                    disabled={answered}
                    onClick={() => answer(n)}
                    className={`min-h-11 rounded-2xl border-2 px-4 py-1.5 text-left ${!answered ? "border-black/10 bg-white hover:border-[#c9822f]" : n === s.ok ? "border-[#1f8a70] bg-[#e9f6f1]" : n === picked ? "border-[#d9342b] bg-[#fcecea]" : "border-black/5 opacity-60"}`}
                  >
                    <Rich t={t} />
                  </button>
                ))}
              </div>
              {!answered ? (
                <button type="button" onClick={() => answer(-1)} className="mt-2 min-h-10 font-semibold text-[#8a5417] underline underline-offset-2">
                  Δεν ξέρω, δείξε μου
                </button>
              ) : null}
              <div className="mt-3 space-y-3" aria-live="polite">
                {answered && picked >= 0 && picked !== s.ok ? (
                  <p className="rounded-2xl bg-[#fcecea] px-4 py-2.5 text-[#7c1d17]">
                    <b>Όχι αυτό. </b>
                    <Rich t={s.no[picked]} />
                  </p>
                ) : null}
                {paper.length ? paperBox : null}
              </div>
            </div>
          )}

          <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
            <button type="button" onClick={() => go({ ...st, at: at - 1 })} disabled={at === 1} className="min-h-11 rounded-2xl border-2 border-black/15 px-4 py-2 font-semibold disabled:opacity-40">
              Πίσω
            </button>
            {end && weak ? readButton(q) : null}
            {end ? (
              <button type="button" onClick={next} className="min-h-11 rounded-2xl bg-[#c9822f] px-5 py-2 font-semibold text-white">
                {needsTwin ? "Δοκίμασε μία παρόμοια" : items.some((_, n) => n !== i && pts[n] === undefined) ? "Επόμενη ερώτηση" : "Οι μονάδες μου"}
              </button>
            ) : (
              <button type="button" disabled={at > 1 && !answered} onClick={() => go({ ...st, at: at + 1 })} className="min-h-11 rounded-2xl bg-[#c9822f] px-5 py-2 font-semibold text-white disabled:opacity-40">
                {at === 1 ? "Την έγραψα, πάμε να τη δούμε" : k + 1 < total ? "Επόμενο βήμα" : "Δες τη διόρθωση"}
              </button>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
