"use client";

import { useEffect, useState } from "react";
import type { Exam as ExamT, ExamTheme } from "@/lib/sideris/history-types";
import { DEV_QUESTIONS, MATCH_PAIRS, TF_STATEMENTS } from "@/lib/sideris/history-data";
import { GROUP_B_POOL, SAMPLE_EXAM } from "@/lib/sideris/history-extra";
import { Btn, Card, SectionTitle, sample, shuffle, useProgress } from "./common";
import { buildMatch } from "./Practice";

const LETTERS = "αβγδεζη";

function randomExam(): ExamT {
  const m = buildMatch(MATCH_PAIRS, 4, 3);
  const tfs = shuffle([
    ...sample(TF_STATEMENTS.filter((t) => t.correct), 2),
    ...sample(TF_STATEMENTS.filter((t) => !t.correct), 2),
  ]);
  const teacher = DEV_QUESTIONS.filter((d) => d.origin === "s");
  const open = (["k", "m", "y"] as const).map((c) => sample(teacher.filter((d) => d.civ === c), 1)[0]);
  return {
    id: `r${Date.now()}`,
    title: "Τυχαίο διαγώνισμα",
    groupA: [
      { kind: "match", prompt: "Να γράψετε δίπλα από τα γράμματα της στήλης Α τον αντίστοιχο αριθμό της στήλης Β. Στη στήλη Β περισσεύουν τρία σημεία.", left: m.left, right: m.right, answer: m.answer },
      { kind: "tf", prompt: "Να προσδιορίσετε αν το περιεχόμενο των ακόλουθων προτάσεων είναι Σωστό ή Λάθος.", items: tfs.map((t) => ({ text: t.text, correct: t.correct, fix: t.fix })) },
      ...shuffle(open).map((d) => ({ kind: "open" as const, prompt: d.q, a: d.a, points: d.points })),
    ],
    groupB: sample(GROUP_B_POOL, 4),
  };
}

function ThemeMatch({ t, submitted, onScore }: { t: Extract<ExamTheme, { kind: "match" }>; submitted: boolean; onScore: (n: number) => void }) {
  const [sel, setSel] = useState<number[]>(() => t.left.map(() => -1));
  useEffect(() => {
    if (submitted) onScore(sel.filter((v, i) => v === t.answer[i]).length);
  }, [submitted]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2">
        {t.left.map((l, i) => {
          const ok = submitted && sel[i] === t.answer[i];
          return (
            <div key={l}>
              <label className="flex items-center gap-2 text-[15px]">
                <span className="w-full">
                  <b>{LETTERS[i]}.</b> {l}
                </span>
                <select
                  value={sel[i]}
                  disabled={submitted}
                  onChange={(e) => setSel((s) => s.map((v, j) => (j === i ? Number(e.target.value) : v)))}
                  className={`min-h-11 w-20 shrink-0 rounded-lg border-2 bg-white px-2 text-base ${submitted ? (ok ? "border-[#2f7d4f] bg-[#eaf5ec]" : "border-[#c0362c] bg-[#fbe9e7]") : "border-black/15"}`}
                >
                  <option value={-1}>–</option>
                  {t.right.map((_, j) => (
                    <option key={j} value={j}>
                      {j + 1}
                    </option>
                  ))}
                </select>
              </label>
              {submitted && !ok && <p className="text-sm font-semibold text-[#2f7d4f]">Σωστό: {t.answer[i] + 1}. {t.right[t.answer[i]]}</p>}
            </div>
          );
        })}
      </div>
      <ol className="space-y-1 rounded-xl bg-[#faf7f1] p-3 text-[15px]">
        {t.right.map((r, i) => (
          <li key={r}>
            <b>{i + 1}.</b> {r}
          </li>
        ))}
      </ol>
    </div>
  );
}

function ThemeTf({ t, submitted, onScore }: { t: Extract<ExamTheme, { kind: "tf" }>; submitted: boolean; onScore: (n: number) => void }) {
  const [sel, setSel] = useState<(boolean | null)[]>(() => t.items.map(() => null));
  useEffect(() => {
    if (submitted) onScore(sel.filter((v, i) => v === t.items[i].correct).length);
  }, [submitted]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <ol className="space-y-3">
      {t.items.map((it, i) => {
        const ok = sel[i] === it.correct;
        return (
          <li key={it.text} className="text-[15.5px] leading-6">
            <span>
              <b>{i + 1}.</b> {it.text}
            </span>
            <span className="mt-1.5 flex gap-2">
              {[true, false].map((v) => (
                <button
                  key={String(v)}
                  type="button"
                  disabled={submitted}
                  onClick={() => setSel((s) => s.map((x, j) => (j === i ? v : x)))}
                  className={`min-h-10 w-24 rounded-lg border-2 font-semibold ${sel[i] === v ? (submitted ? (ok ? "border-[#2f7d4f] bg-[#eaf5ec]" : "border-[#c0362c] bg-[#fbe9e7]") : "border-[#1d2a44] bg-[#1d2a44] text-white") : "border-black/15 bg-white"}`}
                >
                  {v ? "Σ" : "Λ"}
                </button>
              ))}
            </span>
            {submitted && !ok && (
              <span className="mt-1 block text-sm font-semibold text-[#2f7d4f]">
                Σωστό: {it.correct ? "Σ" : `Λ. ${it.fix}`}
              </span>
            )}
            {submitted && ok && !it.correct && <span className="mt-1 block text-sm text-[#6b625b]">{it.fix}</span>}
          </li>
        );
      })}
    </ol>
  );
}

function ThemeOpen({ t, submitted, onScore }: { t: Extract<ExamTheme, { kind: "open" }>; submitted: boolean; onScore: (n: number) => void }) {
  const [text, setText] = useState("");
  const [checked, setChecked] = useState<boolean[]>(() => t.points.map(() => false));
  useEffect(() => {
    if (submitted) onScore(Math.round(((4 * checked.filter(Boolean).length) / t.points.length) * 2) / 2);
  }, [submitted, checked]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div>
      {t.source && (
        <blockquote className="mb-3 rounded-xl border-l-4 border-[#c9b89f] bg-[#faf7f1] p-4 font-serif text-[16px] leading-7">
          {t.source.title && <p className="mb-1 font-sans text-sm font-bold not-italic">{t.source.title}</p>}
          {t.source.text}
          {t.source.cite && <footer className="mt-1 font-sans text-xs text-[#8a7d70]">{t.source.cite}</footer>}
        </blockquote>
      )}
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={submitted}
        placeholder="Η απάντησή σου…"
        className="min-h-32 w-full rounded-xl border border-black/15 bg-[#fcfbf8] p-3 text-base leading-7 outline-none focus:border-[#1d2a44]"
      />
      {submitted && (
        <div className="sx-pop mt-3 rounded-xl bg-[#eef5ef] p-4">
          <p className="text-sm font-semibold text-[#2b5a3b]">Πρότυπη απάντηση</p>
          <p className="mt-1 text-[15px] leading-7">{t.a}</p>
          <p className="mt-3 text-sm font-semibold text-[#2b5a3b]">Βαθμολόγησε τον εαυτό σου: τσέκαρε ό,τι έγραψες</p>
          {t.points.map((pt, i) => (
            <label key={pt} className="flex cursor-pointer items-start gap-3 py-1 text-[15px]">
              <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#2b5a3b]" checked={checked[i]} onChange={() => setChecked((c) => c.map((v, j) => (j === i ? !v : v)))} />
              <span>{pt}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

function ThemeBlock({
  label,
  t,
  chosen,
  canChoose,
  onToggle,
  submitted,
  score,
  onScore,
}: {
  label: string;
  t: ExamTheme;
  chosen: boolean;
  canChoose: boolean;
  onToggle: () => void;
  submitted: boolean;
  score: number | undefined;
  onScore: (n: number) => void;
}) {
  return (
    <div className={`rounded-2xl border bg-white p-5 shadow-sm transition sm:p-6 ${chosen ? "border-[#1d2a44] ring-1 ring-[#1d2a44]" : "border-black/10"} ${submitted && !chosen ? "opacity-50" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="font-serif text-lg font-semibold leading-snug">
          {label} {t.prompt}
        </p>
        <div className="flex items-center gap-3">
          {submitted && chosen && score !== undefined && <span className="rounded-full bg-[#1d2a44] px-3 py-1 text-sm font-bold text-white tabular-nums">{score}/4</span>}
          {!submitted && (
            <Btn pressed={chosen} disabled={!chosen && !canChoose} onClick={onToggle}>
              {chosen ? "✓ Το απαντώ" : "Το απαντώ"}
            </Btn>
          )}
        </div>
      </div>
      <div className="mt-3">
        {t.kind === "match" && <ThemeMatch t={t} submitted={submitted} onScore={onScore} />}
        {t.kind === "tf" && <ThemeTf t={t} submitted={submitted} onScore={onScore} />}
        {t.kind === "open" && <ThemeOpen t={t} submitted={submitted} onScore={onScore} />}
      </div>
    </div>
  );
}

function ExamRun({ exam, onExit }: { exam: ExamT; onExit: () => void }) {
  const { addExam } = useProgress();
  const [chosenA, setChosenA] = useState<number[]>([]);
  const [chosenB, setChosenB] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [saved, setSaved] = useState(false);
  const [secs, setSecs] = useState(0);

  useEffect(() => {
    document.getElementById("istoria-tabs")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (submitted) return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [submitted]);

  const toggle = (list: number[], set: (v: number[]) => void, i: number) => set(list.includes(i) ? list.filter((x) => x !== i) : [...list, i]);
  const total = [...chosenA.map((i) => scores[`A${i}`] ?? 0), ...chosenB.map((i) => scores[`B${i}`] ?? 0)].reduce((a, b) => a + b, 0);
  const ready = chosenA.length === 3 && chosenB.length === 2;
  const mm = String(Math.floor(secs / 60)).padStart(2, "0");
  const ss = String(secs % 60).padStart(2, "0");

  return (
    <section>
      <button type="button" onClick={onExit} className="mb-3 text-sm font-semibold text-[#5f5045] hover:underline">
        ← Διαγωνίσματα
      </button>
      <div className="sticky top-[52px] z-[5] mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1d2a44] px-5 py-3 text-white shadow">
        <span className="font-serif text-lg font-semibold">{exam.title}</span>
        <span className="text-sm tabular-nums">
          ⏱ {mm}:{ss} · Ομάδα Α {chosenA.length}/3 · Ομάδα Β {chosenB.length}/2
        </span>
        {submitted && <span className="rounded-full bg-white px-3 py-1 font-bold text-[#1d2a44] tabular-nums">{total}/20</span>}
      </div>

      <h3 className="mb-1 font-serif text-2xl font-semibold">Ομάδα Α΄</h3>
      <p className="mb-4 text-sm text-[#6b625b]">Επιλέγεις 3 από τις 5 ερωτήσεις. Κάθε ερώτηση: 4 μονάδες.</p>
      <div className="space-y-4">
        {exam.groupA.map((t, i) => (
          <ThemeBlock
            key={`A${i}`}
            label={`${i + 1})`}
            t={t}
            chosen={chosenA.includes(i)}
            canChoose={chosenA.length < 3}
            onToggle={() => toggle(chosenA, setChosenA, i)}
            submitted={submitted}
            score={scores[`A${i}`]}
            onScore={(n) => setScores((s) => ({ ...s, [`A${i}`]: n }))}
          />
        ))}
      </div>

      <h3 className="mb-1 mt-10 font-serif text-2xl font-semibold">Ομάδα Β΄</h3>
      <p className="mb-4 text-sm text-[#6b625b]">Επιλέγεις 2 από τις 4 ερωτήσεις. Κάθε ερώτηση: 4 μονάδες.</p>
      <div className="space-y-4">
        {exam.groupB.map((t, i) => (
          <ThemeBlock
            key={`B${i}`}
            label={`${i + 1})`}
            t={t}
            chosen={chosenB.includes(i)}
            canChoose={chosenB.length < 2}
            onToggle={() => toggle(chosenB, setChosenB, i)}
            submitted={submitted}
            score={scores[`B${i}`]}
            onScore={(n) => setScores((s) => ({ ...s, [`B${i}`]: n }))}
          />
        ))}
      </div>

      <div className="mt-8">
        {!submitted ? (
          <div className="flex flex-wrap items-center gap-3">
            <Btn kind="primary" disabled={!ready} onClick={() => setSubmitted(true)}>
              Παράδοση γραπτού
            </Btn>
            {!ready && <span className="text-sm text-[#6b625b]">Διάλεξε 3 θέματα στην Ομάδα Α και 2 στην Ομάδα Β.</span>}
          </div>
        ) : (
          <Card className="text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-[#8a7d70]">Βαθμός</p>
            <p className="sx-bounce mt-1 font-serif text-6xl font-semibold tabular-nums">
              {total}
              <span className="text-3xl text-[#8a7d70]">/20</span>
            </p>
            <p className="mt-2 text-[#6b625b]">Στις ερωτήσεις ανάπτυξης ο βαθμός αλλάζει όσο τσεκάρεις τα σημεία που έγραψες. Ό,τι δεν έγραψες, ξαναδιάβασέ το.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Btn
                kind="primary"
                disabled={saved}
                onClick={() => {
                  addExam(exam.title, total);
                  setSaved(true);
                }}
              >
                {saved ? "✓ Αποθηκεύτηκε" : "Κράτα τον βαθμό"}
              </Btn>
              <Btn onClick={onExit}>Άλλο διαγώνισμα</Btn>
            </div>
          </Card>
        )}
      </div>
    </section>
  );
}

export function Exam() {
  const { p } = useProgress();
  const [exam, setExam] = useState<ExamT | null>(null);

  if (exam) return <ExamRun key={exam.id} exam={exam} onExit={() => setExam(null)} />;

  return (
    <section>
      <SectionTitle
        kicker="Διαγώνισμα /20"
        title="Γράψε σαν να είσαι στην τάξη"
        lead="Ίδια μορφή με της καθηγήτριας: Ομάδα Α, 3 από 5 θέματα, και Ομάδα Β, 2 από 4, με 4 μονάδες το καθένα. Η αντιστοίχιση και τα Σ/Λ διορθώνονται μόνα τους· στις αναπτύξεις βλέπεις την πρότυπη απάντηση και βαθμολογείς τον εαυτό σου."
      />
      <div className="grid gap-4 md:grid-cols-2">
        <button type="button" onClick={() => setExam(SAMPLE_EXAM)} className="rounded-2xl border border-black/10 bg-white p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <span className="block font-serif text-2xl font-semibold">Το δείγμα της καθηγήτριας</span>
          <span className="mt-2 block text-sm leading-6 text-[#6b625b]">Το διαγώνισμα που έστειλε η καθηγήτρια, με πλήρεις λύσεις. Ξεκίνα από εδώ.</span>
        </button>
        <button type="button" onClick={() => setExam(randomExam())} className="rounded-2xl border border-black/10 bg-[#1d2a44] p-6 text-left text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <span className="block font-serif text-2xl font-semibold">Νέο τυχαίο διαγώνισμα</span>
          <span className="mt-2 block text-sm leading-6 text-[#cdd5e6]">Κάθε φορά άλλα θέματα: αντιστοίχιση, Σ/Λ, ερωτήσεις καθηγήτριας, πηγές και συγκρίσεις.</span>
        </button>
      </div>

      {p.exams.length > 0 && (
        <div className="mt-8">
          <h3 className="mb-2 font-serif text-xl font-semibold">Οι βαθμοί σου</h3>
          <div className="flex flex-wrap items-end gap-2">
            {p.exams.slice(-12).map((e) => (
              <div key={e.at} className="flex w-14 flex-col items-center gap-1" title={`${e.title} · ${new Date(e.at).toLocaleDateString("el-GR")}`}>
                <span className="text-xs font-semibold tabular-nums">{e.score}</span>
                <div className="w-8 rounded-t-md bg-[#1d2a44]" style={{ height: `${Math.max(6, e.score * 6)}px` }} />
                <span className="text-[10px] text-[#8a7d70]">{new Date(e.at).toLocaleDateString("el-GR", { day: "numeric", month: "numeric" })}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
