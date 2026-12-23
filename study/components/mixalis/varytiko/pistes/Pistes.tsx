"use client";

// Το βαρυτικό πεδίο σε πίστες, με το ίδιο flow όπως η «Ευθεία»: χάρτης πάνω, μία πίστα ανοιχτή,
// Θεωρία βήμα βήμα (σχήμα δίπλα στην εξήγηση) → Παραδείγματα → Μάχη → Ασκήσεις.
import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimCard } from "@/components/mixalis/pedio/AnimCard";
import { QuickCheck } from "@/components/mixalis/pedio/PedioExtras";
import { BackToStory, STORY_GOTO_EVENT } from "../BackToStory";
import { BookCards, BookTheory } from "../BookTheory";
import { Drills } from "../Drills";
import { EKFONISEIS } from "../ekfoniseis";
import { MBlock } from "../MathText";
import { Pagides } from "../Pagides";
import { BANK } from "../quiz/bank";
import { QuizBank } from "../quiz/QuizBank";
import { STORIES, type Example, type Scene } from "../stories/data";
import { SceneVis } from "../stories/Stories";
import { Tests } from "../Tests";
import { Rich, Thema2Gym } from "../thema2/Thema2Gym";
import { SECTIONS } from "../VarytikoAnimations";
import { SomeCases } from "../VarytikoCases";
import { VideoNotes } from "../VideoNotes";
import { VarytikoIntroEmbed } from "../VarytikoIntroEmbed";
import { QUIZ_EXTRA } from "./extra";
import { Scenarios } from "./Scenarios";
import { FallVis } from "./FallVis";
import { FINAL, FINAL_CARDS, FINAL_THEORY, PISTES, type Pista } from "./plan";

type Level = "src" | "easy" | "mid" | "hard";
type Tab = "th" | "ex" | "battle" | "ask";
type Spot = { p: number; tab: Tab; beat?: number; anchor?: string };

const STARS_KEY = "mixalis-varytiko-pistes-v1";
const ALL_Q = [...BANK.easy, ...BANK.medium, ...BANK.hard, ...QUIZ_EXTRA];
const FINAL_INDEX = PISTES.length;
const STUDY = { lesson: "varytiko", path: "/mixalis/varytiko-pistes" };

const beatsOf = (p: Pista) =>
  p.beats.flatMap(([n, idx]) => {
    const story = STORIES.find((s) => s.n === n)!;
    return idx.flatMap((i) => {
      const scene = { ...(story.scenes[i] as Scene), ...p.edit?.[`${n}.${i}`] };
      // Στις πίστες δεν υπάρχουν «ιστορίες» με αριθμό: η παραπομπή γίνεται στην αντίστοιχη πίστα.
      scene.whyA = scene.whyA.replace("(ιστορία 3)", "(Πίστα 4)").replace("(ιστορία 4)", "(Πίστα 5)");
      // Τα πρόσθετα βήματα παίρνουν δικό τους i (≥ 100) για να μη συγκρούονται με τις σκηνές της ιστορίας.
      const extra = (p.add?.[`${n}.${i}`] ?? []).map((s, k) => ({ scene: s, story, i: 100 + i * 10 + k }));
      return [{ scene, story, i }, ...extra];
    });
  });

/** «Στάδιο 3: φτάνουμε…» → «Φτάνουμε…» */
const heading = (when: string) => {
  const t = when.replace(/^Στάδιο \d+:\s*/, "").replace(/^…/, "");
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/** Πού βρίσκεται ένας σύνδεσμος #… (περίπτωση, κάρτα, ιστορία, τεστ) μέσα στις πίστες. */
function locate(hash: string): Spot | null {
  const id = hash.replace(/^#/, "");
  const k = /^k(\d+)$/.exec(id);
  if (k) {
    const n = Number(k[1]);
    for (let p = 0; p < PISTES.length; p++) {
      if (PISTES[p].types.includes(n)) return { p, tab: "ex", anchor: id };
      if (PISTES[p].theory.includes(n) || PISTES[p].problems.includes(n)) return { p, tab: "ask", anchor: id };
    }
    return FINAL_THEORY.includes(n) ? { p: FINAL_INDEX, tab: "th", anchor: id } : null;
  }
  const card = PISTES.findIndex((p) => p.cards.includes(id));
  if (card >= 0) return { p: card, tab: "th", anchor: id };
  if (FINAL_CARDS.includes(id)) return { p: FINAL_INDEX, tab: "th", anchor: id };
  if (/^vivlio/.test(id)) return { p: FINAL_INDEX, tab: "th", anchor: "voithimata" };
  if (id === "tests") return { p: FINAL_INDEX, tab: "ask", anchor: id };
  if (id === "pagides") return { p: FINAL_INDEX, tab: "battle", anchor: id };
  return null;
}

function loadStars(): Record<string, number> {
  try {
    return JSON.parse(window.localStorage.getItem(STARS_KEY) || "{}");
  } catch {
    return {};
  }
}

function SectionTitle({ children, text }: { children: ReactNode; text?: string }) {
  return (
    <div className="pt-2">
      <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">{children}</h3>
      {text && <p className="mt-1 max-w-3xl text-[15px] leading-7 text-[#5c534c]">{text}</p>}
    </div>
  );
}

/* ------------------------------------------------ θεωρία βήμα βήμα */

function More({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <details className="rounded-2xl border-2 border-[#e9e0d5] px-4 py-3">
      <summary className="cursor-pointer text-[17px] font-semibold">{title}</summary>
      <div className="mt-2 text-[16px] leading-7">{children}</div>
    </details>
  );
}

function Paras({ t }: { t: string }) {
  return (
    <div className="space-y-2">
      {t.split("\n").map((p) => (
        <p key={p}>
          <Rich t={p} />
        </p>
      ))}
    </div>
  );
}

function Worked({ e }: { e: Example }) {
  const head = (t: string) => <p className="mt-4 text-[15px] font-bold text-[#8a5417]">{t}</p>;
  return (
    <div>
      {head("Τι έγινε")}
      <p>
        <Rich t={e.given} />
      </p>
      {head("Τι ψάχνω")}
      <p className="font-semibold">
        <Rich t={e.find} />
      </p>
      {head("Τι σημαίνει κάθε γράμμα")}
      <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        {e.symbols.map(([k, v]) => (
          <Fragment key={k}>
            <dt className="font-bold">
              <Rich t={k} />
            </dt>
            <dd>
              <Rich t={v} />
            </dd>
          </Fragment>
        ))}
      </dl>
      {head("Πώς το λύνω")}
      <ol className="mt-1 space-y-3">
        {e.steps.map((st, k) => (
          <li key={st.why}>
            <p>
              <b>{k + 1}.</b> <Rich t={st.why} />
            </p>
            {st.f.map((f) => (
              <p key={f} className="mt-1 rounded-lg bg-[#fbf8f3] px-3 py-1.5 font-semibold">
                <Rich t={f} />
              </p>
            ))}
          </li>
        ))}
      </ol>
      {head("Τι βρήκα")}
      <p>
        <Rich t={e.answer} />
      </p>
    </div>
  );
}

function Learn({ p, beat, setBeat, onDone }: { p: Pista; beat: number; setBeat: (b: number) => void; onDone: () => void }) {
  const beats = beatsOf(p);
  const b = Math.min(beat, beats.length - 1);
  const { scene: s, story, i } = beats[b];
  const top = useRef<HTMLDivElement>(null);
  const go = (k: number) => {
    setBeat(k);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const label = (t: string) => <p className="text-sm font-bold uppercase tracking-wider text-[#c9822f]">{t}</p>;
  return (
    <div
      ref={top}
      id={`vima-${story.n}-${i}`}
      data-back-origin=""
      data-back-story={story.id}
      data-back-scene={i}
      data-back-label={`θεωρία, βήμα ${b + 1}`}
      className="scroll-mt-4"
    >
      <div className="mb-4 flex gap-1" aria-hidden>
        {beats.map((_, k) => (
          <button key={k} type="button" tabIndex={-1} onClick={() => setBeat(k)} className={`h-2 flex-1 rounded-full ${k <= b ? "bg-[#c9822f]" : "bg-[#e9e0d5]"}`} />
        ))}
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10">
        <div className="lg:sticky lg:top-3">
          {s.fall ? <FallVis key={s.when} fall={s.fall} /> : <SceneVis vis={s.vis} />}
        </div>
        <div>
          <p className="text-sm font-semibold text-[#857261]">
            Βήμα {b + 1} από {beats.length}
          </p>
          <h3 className="mt-1 text-2xl font-semibold leading-snug tracking-tight">
            <Rich t={heading(s.when)} />
          </h3>
          {b === 0 && (
            <p className="mt-2 rounded-2xl bg-[#fbf8f3] px-4 py-3 text-[16px] leading-7 text-[#4d4138]">
              <Rich t={p.intro ?? story.intro} />
            </p>
          )}
          <p className="mt-3 text-[17px] leading-8 text-[#1c2433]">
            <Rich t={s.story} />
          </p>
          <div className="mt-5">
            {label("Τι αλλάζει")}
            <ul className="mt-2 divide-y divide-black/5 rounded-2xl bg-[#fbf8f3]">
              {s.changes.map((c) => (
                <li key={c.q} className="flex items-start gap-3 px-3 py-2 text-[16px] leading-6">
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold text-white ${c.d === "up" ? "bg-[#1f8a70]" : c.d === "down" ? "bg-[#d9342b]" : c.d === "zero" ? "bg-[#2c2825]" : "bg-[#857261]"}`}
                    aria-label={c.d === "up" ? "μεγαλώνει" : c.d === "down" ? "μικραίνει" : c.d === "zero" ? "γίνεται μηδέν" : "μένει ίδιο"}
                  >
                    {c.d === "up" ? "↑" : c.d === "down" ? "↓" : c.d === "zero" ? "0" : "="}
                  </span>
                  <span>
                    <b>
                      <Rich t={c.q} />
                    </b>{" "}
                    · <Rich t={c.t} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
          {!s.law && (
          <div className="mt-5 rounded-2xl border-2 border-[#2c2825] p-4">
            <p className="text-[17px] font-semibold">
              <Rich t={s.whyQ} />
            </p>
            <p className="mt-1 text-[16px] leading-7">
              <Rich t={s.whyA} />
            </p>
          </div>
          )}
          {s.law && (
            <div className="mt-5">
              {label("Ποιον νόμο χρησιμοποιώ")}
              <div className="mt-2 rounded-2xl bg-[#e8f4f0] px-4 py-3 text-[16px] leading-7">
                <p className="text-[17px] font-bold">
                  <Rich t={s.law.name} />
                </p>
                <p className="mt-1">
                  <Rich t={s.law.when} />
                </p>
                <p className="mt-3 font-semibold">Τι συγκρίνω:</p>
                <ul className="mt-1 list-disc space-y-1 pl-5">
                  {s.law.compare.map((t) => (
                    <li key={t}>
                      <Rich t={t} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
          <div className="mt-5">
            {label("Τι γράφω στην άσκηση")}
            {s.writeSteps ? (
              <ol className="mt-2 space-y-4 rounded-2xl bg-[#eef3fc] px-4 py-4">
                {s.writeSteps.map((w, k) => (
                  <li key={w.f}>
                    <p className="text-[16px] leading-7">
                      <b>{k + 1}.</b> <Rich t={w.say} />
                    </p>
                    <p className="mt-1 text-center text-[17px] font-semibold">
                      <MBlock t={w.f} />
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
            <div className="mt-2 rounded-2xl bg-[#eef3fc] px-4 py-3 text-center text-[17px] font-semibold">
              {s.write.split(" · ").map((w, k) => (
                <span key={k} className="block py-1">
                  <MBlock t={w} />
                </span>
              ))}
            </div>
            )}
          </div>
          {s.law && (
            <div key={s.when} className="mt-5 space-y-2">
              {s.examples?.map((e) => (
                <More key={e.given} title={<>🔢 {e.title ?? "Παράδειγμα με αριθμούς"}</>}>
                  <Worked e={e} />
                </More>
              ))}
              <More title={<Rich t={s.whyQ} />}>
                <Paras t={s.whyA} />
              </More>
              {s.trap && (
                <More title="⚠️ Παγίδα">
                  <Paras t={s.trap} />
                </More>
              )}
            </div>
          )}
          {s.trap && !s.law && (
            <p className="mt-4 rounded-2xl bg-[#fcecea] px-4 py-3 text-[16px] leading-7 text-[#7c1d17]">
              <b>⚠️ Παγίδα: </b>
              <Rich t={s.trap} />
            </p>
          )}
          <div className="mt-6 flex justify-between gap-3">
            <button type="button" disabled={b === 0} onClick={() => go(b - 1)} className="rounded-2xl border-2 border-[#2c2825] px-5 py-3 font-semibold disabled:opacity-30">
              ◀ Πίσω
            </button>
            {b + 1 < beats.length ? (
              <button type="button" onClick={() => go(b + 1)} className="rounded-2xl bg-[#c9822f] px-5 py-3 font-semibold text-white">
                Επόμενο ▶
              </button>
            ) : (
              <button type="button" onClick={onDone} className="rounded-2xl bg-[#2c2825] px-5 py-3 font-semibold text-white">
                Συνέχεια ▶
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------ τύποι με κίνηση */

function Examples({ ns }: { ns: number[] }) {
  return (
    <div className="space-y-8">
      {SECTIONS.map((s) => {
        const cases = s.cases.filter((c) => ns.includes(c.n));
        if (!cases.length) return null;
        // Η ερώτηση Σωστό/Λάθος κάθε ενότητας μπαίνει μία φορά, στην πίστα που έχει τον πρώτο της τύπο.
        const quiz = ns.includes(s.cases[0].n) ? s.quiz : null;
        return (
          <section key={s.title} className="space-y-4">
            <SectionTitle text={s.intro}>{s.title}</SectionTitle>
            <div className="grid gap-5 lg:grid-cols-2">
              {cases.map((c) => (
                <AnimCard key={c.n} data={c} statement={EKFONISEIS[c.n]} accent={s.color} study={STUDY} />
              ))}
            </div>
            {quiz && <QuickCheck items={quiz} color={s.color} />}
          </section>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------ μάχη */

function Battle({ p, stars, onStars }: { p: Pista; stars: number; onStars: (n: number) => void }) {
  const qs = p.quiz.map((id) => ALL_Q.find((q) => q.id === id)!).filter(Boolean);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [ok, setOk] = useState(0);
  const [sol, setSol] = useState(false);
  const reset = () => {
    setI(0);
    setOk(0);
    setPicked(null);
    setSol(false);
  };
  if (i >= qs.length) {
    const share = ok / qs.length;
    const got = share >= 0.9 ? 3 : share >= 0.7 ? 2 : share >= 0.5 ? 1 : 0;
    return (
      <div className="mx-auto max-w-2xl rounded-3xl bg-[#fbf8f3] p-8 text-center">
        <p className="text-4xl tracking-widest text-[#e0a100]">{"★".repeat(got) + "☆".repeat(3 - got)}</p>
        <p className="mt-3 text-xl font-semibold">
          {ok} στις {qs.length} σωστές
        </p>
        <p className="mt-1 text-[#5c534c]">{got === 3 ? "Η πίστα είναι δική σου!" : "Ξαναδές τη θεωρία και δοκίμασε πάλι για 3 αστέρια."}</p>
        <button type="button" onClick={reset} className="mt-5 rounded-2xl bg-[#2c2825] px-6 py-3 font-semibold text-white">
          Ξανά η μάχη
        </button>
      </div>
    );
  }
  const q = qs[i];
  const pick = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    if (k === q.ok) setOk(ok + 1);
  };
  const next = () => {
    if (i + 1 >= qs.length) {
      const share = ok / qs.length;
      onStars(Math.max(stars, share >= 0.9 ? 3 : share >= 0.7 ? 2 : share >= 0.5 ? 1 : 0));
    }
    setI(i + 1);
    setPicked(null);
    setSol(false);
  };
  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-sm font-semibold text-[#857261]">
        Ερώτηση {i + 1} από {qs.length} · {q.topic}
      </p>
      <p className="mt-3 text-[19px] leading-8">
        <Rich t={q.stem} />
      </p>
      <div className="mt-4 grid gap-2">
        {q.opts.map((t, k) => (
          <button
            key={k}
            type="button"
            onClick={() => pick(k)}
            disabled={picked !== null}
            className={`flex gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[16px] leading-7 ${
              picked === null ? "border-black/10 bg-white hover:border-[#c9822f]" : k === q.ok ? "border-[#1f8a70] bg-[#e9f6f1]" : k === picked ? "border-[#d9342b] bg-[#fcecea]" : "border-black/5 opacity-60"
            }`}
          >
            <b>{["α", "β", "γ"][k]}</b>
            <span>
              <Rich t={t} />
            </span>
          </button>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={() => setSol(!sol)} aria-expanded={sol} className="rounded-2xl border-2 border-[#c9822f] px-5 py-3 font-semibold text-[#8a5417]">
          {sol ? "Κρύψε τη λύση" : "Δείξε τη λύση"}
        </button>
        {picked !== null && (
          <button type="button" onClick={next} className="rounded-2xl bg-[#c9822f] px-5 py-3 font-semibold text-white">
            {i + 1 < qs.length ? "Επόμενη ▶" : "Τα αστέρια μου ▶"}
          </button>
        )}
      </div>
      {sol && (
        <ol className="mt-5 list-decimal space-y-3 rounded-2xl bg-[#f6f2ec] py-4 pl-9 pr-4 text-[16px] leading-7">
          {q.sol.map((t, k) => (
            <li key={k}>
              <Rich t={t} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/* ------------------------------------------------ ασκήσεις */

const LEVEL_NAMES = { src: "📚 Σενάρια από τα βοηθήματα", easy: "🟢 Εύκολες", mid: "🟡 Μέτριες (θεωρίας)", hard: "🔴 Δύσκολες (προβλήματα)" };

function Exercises({ p, level, setLevel }: { p: Pista; level: Level | null; setLevel: (l: Level) => void }) {
  const have = (["src", "easy", "mid", "hard"] as const).filter((l) => (l === "src" ? p.groups?.length : l === "easy" ? p.drills.length + (p.extraDrills?.length ?? 0) : l === "mid" ? p.theory.length : p.problems.length));
  if (!have.length) return <p className="text-[#5c534c]">Αυτή η πίστα εξασκείται με το παράδειγμα και τη μάχη.</p>;
  const cur = level && have.includes(level) ? level : have[0];
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {have.map((l) => (
          <button key={l} type="button" aria-pressed={l === cur} onClick={() => setLevel(l)} className={`rounded-full border-2 px-4 py-2 font-semibold ${l === cur ? "border-[#2c2825] bg-[#2c2825] text-white" : "border-black/10"}`}>
            {LEVEL_NAMES[l]}
          </button>
        ))}
      </div>
      {cur === "src" && <Scenarios groups={p.groups!} />}
      {cur === "easy" && <Drills only={p.drills} extra={p.extraDrills} />}
      {cur === "mid" && <SomeCases ns={p.theory} kind="theory" />}
      {cur === "hard" && <SomeCases ns={p.problems} kind="problem" />}
    </div>
  );
}

/* ------------------------------------------------ η τελική πίστα */

function Fold({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div id={id} className="scroll-mt-4 rounded-2xl border border-black/10">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full justify-between px-4 py-3 text-left text-lg font-semibold">
        {title} <span>{open ? "−" : "+"}</span>
      </button>
      {open && <div className="border-t border-black/10 p-3 sm:p-5">{children}</div>}
    </div>
  );
}

/* ------------------------------------------------ όλο το μάθημα */

export function Pistes({ formulas, tools }: { formulas: ReactNode; tools: ReactNode }) {
  const [p, setP] = useState(0);
  const [tab, setTab] = useState<Tab>("th");
  const [beat, setBeat] = useState(0);
  const [level, setLevel] = useState<Level | null>(null);
  const [stars, setStars] = useState<Record<string, number>>({});
  const main = useRef<HTMLDivElement>(null);
  const final = p === FINAL_INDEX;
  const L = final ? null : PISTES[p];
  const current = useRef(p);
  current.current = p;

  useEffect(() => setStars(loadStars()), []);

  const open = useCallback((k: number, t: Tab = "th") => {
    setP(k);
    setTab(t);
    setBeat(0);
    setLevel(null);
  }, []);

  /** Ανοίγει τη σωστή πίστα και καρτέλα για έναν σύνδεσμο και κυλά ως εκεί. */
  const jump = useCallback(
    (hash: string) => {
      const spot = locate(hash);
      if (!spot) return;
      open(spot.p, spot.tab);
      const n = Number(/^k(\d+)$/.exec(spot.anchor ?? "")?.[1]);
      if (spot.p < FINAL_INDEX && n > 200) setLevel("hard");
      else if (spot.p < FINAL_INDEX && n > 100) setLevel("mid");
      let tries = 0;
      const find = () => {
        const el = spot.anchor ? document.getElementById(spot.anchor) : null;
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        else if (tries++ < 20) setTimeout(find, 100);
      };
      setTimeout(find, 50);
    },
    [open],
  );

  useEffect(() => {
    if (window.location.hash) jump(window.location.hash);
    const onClick = (e: MouseEvent) => {
      const href = (e.target as Element | null)?.closest?.("a")?.getAttribute("href") ?? "";
      const at = href.indexOf("#");
      if (at < 0 || !locate(href.slice(at))) return;
      // Και οι σύνδεσμοι προς τη θεωρία της παλιάς σελίδας μένουν εδώ, μέσα στις πίστες.
      e.preventDefault();
      jump(href.slice(at));
    };
    // «← Πίσω» από λυμένη άσκηση: γυρνάμε στο ίδιο βήμα της θεωρίας.
    const onBack = (e: Event) => {
      const d = (e as CustomEvent<{ id: string; scene: number }>).detail;
      const n = STORIES.find((s) => s.id === d.id)?.n;
      const order = [current.current, ...PISTES.keys()].filter((k) => k < PISTES.length);
      for (const k of order) {
        const b = beatsOf(PISTES[k]).findIndex((x) => x.story.n === n && x.i === d.scene);
        if (b >= 0) {
          open(k);
          setBeat(b);
          setTimeout(() => main.current?.scrollIntoView({ behavior: "smooth" }), 50);
          return;
        }
      }
    };
    document.addEventListener("click", onClick);
    window.addEventListener(STORY_GOTO_EVENT, onBack);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener(STORY_GOTO_EVENT, onBack);
    };
  }, [jump, open]);

  const saveStars = (id: string, n: number) => {
    const next = { ...stars, [id]: n };
    setStars(next);
    try {
      window.localStorage.setItem(STARS_KEY, JSON.stringify(next));
    } catch {
      // ιδιωτική περιήγηση
    }
  };

  const battles = PISTES.filter((x) => x.quiz.length);
  const total = battles.reduce((a, x) => a + (stars[x.id] ?? 0), 0);
  const nodes = [...PISTES.map((x) => ({ id: x.id, short: x.short })), { id: FINAL.id, short: FINAL.short }];

  const tabs: [Tab, string][] = final
    ? [["th", "📖 Σύνοψη"], ["battle", "⚔️ Παγίδες & Quiz"], ["ask", "⏱️ Τεστ"]]
    : ([["th", "📖 Θεωρία"], L!.types.length && ["ex", "🎬 Παραδείγματα"], L!.quiz.length && ["battle", "⚔️ Μάχη"], (L!.drills.length + (L!.extraDrills?.length ?? 0) + L!.theory.length + L!.problems.length) && ["ask", "✏️ Ασκήσεις"]].filter(Boolean) as [Tab, string][]);
  const nextTab = tabs[tabs.findIndex(([k]) => k === tab) + 1];
  const toNext = () => {
    if (nextTab) setTab(nextTab[0]);
    else open(Math.min(p + 1, FINAL_INDEX));
    main.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div>
      <BackToStory />
      <header className="bg-gradient-to-b from-[#fbeadf] to-white px-4 pb-3 pt-5 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <a href="/mixalis" className="text-sm font-semibold text-[#857261]">
            ← Τα μαθήματά μου
          </a>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">Το Βαρυτικό πεδίο</h1>
              <p className="mt-1 text-[#5c534c]">Φυσική Β΄ Λυκείου · {PISTES.length} πίστες και μία τελική μάχη. Πήγαινε με τη σειρά.</p>
            </div>
            <p className="text-lg font-bold">
              <span className="text-[#e0a100]">★</span> {total} / {battles.length * 3}
            </p>
          </div>
          <nav aria-label="Χάρτης με τις πίστες" className="mt-4 overflow-x-auto pb-1">
            <ol className="relative flex min-w-max justify-between gap-2 lg:min-w-0">
              <span aria-hidden className="absolute left-8 right-8 top-6 h-1 rounded-full bg-[#eccdb4]" />
              {nodes.map((n, k) => (
                <li key={n.id} className="relative w-24 lg:w-auto lg:flex-1">
                  <button type="button" aria-current={k === p ? "step" : undefined} onClick={() => open(k)} className="flex w-full flex-col items-center gap-1">
                    <span className={`grid h-12 w-12 place-items-center rounded-full border-4 border-[#c2551f] text-lg font-bold ${k === p ? "bg-[#c2551f] text-white" : "bg-white text-[#c2551f]"}`}>
                      {k === FINAL_INDEX ? "♛" : k + 1}
                    </span>
                    <span className="text-sm font-semibold">{n.short}</span>
                    <span className="h-4 text-sm leading-4 text-[#e0a100]">{"★".repeat(stars[n.id] ?? 0)}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </header>

      <div ref={main} className="mx-auto max-w-6xl scroll-mt-2 px-4 pb-16 sm:px-8">
        <div className="pt-4">
          <p className="font-bold text-[#c2551f]">{final ? "Τελική μάχη" : `Πίστα ${p + 1}`}</p>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{final ? FINAL.title : L!.title}</h2>
          <p className="text-[15px] text-[#5c534c]">{final ? "Σύνοψη, παγίδες, 40 ερωτήσεις και τεστ με χρονόμετρο." : L!.goal}</p>
        </div>
        <div role="tablist" className="mt-4 flex gap-1 overflow-x-auto overflow-y-hidden border-b-2 border-black/10">
          {tabs.map(([k, name]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`-mb-0.5 shrink-0 border-b-4 px-4 py-3 font-bold ${tab === k ? "border-[#c2551f] text-[#c2551f]" : "border-transparent text-[#857261]"}`}>
              {name}
            </button>
          ))}
        </div>

        <div key={`${p}-${tab}`} className="space-y-8 pt-6">
          {L && tab === "th" && (
            <>
              <Learn p={L} beat={beat} setBeat={setBeat} onDone={toNext} />
              {L.cards.length > 0 && (
                <>
                  <SectionTitle text="Ό,τι πρέπει να θυμάσαι από αυτή την πίστα, όπως το λέει το βιβλίο.">Τα βασικά σε κάρτες</SectionTitle>
                  <BookCards ids={L.cards} />
                </>
              )}
            </>
          )}
          {L && tab === "ex" && <Examples ns={L.types} />}
          {L && tab === "battle" && <Battle key={L.id} p={L} stars={stars[L.id] ?? 0} onStars={(n) => saveStars(L.id, n)} />}
          {L && tab === "ask" && <Exercises p={L} level={level} setLevel={setLevel} />}

          {final && tab === "th" && (
            <>
              {formulas}
              {tools}
              <BookCards ids={FINAL_CARDS} />
              <SomeCases ns={FINAL_THEORY} kind="theory" />
              <SectionTitle text="Άνοιξε ό,τι θέλεις να ξαναδείς.">Βοηθήματα</SectionTitle>
              <Fold title="Η θεωρία με κίνηση (19 διαφάνειες)">
                <VarytikoIntroEmbed />
              </Fold>
              <Fold title="Η παράδοση του καθηγητή (σημειώσεις από τα βίντεο)">
                <VideoNotes />
              </Fold>
              <Fold title="Όλη η θεωρία του βιβλίου, ορισμοί και μεθοδολογίες" id="voithimata">
                <BookTheory />
              </Fold>
            </>
          )}
          {final && tab === "battle" && (
            <>
              <div id="pagides" className="scroll-mt-4">
                <Pagides />
              </div>
              <SectionTitle>Quiz Θέματος 2 · 40 ερωτήσεις</SectionTitle>
              <QuizBank />
            </>
          )}
          {final && tab === "ask" && (
            <>
              <div id="tests" className="scroll-mt-4">
                <Tests />
              </div>
              <Fold title="Θέμα 2 · Προπόνηση με νέους αριθμούς">
                <Thema2Gym />
              </Fold>
            </>
          )}

          {!(L && tab === "th") && !(final && tab === "ask") && (
            <div className="flex justify-end">
              <button type="button" onClick={toNext} className="rounded-2xl bg-[#2c2825] px-6 py-3 font-semibold text-white">
                {nextTab ? `Συνέχεια: ${nextTab[1]} ▶` : "Επόμενη πίστα ▶"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
