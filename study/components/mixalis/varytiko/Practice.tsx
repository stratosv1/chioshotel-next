"use client";

import { useState } from "react";
import { EX_HELP } from "./help";
import { M } from "./MathText";
import { PRACTICE_STEPS, type Step } from "./steps-trapeza";
import { describeSrc } from "./source";

/**
 * «Ίδιες ασκήσεις» κάτω από κάθε περίπτωση: άλλες ασκήσεις του βιβλίου ή της
 * Τράπεζας που λύνονται με τον ίδιο τρόπο. Η λύση μένει κρυφή μέχρι να ζητηθεί.
 */
export type Practice = {
  /** Πηγή, π.χ. «Βιβλίο 10.25» ή «Τράπεζα 16083 · 2.1». */
  src: string;
  text: string;
  /** Πολλαπλή επιλογή: οι επιλογές και η σωστή. */
  options?: string[];
  correct?: number;
  /** Η απάντηση (σύντομα) και η εξήγηση. */
  answer: string;
  why?: string;
  /** Δυσκολία 1–3. Αν λείπει, βγαίνει από την άσκηση (βλ. levelOf). */
  level?: 1 | 2 | 3;
  /** Λύση βήμα-βήμα (αλλιώς από το PRACTICE_STEPS με κλειδί το src). */
  steps?: Step[];
};

/** Θέμα Δ της Τράπεζας: δύσκολη. Πολλαπλή επιλογή: εύκολη. Τρία ή περισσότερα ερωτήματα: μέτρια. */
export function levelOf(p: Practice): 1 | 2 | 3 {
  if (p.level) return p.level;
  if (/Θέμα 4|· 4\./.test(p.src)) return 3;
  if (p.options) return 1;
  const parts = p.text.match(/\((?:[αβγδε]|[1-4])\)/g)?.length ?? 0;
  return parts >= 3 ? 2 : 1;
}

/** Η λυμένη άσκηση της περίπτωσης (πάνω, με κίνηση). */
export type Worked = { badge: string; src: string | null; href: string };

/** Είδος: θεωρίας (πολλαπλή επιλογή), άσκηση ή πρόβλημα (Θέμα Δ). */
export function kindOf(p: Practice): string {
  if (p.options) return "Θεωρίας";
  return levelOf(p) === 3 ? "Πρόβλημα" : "Άσκηση";
}

const LEVEL = {
  1: { label: "εύκολη", dots: "●", color: "#1f9d55", bg: "#e9f8ef" },
  2: { label: "μέτρια", dots: "●●", color: "#c9822f", bg: "#fdf3e6" },
  3: { label: "δύσκολη", dots: "●●●", color: "#d9342b", bg: "#fcecea" },
} as const;

const LETTERS = ["α", "β", "γ", "δ", "ε"];

function PracticeItem({ p, n, accent, siblings, worked }: { p: Practice; n: number; accent: string; siblings: Practice[]; worked?: Worked }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const mc = p.options && p.correct !== undefined;
  const answered = picked !== null;
  const lv = LEVEL[levelOf(p)];
  const help = EX_HELP[p.src];
  const [hint, setHint] = useState(false);
  /** Πόσες πράξεις της λύσης φαίνονται. */
  const [shown, setShown] = useState(1);
  const steps = p.steps ?? PRACTICE_STEPS[p.src] ?? help?.steps;
  const info = describeSrc(p.src);
  const others = siblings.filter((q) => q !== p);
  return (
    <li className="list-none rounded-2xl border border-black/10 bg-white px-4 py-3">
      <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
        <span className="uppercase tracking-[0.08em]" style={{ color: accent }}>
          Άσκηση {n}
        </span>
        <span className="rounded-full bg-[#eef1f6] px-2 py-0.5 text-[#3d4452]">{kindOf(p)}</span>
        <span className="rounded-full px-2 py-0.5" style={{ color: lv.color, background: lv.bg }}>
          {lv.dots} {lv.label}
        </span>
      </div>
      <p className="mt-1 text-xs text-[#5b6577]">
        <b>Πηγή:</b> {info.from} · <b>Αριθμός:</b> {info.num}
      </p>
      {help?.later ? <p className="mt-1.5 rounded-xl bg-[#eef3fc] px-3 py-2 text-sm leading-5 text-[#24487f]">⏭ {help.later}</p> : null}
      <p className="mt-1 text-[15px] leading-6 text-[#2c2825]"><M t={p.text} /></p>
      {help && !open ? (
        <div className="mt-2">
          <button type="button" aria-expanded={hint} onClick={() => setHint(!hint)} className="min-h-10 rounded-full border border-[#c9822f] bg-white px-4 py-1.5 text-sm font-semibold text-[#8a5417]">
            {hint ? "Κρύψε την υπόδειξη" : "💡 Υπόδειξη"}
          </button>
          {hint ? <p className="mt-2 rounded-xl bg-[#fdf3e6] px-3 py-2 text-[15px] leading-6"><M t={help.hint} /></p> : null}
        </div>
      ) : null}
      {mc ? (
        <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
          {p.options!.map((o, i) => {
            const isRight = i === p.correct;
            const state = !answered ? "idle" : isRight ? "right" : i === picked ? "wrong" : "idle";
            return (
              <button
                key={i}
                type="button"
                onClick={() => {
                  if (!answered) {
                    setPicked(i);
                    setOpen(true);
                  }
                }}
                className={`rounded-xl border px-3 py-1.5 text-left text-sm leading-5 transition ${
                  state === "right"
                    ? "border-[#2e8b57] bg-[#ecf7f0] font-semibold text-[#245c3d]"
                    : state === "wrong"
                      ? "border-[#c0392b] bg-[#fdeeec] text-[#7a2c22]"
                      : "border-black/10 bg-[#fbf8f3] text-[#3d4452] hover:bg-[#f3efe8]"
                }`}
              >
                <b className="mr-1">({LETTERS[i]})</b>
                <M t={o} />
              </button>
            );
          })}
        </div>
      ) : null}
      {answered ? (
        <p className={`mt-2 text-sm font-semibold ${picked === p.correct ? "text-[#2e8b57]" : "text-[#c0392b]"}`}>
          {picked === p.correct ? "Σωστά! ✓" : `Όχι. Σωστή είναι η (${LETTERS[p.correct!]}).`}
        </p>
      ) : null}
      {answered && picked !== p.correct && help?.wrong?.[picked!] ? (
        <div className="mt-1 rounded-xl bg-[#fcecea] px-3 py-2 text-[15px] leading-6 text-[#7c1d17]">
          <p><b>Τι πήγε στραβά:</b> <M t={help.wrong[picked!]} /></p>
          {help.read ? <p className="mt-1"><a href={help.read.href} className="font-semibold underline underline-offset-2">📖 {help.read.label}</a></p> : null}
        </div>
      ) : null}
      {open ? (
        <div className="mt-2 rounded-xl bg-[#ecf7f0] px-3 py-2 text-sm leading-7 text-[#245c3d]">
          <p className="font-semibold"><M t={p.answer} /></p>
          {help?.road ? <p className="mt-1 text-[#2c2825]"><b>Γιατί αυτόν τον δρόμο:</b> <M t={help.road} /></p> : null}
          {steps ? (
            <ol className="mt-2 space-y-1.5 text-[#2c2825]">
              {steps.slice(0, shown).map((st, i) => (
                <li key={i} className="flex gap-2">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#1f9d55] text-[11px] font-bold text-white">{i + 1}</span>
                  <span>
                    <b><M t={st.t} />.</b> <M t={st.b} />
                  </span>
                </li>
              ))}
            </ol>
          ) : p.why ? (
            <p className="mt-1 font-normal text-[#2c2825]"><M t={p.why} /></p>
          ) : null}
          {steps && shown < steps.length ? (
            <button type="button" onClick={() => setShown(shown + 1)} className="mt-2 min-h-10 rounded-full border-2 border-[#c9822f] bg-white px-4 py-1 font-semibold text-[#8a5417]">
              Επόμενη πράξη ({shown + 1} / {steps.length})
            </button>
          ) : null}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-2 rounded-full border border-[#1f9d55]/40 bg-white px-3.5 py-1 text-sm font-semibold text-[#1f9d55] hover:bg-[#ecf7f0]"
        >
          {mc ? "Δείξε τη λύση χωρίς να απαντήσω" : "Δείξε τη λύση"}
        </button>
      )}
      {worked || others.length ? (
        <p className="mt-2 text-xs leading-5 text-[#5b6577]">
          <b>Παρόμοιες:</b>{" "}
          {worked ? (
            <a href={worked.href} className="font-semibold underline underline-offset-2" style={{ color: accent }}>
              λυμένη {worked.badge}
              {worked.src ? ` (${describeSrc(worked.src).short})` : ""}
            </a>
          ) : null}
          {worked && others.length ? " · " : null}
          {others.map((q) => describeSrc(q.src).short).join(" · ")}
        </p>
      ) : null}
    </li>
  );
}

export function PracticeList({
  items,
  accent,
  title = "Ίδιες ασκήσεις για εξάσκηση",
  worked,
}: {
  items: Practice[];
  accent: string;
  title?: string;
  worked?: Worked;
}) {
  const [open, setOpen] = useState(false);
  const [cur, setCur] = useState(0);
  if (!items.length) return null;
  // Από τις εύκολες προς τις δύσκολες, με σταθερή σειρά μέσα σε κάθε επίπεδο.
  // Όσες χρειάζονται ύλη που δεν έχει διδαχθεί μπαίνουν τελευταίες.
  const wait = (p: Practice) => (EX_HELP[p.src]?.later ? 1 : 0);
  const sorted = items.map((p, i) => ({ p, i })).sort((a, b) => wait(a.p) - wait(b.p) || levelOf(a.p) - levelOf(b.p) || a.i - b.i).map((x) => x.p);
  const counts = [1, 2, 3].map((l) => sorted.filter((p) => levelOf(p) === l).length);
  return (
    <div className="rounded-3xl border border-black/10 bg-[#fbf8f3] p-3 sm:p-4">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 text-left">
        <span>
          <span className="block text-sm font-bold" style={{ color: accent }}>
            {title} ({items.length})
          </span>
          <span className="block text-xs text-[#5b6577]">
            Από τις εύκολες στις δύσκολες ({counts[0]} ● · {counts[1]} ●● · {counts[2]} ●●●). Δοκίμασε πρώτα μόνος σου, μετά άνοιξε τη λύση.
          </span>
        </span>
        <span className="text-xl font-semibold text-[#857261]" aria-hidden="true">
          {open ? "−" : "+"}
        </span>
      </button>
      {open ? (
        <>
          {/* Μία άσκηση τη φορά. Οι άλλες μένουν κρυφές, για να μη χάνονται οι απαντήσεις. */}
          <ol className="mt-3">
            {sorted.map((p, i) => (
              <div key={p.src + i} className={i === cur ? "contents" : "hidden"}>
                <PracticeItem p={p} n={i + 1} accent={accent} siblings={sorted} worked={worked} />
              </div>
            ))}
          </ol>
          <div className="mt-3 flex items-center justify-between gap-2">
            <button type="button" disabled={cur === 0} onClick={() => setCur(cur - 1)} className="min-h-11 rounded-2xl border-2 border-black/15 bg-white px-4 py-2 font-semibold disabled:opacity-40">
              ◀ Πίσω
            </button>
            <span className="font-semibold text-[#5b6577]">
              {cur + 1} / {sorted.length}
            </span>
            <button type="button" disabled={cur === sorted.length - 1} onClick={() => setCur(cur + 1)} className="min-h-11 rounded-2xl bg-[#c9822f] px-4 py-2 font-semibold text-white disabled:opacity-40">
              Επόμενη ▶
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}
