"use client";

import { useEffect, useState } from "react";
import { readStore, shuffle, writeStore } from "@/components/sideris/vocab/speak";
import type { McQuestion } from "@/lib/sideris/lrn-exercises";

type Item = { q: McQuestion; order: number[] };
const LETTERS = "ABCD";

function arrange(questions: McQuestion[], mix: boolean): Item[] {
  const list = mix ? shuffle(questions) : questions;
  return list.map((q) => {
    const order = q.options.map((_, i) => i);
    return { q, order: mix ? shuffle(order) : order };
  });
}

export function MultipleChoiceTest({ questions, storageKey }: { questions: McQuestion[]; storageKey: string }) {
  // The server renders the book order; the browser shuffles questions and options on every visit.
  const [items, setItems] = useState<Item[]>(() => arrange(questions, false));
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [best, setBest] = useState<number | null>(null);

  useEffect(() => {
    setItems(arrange(questions, true));
    setBest(readStore<number | null>(storageKey, null));
  }, [questions, storageKey]);

  const total = questions.length;
  const answered = Object.keys(picked).length;
  const score = questions.filter((q) => picked[q.id] === q.answer).length;
  const finished = answered === total;

  // Each answer is marked right or wrong as soon as it is picked; the best score is saved when the test is complete.
  useEffect(() => {
    if (!finished) return;
    setBest((current) => {
      if (current === null || score > current) {
        writeStore(storageKey, score);
        return score;
      }
      return current;
    });
  }, [finished, score, storageKey]);

  function restart() {
    setItems(arrange(questions, true));
    setPicked({});
    window.scrollTo({ top: 0 });
  }

  return (
    <div>
      <ol className="space-y-4">
        {items.map(({ q, order }, n) => {
          const choice = picked[q.id];
          const checked = choice !== undefined;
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
                  if (checked && isAnswer) tone = "border-[#3d6328] bg-[#dcebd2] font-semibold";
                  if (checked && isPicked && !isAnswer) tone = "border-[#b5562a] bg-[#f6e3d8]";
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
                        <span className={checked && isPicked && !isAnswer ? "line-through" : undefined}>{q.options[opt].text}</span>
                        {checked && q.options[opt].meaning ? (
                          <span className="ml-2 font-normal text-[#6f665f]">= {q.options[opt].meaning}</span>
                        ) : null}
                        {checked && isAnswer ? <span className="ml-2 text-[#3d6328]">✓ σωστό</span> : null}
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
                      <p>
                        <strong className="text-[#86391a]">✗ Λάθος. Διάλεξες «{q.options[choice].text}»:</strong> {q.options[choice].why}
                      </p>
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
            {finished ? (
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
                ✓ {score} σωστές · {answered} / {total} απαντήθηκαν
                {best !== null ? <span className="ml-2 font-normal text-[#6f665f]">· Καλύτερο: {best}/{total}</span> : null}
              </span>
            )}
          </p>
          <button type="button" onClick={restart} className="min-h-11 rounded-xl bg-[#2f5d8a] px-5 text-sm font-semibold text-white">
            🔀 {finished ? "Ξανά με νέα σειρά" : "Από την αρχή"}
          </button>
        </div>
      </div>
    </div>
  );
}
