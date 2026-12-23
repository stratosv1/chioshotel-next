"use client";

import { useEffect, useMemo, useState } from "react";
import { BATTLE_HELP } from "../help";
import { BANK, LEVELS, type BankLevel } from "./bank";
import { Rich } from "../thema2/Thema2Gym";

// Quiz Θέματος 2 από όλη την ύλη: μία ερώτηση τη φορά, όπως στην Τράπεζα Θεμάτων.
// Μόνο το μέρος Α (σωστή επιλογή) και το «Δείξε τη λύση» με την εξήγηση βήμα βήμα.

const LETTERS = ["α", "β", "γ"];
const KEY = "mixalis-varytiko-quiz-v1";

type Saved = Partial<Record<BankLevel, Record<string, boolean>>>;

function load(): Saved {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || "{}") as Saved;
  } catch {
    return {};
  }
}

function save(s: Saved) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // ιδιωτική περιήγηση: δεν αποθηκεύεται
  }
}

export function QuizBank() {
  const [level, setLevel] = useState<BankLevel>("easy");
  const [only, setOnly] = useState<string[] | null>(null); // «ξανά μόνο τα λάθη»
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [showSol, setShowSol] = useState(false);
  const [saved, setSaved] = useState<Saved>({});

  useEffect(() => setSaved(load()), []);

  const list = useMemo(() => {
    const all = BANK[level];
    return only ? all.filter((q) => only.includes(q.id)) : all;
  }, [level, only]);

  const done = idx >= list.length;
  const q = list[Math.min(idx, list.length - 1)];
  const results = saved[level] ?? {};

  const reset = (lv: BankLevel, ids: string[] | null = null) => {
    setLevel(lv);
    setOnly(ids);
    setIdx(0);
    setPicked(null);
    setChecked(false);
    setShowSol(false);
  };

  const check = () => {
    if (picked === null) return;
    const next: Saved = { ...saved, [level]: { ...(saved[level] ?? {}), [q.id]: picked === q.ok } };
    setSaved(next);
    save(next);
    setChecked(true);
  };

  const go = () => {
    setIdx((i) => i + 1);
    setPicked(null);
    setChecked(false);
    setShowSol(false);
    document.getElementById("quiz-top")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const score = (lv: BankLevel) => {
    const r = saved[lv] ?? {};
    return { ok: Object.values(r).filter(Boolean).length, seen: Object.keys(r).length, all: BANK[lv].length };
  };

  return (
    <div id="quiz-top" className="scroll-mt-4 space-y-5">
      <div className="grid gap-2 sm:grid-cols-3">
        {LEVELS.map((lv) => {
          const s = score(lv.id);
          const active = lv.id === level;
          return (
            <button
              key={lv.id}
              type="button"
              onClick={() => reset(lv.id)}
              aria-pressed={active}
              className={`rounded-2xl border-2 px-4 py-3 text-left transition ${active ? "border-[#2c2825] bg-[#2c2825] text-white" : "border-black/10 bg-white hover:border-[#c9822f]"}`}
            >
              <span className="block text-lg font-semibold">{lv.title}</span>
              <span className={`block text-sm ${active ? "text-white/80" : "text-[#5c534c]"}`}>{lv.text}</span>
              <span className={`mt-1 block text-sm font-semibold ${active ? "text-[#f3c98f]" : "text-[#8a5417]"}`}>
                {s.seen ? `Σωστές ${s.ok} από ${s.all}` : `${s.all} ερωτήσεις`}
              </span>
            </button>
          );
        })}
      </div>

      {done ? (
        <section className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-semibold">Τέλος!</h2>
          {(() => {
            const wrong = list.filter((x) => results[x.id] === false);
            const ok = list.filter((x) => results[x.id] === true).length;
            return (
              <>
                <p className="mt-2 text-[17px] leading-7 text-[#4d4138]">
                  Σωστές: <b>{ok}</b> από <b>{list.length}</b>.
                  {wrong.length ? " Δες ξανά τη θεωρία που σου δείχνει κάθε λάθος και ξαναδοκίμασε μόνο αυτές." : " Μπράβο! Πήγαινε στο επόμενο επίπεδο."}
                </p>
                {wrong.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {wrong.map((x) => (
                      <li key={x.id} className="text-[16px] leading-7">
                        <b>{x.id}</b> · {x.topic} ·{" "}
                        <a href={`/mixalis/varytiko#${x.ref}`} className="font-semibold text-[#8a5417] underline underline-offset-4">
                          διάβασε τη θεωρία
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-6 flex flex-wrap gap-3">
                  {wrong.length > 0 && (
                    <button type="button" onClick={() => reset(level, wrong.map((x) => x.id))} className="rounded-2xl bg-[#c9822f] px-6 py-3 text-[17px] font-semibold text-white hover:bg-[#a96a20]">
                      Ξανά μόνο τα λάθη
                    </button>
                  )}
                  <button type="button" onClick={() => reset(level)} className="rounded-2xl border-2 border-[#2c2825] px-6 py-3 text-[17px] font-semibold hover:bg-[#f3efe8]">
                    Από την αρχή
                  </button>
                  {level !== "hard" && (
                    <button type="button" onClick={() => reset(level === "easy" ? "medium" : "hard")} className="rounded-2xl bg-[#2c2825] px-6 py-3 text-[17px] font-semibold text-white hover:bg-black">
                      Επόμενο επίπεδο →
                    </button>
                  )}
                </div>
              </>
            );
          })()}
        </section>
      ) : (
        <section className="rounded-3xl border border-black/10 bg-white p-5 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-[#857261]">
            <span>
              Ερώτηση {idx + 1} από {list.length} · {q.id}
            </span>
            <span className="text-[#8a5417]">{q.topic}</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#f3efe8]">
            <div className="h-full bg-[#c9822f] transition-all" style={{ width: `${(idx / list.length) * 100}%` }} />
          </div>

          <p className="mt-5 text-[18px] leading-8 text-[#1c2433] sm:text-[19px]">
            <Rich t={q.stem} />
          </p>

          <h3 className="mt-6 text-lg font-semibold">Α. Να επιλέξετε τη σωστή απάντηση</h3>
          <div className="mt-3 grid gap-2">
            {q.opts.map((t, i) => {
              const isPicked = picked === i;
              const isOk = i === q.ok;
              let cls = "border-black/10 bg-white hover:border-[#c9822f] hover:bg-[#fffaf2]";
              if (!checked && isPicked) cls = "border-[#2c2825] bg-[#2c2825] text-white";
              if (checked && isOk) cls = "border-[#1f8a70] bg-[#e9f6f1] text-[#14523f]";
              if (checked && isPicked && !isOk) cls = "border-[#d9342b] bg-[#fcecea] text-[#7c1d17]";
              if (checked && !isPicked && !isOk) cls = "border-black/5 bg-white text-[#5c534c] opacity-60";
              return (
                <button
                  key={i}
                  type="button"
                  disabled={checked}
                  onClick={() => setPicked(i)}
                  aria-pressed={isPicked}
                  className={`flex w-full items-start gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[16px] leading-7 transition ${cls}`}
                >
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-current text-sm font-bold">{LETTERS[i]}</span>
                  <span className="flex-1">
                    <Rich t={t} />
                  </span>
                  {checked && isOk && <span className="shrink-0 font-bold">✓</span>}
                  {checked && isPicked && !isOk && <span className="shrink-0 font-bold">✗</span>}
                </button>
              );
            })}
          </div>

          {checked && (
            <p className={`mt-5 rounded-2xl px-4 py-3 text-[17px] font-semibold ${picked === q.ok ? "bg-[#e9f6f1] text-[#14523f]" : "bg-[#fcecea] text-[#7c1d17]"}`}>
              {picked === q.ok ? (
                "Σωστά! Διάβασε όμως και τη λύση: η αιτιολόγηση παίρνει τις περισσότερες μονάδες."
              ) : (
                <>
                  Όχι. Η σωστή απάντηση είναι η ({LETTERS[q.ok]}). Άνοιξε τη λύση για να δεις γιατί.
                </>
              )}
            </p>
          )}

          {checked && picked !== null && picked !== q.ok && BATTLE_HELP[q.id] ? (
            <div className="mt-3 grid items-start gap-3 text-[16px] leading-7 lg:grid-cols-2">
              <div className="rounded-2xl bg-[#fcecea] px-4 py-3 text-[#7c1d17]">
                <p className="font-bold">Τι πήγε στραβά</p>
                <p className="mt-1">
                  <Rich t={BATTLE_HELP[q.id].wrong[picked]} />
                </p>
              </div>
              <div className="rounded-2xl bg-[#eef3fc] px-4 py-3">
                <p className="font-bold">Δες το αλλιώς</p>
                {BATTLE_HELP[q.id].again.split("\n").map((x) => (
                  <p key={x} className="mt-1">
                    <Rich t={x} />
                  </p>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            {!checked && (
              <button
                type="button"
                disabled={picked === null}
                onClick={check}
                className="rounded-2xl bg-[#2c2825] px-6 py-3.5 text-[17px] font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-30"
              >
                Έλεγχος
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowSol((v) => !v)}
              aria-expanded={showSol}
              className="rounded-2xl border-2 border-[#c9822f] bg-white px-6 py-3 text-[17px] font-semibold text-[#8a5417] transition hover:bg-[#fffaf2]"
            >
              {showSol ? "Κρύψε τη λύση" : "Δείξε τη λύση"}
            </button>
            {checked && (
              <button type="button" onClick={go} className="rounded-2xl bg-[#c9822f] px-6 py-3.5 text-[17px] font-semibold text-white transition hover:bg-[#a96a20]">
                {idx + 1 < list.length ? "Επόμενη ερώτηση →" : "Δες το αποτέλεσμα →"}
              </button>
            )}
          </div>

          {showSol && (
            <div className="mt-6 rounded-2xl bg-[#f6f2ec] p-4 sm:p-5">
              <p className="text-[17px] font-semibold">Η λύση, βήμα βήμα</p>
              <ol className="mt-3 space-y-3 text-[16px] leading-7 text-[#1c2433]">
                {q.sol.map((line, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#2c2825] text-xs font-bold text-white">{i + 1}</span>
                    <span>
                      <Rich t={line} />
                    </span>
                  </li>
                ))}
                <li className="flex gap-3 font-semibold">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#1f8a70] text-xs font-bold text-white">✓</span>
                  <span>
                    Σωστή απάντηση: ({LETTERS[q.ok]}) <Rich t={q.opts[q.ok]} />
                  </span>
                </li>
              </ol>
              <a href={`/mixalis/varytiko#${q.ref}`} className="mt-4 inline-block text-[15px] font-semibold text-[#8a5417] underline underline-offset-4">
                Η θεωρία του βιβλίου για αυτό →
              </a>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
