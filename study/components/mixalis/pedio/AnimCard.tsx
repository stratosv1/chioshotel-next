"use client";

import { Children, cloneElement, isValidElement, useEffect, useState, type ReactNode } from "react";
import { M, MBlock } from "@/components/mixalis/varytiko/MathText";
import { StudyMark } from "@/components/mixalis/study/StudyMark";
import { usePlaying, useClock } from "@/components/mixalis/omali/shared";
import { H, W } from "@/components/mixalis/ormi/kit";
import { EC, type ECase } from "./kitE";

/** Όπως το `rich`, αλλά με κανονικά κλάσματα και ρίζες (για τις κάρτες με «Πώς το σκέφτομαι»). */
function math(node: ReactNode): ReactNode {
  if (typeof node === "string") return <M t={node.replace(/_([\p{L}\p{Nd}₀-₉]{2,})/gu, "_{$1}")} />;
  if (Array.isArray(node)) return node.map((n, i) => <span key={i}>{math(n)}</span>);
  if (isValidElement<{ children?: ReactNode }>(node) && node.props.children !== undefined) {
    return cloneElement(node, undefined, Children.map(node.props.children, (c) => math(c)));
  }
  return node;
}

/** Turns "υ_1", "F_μ" or "p_{ολ,πριν}" inside plain text into real subscripts. */
export function rich(node: ReactNode): ReactNode {
  if (typeof node === "string") {
    const out: ReactNode[] = [];
    const re = /_\{([^}]*)\}|_([\p{L}\p{Nd}₀-₉]+)/gu;
    let last = 0;
    let m: RegExpExecArray | null;
    let i = 0;
    while ((m = re.exec(node))) {
      if (m.index > last) out.push(node.slice(last, m.index));
      out.push(<sub key={i++}>{m[1] ?? m[2]}</sub>);
      last = m.index + m[0].length;
    }
    if (!out.length) return node;
    if (last < node.length) out.push(node.slice(last));
    return out;
  }
  if (Array.isArray(node)) return node.map((n, i) => <span key={i}>{rich(n)}</span>);
  if (isValidElement<{ children?: ReactNode }>(node) && node.props.children !== undefined) {
    return cloneElement(node, undefined, Children.map(node.props.children, (c) => rich(c)));
  }
  return node;
}

/** Για ετικέτες που δέχονται μόνο απλό κείμενο: «R_Γ» → «RΓ». */
export const plain = (t: string) => t.replace(/_\{([^}]*)\}|_/g, "$1");

const LEGEND = {
  v: { color: EC.v, label: "ταχύτητα" },
  F: { color: EC.F, label: "δύναμη" },
  E: { color: EC.E, label: "ένταση πεδίου" },
  U: { color: EC.U, label: "δυναμικό / ενέργεια" },
  K: { color: "#e08a1e", label: "κινητική ενέργεια" },
  Ug: { color: "#1f9d55", label: "δυναμική ενέργεια" },
  Q: { color: "#b04a3c", label: "θερμότητα / απώλειες" },
  W: { color: "#6b3fa0", label: "έργο" },
} as const;

const EPS = 0.001;

/** A follow-up question on the same data; the answer stays hidden until asked for. */
function MoreQuestion({ q, a, accent, fmt }: { q: string; a: ReactNode; accent: string; fmt: (node: ReactNode) => ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-black/5 bg-[#fbf8f3] px-4 py-3 text-sm leading-6 sm:px-5">
      <p>
        <span className="font-semibold" style={{ color: accent }}>
          Και ένα ερώτημα ακόμα:{" "}
        </span>
        {fmt(q)}
      </p>
      {open ? (
        <p className="mt-1.5">
          <span className="font-semibold text-[#1f9d55]">Απάντηση: </span>
          {fmt(a)}
        </p>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-1.5 rounded-full border border-[#1f9d55]/40 bg-white px-3.5 py-1 text-sm font-semibold text-[#1f9d55] hover:bg-[#ecf7f0]"
        >
          Δείξε την απάντηση
        </button>
      )}
    </div>
  );
}

export function AnimCard({
  data,
  statement,
  source,
  accent,
  study,
  hint,
}: {
  data: ECase;
  /** Πλήρης εκφώνηση: μπαίνει πρώτη στην κάρτα και αντικαθιστά το «Ζητάμε». */
  statement?: { text: string; parts?: string[] };
  /** Από πού είναι η άσκηση, με μικρά γράμματα κάτω από την εκφώνηση. */
  source?: string;
  accent: string;
  study?: { lesson: string; path: string };
  /** Υπόδειξη πριν από τη λύση. */
  hint?: string;
}) {
  const [showHint, setShowHint] = useState(false);
  const [playing, setPlaying] = usePlaying(!data.think);
  const [slow, setSlow] = useState(false);
  // "step": each phase plays once and waits, so there is time to read. "loop": plays non-stop.
  const [mode, setMode] = useState<"step" | "loop">("step");
  const [stepIdx, setStepIdx] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [showThink, setShowThink] = useState(false);
  const guided = Boolean(data.think);
  const { ref, t, setT } = useClock(playing, slow ? 0.45 : 1);

  const phases = data.phases;
  const last = phases.length - 1;
  const stepEnd = phases[stepIdx].until;

  // In step mode, stop at the end of the current phase.
  useEffect(() => {
    if (mode === "step" && playing && t >= stepEnd - EPS) {
      setPlaying(false);
      setT(stepEnd - EPS);
    }
  }, [mode, playing, t, stepEnd, setPlaying, setT]);

  const tt = mode === "loop" ? t % data.period : Math.min(t, data.period - EPS);
  const phaseIndex = Math.max(0, phases.findIndex((p) => tt < p.until));
  const phase = phases[phaseIndex];
  const waiting = mode === "step" && !playing && t >= stepEnd - 2 * EPS;
  const finished = waiting && stepIdx === last;

  useEffect(() => {
    if (finished && !guided) setShowSolution(true);
  }, [finished, guided]);

  const goTo = (i: number) => {
    const from = i ? phases[i - 1].until : 0;
    setStepIdx(i);
    setT(from + EPS);
    setPlaying(true);
  };

  const primary = () => {
    if (mode === "loop") {
      setPlaying(!playing);
      return;
    }
    if (playing) {
      setPlaying(false);
    } else if (finished) {
      goTo(0);
    } else if (waiting) {
      setStepIdx(stepIdx + 1);
      setPlaying(true);
    } else {
      setPlaying(true);
    }
  };

  const primaryLabel =
    mode === "loop"
      ? playing
        ? "❚❚ Παύση"
        : "▶ Κίνηση"
      : playing
        ? "❚❚ Παύση"
        : finished
          ? "↺ Ξανά από την αρχή"
          : waiting
            ? `Επόμενο βήμα ▶ (${stepIdx + 2}/${phases.length})`
            : guided && t < EPS
              ? "▶ Κίνηση"
              : "▶ Συνέχεια";

  const switchMode = () => {
    if (mode === "step") {
      setMode("loop");
      setPlaying(true);
    } else {
      setMode("step");
      goTo(0);
    }
  };

  const Scene = data.Scene;

  return (
    <article
      id={`k${data.n}`}
      data-study-lesson={study?.lesson}
      data-study-id={study ? `k${data.n}` : undefined}
      ref={ref}
      className="scroll-mt-24 overflow-hidden rounded-3xl border border-black/10 bg-white shadow-sm"
    >
      <header className="flex items-center gap-3 px-4 pt-4 sm:px-5">
        <span
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold text-white"
          style={{ backgroundColor: accent }}
        >
          {data.badge ?? data.n}
        </span>
        <div className="min-w-0">
          {data.kind ? (
            <p className="text-xs font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
              {rich(data.kind)}
            </p>
          ) : null}
          <h3 className="text-lg font-semibold tracking-tight text-[#1c2433]">{rich(data.title)}</h3>
        </div>
      </header>

      {statement ? (
        <section className="mx-4 mt-3 rounded-2xl border-2 bg-white px-4 py-3 text-base leading-7 text-[#1c2433] sm:mx-5" style={{ borderColor: accent }}>
          <h4 className="text-sm font-bold" style={{ color: accent }}>
            Εκφώνηση
          </h4>
          <p className="mt-1"><M t={statement.text} /></p>
          {statement.parts ? (
            <ul className="mt-2 space-y-1.5">
              {statement.parts.map((part) => {
                const [, mark, body] = part.match(/^(\([^)]+\)) ([\s\S]*)$/) ?? [null, "", part];
                return (
                  <li key={part} className="flex gap-2">
                    <span className="shrink-0 font-semibold" style={{ color: accent }}>
                      {mark}
                    </span>
                    <span>
                      <M t={body} />
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : null}
          {guided && source ? <p className="mt-2 text-xs text-[#5b6577]">Πηγή: {source}</p> : null}
          {hint ? (
            <div className="mt-2">
              <button type="button" aria-expanded={showHint} onClick={() => setShowHint(!showHint)} className="min-h-10 rounded-full border border-[#c9822f] bg-white px-4 py-1.5 text-sm font-semibold text-[#8a5417]">
                {showHint ? "Κρύψε την υπόδειξη" : "💡 Υπόδειξη"}
              </button>
              {showHint ? <p className="mt-2 rounded-xl bg-[#fdf3e6] px-3 py-2 text-[15px] leading-6"><M t={hint} /></p> : null}
            </div>
          ) : null}
        </section>
      ) : null}

      {guided ? null : (
        <>
      <p className="mt-2 px-4 text-[15px] leading-6 text-[#3d4452] sm:px-5">
        <span className="font-semibold" style={{ color: accent }}>
          Τι βλέπεις:{" "}
        </span>
        {rich(data.what)}
      </p>

      <dl className="mx-4 mt-3 grid gap-1 rounded-2xl border border-black/10 bg-[#f7f8fb] px-3 py-2 text-sm leading-6 sm:mx-5">
        <div>
          <dt className="inline font-semibold text-[#1c2433]">Δεδομένα: </dt>
          <dd className="inline text-[#3d4452]">{rich(data.given)}</dd>
        </div>
        {statement ? null : (
          <div>
            <dt className="inline font-semibold text-[#1c2433]">Ζητάμε: </dt>
            <dd className="inline text-[#3d4452]">{rich(data.ask)}</dd>
          </div>
        )}
      </dl>
        </>
      )}

      <div className="mt-3 border-y border-black/5 bg-[#fbfaf7]">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block w-full"
          role="img"
          aria-label={`Κινούμενο σχέδιο: ${plain(data.title)}`}
          fontFamily="Inter, 'Segoe UI', Roboto, Arial, sans-serif"
        >
          {Scene({ t: tt })}
        </svg>
      </div>

      {/* phase timeline */}
      <div className="px-4 pt-3 sm:px-5">
        <div className="flex gap-1">
          {phases.map((p, i) => {
            const from = i ? phases[i - 1].until : 0;
            const share = (p.until - from) / data.period;
            const fill = i < phaseIndex ? 1 : i === phaseIndex ? Math.min(1, (tt - from) / (p.until - from)) : 0;
            return (
              <button
                type="button"
                key={p.label}
                onClick={() => goTo(i)}
                className="group min-w-0 text-left"
                style={{ flexGrow: share, flexBasis: 0, minWidth: "3.2rem" }}
                title={`Πήγαινε στο βήμα: ${plain(p.label)}`}
              >
                <span className="block h-1.5 overflow-hidden rounded-full bg-black/10">
                  <span className="block h-full rounded-full" style={{ width: `${fill * 100}%`, backgroundColor: accent }} />
                </span>
                <span
                  className={`mt-1 block break-words text-[11px] font-semibold leading-tight ${
                    i === phaseIndex ? "text-[#1c2433]" : "text-[#9aa3b2] group-hover:text-[#5b6577]"
                  }`}
                >
                  {i + 1}. {rich(p.label)}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 min-h-[4.5rem] text-[15px] leading-6 text-[#2c2825]" aria-live="polite">
          {rich(phase.say)}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 px-4 pb-3 sm:px-5">
        <button
          type="button"
          onClick={primary}
          className="rounded-full px-4 py-1.5 text-sm font-semibold text-white shadow-sm"
          style={{ backgroundColor: accent }}
        >
          {primaryLabel}
        </button>
        <button
          type="button"
          onClick={() => setSlow(!slow)}
          aria-pressed={slow}
          className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${
            slow ? "bg-[#2c2825] text-white" : "border border-black/10 bg-white text-[#4d4138] hover:bg-[#f3efe8]"
          }`}
        >
          🐢 Αργά
        </button>
        <button
          type="button"
          onClick={switchMode}
          className="rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-sm font-semibold text-[#4d4138] hover:bg-[#f3efe8]"
          title={mode === "step" ? "Να παίζει συνέχεια, χωρίς στάσεις" : "Να σταματά μετά από κάθε βήμα"}
        >
          {mode === "step" ? "∞ Συνεχόμενα" : "⏯ Βήμα-βήμα"}
        </button>
        {data.legend ? (
          <span className="ml-auto flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#5b6577]">
            {data.legend.map((k) => (
              <span key={k} className="inline-flex items-center gap-1">
                <span className="inline-block h-[3px] w-4 rounded" style={{ backgroundColor: LEGEND[k].color }} />
                {LEGEND[k].label}
              </span>
            ))}
          </span>
        ) : null}
      </div>

      {data.think ? (
        <div className="border-t border-black/5 px-4 py-3 sm:px-5">
          {showThink ? (
            <div className="space-y-3 text-base leading-7 text-[#2c2825]">
              <h4 className="font-semibold" style={{ color: accent }}>
                Πώς το σκέφτομαι
              </h4>
              {data.think.map((para) => (
                <p key={para}>{math(para)}</p>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3 text-sm leading-6">
              <p className="text-[#5b6577]">Δεν ξέρεις από πού να ξεκινήσεις; Διάβασε πρώτα τη σκέψη και μετά δοκίμασε μόνος σου τις πράξεις.</p>
              <button
                type="button"
                onClick={() => setShowThink(true)}
                className="rounded-full border bg-white px-3.5 py-1 text-sm font-semibold hover:bg-[#f3efe8]"
                style={{ borderColor: accent, color: accent }}
              >
                Πώς το σκέφτομαι
              </button>
            </div>
          )}
        </div>
      ) : null}

      <div className="border-t border-black/5 bg-[#fbf8f3] px-4 py-3 text-sm leading-6 sm:px-5">
        {showSolution ? (
          <div className="space-y-3">
            {data.calc?.map((part) => (
              <section key={part.t} className="text-base leading-7 text-[#2c2825]">
                <h4 className="font-semibold text-[#1f9d55]">{rich(part.t)}</h4>
                {part.rows.map((row, i) =>
                  "f" in row ? (
                    <div key={i} className="my-2 overflow-x-auto pl-3 text-lg text-[#1c2433]">
                      <MBlock t={row.f} />
                    </div>
                  ) : (
                    <p key={i} className="mt-1">
                      <M t={row.p} />
                    </p>
                  ),
                )}
              </section>
            ))}
            {data.steps ? (
              <ol className="space-y-2">
                {data.steps.map((step, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full text-[11px] font-bold text-white" style={{ backgroundColor: "#1f9d55" }}>
                      {i + 1}
                    </span>
                    <span>
                      <span className="font-semibold text-[#1c2433]">{rich(step.t)}. </span>
                      {rich(step.b)}
                    </span>
                  </li>
                ))}
              </ol>
            ) : null}
            <p className={data.steps || data.calc ? "rounded-xl border bg-white px-3 py-2" : undefined} style={data.steps || data.calc ? { borderColor: "rgba(31, 157, 85, 0.3)" } : undefined}>
              <span className="font-semibold text-[#1f9d55]">{data.steps || data.calc ? "Στο γραπτό σου: " : "Γράφεις: "}</span>
              {guided ? math(data.solve) : rich(data.solve)}
            </p>
            {data.trap ? (
              <p className="text-[#7a2c22]">
                <span className="font-semibold">Προσοχή: </span>
                {guided ? math(data.trap) : rich(data.trap)}
              </p>
            ) : null}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-[#5b6577]">{guided ? "Όταν τελειώσεις, σύγκρινε με τους τύπους και τις πράξεις." : "Προσπάθησε πρώτα να το λύσεις με τα δεδομένα. Η λύση ανοίγει και μόνη της στο τέλος."}</p>
            <button
              type="button"
              onClick={() => setShowSolution(true)}
              className="rounded-full border border-[#1f9d55]/40 bg-white px-3.5 py-1 text-sm font-semibold text-[#1f9d55] hover:bg-[#ecf7f0]"
            >
              Δείξε τη λύση
            </button>
          </div>
        )}
      </div>
      {data.more?.map((m, i) => <MoreQuestion key={i} q={m.q} a={m.a} accent={accent} fmt={guided ? math : rich} />)}
      {study ? (
        <StudyMark lesson={study.lesson} id={`k${data.n}`} title={`${data.badge ?? data.n}. ${plain(data.title)}`} path={study.path} className="border-t border-black/5 px-4 py-3 sm:px-5" />
      ) : null}
    </article>
  );
}
