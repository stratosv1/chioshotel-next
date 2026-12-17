"use client";

import { useEffect, useState } from "react";
import { readStore, shuffle, writeStore } from "@/components/sideris/vocab/speak";
import type { McQuestion } from "@/lib/sideris/lrn-exercises";

type Item = { q: McQuestion; order: number[] };
const LETTERS = "ABCD";

function arrange(questions: McQuestion[], mix: boolean, keepOrder: boolean): Item[] {
  const list = mix && !keepOrder ? shuffle(questions) : questions;
  return list.map((q) => {
    const order = q.options.map((_, i) => i);
    return { q, order: mix ? shuffle(order) : order };
  });
}

export function MultipleChoiceTest({
  questions,
  storageKey,
  keepOrder = false,
}: {
  questions: McQuestion[];
  storageKey: string;
  /** Questions that follow a text keep their order; only the options are shuffled. */
  keepOrder?: boolean;
}) {
  // The server renders the book order; the browser shuffles questions and options on every visit.
  const [items, setItems] = useState<Item[]>(() => arrange(questions, false, keepOrder));
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState(false);
  const [best, setBest] = useState<number | null>(null);

  useEffect(() => {
    setItems(arrange(questions, true, keepOrder));
    setBest(readStore<number | null>(storageKey, null));
  }, [questions, storageKey, keepOrder]);

  const total = questions.length;
  const answered = Object.keys(picked).length;
  const score = questions.filter((q) => picked[q.id] === q.answer).length;

  function check() {
    setChecked(true);
    if (best === null || score > best) {
      setBest(score);
      writeStore(storageKey, score);
    }
    const firstWrong = items.find((it) => picked[it.q.id] !== it.q.answer);
    if (firstWrong) document.getElementById(`mc-${firstWrong.q.id}`)?.scrollIntoView({ block: "center" });
  }

  function restart() {
    setItems(arrange(questions, true, keepOrder));
    setPicked({});
    setChecked(false);
    window.scrollTo({ top: 0 });
  }

  return (
    <div>
      <ol className="space-y-4">
        {items.map(({ q, order }, n) => {
          const choice = picked[q.id];
          const right = choice === q.answer;
          const frame = !checked ? "border-black/10" : right ? "border-[#3d6328]" : "border-[#b5562a]";
          return (
            <li key={q.id} id={`mc-${q.id}`} className={`scroll-mt-24 rounded-3xl border-2 bg-white p-5 shadow-sm ${frame}`}>
              <p className="font-semibold leading-7">
                <span className="mr-2 text-[#2f5d8a]">{n + 1}.</span>
                {q.prompt}
              </p>
              <fieldset className="mt-3 grid gap-2" disabled={checked}>
                <legend className="sr-only">Ερώτηση {n + 1}</legend>
                {order.map((opt, pos) => {
                  const isPicked = choice === opt;
                  const isAnswer = opt === q.answer;
                  let tone = "border-black/10 bg-[#faf8f5]";
                  if (!checked && isPicked) tone = "border-[#2f5d8a] bg-[#e6eef6]";
                  if (checked && isAnswer) tone = "border-[#3d6328] bg-[#dcebd2] font-semibold";
                  if (checked && isPicked && !isAnswer) tone = "border-[#b5562a] bg-[#f6e3d8] line-through";
                  return (
                    <label key={opt} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-2 ${tone}`}>
                      <input
                        type="radio"
                        name={q.id}
                        checked={isPicked}
                        onChange={() => setPicked((p) => ({ ...p, [q.id]: opt }))}
                        className="h-5 w-5 shrink-0 accent-[#2f5d8a]"
                      />
                      <span>
                        <span className="mr-1.5 font-semibold">{LETTERS[pos]}.</span>
                        {q.options[opt].text}
                      </span>
                    </label>
                  );
                })}
              </fieldset>

              {checked ? (
                <div className="mt-4 space-y-2 rounded-2xl bg-[#f3efe8] p-4 text-[15px] leading-6">
                  {right ? (
                    <p>
                      <strong className="text-[#3d6328]">✓ Σωστό.</strong> {q.options[q.answer].why}
                    </p>
                  ) : (
                    <>
                      {choice === undefined ? (
                        <p>
                          <strong className="text-[#86391a]">Δεν απάντησες.</strong>
                        </p>
                      ) : (
                        <p>
                          <strong className="text-[#86391a]">✗ Διάλεξες «{q.options[choice].text}»:</strong> {q.options[choice].why}
                        </p>
                      )}
                      <p>
                        <strong className="text-[#3d6328]">✓ Σωστό είναι «{q.options[q.answer].text}»:</strong> {q.options[q.answer].why}
                      </p>
                    </>
                  )}
                  <p className="border-t border-black/10 pt-2 text-[#4d4138]">
                    <strong>Κανόνας:</strong> {q.rule}
                  </p>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="sticky bottom-0 mt-6 -mx-4 border-t border-black/10 bg-[#f3efe8]/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold" aria-live="polite">
            {checked ? (
              <>
                <span className="text-xl">
                  {score} / {total}
                </span>
                <span className="ml-2 text-sm font-normal text-[#6f665f]">
                  {score === total ? "Τέλειο!" : score >= total * 0.8 ? "Πολύ καλά! Διάβασε τις εξηγήσεις στα λάθη." : "Διάβασε τις εξηγήσεις και ξαναδοκίμασε."}
                </span>
              </>
            ) : (
              <span className="text-sm">
                {answered} / {total} απαντήθηκαν
                {best !== null ? <span className="ml-2 font-normal text-[#6f665f]">· Καλύτερο: {best}/{total}</span> : null}
              </span>
            )}
          </p>
          <div className="flex gap-2">
            {checked ? (
              <button type="button" onClick={restart} className="min-h-11 rounded-xl bg-[#2f5d8a] px-5 text-sm font-semibold text-white">
                🔀 Ξανά με νέα σειρά
              </button>
            ) : (
              <button type="button" onClick={check} className="min-h-11 rounded-xl bg-[#2f5d8a] px-5 text-sm font-semibold text-white">
                Έλεγχος
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
