"use client";

// Το βαρυτικό πεδίο σε πίστες, με το ίδιο flow όπως η «Ευθεία»: χάρτης πάνω, μία πίστα ανοιχτή,
// Θεωρία βήμα βήμα (σχήμα δίπλα στην εξήγηση) → Παραδείγματα → Μάχη → Ασκήσεις.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimCard } from "@/components/mixalis/pedio/AnimCard";
import { QuickCheck } from "@/components/mixalis/pedio/PedioExtras";
import { BackToStory, STORY_GOTO_EVENT } from "../BackToStory";
import { BookCards, BookTheory } from "../BookTheory";
import { Drills } from "../Drills";
import { EKFONISEIS } from "../ekfoniseis";
import { MBlock } from "../MathText";
import { Pagides } from "../Pagides";
import { QuizBank } from "../quiz/QuizBank";
import { STORIES, type Scene } from "../stories/data";
import { SceneVis } from "../stories/Stories";
import { Tests } from "../Tests";
import { Rich, Thema2Gym } from "../thema2/Thema2Gym";
import { SECTIONS } from "../VarytikoAnimations";
import { SomeCases } from "../VarytikoCases";
import { VideoNotes } from "../VideoNotes";
import { VarytikoIntroEmbed } from "../VarytikoIntroEmbed";
import { Battle, type BattleMemory } from "./Battle";
import { BattleB, openPair, type ThemaMemory } from "./BattleB";
import { Scenarios } from "./Scenarios";
import { OneAtATime, showItem } from "../OneAtATime";
import { Diagnosi, diagnosiDone } from "./Diagnosi";
import { FallStep } from "./FallStep";
import { Lymenes, type SolvedMemory } from "./Lymenes";
import { Ptoseis, type PtoseisMemory } from "./Ptoseis";
import { openThema, ThemataD } from "./ThemaD";
import { ToolTable, WhichTool, type ToolMemory } from "./WhichTool";
import { FINAL, FINAL_CARDS, FINAL_THEORY, PISTES, type Pista } from "./plan";

type Level = "whole" | "src" | "easy" | "mid" | "hard";
type Tab = "diag" | "th" | "ex" | "battle" | "tool" | "solved" | "ask";
type Spot = { p: number; tab: Tab; beat?: number; anchor?: string; solved?: string };

const STARS_KEY = "mixalis-varytiko-pistes-v1";
const FINAL_INDEX = PISTES.length;
const STUDY = { lesson: "varytiko", path: "/mixalis/varytiko-pistes" };

const beatsOf = (p: Pista): { scene: Scene; story: (typeof STORIES)[number]; i: number }[] =>
  p.steps?.map((s) => ({ scene: s, story: STORIES.find((x) => x.n === s.at[0])!, i: s.at[1] })) ??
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
    // Σώμα ανάμεσα σε δύο μάζες: λύνεται πια στα Παραδείγματα και στη Μάχη της Πίστας 1.
    if (n === 104) return { p: 0, tab: "ex" };
    // Έλλειψη και δορυφόρος που χαμηλώνει: στα Παραδείγματα και στις Λυμένες της Πίστας 5.
    if (n === 110) return { p: 4, tab: "ex" };
    if (n === 210) return { p: 4, tab: "solved", solved: "Καρατζίκος 10.96" };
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

/** Σύνδεσμος προς βήμα θεωρίας: #vima-<ιστορία>-<σκηνή>. */
function locateStep(hash: string): { p: number; beat: number } | null {
  const m = /^#?vima-(\d+)-(\d+)$/.exec(hash);
  if (!m) return null;
  for (let p = 0; p < PISTES.length; p++) {
    const beat = beatsOf(PISTES[p]).findIndex((x) => x.story.n === Number(m[1]) && x.i === Number(m[2]));
    if (beat >= 0) return { p, beat };
  }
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
      {text && <p className="mt-1 max-w-3xl text-[15px] leading-7 text-[#5c534c]"><Rich t={text} /></p>}
    </div>
  );
}

/* ------------------------------------------------ θεωρία βήμα βήμα */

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
      <div className="mb-3 flex gap-1" aria-hidden>
        {beats.map((_, k) => (
          <button key={k} type="button" tabIndex={-1} onClick={() => setBeat(k)} className={`h-2 flex-1 rounded-full ${k <= b ? "bg-[#c9822f]" : "bg-[#e9e0d5]"}`} />
        ))}
      </div>
      {s.fall ? (
        <FallStep
          key={s.when}
          s={s}
          title={heading(s.when)}
          step={`Βήμα ${b + 1} από ${beats.length}`}
          intro={b === 0 ? (p.intro ?? story.intro) : undefined}
          onPrev={b === 0 ? undefined : () => go(b - 1)}
          onNext={b + 1 < beats.length ? () => go(b + 1) : onDone}
        />
      ) : (
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10">
        <div className="lg:sticky lg:top-3">
          <SceneVis vis={s.vis} />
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
          <div className="mt-5 rounded-2xl border-2 border-[#2c2825] p-4">
            <p className="text-[17px] font-semibold">
              <Rich t={s.whyQ} />
            </p>
            <p className="mt-1 text-[16px] leading-7">
              <Rich t={s.whyA} />
            </p>
          </div>
          <div className="mt-5">
            {label("Τι γράφω στην άσκηση")}
            <div className="mt-2 rounded-2xl bg-[#eef3fc] px-4 py-3 text-center text-[17px] font-semibold">
              {s.write.split(" · ").map((w, k) => (
                <span key={k} className="block py-1">
                  <MBlock t={w} />
                </span>
              ))}
            </div>
          </div>
          {s.trap && (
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
      )}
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
            <OneAtATime
              color={s.color}
              items={cases.map((c) => ({
                id: `k${c.n}`,
                label: c.title,
                node: (
                  <div className="mx-auto max-w-3xl">
                    <AnimCard data={c} statement={EKFONISEIS[c.n]} source="δικό μας παράδειγμα" accent={s.color} study={STUDY} />
                  </div>
                ),
              }))}
            />
            {quiz && <QuickCheck items={quiz} color={s.color} />}
          </section>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------ μάχη */


/* ------------------------------------------------ ασκήσεις */

/** Όσες ασκήσεις λύνονται ήδη αλλού μέσα στην πίστα, για να μη μπαίνει τίποτα δύο φορές. */
const usedIn = (p: Pista) => {
  const key = (src: string) => src.replace(/^Βιβλίο/, "Καρατζίκος").replace(/ · ερ[ωώ]τ.*$/, "");
  const all = [...(p.maxi ?? []).flatMap((x) => [x.main.src, x.twin.src]), ...(p.solved ?? []).map((x) => x.src), ...(p.themata ?? []).map((x) => x.src), ...(p.groups ?? []).flatMap((g) => g.items.map((x) => x.src))].map(key);
  return (src: string) => all.includes(key(src));
};

const LEVEL_NAMES = { whole: "🎯 Ολόκληρα Θέματα Δ", src: "📚 Σενάρια από τα βοηθήματα", easy: "🟢 Εύκολες", mid: "🟡 Μέτριες (θεωρίας)", hard: "🔴 Δύσκολες (προβλήματα)" };

function Exercises({ p, level, setLevel, onRead }: { p: Pista; level: Level | null; setLevel: (l: Level) => void; onRead: (beat: number) => void }) {
  const have = (["whole", "src", "easy", "mid", "hard"] as const).filter((l) => (l === "whole" ? p.themata?.length : l === "src" ? p.groups?.length : l === "easy" ? p.drills.length + (p.extraDrills?.length ?? 0) : l === "mid" ? p.theory.length : p.problems.length));
  if (!have.length) return <p className="text-[#5c534c]">Αυτή η πίστα εξασκείται με το παράδειγμα και τη μάχη.</p>;
  const cur = level && have.includes(level) ? level : have[0];
  const guide = p.tools ? (
    <Fold title="🧰 Δεν ξέρεις από πού να αρχίσεις; Δες ποιο εργαλείο πότε">
      <ToolTable rows={p.tools.rows} onRead={onRead} />
    </Fold>
  ) : null;
  return (
    <div className="space-y-5">
      {cur !== "whole" ? guide : null}
      <div className="flex flex-wrap gap-2">
        {have.map((l) => (
          <button key={l} type="button" aria-pressed={l === cur} onClick={() => setLevel(l)} className={`rounded-full border-2 px-3.5 py-2 font-semibold ${l === cur ? "border-[#2c2825] bg-[#2c2825] text-white" : "border-black/10"}`}>
            {l === "whole" ? p.themataName ?? LEVEL_NAMES.whole : LEVEL_NAMES[l]}
          </button>
        ))}
      </div>
      {cur === "whole" && (
        <>
          <ThemataD items={p.themata!} onRead={onRead} />
          {guide}
        </>
      )}
      {cur === "src" && <Scenarios groups={p.groups!} />}
      {cur === "easy" && <Drills only={p.drills} extra={p.extraDrills} />}
      {cur === "mid" && <SomeCases ns={p.theory} kind="theory" skip={usedIn(p)} />}
      {cur === "hard" && <SomeCases ns={p.problems} kind="problem" skip={usedIn(p)} />}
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
  /** Πού σταμάτησε κάθε μάχη, για να μη χάνεται όταν πάει στη θεωρία και γυρίσει. */
  const battleMemory = useRef<Record<string, BattleMemory>>({});
  const themaMemory = useRef<Record<string, ThemaMemory>>({});
  const toolMemory = useRef<Record<string, ToolMemory>>({});
  const familyMemory = useRef<Record<string, PtoseisMemory>>({});
  const solvedMemory = useRef<Record<string, SolvedMemory>>({});
  /** Από πού ήρθε στη θεωρία (Μάχη, εργαλεία ή Ασκήσεις), για το κουμπί επιστροφής. */
  const [back, setBack] = useState<{ p: number; tab: Tab; level: Level | null } | null>(null);
  const here = useRef<{ tab: Tab; level: Level | null }>({ tab: "th", level: null });
  here.current = { tab, level };
  const final = p === FINAL_INDEX;
  const L = final ? null : PISTES[p];
  const current = useRef(p);
  current.current = p;

  /** Στην πρώτη επίσκεψη προτείνουμε τη διάγνωση. */
  const [askDiag, setAskDiag] = useState(false);
  useEffect(() => setStars(loadStars()), []);
  useEffect(() => setAskDiag(!diagnosiDone()), [tab]);

  const open = useCallback((k: number, t: Tab = "th") => {
    setP(k);
    setTab(t);
    setBeat(0);
    setLevel(null);
    setBack(null);
  }, []);

  /** Πηγαίνει σε ένα βήμα της θεωρίας και θυμάται από πού έφυγε. */
  const readStep = useCallback(
    (k: number, b: number) => {
      const from = { p: current.current, ...here.current };
      open(k);
      setBeat(b);
      if (from.tab !== "th") setBack(from);
      setTimeout(() => main.current?.scrollIntoView({ behavior: "smooth" }), 50);
    },
    [open],
  );

  /** Διαλέγει ποια λυμένη άσκηση θα ανοίξει. */
  const aimSolved = useCallback((k: number, src: string) => {
    const { id, solved } = PISTES[k];
    solvedMemory.current[id] = { ...(solvedMemory.current[id] ?? { at: {}, picks: {} }), cur: Math.max(solved!.findIndex((x) => x.src === src), 0) };
  }, []);

  /** Ανοίγει τη σωστή πίστα και καρτέλα για έναν σύνδεσμο και κυλά ως εκεί. */
  const jump = useCallback(
    (hash: string) => {
      const step = locateStep(hash);
      if (step) return readStep(step.p, step.beat);
      const spot = locate(hash);
      if (!spot) return;
      if (spot.solved) aimSolved(spot.p, spot.solved);
      open(spot.p, spot.tab);
      const n = Number(/^k(\d+)$/.exec(spot.anchor ?? "")?.[1]);
      if (spot.p < FINAL_INDEX && n > 200) setLevel("hard");
      else if (spot.p < FINAL_INDEX && n > 100) setLevel("mid");
      let tries = 0;
      const find = () => {
        const el = spot.anchor ? document.getElementById(spot.anchor) : null;
        if (el && spot.anchor) showItem(spot.anchor);
        if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
        else if (tries++ < 20) setTimeout(find, 100);
      };
      setTimeout(find, 50);
    },
    [open, readStep, aimSolved],
  );

  useEffect(() => {
    if (window.location.hash) jump(window.location.hash);
    const onClick = (e: MouseEvent) => {
      const href = (e.target as Element | null)?.closest?.("a")?.getAttribute("href") ?? "";
      const at = href.indexOf("#");
      if (at < 0) return;
      // Περιπτώσεις χωρίς πίστα (έκρηξη, κρούση, ζυγαριά): ανοίγουν στη σελίδα του κεφαλαίου, σε νέα καρτέλα, για να μη χαθεί το τεστ.
      if (/^#k\d+$/.test(href) && !locate(href)) {
        e.preventDefault();
        window.open(`/mixalis/varytiko${href}`, "_blank", "noopener");
        return;
      }
      if (!(locate(href.slice(at)) || locateStep(href.slice(at)))) return;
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
    : ([p === 0 && ["diag", "🧭 Διάγνωση"], ["th", "📖 Θεωρία"], L!.types.length && ["ex", "🎬 Παραδείγματα"], L!.quiz.length && ["battle", "⚔️ Μάχη"], L!.tools && ["tool", "🧰 Ποιο εργαλείο;"], L!.solved && ["solved", "📝 Λυμένες ασκήσεις"], (L!.drills.length + (L!.extraDrills?.length ?? 0) + L!.theory.length + L!.problems.length) && ["ask", "✏️ Ασκήσεις"]].filter(Boolean) as [Tab, string][]);
  const nextTab = tabs[tabs.findIndex(([k]) => k === tab) + 1];
  const toNext = () => {
    if (nextTab) setTab(nextTab[0]);
    else open(Math.min(p + 1, FINAL_INDEX));
    main.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="pistes-root">
      {/* Σε μεγάλες οθόνες μεγαλώνουν όλα μαζί, ώστε να γεμίζει η οθόνη χωρίς παραπάνω κύλιση. */}
      <style>{`@media (min-width: 1700px) and (min-height: 880px) { .pistes-root { zoom: 1.15; } }
@media (min-width: 2000px) and (min-height: 960px) { .pistes-root { zoom: 1.2; } }
@media (min-width: 2300px) and (min-height: 1100px) { .pistes-root { zoom: 1.45; } }
@media (min-width: 2300px) and (min-height: 1240px) { .pistes-root { zoom: 1.6; } }`}</style>
      <BackToStory />
      <header className="bg-gradient-to-b from-[#fbeadf] to-white px-4 pb-1 pt-3 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <a href="/mixalis" className="text-sm font-semibold text-[#857261]">
            ← Τα μαθήματά μου
          </a>
          <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
            <div className="lg:flex lg:items-baseline lg:gap-4">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Το Βαρυτικό πεδίο</h1>
              <p className="mt-1 text-[#5c534c]">Φυσική Β΄ Λυκείου · {PISTES.length} πίστες και μία τελική μάχη. Πήγαινε με τη σειρά.</p>
            </div>
            <p className="text-lg font-bold">
              <span className="text-[#e0a100]">★</span> {total} / {battles.length * 3}
            </p>
          </div>
          <nav aria-label="Χάρτης με τις πίστες" className="mt-2 overflow-x-auto">
            <ol className="relative flex min-w-max justify-between gap-2 lg:min-w-0">
              <span aria-hidden className="absolute left-8 right-8 top-[18px] h-1 rounded-full bg-[#eccdb4]" />
              {nodes.map((n, k) => (
                <li key={n.id} className="relative w-24 lg:w-auto lg:flex-1">
                  <button type="button" aria-current={k === p ? "step" : undefined} onClick={() => open(k)} className="flex w-full flex-col items-center">
                    <span className={`grid h-10 w-10 place-items-center rounded-full border-[3px] border-[#c2551f] text-base font-bold ${k === p ? "bg-[#c2551f] text-white" : "bg-white text-[#c2551f]"}`}>
                      {k === FINAL_INDEX ? "♛" : k + 1}
                    </span>
                    <span className="text-sm font-semibold">{n.short}</span>
                    <span className="min-h-1 text-sm leading-4 text-[#e0a100]">{"★".repeat(stars[n.id] ?? 0)}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </header>

      <div ref={main} className="mx-auto max-w-6xl scroll-mt-2 px-4 pb-16 sm:px-8">
        <div className={`border-black/10 lg:border-b-2 ${tabs.length > 6 ? "" : "lg:flex lg:items-end lg:justify-between lg:gap-6"}`}>
        {/* Με επτά καρτέλες δεν χωράνε δίπλα στον τίτλο: ο τίτλος πάει από πάνω, σε μία γραμμή. */}
        <div className={`pt-2 ${tabs.length > 6 ? "lg:flex lg:items-baseline lg:gap-3" : "lg:pb-2"}`}>
          <p className="sr-only">{final ? "Τελική μάχη" : `Πίστα ${p + 1}`}</p>
          <h2 className="text-2xl font-semibold tracking-tight">{final ? FINAL.title : `${p + 1}. ${L!.title}`}</h2>
          <p className="text-[15px] text-[#5c534c] lg:text-[13px]">{final ? "Σύνοψη, παγίδες, 40 ερωτήσεις και τεστ με χρονόμετρο." : L!.goal}</p>
        </div>
        <div role="tablist" className="mt-2 flex shrink-0 gap-1 overflow-x-auto overflow-y-hidden border-b-2 border-black/10 lg:mt-0 lg:border-b-0">
          {tabs.map(([k, name]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setBack(null); }} className={`-mb-0.5 shrink-0 border-b-4 px-3 py-2 font-bold ${tabs.length > 5 ? "lg:px-2 lg:text-[15px]" : ""} ${tab === k ? "border-[#c2551f] text-[#c2551f]" : "border-transparent text-[#857261]"}`}>
              {name}
            </button>
          ))}
        </div>
        </div>

        <div key={`${p}-${tab}`} className="space-y-8 pt-3">
          {L && tab === "diag" && <Diagnosi onStart={(k) => { open(k); main.current?.scrollIntoView({ behavior: "smooth" }); }} />}
          {L && tab === "th" && (
            <>
              {p === 0 && askDiag && !back ? (
                <button type="button" onClick={() => setTab("diag")} className="mb-3 w-full rounded-2xl bg-[#eef3fc] px-4 py-2.5 text-left font-semibold text-[#24487f]">
                  🧭 Πρώτη φορά εδώ; Κάνε 8 σύντομες ερωτήσεις για να δεις από πού να ξεκινήσεις ▶
                </button>
              ) : null}
              {back ? (
                <button
                  type="button"
                  onClick={() => {
                    open(back.p, back.tab);
                    setLevel(back.level);
                    main.current?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="mb-3 rounded-full bg-[#2c2825] px-5 py-2.5 font-semibold text-white"
                >
                  ← Πίσω {back.tab === "battle" ? "στη Μάχη" : back.tab === "tool" ? "στο «Ποιο εργαλείο;»" : back.tab === "solved" ? "στις Λυμένες ασκήσεις" : back.tab === "ask" ? "στις Ασκήσεις" : "στα Παραδείγματα"}
                </button>
              ) : null}
              <Learn p={L} beat={beat} setBeat={setBeat} onDone={toNext} />
              {L.cards.length > 0 && (
                <>
                  <SectionTitle text="Ό,τι πρέπει να θυμάσαι από αυτή την πίστα, όπως το λέει το βιβλίο.">Τα βασικά σε κάρτες</SectionTitle>
                  <BookCards ids={L.cards} />
                </>
              )}
            </>
          )}
          {L && !L.family && tab === "ex" && <Examples ns={L.types} />}
          {L?.family && tab === "ex" && (
            <Ptoseis
              key={L.id}
              id={L.id}
              fam={L.family}
              memory={familyMemory.current}
              onRead={(b) => readStep(p, b)}
              onSolved={(src) => {
                aimSolved(p, src);
                setTab("solved");
                main.current?.scrollIntoView({ behavior: "smooth" });
              }}
              onAsk={(to) => {
                if ("thema" in to) openThema(to.thema);
                setLevel("thema" in to ? "whole" : "src");
                setTab("ask");
                // Ανοίγει το ίδιο σενάριο, αφού πρώτα φανεί η καρτέλα.
                if ("exercise" in to) window.setTimeout(() => showItem(to.exercise), 0);
                main.current?.scrollIntoView({ behavior: "smooth" });
              }}
              onBattle={(src) => {
                const cur = L.maxi!.findIndex((x) => x.main.src === src || x.twin.src === src);
                themaMemory.current[L.id] = openPair(themaMemory.current[L.id], Math.max(cur, 0));
                setTab("battle");
                main.current?.scrollIntoView({ behavior: "smooth" });
              }}
              onHard={() => {
                setLevel("hard");
                setTab("ask");
                main.current?.scrollIntoView({ behavior: "smooth" });
              }}
              onDone={toNext}
            />
          )}
          {L?.maxi && tab === "battle" && <BattleB key={L.id} id={L.id} items={L.maxi} stars={stars[L.id] ?? 0} onStars={(n) => saveStars(L.id, n)} memory={themaMemory.current} onRead={(b) => readStep(p, b)} />}
          {L && !L.maxi && tab === "battle" && <Battle key={L.id} p={L} stars={stars[L.id] ?? 0} onStars={(n) => saveStars(L.id, n)} memory={battleMemory.current} onRead={(b) => readStep(p, b)} />}
          {L?.tools && tab === "tool" && <WhichTool key={L.id} id={L.id} game={L.tools} memory={toolMemory.current} onRead={(b) => readStep(p, b)} doneLabel={L.solved ? "📝 Πάμε στις λυμένες ασκήσεις ▶" : "✏️ Πάμε στις ασκήσεις ▶"} onDone={toNext} />}
          {L?.solved && tab === "solved" && <Lymenes key={L.id} id={L.id} items={L.solved} memory={solvedMemory.current} onRead={(b) => readStep(p, b)} onDone={toNext} />}
          {L && tab === "ask" && <Exercises p={L} level={level} setLevel={setLevel} onRead={(b) => readStep(p, b)} />}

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

          {!(L && (tab === "th" || tab === "diag" || tab === "tool" || tab === "solved" || (tab === "ex" && L.family))) && !(final && tab === "ask") && (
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
