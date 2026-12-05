"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Civ, Section } from "@/lib/sideris/history-types";
import { SECTIONS } from "@/lib/sideris/history-data";
import { CIV_INFO, DATE_CONFLICTS } from "@/lib/sideris/history-extra";
import { CHAPTERS, LESSON_QUIZ } from "@/lib/sideris/history-lessons";
import { Btn, CivTag, norm, shuffle, useProgress } from "./common";
import { FillView, McView, TfView } from "./Practice";

const BY_ID: Record<string, Section> = Object.fromEntries(SECTIONS.map((s) => [s.id, s]));
const POS_KEY = "sideris-istoria-pos";

/** Οι διαφορές βιβλίου–σημειώσεων που αφορούν κάθε πολιτισμό (θέσεις στο DATE_CONFLICTS). */
const CONFLICTS_FOR: Record<Civ, number[]> = { k: [], m: [0, 2, 3], y: [1] };

type Lesson = { s: Section; label: string; chapter: (typeof CHAPTERS)[number] };

function lessonsOf(civ: Civ | "all"): Lesson[] {
  return CHAPTERS.filter((c) => civ === "all" || c.civ === civ).flatMap((chapter) => {
    let book = 0;
    let notes = 0;
    return chapter.sections.map((id) => {
      const s = BY_ID[id];
      const label = s.origin === "n" ? `${chapter.num}.${++book}` : `Σ${++notes}`;
      return { s, label, chapter };
    });
  });
}

/* ---------- Κείμενο: λέξεις-κλειδιά τονισμένες ή κρυμμένες ---------- */

type Tok = { w: string; key: boolean; ref?: boolean; pre?: string; core?: string; post?: string; first?: boolean };

/** Παραπομπές του βιβλίου σε εικόνες/πηγές/χάρτες, π.χ. «(Εικόνα 1)»: μένουν στο κείμενο, αλλά διακριτικά. */
const REF = /(\((?:Εικόνα|Εικόνες|Χάρτης|Πηγή|Ψηφιακό|ψηφιακό)[^)]*\))/;

/** Λέξεις-κλειδιά: χρονολογίες/αριθμοί, ονόματα μέσα στην πρόταση, λέξεις σε «» και οι λέξεις των βασικών σημείων. */
function tokenize(text: string, keys: string[]): Tok[] {
  const keyWords = new Set(
    keys
      .join(" ")
      .split(/[\s,·:()«»→–\-/]+/)
      .map(norm)
      .filter((w) => w.length >= 7),
  );
  let sentenceStart = true;
  let inQuote = false;
  const seen = new Set<string>();
  return text.split(REF).flatMap((chunk): (string | Tok)[] => (REF.test(chunk) ? [{ w: chunk, key: false, ref: true }] : chunk.split(/(\s+)/))).map((w): Tok => {
    if (typeof w !== "string") return w;
    if (/^\s+$/.test(w) || w === "") return { w, key: false };
    if (w === "•") return { w, key: false };
    const pre = w.match(/^[«(“"–-]*/)![0];
    const post = w.slice(pre.length).match(/[»)”".,;:·!?–-]*$/)![0];
    const core = w.slice(pre.length, w.length - post.length);
    if (w.includes("«")) inQuote = true;
    const quoted = inQuote;
    if (w.includes("»")) inQuote = false;
    const isCap = /^[Α-ΩΆΈΉΊΌΎΏA-Z]/.test(core);
    const key = core.length > 1 && (/\d/.test(core) || quoted || (isCap && !sentenceStart) || keyWords.has(norm(core)));
    sentenceStart = /[.;!?:\n]$/.test(w);
    const first = key && !seen.has(norm(core));
    if (key) seen.add(norm(core));
    return { w, key, pre, core, post, first };
  });
}

function Text({ s, mode }: { s: Section; mode: "read" | "cloze" }) {
  return (
    <div className="space-y-4">
      {s.text.split("\n").map((para, i) => (
        <Paragraph key={`${s.id}-${i}-${mode}`} text={para} keys={s.keys} mode={mode} />
      ))}
    </div>
  );
}

function Paragraph({ text, keys, mode }: { text: string; keys: string[]; mode: "read" | "cloze" }) {
  const toks = useMemo(() => tokenize(text, keys), [text, keys]);
  const [shown, setShown] = useState<Record<number, boolean>>({});
  const isCaption = text.startsWith("(Λεζάντα");
  return (
    <p className={isCaption ? "text-sm italic leading-6 text-[#8a7d70]" : "text-[17px] leading-8 text-[#2c2825]"}>
      {toks.map((t, i) => {
        if (t.ref) return <span key={i} className="whitespace-nowrap text-[13px] text-[#a0937f]">{t.w}</span>;
        if (!t.key || isCaption) return <span key={i}>{t.w}</span>;
        if (mode === "read") {
          // Στην ανάγνωση τονίζουμε μόνο την πρώτη φορά που εμφανίζεται κάθε λέξη, χωρίς τα σημεία στίξης.
          if (!t.first) return <span key={i}>{t.w}</span>;
          return (
            <span key={i}>
              {t.pre}
              <span className="rounded-sm bg-[linear-gradient(transparent_58%,#f3dfa8_58%)] font-semibold text-[#1d2a44]">{t.core}</span>
              {t.post}
            </span>
          );
        }
        if (shown[i]) return <span key={i} className="sx-pop rounded-sm bg-[#e4f1e7] font-semibold text-[#2f7d4f]">{t.w}</span>;
        return (
          <button
            key={i}
            type="button"
            onClick={() => setShown((x) => ({ ...x, [i]: true }))}
            className="mx-px rounded bg-[#e9e3d8] px-1 align-baseline text-transparent hover:bg-[#ddd4c6]"
            aria-label="Κρυμμένη λέξη: πάτα για να τη δεις"
          >
            {t.w}
          </button>
        );
      })}
    </p>
  );
}

/* ---------- Βήμα 1: Διάβασε ---------- */

function StepRead({ s, onNext }: { s: Section; onNext: () => void }) {
  const conflicts = s.origin === "s" ? CONFLICTS_FOR[s.civ].map((i) => DATE_CONFLICTS[i]) : [];
  return (
    <div>
      <p className="mb-4 text-sm text-[#6b625b]">
        Διάβασε προσεκτικά. Οι <span className="rounded-sm bg-[linear-gradient(transparent_58%,#f3dfa8_58%)] font-semibold text-[#1d2a44]">τονισμένες λέξεις</span> είναι αυτές που θα
        σου ζητήσουν στο τεστ.
      </p>
      <Text s={s} mode="read" />
      {conflicts.length > 0 && (
        <div className="mt-5 rounded-2xl border border-dashed border-[#c9a45c] bg-[#fffaf0] p-4 text-sm leading-6">
          <p className="font-semibold text-[#7a5a1c]">Προσοχή: εδώ το νέο βιβλίο λέει άλλο</p>
          <ul className="mt-2 space-y-1.5">
            {conflicts.map((d) => (
              <li key={d.topic}>
                <b>{d.topic}:</b> νέο βιβλίο <i>{d.newBook}</i> · σημειώσεις <i>{d.notes}</i>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[#6b625b]">Στο τεστ γράψε αυτό του νέου βιβλίου, εκτός αν η καθηγήτρια ρωτήσει από τις σημειώσεις.</p>
        </div>
      )}
      <div className="mt-6 flex justify-end">
        <Btn kind="primary" onClick={onNext}>
          Το διάβασα · πάμε στο ② →
        </Btn>
      </div>
    </div>
  );
}

/* ---------- Βήμα 2: Πες το από μνήμης ---------- */

function StepRecall({ s, onNext }: { s: Section; onNext: () => void }) {
  const [mode, setMode] = useState<"points" | "cloze">("points");
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const opened = Object.keys(open).length;
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <Btn pressed={mode === "points"} onClick={() => setMode("points")}>
          Βασικά σημεία
        </Btn>
        <Btn pressed={mode === "cloze"} onClick={() => setMode("cloze")}>
          Κείμενο με κενά
        </Btn>
      </div>

      {mode === "points" ? (
        <div>
          <p className="mb-4 text-[15.5px] leading-7 text-[#2c2825]">
            Χωρίς να κοιτάξεις, πες δυνατά τι θυμάσαι για <b>«{s.title}»</b>. Μετά άνοιξε τα σημεία ένα-ένα και δες τι σου ξέφυγε.
          </p>
          <ol className="space-y-2">
            {s.keys.map((k, i) => (
              <li key={k}>
                <button
                  type="button"
                  onClick={() => setOpen((o) => ({ ...o, [i]: true }))}
                  className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-[15.5px] leading-6 transition ${open[i] ? "border-[#cfe3d4] bg-[#f3faf5]" : "border-black/10 bg-[#faf7f2] hover:bg-[#f3eee5]"}`}
                >
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#1d2a44] text-xs font-bold text-white">{i + 1}</span>
                  {open[i] ? (
                    <span className="sx-pop">{k}</span>
                  ) : (
                    <span className="select-none text-[#8a7d70]">
                      <span className="blur-[5px]" aria-hidden>
                        {k}
                      </span>
                      <span className="sr-only">Κρυμμένο σημείο: πάτα για να το δεις</span>
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-[#6b625b]">
            Άνοιξες {opened}/{s.keys.length}
          </p>
        </div>
      ) : (
        <div>
          <p className="mb-4 text-[15.5px] leading-7 text-[#2c2825]">Πες τη λέξη που λείπει και πάτα το κενό για να ελέγξεις.</p>
          <Text s={s} mode="cloze" />
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <Btn kind="primary" onClick={onNext}>
          Τα θυμάμαι · πάμε στο ③ →
        </Btn>
      </div>
    </div>
  );
}

/* ---------- Βήμα 3: Ελέγξου ---------- */

type Q = { type: "mc" | "tf" | "fill"; i: number };

type CheckMode = "mix" | "fills";

// «mix»: 5 ερωτήσεις, έως 3 από αυτές «συμπλήρωσε τα κενά» από το κείμενο της ενότητας.
// «fills»: όλα τα κενά της ενότητας, ένα-ένα.
function pickQuestions(id: string, mode: CheckMode): Q[] {
  const q = LESSON_QUIZ[id];
  if (!q) return [];
  const fills: Q[] = shuffle(q.fill.map((i) => ({ type: "fill" as const, i })));
  if (mode === "fills") return fills;
  const others: Q[] = shuffle([...q.mc.map((i) => ({ type: "mc" as const, i })), ...q.tf.map((i) => ({ type: "tf" as const, i }))]);
  const takeFills = fills.slice(0, Math.max(3, 5 - others.length));
  return shuffle([...takeFills, ...others.slice(0, 5 - takeFills.length)]);
}

function StepCheck({ s, onPass, onReread, hasNext, onNextLesson }: { s: Section; onPass: () => void; onReread: () => void; hasNext: boolean; onNextLesson: () => void }) {
  const { miss, fixMiss } = useProgress();
  const [round, setRound] = useState(0);
  const [mode, setMode] = useState<CheckMode>("mix");
  const qs = useMemo(() => pickQuestions(s.id, mode), [s.id, mode, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const fillCount = LESSON_QUIZ[s.id]?.fill.length ?? 0;
  const [n, setN] = useState(0);
  const [answered, setAnswered] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const need = Math.ceil((qs.length * 2) / 3);
  const done = n >= qs.length;
  const passed = done && score >= need;

  useEffect(() => {
    if (passed) onPass();
  }, [passed]); // eslint-disable-line react-hooks/exhaustive-deps

  const again = () => {
    setRound((r) => r + 1);
    setN(0);
    setScore(0);
    setAnswered(null);
  };
  const switchMode = (m: CheckMode) => {
    setMode(m);
    again();
  };
  const modeTabs =
    fillCount > 0 ? (
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Τρόπος ελέγχου">
        {(
          [
            ["mix", "Γρήγορος έλεγχος (5)"],
            ["fills", `Μόνο κενά από το κείμενο (${fillCount})`],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => mode !== m && switchMode(m)}
            className={`rounded-full border px-3.5 py-1.5 text-[13.5px] font-semibold transition ${mode === m ? "border-[#1d2a44] bg-[#1d2a44] text-white" : "border-[#d9d1c5] bg-white text-[#4a423c] hover:border-[#1d2a44]"}`}
          >
            {label}
          </button>
        ))}
      </div>
    ) : null;

  if (qs.length === 0) {
    return (
      <div>
        <p className="text-[15.5px]">Δεν υπάρχουν ερωτήσεις γι' αυτή την ενότητα.</p>
        <Btn kind="primary" className="mt-4" onClick={onPass}>
          Την ξέρω ✓
        </Btn>
      </div>
    );
  }

  if (done) {
    return (
      <div>
        {modeTabs}
      <div className="sx-pop rounded-2xl bg-[#faf7f2] p-6 text-center">
        <p className="text-5xl" aria-hidden>
          {passed ? "🏛" : "📖"}
        </p>
        <p className="mt-2 font-serif text-3xl font-semibold">
          {score}/{qs.length}
        </p>
        <p className="mt-1 text-[#6b625b]">{passed ? "Η ενότητα ολοκληρώθηκε." : `Χρειάζεσαι ${need} σωστές. Ξαναδιάβασε και δοκίμασε πάλι.`}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {passed ? (
            <>
              <Btn onClick={again}>{mode === "fills" ? "Ξανά τα κενά" : "Άλλες ερωτήσεις"}</Btn>
              {mode === "mix" && fillCount > 0 && <Btn onClick={() => switchMode("fills")}>Όλα τα κενά ({fillCount})</Btn>}
              {hasNext && (
                <Btn kind="primary" onClick={onNextLesson}>
                  Επόμενη ενότητα →
                </Btn>
              )}
            </>
          ) : (
            <>
              <Btn onClick={onReread}>Ξαναδιάβασε</Btn>
              <Btn kind="primary" onClick={again}>
                Ξανά οι ερωτήσεις
              </Btn>
            </>
          )}
        </div>
      </div>
      </div>
    );
  }

  const q = qs[n];
  const key = `${q.type === "fill" ? "fill" : q.type}:${q.i}`;
  const onDone = (ok: boolean) => {
    setAnswered(ok);
    if (ok) {
      setScore((x) => x + 1);
      fixMiss(key);
    } else miss(key);
  };
  return (
    <div>
      {modeTabs}
      <div className="mb-4 flex items-center gap-2" aria-label={`Ερώτηση ${n + 1} από ${qs.length}`}>
        {qs.map((_, j) => (
          <span key={j} className={`h-2 flex-1 rounded-full ${j < n ? "bg-[#2f7d4f]" : j === n ? "bg-[#1d2a44]" : "bg-[#e6dfd3]"}`} />
        ))}
      </div>
      <div key={`${round}-${n}`}>
        {q.type === "mc" && <McView i={q.i} onDone={onDone} />}
        {q.type === "tf" && <TfView i={q.i} onDone={onDone} />}
        {q.type === "fill" && <FillView i={q.i} onDone={onDone} />}
      </div>
      {answered !== null && (
        <div className="mt-4 flex justify-end">
          <Btn
            kind="primary"
            onClick={() => {
              setAnswered(null);
              setN((x) => x + 1);
            }}
          >
            {n + 1 < qs.length ? "Επόμενη ερώτηση →" : "Αποτέλεσμα →"}
          </Btn>
        </div>
      )}
    </div>
  );
}

/* ---------- Χάρτης κεφαλαίων ---------- */

function status(p: ReturnType<typeof useProgress>["p"], id: string): 0 | 1 | 2 {
  if (p.known[`sec:${id}`]) return 2;
  if (p.known[`read:${id}`]) return 1;
  return 0;
}

function Dot({ st, current, civ, label }: { st: 0 | 1 | 2; current: boolean; civ: Civ; label: string }) {
  const color = CIV_INFO[civ].color;
  return (
    <span
      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-bold transition ${current ? "ring-2 ring-offset-2" : ""}`}
      style={{
        background: st === 2 ? color : st === 1 ? CIV_INFO[civ].soft : "#fff",
        color: st === 2 ? "#fff" : CIV_INFO[civ].ink,
        border: `2px solid ${st === 0 ? "#d9d1c5" : color}`,
        ["--tw-ring-color" as string]: color,
      }}
    >
      {st === 2 ? "✓" : label}
    </span>
  );
}

function ChapterMap({ lessons, current, onPick }: { lessons: Lesson[]; current: string; onPick: (id: string) => void }) {
  const { p } = useProgress();
  const chapters = CHAPTERS.filter((c) => lessons.some((l) => l.chapter === c));
  return (
    <nav aria-label="Ενότητες της ύλης" className="space-y-5">
      {chapters.map((c) => {
        const ls = lessons.filter((l) => l.chapter === c);
        const doneN = ls.filter((l) => status(p, l.s.id) === 2).length;
        return (
          <div key={c.civ}>
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <p className="font-serif text-lg font-semibold" style={{ color: CIV_INFO[c.civ].ink }}>
                Κεφ. {c.num} · {c.title.replace(" πολιτισμός", "")}
              </p>
              <span className="text-xs tabular-nums text-[#8a7d70]">
                {doneN}/{ls.length}
              </span>
            </div>
            {/* Κινητό: σειρά από κουκκίδες */}
            <div className="gap-1.5 max-lg:flex max-lg:flex-wrap lg:hidden">
              {ls.map((l) => (
                <button key={l.s.id} type="button" onClick={() => onPick(l.s.id)} aria-label={`${l.label} ${l.s.title}`} aria-current={l.s.id === current ? "step" : undefined}>
                  <Dot st={status(p, l.s.id)} current={l.s.id === current} civ={c.civ} label={l.label.replace(/^\d+\./, "")} />
                </button>
              ))}
            </div>
            {/* Υπολογιστής: λίστα με τίτλους */}
            <ul className="space-y-0.5 max-lg:hidden">
              {ls.map((l) => {
                const cur = l.s.id === current;
                return (
                  <li key={l.s.id}>
                    <button
                      type="button"
                      onClick={() => onPick(l.s.id)}
                      aria-current={cur ? "step" : undefined}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm transition ${cur ? "bg-white font-semibold shadow-sm" : "hover:bg-white/60"}`}
                    >
                      <Dot st={status(p, l.s.id)} current={false} civ={c.civ} label={l.label.replace(/^\d+\./, "")} />
                      <span className={`leading-tight ${l.s.origin === "s" ? "italic text-[#7a5a1c]" : ""}`}>{l.s.title.replace(" (σημειώσεις)", "")}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
      <p className="text-xs leading-5 text-[#8a7d70] max-lg:hidden">
        Οι πλάγιοι τίτλοι (Σ1, Σ2…) είναι οι σημειώσεις της καθηγήτριας από το παλιό βιβλίο.
      </p>
    </nav>
  );
}

/* ---------- Η Ύλη ---------- */

const STEPS = [
  { n: 1, label: "Διάβασε" },
  { n: 2, label: "Πες το" },
  { n: 3, label: "Ελέγξου" },
] as const;

export function Study({ civ }: { civ: Civ | "all" }) {
  const { p, setKnown } = useProgress();
  const lessons = useMemo(() => lessonsOf(civ), [civ]);
  const [current, setCurrent] = useState<string>(lessons[0].s.id);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const top = useRef<HTMLDivElement>(null);

  // Συνέχεια από εκεί που έμεινε.
  useEffect(() => {
    const saved = window.localStorage.getItem(POS_KEY);
    if (saved && lessons.some((l) => l.s.id === saved)) setCurrent(saved);
    else if (!lessons.some((l) => l.s.id === current)) setCurrent(lessons[0].s.id);
  }, [lessons]); // eslint-disable-line react-hooks/exhaustive-deps

  const idx = Math.max(0, lessons.findIndex((l) => l.s.id === current));
  const lesson = lessons[idx];
  const s = lesson.s;
  const doneAll = lessons.filter((l) => p.known[`sec:${l.s.id}`]).length;

  const go = (id: string) => {
    setCurrent(id);
    setStep(1);
    window.localStorage.setItem(POS_KEY, id);
    const el = top.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: "smooth" });
  };
  const toStep = (n: 1 | 2 | 3) => {
    setStep(n);
    const el = top.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: "smooth" });
  };

  const stepDone = (n: number) => (n === 1 ? !!p.known[`read:${s.id}`] : n === 2 ? !!p.known[`recall:${s.id}`] : !!p.known[`sec:${s.id}`]);

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#857261]">Ύλη · σελ. 21–36</p>
          <h2 className="mt-1 font-serif text-2xl font-semibold tracking-tight sm:text-3xl">Μάθε την ύλη σε 3 βήματα</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6b625b] sm:text-base">
            Μία ενότητα τη φορά: <b>διάβασε</b>, <b>πες τη από μνήμης</b>, <b>απάντησε σε 5 ερωτήσεις</b>. Με 4 στις 5 σωστές, η ενότητα παίρνει ✓.
          </p>
        </div>
        <div className="min-w-[160px] text-right">
          <p className="text-sm text-[#6b625b]">
            Ολοκληρωμένες <b className="tabular-nums text-[#2c2825]">{doneAll}/{lessons.length}</b>
          </p>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#e6dfd3]">
            <div className="sx-seg h-full rounded-full bg-[#2f7d4f]" style={{ width: `${(doneAll / lessons.length) * 100}%` }} />
          </div>
        </div>
      </div>

      <div className="gap-6 lg:grid lg:grid-cols-[minmax(0,270px)_minmax(0,1fr)]">
        <aside className="mb-5 rounded-2xl bg-[#ebe4d8]/60 p-4 lg:sticky lg:top-16 lg:mb-0 lg:max-h-[calc(100vh-5rem)] lg:self-start lg:overflow-y-auto">
          <ChapterMap lessons={lessons} current={current} onPick={go} />
        </aside>

        <div ref={top} className="scroll-mt-20">
          <article className="overflow-hidden rounded-3xl border border-black/10 bg-white shadow-sm">
            <header className="border-b border-black/10 px-5 pb-0 pt-5 sm:px-8 sm:pt-7" style={{ borderTop: `6px solid ${CIV_INFO[s.civ].color}` }}>
              <div className="flex flex-wrap items-center gap-2">
                <CivTag civ={s.civ} small />
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.origin === "n" ? "bg-[#e7ecf6] text-[#2b3f6b]" : "bg-[#f3ead9] text-[#7a5a1c]"}`}>
                  {s.origin === "n" ? "Νέο βιβλίο" : "Σημειώσεις καθηγήτριας"}
                </span>
                <span className="text-xs text-[#8a7d70]">{s.page}</span>
              </div>
              <h3 className="mt-3 font-serif text-2xl font-semibold leading-tight tracking-tight sm:text-[2rem]">
                <span className="mr-2 text-[#b3a593]">{lesson.label}</span>
                {s.title.replace(" (σημειώσεις)", "")}
              </h3>
              <div className="mt-5 grid grid-cols-3" role="tablist" aria-label="Βήματα">
                {STEPS.map((st) => {
                  const active = step === st.n;
                  const ok = stepDone(st.n);
                  return (
                    <button
                      key={st.n}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => toStep(st.n)}
                      className={`flex min-h-12 items-center justify-center gap-2 border-b-[3px] px-1 text-sm font-semibold transition sm:text-[15px] ${active ? "border-[#1d2a44] text-[#1d2a44]" : "border-transparent text-[#8a7d70] hover:text-[#2c2825]"}`}
                    >
                      <span
                        className={`grid h-6 w-6 place-items-center rounded-full text-xs ${ok ? "bg-[#2f7d4f] text-white" : active ? "bg-[#1d2a44] text-white" : "bg-[#ece6dc] text-[#6b625b]"}`}
                      >
                        {ok ? "✓" : st.n}
                      </span>
                      {st.label}
                    </button>
                  );
                })}
              </div>
            </header>

            <div className="px-5 py-6 sm:px-8 sm:py-8">
              {step === 1 && (
                <StepRead
                  key={s.id}
                  s={s}
                  onNext={() => {
                    setKnown(`read:${s.id}`, true);
                    toStep(2);
                  }}
                />
              )}
              {step === 2 && (
                <StepRecall
                  key={s.id}
                  s={s}
                  onNext={() => {
                    setKnown(`read:${s.id}`, true);
                    setKnown(`recall:${s.id}`, true);
                    toStep(3);
                  }}
                />
              )}
              {step === 3 && (
                <StepCheck
                  key={s.id}
                  s={s}
                  onPass={() => {
                    setKnown(`read:${s.id}`, true);
                    setKnown(`sec:${s.id}`, true);
                  }}
                  onReread={() => toStep(1)}
                  hasNext={idx < lessons.length - 1}
                  onNextLesson={() => go(lessons[idx + 1].s.id)}
                />
              )}
            </div>
          </article>

          <div className="mt-4 flex items-center justify-between gap-2">
            <Btn kind="ghost" disabled={idx === 0} onClick={() => go(lessons[idx - 1].s.id)}>
              ← {idx > 0 ? lessons[idx - 1].label : ""} <span className="max-sm:hidden">{idx > 0 ? lessons[idx - 1].s.title.replace(" (σημειώσεις)", "") : ""}</span>
            </Btn>
            <Btn kind="ghost" disabled={idx === lessons.length - 1} onClick={() => go(lessons[idx + 1].s.id)}>
              <span className="max-sm:hidden">{idx < lessons.length - 1 ? lessons[idx + 1].s.title.replace(" (σημειώσεις)", "") : ""}</span> {idx < lessons.length - 1 ? lessons[idx + 1].label : ""} →
            </Btn>
          </div>
        </div>
      </div>
    </section>
  );
}
