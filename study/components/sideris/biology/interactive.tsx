"use client";

import { useMemo, useRef, useState } from "react";
import { CARDS, LABEL_OPTIONS, MINI, normalizeGreek, type BQ } from "@/lib/sideris/biology-k1-quiz";
import { PlantCellNumbered } from "./cells";

// Ερωτήσεις Βιολογίας: πολλαπλή, Σ/Λ, κενά, αντιστοίχιση, ταξινόμηση, σχήμα, ανοιχτή.
// Κάθε ερώτηση βαθμολογείται από 0 έως 1 (στις αντιστοιχίσεις/κενά μετράει κάθε σωστό κομμάτι).

const G = "#2f7d4f";

type OpenAns = { text: string; self: boolean | null };
type Ans = number | boolean | (string | null)[] | (number | null)[] | OpenAns | null | undefined;

function parts(q: BQ, a: Ans): boolean[] {
  switch (q.kind) {
    case "mc":
    case "tf":
      return [a === q.answer];
    case "fill": {
      const arr = (a as string[] | undefined) ?? [];
      return q.blanks.map((acc, i) => {
        const v = normalizeGreek(arr[i] ?? "");
        return v !== "" && acc.some((x) => normalizeGreek(x) === v);
      });
    }
    case "match":
    case "sort": {
      const arr = (a as (number | null)[] | undefined) ?? [];
      return q.answer.map((x, i) => arr[i] === x);
    }
    case "label": {
      const arr = (a as (string | null)[] | undefined) ?? [];
      return q.answer.map((x, i) => arr[i] === x);
    }
    case "open":
      return [(a as OpenAns | undefined)?.self === true];
  }
}

export function scoreOf(q: BQ, a: Ans) {
  const p = parts(q, a);
  return p.filter(Boolean).length / p.length;
}

function answered(q: BQ, a: Ans) {
  if (a === undefined || a === null) return false;
  if (q.kind === "open") return ((a as OpenAns).text ?? "").trim() !== "";
  if (Array.isArray(a)) return a.some((x) => x !== null && x !== undefined && x !== "");
  return true;
}

const chip = (active: boolean) =>
  `min-h-[44px] rounded-xl border-2 px-3 py-2 text-[15px] font-semibold transition disabled:cursor-default ${
    active ? "border-[#2f7d4f] bg-[#e5f3e8] text-[#1f5a37]" : "border-black/10 bg-white hover:border-[#2f7d4f]/40"
  }`;

const mark = (ok: boolean) => (
  <span className={`ml-1 font-black ${ok ? "text-[#2f7d4f]" : "text-[#c0392b]"}`}>{ok ? "✓" : "✗"}</span>
);

// ───────────────────────────── ένα πεδίο απάντησης ─────────────────────────────
function Field({ q, a, set, shown }: { q: BQ; a: Ans; set: (a: Ans) => void; shown: boolean }) {
  const p = shown ? parts(q, a) : null;

  if (q.kind === "mc")
    return (
      <div className="flex flex-wrap gap-2">
        {q.choices.map((c, i) => (
          <button key={i} type="button" disabled={shown} onClick={() => set(i)} className={chip(a === i)}>
            {c}
          </button>
        ))}
      </div>
    );

  if (q.kind === "tf")
    return (
      <div className="flex gap-2">
        <button type="button" disabled={shown} onClick={() => set(true)} className={chip(a === true)}>
          Σωστό
        </button>
        <button type="button" disabled={shown} onClick={() => set(false)} className={chip(a === false)}>
          Λάθος
        </button>
      </div>
    );

  if (q.kind === "fill") {
    const arr = (a as string[] | undefined) ?? [];
    const bits = q.q.split("___");
    return (
      <>
      {q.bank?.length ? (
        <p className="mb-1 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold text-[#6b625b]">Λέξεις (κάποιες περισσεύουν):</span>
          {q.bank.map((w) => (
            <span key={w} className="rounded-full border border-black/10 bg-[#f7f4ef] px-2.5 py-0.5 font-semibold text-[#4d4138]">
              {w}
            </span>
          ))}
        </p>
      ) : null}
      <p className="text-[17px] leading-[2.6]">
        {bits.map((b, i) => (
          <span key={i}>
            {b}
            {i < bits.length - 1 ? (
              <span className="inline-flex items-center">
                <input
                  type="text"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  disabled={shown}
                  value={arr[i] ?? ""}
                  onChange={(e) => {
                    const n = [...arr];
                    n[i] = e.target.value;
                    set(n);
                  }}
                  className={`mx-1 w-40 rounded-lg border-2 bg-white px-2 py-1 text-[16px] font-semibold text-[#1d5a8c] outline-none focus:border-[#2f7d4f] ${
                    p ? (p[i] ? "border-[#7fbf7a]" : "border-[#e39a9a]") : "border-black/20"
                  }`}
                />
                {p ? mark(p[i]) : null}
                {p && !p[i] ? <span className="ml-1 text-sm font-bold text-[#24522a]">({q.blanks[i][0]})</span> : null}
              </span>
            ) : null}
          </span>
        ))}
      </p>
      </>
    );
  }

  if (q.kind === "match") {
    const arr = (a as (number | null)[] | undefined) ?? [];
    return (
      <div className="space-y-2">
        {q.left.map((l, i) => (
          <div key={i} className="flex flex-col gap-1 rounded-xl bg-[#fbfaf7] p-2 sm:flex-row sm:items-center sm:gap-3">
            <span className="min-w-[11rem] font-bold">{l}</span>
            <span className="hidden text-[#857a70] sm:inline">→</span>
            <span className="flex flex-1 items-center">
              <select
                disabled={shown}
                value={arr[i] ?? ""}
                onChange={(e) => {
                  const n = [...arr];
                  n[i] = e.target.value === "" ? null : Number(e.target.value);
                  set(n);
                }}
                className={`min-h-[44px] w-full rounded-lg border-2 bg-white px-2 text-[15px] ${
                  p ? (p[i] ? "border-[#7fbf7a]" : "border-[#e39a9a]") : "border-black/15"
                }`}
              >
                <option value="">— διάλεξε —</option>
                {q.right.map((r, j) => (
                  <option key={j} value={j}>
                    {r}
                  </option>
                ))}
              </select>
              {p ? mark(p[i]) : null}
            </span>
            {p && !p[i] ? <span className="text-sm font-bold text-[#24522a]">Σωστό: {q.right[q.answer[i]]}</span> : null}
          </div>
        ))}
      </div>
    );
  }

  if (q.kind === "sort") {
    const arr = (a as (number | null)[] | undefined) ?? [];
    return (
      <div className="space-y-2">
        {q.items.map((it, i) => (
          <div key={i} className="flex flex-col gap-2 rounded-xl bg-[#fbfaf7] p-2 sm:flex-row sm:items-center">
            <span className="min-w-[10rem] font-bold">
              {it}
              {p ? mark(p[i]) : null}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {q.groups.map((g, j) => (
                <button
                  key={j}
                  type="button"
                  disabled={shown}
                  onClick={() => {
                    const n = [...arr];
                    n[i] = j;
                    set(n);
                  }}
                  className={`${chip(arr[i] === j)} !min-h-[38px] !py-1 !text-sm ${p && !p[i] && q.answer[i] === j ? "!border-[#7fbf7a] !bg-[#e7f3e4]" : ""}`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (q.kind === "label") {
    const arr = (a as (string | null)[] | undefined) ?? [];
    const opts = [...LABEL_OPTIONS].sort((x, y) => x.localeCompare(y, "el"));
    return (
      <div className="grid items-start gap-4 lg:grid-cols-[1.2fr_1fr]">
        <PlantCellNumbered />
        <div className="space-y-2">
          {q.answer.map((ans, i) => (
            <label key={i} className="flex items-center gap-2">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#2c2825] font-black text-white">{i + 1}</span>
              <select
                disabled={shown}
                value={arr[i] ?? ""}
                onChange={(e) => {
                  const n = [...arr];
                  n[i] = e.target.value || null;
                  set(n);
                }}
                className={`min-h-[44px] w-full rounded-lg border-2 bg-white px-2 text-[15px] ${
                  p ? (p[i] ? "border-[#7fbf7a]" : "border-[#e39a9a]") : "border-black/15"
                }`}
              >
                <option value="">— τι είναι; —</option>
                {opts.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
              {p ? mark(p[i]) : null}
              {p && !p[i] ? <span className="shrink-0 text-xs font-bold text-[#24522a]">{ans}</span> : null}
            </label>
          ))}
        </div>
      </div>
    );
  }

  // open
  const o = (a as OpenAns | undefined) ?? { text: "", self: null };
  return (
    <div>
      <textarea
        rows={4}
        disabled={shown}
        value={o.text}
        onChange={(e) => set({ ...o, text: e.target.value })}
        placeholder="Γράψε την απάντησή σου με δικά σου λόγια…"
        className="w-full rounded-xl border-2 border-black/15 bg-white p-3 text-[16px] leading-7 outline-none focus:border-[#2f7d4f]"
      />
      {shown ? (
        <div className="mt-2 rounded-xl border border-[#2f7d4f]/25 bg-[#f1f8f2] p-3">
          <p className="text-sm font-black uppercase tracking-[0.12em] text-[#2f7d4f]">Πρότυπη απάντηση</p>
          <p className="mt-1 text-[16px] leading-7">{q.model}</p>
          <p className="mt-3 font-semibold">Σύγκρινε με τη δική σου. Τα είπες τα βασικά;</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={() => set({ ...o, self: true })} className={chip(o.self === true)}>
              ✅ Ναι, τα είπα
            </button>
            <button type="button" onClick={() => set({ ...o, self: false })} className={chip(o.self === false)}>
              ❌ Μου έλειπαν
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function rightText(q: BQ) {
  if (q.kind === "mc") return q.choices[q.answer];
  if (q.kind === "tf") return q.answer ? "Σωστό" : "Λάθος";
  return null;
}

function Feedback({ q, a }: { q: BQ; a: Ans }) {
  if (q.kind === "open") return <p className="mt-2 text-[15px] leading-7 text-[#4d4138]">💡 {q.why}</p>;
  const s = scoreOf(q, a);
  const ok = s === 1;
  const rt = rightText(q);
  return (
    <div className={`sx-pop mt-3 rounded-xl p-3 text-[15px] leading-7 ${ok ? "bg-[#e7f3e4] text-[#24522a]" : s > 0 ? "bg-[#fff4e0] text-[#6b4a12]" : "bg-[#fdf1f0] text-[#7a2626]"}`}>
      <p className="font-bold">
        {ok ? "✅ Μπράβο, σωστά!" : s > 0 ? `🙂 Σχεδόν! Βρήκες ${Math.round(s * 100)}%.` : "🙂 Όχι ακόμα."}
        {!ok && rt ? ` Η σωστή απάντηση είναι: ${rt}` : ""}
      </p>
      <p className="mt-1">💡 {q.why}</p>
    </div>
  );
}

function QText({ q, n }: { q: BQ; n: number }) {
  return (
    <p className="mb-3 text-[17px] font-medium leading-7">
      <span className="mr-2 font-bold" style={{ color: G }}>
        {n}.
      </span>
      {q.kind === "fill" ? <span className="text-[#6b625b]">Συμπλήρωσε τα κενά:</span> : q.q}
    </p>
  );
}

// ───────────────────────────── εξάσκηση (έλεγχος μία-μία) ─────────────────────────────
function PracticeCard({ q, n, onScore }: { q: BQ; n: number; onScore: (s: number) => void }) {
  const [a, setA] = useState<Ans>(undefined);
  const [shown, setShown] = useState(false);
  const s = scoreOf(q, a);
  return (
    <div className={`rounded-2xl border-2 bg-white p-4 ${shown ? (s === 1 ? "border-[#7fbf7a]" : "border-[#f0c27a]") : "border-black/10"}`}>
      <QText q={q} n={n} />
      <Field
        q={q}
        a={a}
        set={(x) => {
          setA(x);
          if (q.kind === "open" && shown) onScore(scoreOf(q, x));
        }}
        shown={shown}
      />
      <div className="mt-3 flex flex-wrap gap-2">
        {!shown ? (
          <button
            type="button"
            disabled={!answered(q, a)}
            onClick={() => {
              setShown(true);
              onScore(scoreOf(q, a));
            }}
            className="min-h-[44px] rounded-xl px-4 py-2 font-semibold text-white transition hover:opacity-90 disabled:opacity-40"
            style={{ background: G }}
          >
            Έλεγχος
          </button>
        ) : s < 1 && q.kind !== "open" ? (
          <button
            type="button"
            onClick={() => setShown(false)}
            className="min-h-[44px] rounded-xl border border-black/15 bg-white px-4 py-2 font-semibold transition hover:bg-[#f7f4ef]"
          >
            ↻ Ξαναδοκίμασε
          </button>
        ) : null}
      </div>
      {shown ? <Feedback q={q} a={a} /> : null}
    </div>
  );
}

export function QuizBlock({ title, questions, tone = "green" }: { title: string; questions: BQ[]; tone?: "green" | "plain" }) {
  const [sc, setSc] = useState<Record<string, number>>({});
  const total = Object.values(sc).reduce((x, y) => x + y, 0);
  const box = tone === "green" ? "border-2 border-[#2f7d4f]/20 bg-gradient-to-br from-[#eaf5ec] to-white" : "border border-black/10 bg-[#fbfaf7]";
  return (
    <div className={`rounded-3xl p-4 shadow-sm sm:p-6 ${box}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold" style={{ color: G }}>
          {title}
        </h3>
        <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold shadow-sm" style={{ color: G }}>
          {Math.round(total * 10) / 10}/{questions.length} {total === questions.length && questions.length ? "🎉" : ""}
        </span>
      </div>
      <div className="space-y-3">
        {questions.map((q, i) => (
          <PracticeCard key={q.id} q={q} n={i + 1} onScore={(s) => setSc((d) => ({ ...d, [q.id]: Math.max(d[q.id] ?? 0, s) }))} />
        ))}
      </div>
    </div>
  );
}

export function MiniQuiz({ id }: { id: string }) {
  return <QuizBlock title="⚡ Τεστάκι: το κατάλαβες;" questions={MINI[id] ?? []} />;
}

// ───────────────────────────── διαγώνισμα ─────────────────────────────
export function Exam({ groups, level }: { groups: { title: string; questions: BQ[] }[]; level: "A" | "B" }) {
  const all = groups.flatMap((g) => g.questions);
  const [answers, setAnswers] = useState<Record<string, Ans>>({});
  const [submitted, setSubmitted] = useState(false);
  const [round, setRound] = useState(0);
  const [only, setOnly] = useState<string[] | null>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const scores = Object.fromEntries(all.map((q) => [q.id, scoreOf(q, answers[q.id])]));
  const got = all.reduce((s, q) => s + scores[q.id], 0);
  const grade = Math.round((got / all.length) * 200) / 10;
  const missed = all.filter((q) => scores[q.id] < 1).map((q) => q.id);
  const shown = (q: BQ) => !only || only.includes(q.id);
  const done = all.filter((q) => answered(q, answers[q.id])).length;
  const hasOpen = all.some((q) => q.kind === "open");

  return (
    <div ref={topRef} key={round} className="scroll-mt-24 space-y-4">
      {submitted ? (
        <div className={`sx-pop rounded-2xl p-5 text-center ${grade >= 14 ? "bg-[#e7f3e4]" : grade >= 10 ? "bg-[#fff4e0]" : "bg-[#fdf1f0]"}`}>
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#6b625b]">Βαθμός</p>
          <p className="sx-bounce mt-1 text-5xl font-black">
            {grade}
            <span className="text-2xl font-bold text-[#857a70]">/20</span>
          </p>
          <p className="mt-2 text-lg font-semibold">
            {grade >= 18 ? "Άριστα, Σιδέρη! 💪" : grade >= 14 ? "Πολύ καλά! Δες τι έχασες 👇" : "Καλή αρχή! Ξαναδιάβασε τα «Τι κρατάμε» και ξαναπροσπάθησε."}
          </p>
          {hasOpen ? <p className="mt-1 text-sm text-[#6b625b]">Στις ερωτήσεις «Εξήγησε» πάτα «Ναι, τα είπα» ή «Μου έλειπαν» για να μετρήσουν στον βαθμό.</p> : null}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {missed.length ? (
              <button
                type="button"
                onClick={() => {
                  setOnly(missed);
                  setAnswers((a) => Object.fromEntries(Object.entries(a).filter(([k]) => !missed.includes(k))));
                  setSubmitted(false);
                  setRound((r) => r + 1);
                }}
                className="min-h-[44px] rounded-xl px-4 py-2 font-semibold text-white transition hover:opacity-90"
                style={{ background: G }}
              >
                🔁 Ξαναρώτα μόνο όσα έχασα ({missed.length})
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setOnly(null);
                setSubmitted(false);
                setRound((r) => r + 1);
              }}
              className="min-h-[44px] rounded-xl border border-black/15 bg-white px-4 py-2 font-semibold transition hover:bg-[#f7f4ef]"
            >
              ↻ Όλο από την αρχή
            </button>
          </div>
        </div>
      ) : (
        <p className="rounded-2xl bg-white px-4 py-3 text-[15px] leading-7 text-[#4d4138] shadow-sm">
          {level === "A"
            ? "📝 Σαν κανονικό τεστ: απάντησε σε όλα χωρίς να κοιτάξεις τη θεωρία και πάτα «Παράδοση» στο τέλος."
            : "🔥 Το δύσκολο: παγίδες, ερωτήσεις «γιατί;» και κόλπα που βάζουν οι καθηγητές για το 20. Σκέψου πριν απαντήσεις!"}
        </p>
      )}

      {only && !submitted ? (
        <p className="rounded-2xl bg-[#e5f3e8] px-4 py-3 font-semibold text-[#1f5a37]">Ξαναδοκιμάζεις μόνο τις {only.length} που έχασες. Τα σωστά σου μένουν!</p>
      ) : null}

      {groups
        .filter((g) => g.questions.some(shown))
        .map((g) => (
          <div key={g.title} className="space-y-3">
            <h4 className="pt-2 text-base font-bold" style={{ color: G }}>
              {g.title}
            </h4>
            {g.questions.filter(shown).map((q) => {
              const s = scores[q.id];
              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border-2 bg-white p-4 ${submitted ? (s === 1 ? "border-[#7fbf7a]" : s > 0 ? "border-[#f0c27a]" : "border-[#e39a9a]") : "border-black/10"}`}
                >
                  <QText q={q} n={all.indexOf(q) + 1} />
                  <Field q={q} a={answers[q.id]} set={(a) => setAnswers((x) => ({ ...x, [q.id]: a }))} shown={submitted} />
                  {submitted ? <Feedback q={q} a={answers[q.id]} /> : null}
                </div>
              );
            })}
          </div>
        ))}

      {!submitted ? (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSubmitted(true);
              topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="rounded-2xl px-6 py-3 font-bold text-white shadow-md transition hover:opacity-90"
            style={{ background: G }}
          >
            Παράδοση ✓
          </button>
          <span className="text-sm text-[#857a70]">
            Απάντησες {done}/{all.filter(shown).length}
          </span>
        </div>
      ) : null}
    </div>
  );
}

// ───────────────────────────── κάρτες ─────────────────────────────
export function Flashcards() {
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const order = useMemo(() => CARDS.map((_, k) => k), []);
  const c = CARDS[order[i]];
  const go = (d: number) => {
    setFlip(false);
    setI((x) => (x + d + CARDS.length) % CARDS.length);
  };
  return (
    <div className="rounded-3xl border border-black/10 bg-white p-4 shadow-sm sm:p-6">
      <button
        type="button"
        onClick={() => setFlip((f) => !f)}
        className={`flex min-h-[200px] w-full flex-col items-center justify-center rounded-2xl p-6 text-center transition ${
          flip ? "bg-[#e5f3e8]" : "bg-[#2f7d4f] text-white"
        }`}
      >
        <span key={`${i}-${flip}`} className="sx-flip text-xl font-bold leading-8 sm:text-2xl">
          {flip ? c.back : c.front}
        </span>
        <span className={`mt-4 text-sm ${flip ? "text-[#4d4138]" : "text-white/80"}`}>{flip ? "πάτα για την ερώτηση" : "πάτα για να δεις την απάντηση"}</span>
      </button>
      <div className="mt-4 flex items-center justify-between gap-2">
        <button type="button" onClick={() => go(-1)} className="min-h-[44px] rounded-xl border border-black/15 bg-white px-4 font-semibold hover:bg-[#f7f4ef]">
          ← Πίσω
        </button>
        <span className="text-sm font-semibold text-[#6b625b]">
          {i + 1} / {CARDS.length}
        </span>
        <button type="button" onClick={() => go(1)} className="min-h-[44px] rounded-xl px-4 font-semibold text-white hover:opacity-90" style={{ background: G }}>
          Επόμενη →
        </button>
      </div>
    </div>
  );
}

// ───────────────────────────── πλάνο μελέτης ─────────────────────────────
const PLAN = [
  "Διάβασα τις ενότητες 1–4 και τα «Τι κρατάμε»",
  "Πάτησα όλα τα μέρη στο ζωικό και στο φυτικό κύτταρο",
  "Έκανα τα τεστάκια κάθε ενότητας",
  "Έλυσα την Εξάσκηση (αντιστοιχίσεις, κενά, Σ/Λ)",
  "Πέρασα τις κάρτες 2 φορές",
  "Έγραψα το Διαγώνισμα Α",
  "Έγραψα το Διαγώνισμα Β",
];

export function PlanList() {
  const [d, setD] = useState<boolean[]>(PLAN.map(() => false));
  const n = d.filter(Boolean).length;
  return (
    <div className="rounded-3xl border border-black/10 bg-white p-5 shadow-sm">
      <div className="mb-3 h-3 overflow-hidden rounded-full bg-[#eee8de]">
        <div className="sx-seg h-full rounded-full" style={{ width: `${(n / PLAN.length) * 100}%`, background: G }} />
      </div>
      <ul className="space-y-2">
        {PLAN.map((p, i) => (
          <li key={i}>
            <label className="flex min-h-[40px] cursor-pointer items-center gap-3 text-[16px]">
              <input
                type="checkbox"
                checked={d[i]}
                onChange={() => setD((x) => x.map((v, k) => (k === i ? !v : v)))}
                className="h-5 w-5 accent-[#2f7d4f]"
              />
              <span className={d[i] ? "text-[#857a70] line-through" : ""}>{p}</span>
            </label>
          </li>
        ))}
      </ul>
      {n === PLAN.length ? <p className="sx-pop mt-3 font-bold text-[#2f7d4f]">🎉 Έτοιμος για το τεστ!</p> : null}
    </div>
  );
}
