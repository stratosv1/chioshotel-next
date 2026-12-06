"use client";

import { useState } from "react";
import { rich } from "@/components/mixalis/pedio/AnimCard";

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
};

const LETTERS = ["α", "β", "γ", "δ", "ε"];

function PracticeItem({ p, n, accent }: { p: Practice; n: number; accent: string }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const mc = p.options && p.correct !== undefined;
  const answered = picked !== null;
  return (
    <li className="rounded-2xl border border-black/10 bg-white px-4 py-3">
      <p className="text-xs font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
        Άσκηση {n} · {p.src}
      </p>
      <p className="mt-1 text-[15px] leading-6 text-[#2c2825]">{rich(p.text)}</p>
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
                {rich(o)}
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
      {open ? (
        <div className="mt-2 rounded-xl bg-[#ecf7f0] px-3 py-2 text-sm leading-6 text-[#245c3d]">
          <p className="font-semibold">{rich(p.answer)}</p>
          {p.why ? <p className="mt-1 font-normal text-[#2c2825]">{rich(p.why)}</p> : null}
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
    </li>
  );
}

export function PracticeList({ items, accent, title = "Ίδιες ασκήσεις για εξάσκηση" }: { items: Practice[]; accent: string; title?: string }) {
  const [open, setOpen] = useState(false);
  if (!items.length) return null;
  return (
    <div className="rounded-3xl border border-black/10 bg-[#fbf8f3] p-3 sm:p-4">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 text-left">
        <span>
          <span className="block text-sm font-bold" style={{ color: accent }}>
            {title} ({items.length})
          </span>
          <span className="block text-xs text-[#5b6577]">Λύνονται με τον ίδιο τρόπο. Δοκίμασε πρώτα μόνος σου, μετά άνοιξε τη λύση.</span>
        </span>
        <span className="text-xl font-semibold text-[#857261]" aria-hidden="true">
          {open ? "−" : "+"}
        </span>
      </button>
      {open ? (
        <ol className="mt-3 space-y-2.5">
          {items.map((p, i) => (
            <PracticeItem key={p.src + i} p={p} n={i + 1} accent={accent} />
          ))}
        </ol>
      ) : null}
    </div>
  );
}
