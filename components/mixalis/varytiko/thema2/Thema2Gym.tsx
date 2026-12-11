"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { MISCONCEPTIONS, type MisId } from "./misconceptions";
import { SKILLS, makeQuestion, makeRng, type Level, type Question, type SkillId, type Step } from "./generators";
import {
  NEED_FIX,
  STORAGE_KEY,
  applyResult,
  emptyProgress,
  grade,
  isUnlocked,
  nextTask,
  normalizeProgress,
  weaknesses,
  type Answer,
  type Graded,
  type Progress,
  type Task,
} from "./engine";
import { Figure } from "./Figure";

const LETTERS = ["α", "β", "γ"];
const LEVEL_NAME: Record<Level, string> = { 1: "Εύκολη", 2: "Μέτρια", 3: "Δύσκολη" };
const LEVEL_COLOR: Record<Level, string> = { 1: "bg-[#e9f6f1] text-[#1f6b55]", 2: "bg-[#fdf3e6] text-[#9a5f17]", 3: "bg-[#fcecea] text-[#a3261f]" };

/** «υ_δ», «W_{Α→Β}», «r^{3/2}» → δείκτες και εκθέτες. */
export function Rich({ t }: { t: string }) {
  const out: ReactNode[] = [];
  const re = /_\{([^}]*)\}|_([^\s{])|\^\{([^}]*)\}/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(t))) {
    if (m.index > last) out.push(t.slice(last, m.index));
    if (m[3] !== undefined) out.push(<sup key={i++}>{m[3]}</sup>);
    else out.push(<sub key={i++}>{m[1] ?? m[2]}</sub>);
    last = re.lastIndex;
  }
  if (last < t.length) out.push(t.slice(last));
  return <>{out}</>;
}

const lcFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function readProgress(): Progress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return normalizeProgress(raw ? JSON.parse(raw) : null);
  } catch {
    return emptyProgress();
  }
}

function saveProgress(p: Progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // ιδιωτική περιήγηση: απλώς δεν αποθηκεύεται
  }
}

type Current = { task: Task; q: Question };
type Phase = "answer" | "review";

function newCurrent(p: Progress, focus: SkillId | null, salt: number): Current {
  const task = nextTask(p, focus);
  const q = makeQuestion(task.skill, task.level, makeRng(Date.now() + salt * 7919), task.target);
  return { task, q };
}

function Stars({ level, mastered }: { level: Level; mastered: boolean }) {
  return (
    <span className="whitespace-nowrap text-sm tracking-tight" aria-label={`επίπεδο ${level} από 3`}>
      {[1, 2, 3].map((n) => (
        <span key={n} className={n < level || (n === level && mastered) ? "text-[#c9822f]" : n === level ? "text-[#c9822f]/45" : "text-black/15"}>
          ★
        </span>
      ))}
    </span>
  );
}

function OptionList({
  step,
  name,
  chosen,
  onPick,
  review,
}: {
  step: Step;
  name: string;
  chosen: number | null;
  onPick: (i: number) => void;
  review: boolean;
}) {
  return (
    <div className="mt-3 grid gap-2">
      {step.opts.map((o, i) => {
        const picked = chosen === i;
        let cls = "border-black/10 bg-white hover:border-[#c9822f] hover:bg-[#fffaf2]";
        if (!review && picked) cls = "border-[#2c2825] bg-[#2c2825] text-white";
        if (review && o.ok) cls = "border-[#1f8a70] bg-[#e9f6f1] text-[#14523f]";
        if (review && picked && !o.ok) cls = "border-[#d9342b] bg-[#fcecea] text-[#7c1d17]";
        if (review && !picked && !o.ok) cls = "border-black/5 bg-white text-[#5c534c] opacity-70";
        return (
          <button
            key={i}
            type="button"
            disabled={review}
            onClick={() => onPick(i)}
            aria-pressed={picked}
            aria-label={`${name} ${LETTERS[i]}`}
            className={`flex w-full items-start gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[16px] leading-7 transition ${cls}`}
          >
            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-current text-sm font-bold">{LETTERS[i]}</span>
            <span className="flex-1">
              <Rich t={o.t} />
            </span>
            {review && o.ok && <span className="shrink-0 font-bold">✓</span>}
            {review && picked && !o.ok && <span className="shrink-0 font-bold">✗</span>}
          </button>
        );
      })}
    </div>
  );
}

function MisCard({ id, tone = "red" }: { id: MisId; tone?: "red" | "amber" }) {
  const m = MISCONCEPTIONS[id];
  return (
    <div className={`rounded-2xl border-l-4 p-4 ${tone === "red" ? "border-[#d9342b] bg-[#fdf4f3]" : "border-[#c9822f] bg-[#fdf6ec]"}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#a3261f]">Τι μπερδεύτηκε</p>
      <p className="mt-1 text-[17px] font-semibold leading-7 text-[#2c2825]">
        <Rich t={m.title} />
      </p>
      <p className="mt-2 text-[15px] leading-7 text-[#4d4138]">
        <Rich t={m.explain} />
      </p>
      <p className="mt-3 rounded-xl bg-white/80 px-3 py-2 text-[15px] font-semibold text-[#2c2825]">
        Κανόνας: <Rich t={m.rule} />
      </p>
    </div>
  );
}

export function Thema2Gym() {
  const [p, setP] = useState<Progress>(() => emptyProgress());
  const [ready, setReady] = useState(false);
  const [focus, setFocus] = useState<SkillId | null>(null);
  const [cur, setCur] = useState<Current | null>(null);
  const [ans, setAns] = useState<{ a: number | null; b1: number | null; b2: number | null }>({ a: null, b1: null, b2: null });
  const [phase, setPhase] = useState<Phase>("answer");
  const [result, setResult] = useState<{ g: Graded; before: Progress; after: Progress } | null>(null);
  const [salt, setSalt] = useState(1);

  useEffect(() => {
    const loaded = readProgress();
    setP(loaded);
    setCur(newCurrent(loaded, null, 0));
    setReady(true);
  }, []);

  const startNext = useCallback(
    (prog: Progress, f: SkillId | null) => {
      setCur(newCurrent(prog, f, salt + 1));
      setSalt((s) => s + 1);
      setAns({ a: null, b1: null, b2: null });
      setPhase("answer");
      setResult(null);
      if (typeof window !== "undefined") document.getElementById("thema2-question")?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [salt],
  );

  const check = () => {
    if (!cur || ans.a === null || ans.b1 === null || ans.b2 === null) return;
    const g = grade(cur.q, ans as Answer);
    const after = applyResult(p, cur.task, cur.q, g);
    saveProgress(after);
    setResult({ g, before: p, after });
    setP(after);
    setPhase("review");
  };

  const reset = () => {
    if (!window.confirm("Να σβηστεί όλη η πρόοδος της προπόνησης;")) return;
    const fresh = emptyProgress();
    saveProgress(fresh);
    setP(fresh);
    setFocus(null);
    startNext(fresh, null);
  };

  const weak = useMemo(() => weaknesses(p), [p]);
  const pct = p.total.max ? Math.round((100 * p.total.pts) / p.total.max) : 0;
  const fixedCount = weak.filter((w) => w.st.fixed).length;

  if (!ready || !cur) return <p className="py-10 text-center text-sm font-semibold text-[#857261]">Φόρτωση…</p>;

  const { q, task } = cur;
  const skill = SKILLS.find((s) => s.id === q.skill)!;
  const correctLetter = LETTERS[q.a.opts.findIndex((o) => o.ok)];
  const allChosen = ans.a !== null && ans.b1 !== null && ans.b2 !== null;
  const review = phase === "review";
  const levelUp = result && result.after.skills[q.skill].level > result.before.skills[q.skill].level;
  const levelDown = result && result.after.skills[q.skill].level < result.before.skills[q.skill].level;
  const newlyFixed = result
    ? (Object.keys(result.after.mis) as MisId[]).filter((m) => result.after.mis[m]?.fixed && !result.before.mis[m]?.fixed)
    : [];
  const nextIsRemedial = result ? result.after.queue.length > 0 : false;
  const targetMis = task.target ? MISCONCEPTIONS[task.target] : null;

  return (
    <div className="space-y-6">
      {/* Πίνακας προόδου */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: "Ερωτήσεις", v: String(p.total.q) },
          { k: "Μονάδες", v: p.total.max ? `${pct}%` : "–" },
          { k: "Παγίδες που ξεπέρασες", v: `${fixedCount}` },
          { k: "Ασκήσεις διόρθωσης σε αναμονή", v: String(p.queue.length) },
        ].map((x) => (
          <div key={x.k} className="rounded-2xl border border-black/10 bg-white px-4 py-3 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#857261]">{x.k}</p>
            <p className="mt-1 text-2xl font-semibold text-[#2c2825]">{x.v}</p>
          </div>
        ))}
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        {/* Η ερώτηση */}
        <section id="thema2-question" className="scroll-mt-20 lg:col-span-2 rounded-3xl border border-black/10 bg-white p-5 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            <span className={`rounded-full px-3 py-1 ${LEVEL_COLOR[q.level]}`}>{LEVEL_NAME[q.level]}</span>
            <span className="rounded-full bg-[#f3efe8] px-3 py-1 text-[#4d4138]">{skill.title}</span>
            <span className="text-[#857261]">
              <Rich t={q.kind} />
            </span>
          </div>

          {targetMis && (
            <div className="mt-4 rounded-2xl bg-[#fdf6ec] px-4 py-3 text-[15px] leading-6 text-[#6b4510]">
              <b>{task.reason === "similar"
                  ? "Παρόμοια άσκηση από άλλη ενότητα, με την ίδια παγίδα."
                  : task.reason === "again"
                    ? "Ακόμα μία ίδιας λογικής, για να στεριώσει."
                    : "Άσκηση ίδιας λογικής, με νέους αριθμούς."}</b>{" "}
              Στόχος: <Rich t={lcFirst(targetMis.title)} />. Πρόσεξε αυτό το σημείο.
            </div>
          )}

          <p className="mt-5 text-[18px] leading-8 text-[#1c2433] sm:text-[19px]">
            <Rich t={q.stem} />
          </p>
          {q.fig && (
            <div className="mx-auto mt-4 max-w-2xl rounded-2xl bg-[#fbf8f3] p-2 sm:p-3">
              <Figure fig={q.fig} />
            </div>
          )}

          {/* Μέρος Α */}
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-[#2c2825]">
              Α. Να επιλέξετε τη σωστή απάντηση <span className="text-sm font-normal text-[#857261]">(4 μονάδες)</span>
            </h3>
            {q.a.q && (
              <p className="mt-1 font-semibold text-[#4d4138]">
                <Rich t={q.a.q} />
              </p>
            )}
            <OptionList step={q.a} name="Μέρος Α" chosen={ans.a} onPick={(i) => setAns((s) => ({ ...s, a: i }))} review={review} />
          </div>

          {/* Μέρος Β */}
          {(ans.a !== null || review) && (
            <div className="mt-8 border-t border-black/10 pt-6">
              <h3 className="text-lg font-semibold text-[#2c2825]">
                Β. Να αιτιολογήσετε την επιλογή σας <span className="text-sm font-normal text-[#857261]">(8 μονάδες)</span>
              </h3>
              <p className="mt-1 text-[15px] text-[#5c534c]">Η αιτιολόγηση χτίζεται σε βήματα. Διάλεξε το σωστό σε κάθε βήμα, όπως θα το έγραφες στο γραπτό.</p>
              <p className="mt-4 font-semibold text-[#4d4138]">Βήμα 1 · {q.b1.q}</p>
              <OptionList step={q.b1} name="Βήμα 1" chosen={ans.b1} onPick={(i) => setAns((s) => ({ ...s, b1: i }))} review={review} />
              {(ans.b1 !== null || review) && (
                <>
                  <p className="mt-5 font-semibold text-[#4d4138]">Βήμα 2 · {q.b2.q}</p>
                  <OptionList step={q.b2} name="Βήμα 2" chosen={ans.b2} onPick={(i) => setAns((s) => ({ ...s, b2: i }))} review={review} />
                </>
              )}
            </div>
          )}

          {!review && (
            <button
              type="button"
              disabled={!allChosen}
              onClick={check}
              className="mt-8 w-full rounded-2xl bg-[#2c2825] px-6 py-4 text-lg font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-30 sm:w-auto"
            >
              Έλεγχος
            </button>
          )}

          {/* Διόρθωση */}
          {review && result && (
            <div className="mt-8 space-y-5 border-t border-black/10 pt-6">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`rounded-2xl px-4 py-2 text-2xl font-bold ${
                    result.g.pts === 12 ? "bg-[#e9f6f1] text-[#14523f]" : result.g.pts >= 8 ? "bg-[#fdf3e6] text-[#9a5f17]" : "bg-[#fcecea] text-[#a3261f]"
                  }`}
                >
                  {result.g.pts}/12
                </span>
                <span className="text-[15px] text-[#4d4138]">
                  Α {result.g.okA ? "✓" : "✗"} · Βήμα 1 {result.g.okB1 ? "✓" : "✗"} · Βήμα 2 {result.g.okB2 ? "✓" : "✗"}
                </span>
              </div>

              {result.g.full && (
                <p className="rounded-2xl bg-[#e9f6f1] px-4 py-3 text-[16px] font-semibold text-[#14523f]">
                  Τέλεια! Σωστή επιλογή ΚΑΙ σωστή αιτιολόγηση.
                  {levelUp && ` Ανεβαίνεις επίπεδο: από εδώ και πέρα «${LEVEL_NAME[result.after.skills[q.skill].level]}» ασκήσεις σε αυτή την ενότητα.`}
                  {!levelUp && result.after.skills[q.skill].mastered && !result.before.skills[q.skill].mastered && " Κατέκτησες όλη την ενότητα!"}
                </p>
              )}
              {result.g.okA && !result.g.full && (
                <p className="rounded-2xl bg-[#fdf3e6] px-4 py-3 text-[16px] text-[#6b4510]">
                  Βρήκες τη σωστή απάντηση, αλλά η αιτιολόγηση έχει λάθος βήμα. Στο γραπτό αυτό κοστίζει μονάδες: η αιτιολόγηση πιάνει τα 8 από τα 12.
                </p>
              )}
              {levelDown && (
                <p className="rounded-2xl bg-[#f3efe8] px-4 py-3 text-[15px] text-[#4d4138]">Γυρνάμε ένα επίπεδο πίσω σε αυτή την ενότητα, για να στεριώσει η βάση. Θα ξανανέβεις γρήγορα.</p>
              )}
              {newlyFixed.map((m) => (
                <p key={m} className="rounded-2xl bg-[#e9f6f1] px-4 py-3 text-[15px] font-semibold text-[#14523f]">
                  ✓ Ξεπέρασες την παγίδα: <Rich t={lcFirst(MISCONCEPTIONS[m].title)} />
                </p>
              ))}

              {result.g.caught.map((m) => (
                <MisCard key={m} id={m} />
              ))}

              <div className="rounded-2xl bg-[#f6f2ec] p-4 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#857261]">Έτσι γράφεται στο γραπτό</p>
                <ol className="mt-3 space-y-2 text-[16px] leading-7 text-[#1c2433]">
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
                    <span>Σωστή απάντηση η ({correctLetter}).</span>
                  </li>
                </ol>
              </div>

              <button
                type="button"
                onClick={() => startNext(p, focus)}
                className="w-full rounded-2xl bg-[#c9822f] px-6 py-4 text-lg font-semibold text-white transition hover:bg-[#a96a20] sm:w-auto"
              >
                {nextIsRemedial ? "Επόμενη: άσκηση για να διορθώσεις το λάθος →" : "Επόμενη άσκηση →"}
              </button>
            </div>
          )}
        </section>

        {/* Πλαϊνό: χάρτης και αδυναμίες */}
        <aside className="space-y-6 lg:sticky lg:top-4">
          <section className="rounded-3xl border border-black/10 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c9822f]">Ο χάρτης σου</p>
            <h3 className="mt-1 text-lg font-semibold">10 ενότητες · 3 επίπεδα</h3>
            <button
              type="button"
              onClick={() => {
                setFocus(null);
                if (phase === "answer" && ans.a === null) startNext(p, null);
              }}
              className={`mt-3 w-full rounded-xl px-3 py-2 text-left text-sm font-semibold ${focus === null ? "bg-[#2c2825] text-white" : "bg-[#f3efe8] text-[#4d4138] hover:bg-[#ebe4d9]"}`}
            >
              Αυτόματα: το σύστημα διαλέγει (προτείνεται)
            </button>
            <ol className="mt-2 space-y-1">
              {SKILLS.map((s, i) => {
                const st = p.skills[s.id];
                const open = isUnlocked(p, s.id);
                const active = focus === s.id;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      disabled={!open}
                      onClick={() => {
                        setFocus(s.id);
                        if (phase === "answer" && ans.a === null) startNext(p, s.id);
                      }}
                      className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm transition ${
                        active ? "bg-[#fdf3e6] ring-2 ring-[#c9822f]" : open ? "hover:bg-[#f6f2ec]" : "cursor-not-allowed opacity-40"
                      }`}
                    >
                      <span className="w-5 shrink-0 text-right font-semibold text-[#857261]">{i + 1}</span>
                      <span className="flex-1 font-medium text-[#2c2825]">{open ? s.short : `${s.short} 🔒`}</span>
                      {st.mastered ? <span className="text-xs font-bold text-[#1f8a70]">✓</span> : null}
                      <Stars level={st.level} mastered={st.mastered} />
                    </button>
                  </li>
                );
              })}
            </ol>
            <p className="mt-3 text-xs leading-5 text-[#857261]">
              ★ = επίπεδο (εύκολη, μέτρια, δύσκολη). Δύο σωστές στη σειρά, με σωστή αιτιολόγηση, σε ανεβάζουν επίπεδο. Η επόμενη ενότητα ανοίγει όταν λύσεις σωστά την προηγούμενη.
            </p>
          </section>

          <section className="rounded-3xl border border-black/10 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#a3261f]">Τι δεν έχεις καταλάβει ακόμα</p>
            {weak.length === 0 ? (
              <p className="mt-2 text-sm leading-6 text-[#5c534c]">Τίποτα ακόμα. Κάθε φορά που πέφτεις σε μια παγίδα, θα εμφανίζεται εδώ με το όνομά της, μέχρι να την ξεπεράσεις.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {weak.map(({ id, st }) => (
                  <li key={id} className={`rounded-xl px-3 py-2 text-sm ${st.fixed ? "bg-[#e9f6f1] text-[#14523f]" : "bg-[#fdf4f3] text-[#2c2825]"}`}>
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 shrink-0">{st.fixed ? "✓" : "●"}</span>
                      <span className="flex-1 font-medium leading-5">
                        <Rich t={MISCONCEPTIONS[id].title} />
                      </span>
                    </div>
                    <p className="mt-1 pl-5 text-xs text-[#857261]">
                      {st.count} {st.count === 1 ? "φορά" : "φορές"}
                      {st.fixed ? " · το ξεπέρασες" : ` · διόρθωση ${NEED_FIX - st.pending}/${NEED_FIX}`}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <button type="button" onClick={reset} className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs font-semibold text-[#857261] hover:bg-[#f6f2ec]">
            Μηδενισμός προόδου
          </button>
        </aside>
      </div>
    </div>
  );
}
