"use client";

// «Ολόκληρα Θέματα Δ»: ο μαθητής διαβάζει, κάνει σχέδιο, λύνει στο τετράδιο και γράφει το αποτέλεσμα.
// Η βοήθεια έρχεται μόνο αν τη ζητήσει, σε τρία σκαλιά: μια ερώτηση, ο νόμος και γιατί, οι πράξεις μία μία.
import { Fragment, useRef, useState, type ReactNode } from "react";
import { parseAnswer } from "@/components/mixalis/omali/Exercises";
import { MBlock } from "../MathText";
import { Reveal, WrongThought } from "../Reveal";
import { readOf } from "./family";
import { Label, Rich as RichText } from "./Lymenes";
import { OrbitFigure } from "./OrbitFig";
import { PullFigure } from "./PullVis";
import type { Part, Plan, ThemaD as Thema, ThemaFig } from "./themata4";

type PartState = {
  /** Ό,τι έγραψε: αριθμός και δύναμη του 10. */
  m: string;
  e: string;
  /** Τι έλεγξε τελευταία. null = δεν διαβάζεται. */
  last?: number | null;
  ok?: boolean;
  /** Ως ποιο σκαλί βοήθειας έφτασε, και ποιο βλέπει τώρα. */
  help: number;
  view: number;
  /** Πόση βοήθεια είχε πάρει όταν το έλυσε. */
  used?: number;
};
/** at: η οθόνη. plan: για κάθε γραμμή του σχεδίου, οι επιλογές με τη σειρά που έγιναν. */
type State = { at: number; plan: Record<string, number[]>; parts: Record<string, PartState> };
const START: State = { at: 0, plan: {}, parts: {} };
const NEW: PartState = { m: "", e: "", help: 0, view: 0 };
const KEY = "varytiko-themata-d-v1";
const NOW = "varytiko-themata-d-now";
/** Στα σχήματα έλξης και τροχιάς: on = γραμμή του πρώτου σχεδίου, ή PART + ερώτημα. */
export const PART = 100;
const HELP = ["Ερώτηση", "Νόμος", "Πράξεις"];

/** Μικρές σχέσεις μέσα στο κείμενο δεν σπάνε σε δύο γραμμές. */
const Rich = ({ t }: { t: string }) => <RichText t={t.replace(/ ([=+]) /g, "\u00a0$1\u00a0")} />;

function load(): Record<string, State> {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

/** Ποιο θέμα είναι ανοιχτό: το θυμάται όταν πάει στη θεωρία και γυρίσει, και όταν ξαναμπεί άλλη μέρα. */
let now: string | null = null;
export function openThema(src: string) {
  now = src;
  try {
    window.localStorage.setItem(NOW, src);
  } catch {
    // ιδιωτική περιήγηση
  }
}
function lastThema(items: Thema[]): number {
  try {
    now ??= window.localStorage.getItem(NOW);
  } catch {
    // ιδιωτική περιήγηση
  }
  return Math.max(0, items.findIndex((t) => t.src === now));
}

const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= Math.abs(b) * tol;

/** Σωστό, ή η σκέψη που οδηγεί συνήθως σε αυτό το λάθος. */
function judge(p: Part, v: number): { think: string; why: string; guess?: boolean } | "ok" {
  const tol = p.tol ?? 0.015;
  const size = Math.abs(v);
  const root = p.form?.[0].includes("√(");
  if (near(v, p.value, tol)) return "ok";
  if (near(-v, p.value, tol)) {
    if (p.sign) return { think: "Ο αριθμός είναι σωστός, το πρόσημο όχι.", why: p.sign };
    // Χωρίς form ζητάω μέτρο: το μείον δείχνει μόνο ποια φορά πήρε θετική.
    if (!p.form || p.way) return "ok";
    return { think: "Ο αριθμός είναι σωστός, το μείον όχι.", why: root ? `Μέσα στη ρίζα δεν μπαίνει αρνητικός αριθμός. ${p.form![0].includes("υ") ? "Κοίτα τα πρόσημα της δυναμικής ενέργειας." : "Εδώ προσθέτεις τετράγωνα, και αυτά είναι θετικά."}` : "Αυτό το μέγεθος βγαίνει θετικό." };
  }
  if (root && near(v ** 2, p.value, tol)) return { think: "Έβγαλες και τη ρίζα.", why: "Εδώ γράφεις μόνο τον αριθμό που μένει μέσα στη ρίζα." };
  if (p.unit === "m/s" && near(size * 1000, p.value, tol)) return { think: "Το έγραψες σε km/s.", why: "Το ζητάω σε m/s. 1 km/s = 10³ m/s." };
  if (p.unit === "m/s" && near(v, p.value ** 2, 2 * tol)) return { think: "Αυτό είναι το υ², όχι το υ.", why: "Λείπει η ρίζα στο τέλος." };
  const hit = p.traps.map((t) => ({ t, d: t.v ? Math.abs(size - Math.abs(t.v)) / Math.abs(t.v) : size ? 1 : 0 })).sort((a, b) => a.d - b.d)[0];
  if (hit && hit.d < 0.013) return { ...hit.t, guess: true };
  const pow = Math.log10(size / Math.abs(p.value));
  if (!p.form && size > 0 && Math.abs(pow - Math.round(pow)) < 0.007) return { think: "Τα ψηφία είναι σωστά, η δύναμη του 10 όχι.", why: "Κοίτα τις μονάδες (cm και km σε m, τόνοι σε κιλά) και τους εκθέτες." };
  return { think: "Δεν βγαίνει αυτό, και δεν αναγνωρίζω από πού προέκυψε.", why: `Έλεγξε με τη σειρά: ${p.look}.` };
}

/** Κείμενο με [[λέξεις]] που φωτίζονται μόνο όταν χρειάζεται. first = ο αριθμός της πρώτης λέξης. */
function Words({ t, first, lit }: { t: string; first: number; lit: number[] }) {
  return t.split(/\[\[(.*?)\]\]/).map((x, k) =>
    k % 2 && lit.includes(first + (k - 1) / 2) ? (
      <mark key={k} className="rounded bg-[#ffd43b] px-1 font-semibold text-inherit">
        <Rich t={x} />
      </mark>
    ) : (
      <Rich key={k} t={x} />
    ),
  );
}
/** Το τελευταίο ερώτημα της εκφώνησης: «Δ4», ακόμα κι όταν το έχουμε χωρίσει σε Δ4α και Δ4β. */
const lastAsk = (x: Thema) => ((p) => p.label ?? p.n)(x.parts.filter((p) => p.of === undefined).at(-1)!);
const plain = (t: string) => t.replace(/\[\[|\]\]/g, "");
const count = (t: string) => t.split("[[").length - 1;

const INK = { fontSize: 15, fill: "#2c2825" } as const;
/** Πόσο πιάνει περίπου ένα κείμενο στο σχήμα. Οι δείκτες (_Γ) είναι πιο μικροί. */
const wide = (t: string) => 7.9 * t.replace(/_/g, "").length;

/** Όνομα δίπλα σε μια γραμμή: δεξιά της, αλλιώς αριστερά, αλλιώς πάνω της με φόντο. */
function Beside({ t, from, to, y, color, bold }: { t: string; from: number; to: number; y: number; color: string; bold?: boolean }) {
  const [a, b] = [Math.min(from, to), Math.max(from, to)];
  const w = wide(t);
  const [x, anchor] = b + 9 + w < 536 ? ([b + 9, "start"] as const) : a - 9 - w > 4 ? ([a - 9, "end"] as const) : ([(a + b) / 2, "middle"] as const);
  return (
    <text x={x} y={y + 5} textAnchor={anchor} {...INK} fill={color} fontWeight={bold ? "600" : undefined} {...(anchor === "middle" ? { stroke: "#ffffff", strokeWidth: 7, paintOrder: "stroke" } : {})}>
      <Label t={t} />
    </text>
  );
}

/** Ο άξονας από το κέντρο της Γης. Γεμίζει με ό,τι έχει βρει ο μαθητής. */
function Figure({ fig, seen, done, ghost }: { fig: ThemaFig; seen: (p: ThemaFig["points"][number]) => boolean; done: (part: number) => boolean; ghost?: number | null }) {
  const unit = fig.unit ?? 90;
  const X = (r: number) => (r === Infinity ? 505 : 44 + unit * r);
  /** Κείμενο κεντραρισμένο σε μια θέση, χωρίς να βγαίνει από το σχήμα. */
  const mid = (r: number, t: string) => Math.max(6 + wide(t) / 2, Math.min(534 - wide(t) / 2, X(r)));
  return (
    <svg viewBox="0 0 540 214" className="w-full" role="img" aria-label="Η Γη και οι θέσεις των σωμάτων, με αποστάσεις από το κέντρο">
      <circle cx="44" cy="78" r={unit} fill="#dbe8f7" stroke="#8fb2e3" strokeWidth="2" />
      <circle cx="44" cy="78" r="3.5" fill="#24487f" />
      <text x="14" y="98" {...INK} fill="#24487f">
        κέντρο
      </text>
      <path d="M44 78H530" stroke="#b9b1a8" strokeWidth="1.5" strokeDasharray="5 5" />
      {fig.points.map((p, k) => {
        if (!seen(p)) return null;
        const y = 116 + k * 22;
        const v = p.v.filter((x) => x.after === "start" || done(x.after));
        const far = p.r === Infinity;
        return (
          <g key={p.name}>
            <circle cx={X(p.r)} cy="78" r="7" fill={p.r === 1 ? "#1f8a70" : "#c2551f"} />
            {v.map((x, i) => (
              <text key={x.text} x={mid(p.r, x.text)} y={58 - 20 * (v.length - 1 - i + (x.lift ?? 0))} textAnchor="middle" {...INK} fontWeight="600">
                <Label t={x.text} />
              </text>
            ))}
            {far ? (
              <text x={mid(p.r, p.name)} y={v.length ? 38 : 58} textAnchor="middle" {...INK} fill="#24487f">
                {p.name}
              </text>
            ) : (
              <>
                <path d={`M44 ${y}H${X(p.r)}M44 ${y - 5}v10M${X(p.r)} ${y - 5}v10`} stroke="#2f6bd8" strokeWidth="2" fill="none" />
                <Beside t={`${p.name}: r = ${p.dim}`} from={44} to={X(p.r)} y={y} color="#24487f" />
              </>
            )}
          </g>
        );
      })}
      {fig.lanes.map((l, k) => {
        if (!done(l.after)) return null;
        const y = 184 + k * 21;
        const to = l.to === Infinity ? 530 : X(l.to);
        const dir = to > X(l.from) ? 1 : -1;
        return (
          <g key={l.text}>
            <path d={`M${X(l.from)} ${y}H${to - 3 * dir}M${to - 12 * dir} ${y - 6}l${9 * dir} 6 ${-9 * dir} 6`} stroke={l.color} strokeWidth="3" fill="none" />
            <Beside t={l.text} from={X(l.from)} to={to} y={y} color={l.color} bold />
          </g>
        );
      })}
      {typeof ghost === "number" ? (
        <g>
          <circle cx={X(ghost)} cy="78" r="8" fill="none" stroke="#d9342b" strokeWidth="3" strokeDasharray="4 3" />
          <text x={mid(ghost, "εδώ το έβαλες")} y="17" textAnchor="middle" {...INK} fill="#7c1d17" fontWeight="600">
            εδώ το έβαλες
          </text>
        </g>
      ) : null}
    </svg>
  );
}

const Box = ({ tone, children }: { tone: "good" | "bad" | "hint" | "note"; children: ReactNode }) => (
  <div className={`rounded-2xl px-4 py-2.5 ${{ good: "bg-[#e9f6f1] text-[#155c4b]", bad: "bg-[#fcecea] text-[#7c1d17]", hint: "bg-[#fdf3e6] text-[#6b4212]", note: "bg-[#eef3fc] text-[#24487f]" }[tone]}`}>{children}</div>
);

/** Το σχέδιο: μία γραμμή τη φορά. Η επόμενη ανοίγει όταν βρεθεί η προηγούμενη. */
function PlanScreen({ plan, k, tries, onPick }: { plan: Plan; k: number; tries: Record<string, number[]>; onPick: (row: number, opt: number) => void }) {
  const got = plan.rows.map((r, i) => (tries[`${k}-${i}`] ?? []).includes(r.ok));
  const now = got.indexOf(false);
  return (
    <>
      <p className="text-[18px] font-bold leading-7">
        <Rich t={plan.q} />
      </p>
      <p className="mt-1 text-[#5c534c]">
        <Rich t={plan.tip} />
      </p>
      <ol className="mt-3 space-y-2">
        {plan.rows.map((r, i) => {
          if (now >= 0 && i > now) return null;
          const t = tries[`${k}-${i}`] ?? [];
          const bad = t.at(-1);
          return got[i] ? (
            <li key={r.label} className="rounded-2xl bg-[#e9f6f1] px-4 py-2 leading-6 text-[#155c4b]">
              <p>
                ✓ <Rich t={r.label} />: <b><Rich t={plan.opts[r.ok]} /></b>
              </p>
              <p className="text-[15px]">
                <Rich t={r.why} />
              </p>
            </li>
          ) : (
            <li key={r.label} className="rounded-2xl border-2 border-black/10 px-4 py-2.5">
              <p className="font-semibold">
                <Rich t={r.label} />
              </p>
              <div role="group" aria-label={r.label} className="mt-1.5 flex flex-wrap gap-2">
                {plan.opts.map((o, n) => (
                  <button key={o} type="button" disabled={t.includes(n)} onClick={() => onPick(i, n)} className={`min-h-10 rounded-full border-2 px-4 py-1 ${t.includes(n) ? "border-[#d9342b]/40 bg-[#fcecea] text-[#7c1d17] line-through" : "border-black/15 bg-white hover:border-[#c9822f]"}`}>
                    <Rich t={o} />
                  </button>
                ))}
              </div>
              {bad !== undefined ? (
                <p className="mt-2 rounded-xl bg-[#fcecea] px-3 py-1.5 leading-6 text-[#7c1d17]" aria-live="polite">
                  <b>Όχι αυτό. </b>
                  <Rich t={r.no[bad]} />
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
      {now < 0 ? <p className="mt-3 font-semibold text-[#155c4b]">Γράψ’ το και στο τετράδιο. Μετά πάμε παρακάτω.</p> : null}
    </>
  );
}

/** Ένα ερώτημα: λύνει στο τετράδιο, γράφει το αποτέλεσμα, και παίρνει βοήθεια μόνο αν τη ζητήσει. */
function PartScreen({ p, s, set, keys, onRead }: { p: Part; s: PartState; set: (n: Partial<PartState>) => void; keys: string; onRead: (beat: number) => void }) {
  const res = typeof s.last === "number" ? judge(p, s.last) : null;
  const read = p.read ?? (p.beat === undefined ? undefined : readOf({ beat: p.beat }));
  /** Ό,τι ανοίγει να μη μένει κρυμμένο κάτω από τα κουμπιά Πίσω και Επόμενο. */
  const box = useRef<HTMLDivElement>(null);
  const show = () =>
    setTimeout(() => {
      if (box.current && box.current.getBoundingClientRect().bottom > window.innerHeight - 90) box.current.scrollIntoView({ block: "end", behavior: "smooth" });
    }, 30);
  /** Μετά τον έλεγχο φαίνεται πάντα η απάντηση, ακόμα κι όταν από κάτω είναι ανοιχτές οι πράξεις. */
  const answer = useRef<HTMLDivElement>(null);
  const check = () => {
    const m = parseAnswer(s.m);
    const e = !p.form && s.e.trim() ? Number(s.e.trim().replace("−", "-")) : 0;
    const v = m === null || !Number.isInteger(e) ? null : m * 10 ** e;
    const ok = v !== null && judge(p, v) === "ok";
    set({ last: v, ...(ok && !s.ok ? { ok, used: s.help } : {}) });
    setTimeout(() => answer.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 30);
  };
  const input = "rounded-xl border-2 border-black/20 bg-white px-3 text-center font-semibold outline-none focus:border-[#c9822f]";
  return (
    <>
      <p className="text-sm font-semibold text-[#857261]">
        Ερώτημα {p.n}
        {p.pts ? ` · ${p.pts} μονάδες` : ""}
      </p>
      <p className="mt-1 text-[17px] font-bold leading-7">
        <Rich t={p.full ?? plain(p.ask)} />
      </p>
      <p className="mt-2">Λύσε το στο τετράδιο. Μετά γράψε εδώ το αποτέλεσμα.</p>
      <form
        className="mt-2 flex flex-wrap items-center gap-2 text-[18px]"
        onSubmit={(ev) => {
          ev.preventDefault();
          check();
        }}
      >
        <b>
          <Rich t={p.form?.[0] ?? `${p.sym} =`} />
        </b>
        <input value={s.m} onChange={(ev) => set({ m: ev.target.value, last: undefined })} aria-label="Αριθμός" autoComplete="off" className={`h-11 w-28 ${input}`} />
        {p.form ? (
          <b>
            <Rich t={p.form[1]} />
          </b>
        ) : (
          <>
            <span className="flex items-start">
              <b className="pt-2">· 10</b>
              <input value={s.e} onChange={(ev) => set({ e: ev.target.value, last: undefined })} aria-label="Δύναμη του 10" autoComplete="off" className={`-mt-1 ml-0.5 h-8 w-14 text-[15px] ${input}`} />
            </span>
            <b>{p.unit}</b>
          </>
        )}
        <button type="submit" disabled={!s.m.trim()} className="ml-1 min-h-11 rounded-2xl bg-[#2c2825] px-5 py-2 text-[16px] font-semibold text-white disabled:opacity-40">
          Έλεγχος
        </button>
      </form>
      <p className="mt-1 text-sm text-[#5c534c]">
        <Rich t={`${p.sym} = ${p.means}. ${p.form ? "Συμπλήρωσε μόνο τον αριθμό που λείπει. Μπορείς να γράψεις και κλάσμα, π.χ. 7/2." : "Χωρίς δύναμη του 10, άφησε το μικρό κουτί άδειο."}`} />
      </p>

      <div ref={box} className="mt-3 scroll-mb-24 space-y-2" aria-live="polite">
        <div ref={answer} className="scroll-mb-24 scroll-mt-4 empty:hidden">
          {s.last === null ? <Box tone="bad">Δεν το διαβάζω. Γράψε μόνο αριθμό, για παράδειγμα 2,5{p.form ? " ή 7/2" : " και στο μικρό κουτί 4"}.</Box> : null}
          {res === "ok" ? (
            <Box tone="good">
              <b>
                Σωστά: <Rich t={p.show} />.{" "}
              </b>
              <Rich t={p.good} />
            </Box>
          ) : res ? (
            <Box tone="bad">
              <b>Όχι ακόμα. {res.guess ? "Μήπως έγινε αυτό; " : ""}</b>
              <Rich t={`${res.think} ${res.why}`} />
            </Box>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="font-semibold">💡 Βοήθεια:</span>
          {HELP.map((name, k) => (
            <button
              key={name}
              type="button"
              disabled={k > s.help && !s.ok}
              aria-pressed={s.view === k + 1}
              onClick={() => {
                set({ help: Math.max(s.help, k + 1), view: s.view === k + 1 ? 0 : k + 1 });
                show();
              }}
              className={`min-h-10 rounded-full border-2 px-3.5 py-1 text-[15px] font-semibold disabled:opacity-35 ${s.view === k + 1 ? "border-[#c9822f] bg-[#c9822f] text-white" : "border-[#c9822f] bg-white text-[#8a5417]"}`}
            >
              {k + 1}. {name}
            </button>
          ))}
        </div>
        {s.view === 1 ? (
          <Box tone="hint">
            <Rich t={p.help.ask} />
            <span className="block text-sm">Κοίτα τις κίτρινες λέξεις στην εκφώνηση.</span>
          </Box>
        ) : null}
        {s.view === 2 ? (
          <>
            <Box tone="good">
              <p>
                <b>Νόμος: </b>
                <Rich t={p.help.law} />
              </p>
              <p className="mt-1">
                <b>Γιατί αυτός: </b>
                <Rich t={p.help.why} />
              </p>
            </Box>
            <WrongThought w={p.help.wrong} />
          </>
        ) : null}
        {s.view === 3 ? (
          <div className="rounded-2xl bg-[#f6f2ec] px-4 py-3" onClick={show}>
            <Reveal
              key={p.n}
              items={p.help.steps.map(([why, f]) => (
                <Fragment key={f}>
                  <Rich t={why} />
                  <span className="block py-0.5 text-center">
                    <MBlock t={f} />
                  </span>
                </Fragment>
              ))}
            />
            <p className="mt-2 text-sm text-[#5c534c]">
              <Rich t={keys} />
            </p>
          </div>
        ) : null}
        {s.view >= 2 && read ? (
          <button type="button" onClick={() => onRead(read[0])} className="min-h-9 text-sm font-semibold text-[#8a5417] underline underline-offset-2">
            📖 Θεωρία: Βήμα {read[1]}
          </button>
        ) : null}
      </div>
    </>
  );
}

function One({ x, st, save, onRead, onNext }: { x: Thema; st: State; save: (n: State) => void; onRead: (beat: number) => void; onNext?: () => void }) {
  const top = useRef<HTMLDivElement>(null);
  const first = x.plans.length + 1;
  const last = first + x.parts.length;
  const at = Math.min(st.at, last);
  const planOk = (k: number, i: number) => (st.plan[`${k}-${i}`] ?? []).includes(x.plans[k].rows[i].ok);
  const part = (k: number) => st.parts[x.parts[k].n] ?? NEW;
  /** Στα σχήματα έλξης και τροχιάς: φαίνεται ό,τι έχει βρεθεί. */
  const has = (on: number) => at >= last || (on < PART ? planOk(0, on) : !!part(on - PART).ok);
  const closed = x.parts.filter((_, k) => !part(k).ok && part(k).help < 3);
  const go = (n: number) => {
    save({ ...st, at: n });
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: "start" });
  };
  const names = ["Διάβασε", ...x.plans.map((p) => p.name), ...x.parts.map((p) => p.n), "Όλη η λύση"];
  const isDone = (k: number) => (k === 0 ? at > 0 : k < first ? x.plans[k - 1].rows.every((_, i) => planOk(k - 1, i)) : k < last ? !!part(k - first).ok : false);

  // Ποιες λέξεις φωτίζονται: της γραμμής του σχεδίου που μόλις απαντήθηκε, ή της βοήθειας που είναι ανοιχτή.
  const plan = at > 0 && at < first ? x.plans[at - 1] : null;
  const cur = at >= first && at < last ? at - first : -1;
  let lit: number[] = [];
  let ghost: number | null | undefined;
  if (plan) {
    const row = plan.rows.findIndex((_, i) => !planOk(at - 1, i));
    const tried = row < 0 ? undefined : st.plan[`${at - 1}-${row}`]?.at(-1);
    const show = row < 0 ? plan.rows.length - 1 : tried === undefined ? row - 1 : row;
    lit = plan.rows[show]?.words ?? [];
    if (plan.r && tried !== undefined) ghost = plan.r[tried];
  } else if (cur >= 0 && part(cur).view > 0) lit = x.parts[cur].help.words;

  let mark = 0;
  const alone = x.parts.filter((_, k) => part(k).ok && !part(k).used).length;
  const helped = x.parts.filter((_, k) => part(k).ok && part(k).used).length;
  const end = at === last;

  return (
    <div ref={top} className="scroll-mt-4">
      <ol className="mb-3 flex flex-wrap gap-1.5 text-[14px] font-semibold" aria-label="Τα βήματα του θέματος">
        {names.map((name, k) => (
          <li key={name}>
            <button
              type="button"
              aria-current={k === at ? "step" : undefined}
              disabled={k === last && closed.length > 0}
              onClick={() => go(k)}
              className={`min-h-9 rounded-full px-3 py-1 disabled:opacity-45 ${k === at ? "bg-[#c2551f] text-white" : isDone(k) ? "bg-[#e9f6f1] text-[#155c4b]" : "bg-black/5 text-[#5c534c]"}`}
            >
              {isDone(k) && k !== at ? "✓ " : ""}
              {name}
            </button>
          </li>
        ))}
      </ol>
      <div className="items-start gap-8 lg:grid lg:grid-cols-2">
        <div>
          {at > 0 ? (
            <div className="mb-2">
              {"pull" in x.fig ? (
                <PullFigure fig={x.fig} seen={has} ghost={ghost} />
              ) : "orbit" in x.fig ? (
                <OrbitFigure fig={x.fig} seen={has} ghost={ghost} />
              ) : (
              <Figure fig={x.fig} seen={(p) => end || ((p.row === undefined || planOk(0, p.row)) && (p.part === undefined || !!part(p.part).ok))} done={(k) => end || !!part(k).ok} ghost={ghost} />
              )}
              <p className="text-xs text-[#5b6577]">Γεμίζει με ό,τι βρίσκεις. Δεν είναι σε κλίμακα.</p>
            </div>
          ) : null}
          <p className="text-xs font-semibold text-[#857261]">
            Πηγή: {x.where ?? `${x.src} · ${x.parts.reduce((a, p) => a + (p.pts ?? 0), 0)} μονάδες · Δ1 έως ${lastAsk(x)} = ερωτήματα 4.1 έως 4.${lastAsk(x).slice(1)}`}
          </p>
          <div className={`mt-1 space-y-1.5 ${at ? "text-[15px] leading-6" : "text-[17px] leading-7"}`}>
            {x.body.map((b, k) => {
              const t = typeof b === "number" ? x.parts[b].ask : b;
              const from = mark;
              mark += count(t);
              const text = <Words t={t} first={from} lit={lit} />;
              // Τα κλάσματα κληρονομούν την εσοχή της παραγράφου: μέσα τους τη μηδενίζω.
              const hang = "rounded-lg -indent-7 [&_*]:indent-0";
              return typeof b === "number" ? (
                <p key={k} className={`${hang} ${x.parts[b].label?.startsWith("i") ? "pl-15" : "pl-9"} ${cur === b || x.parts[cur]?.of === b ? "bg-[#fff6d6]" : ""}`}>
                  <b>
                    {x.parts[b].label ?? x.parts[b].n}
                    {x.where ? ")" : "."}{" "}
                  </b>
                  {text} {x.parts[b].pts ? <span className="whitespace-nowrap text-[0.85em] text-[#857261]">({x.parts[b].pts} μονάδες)</span> : null}
                </p>
              ) : /^[α-ω]\) /.test(b) ? (
                <p key={k} className={`${hang} pl-9`}>
                  <b>{b.slice(0, 2)} </b>
                  <Words t={b.slice(3)} first={from} lit={lit} />
                </p>
              ) : (
                <p key={k}>{text}</p>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex flex-col text-[16px] leading-7 lg:mt-0 lg:min-h-[430px]">
          {at === 0 ? (
            <>
              <p className="text-[18px] font-bold leading-7">Διάβασέ το ολόκληρο, χωρίς καμία πράξη.</p>
              {x.note ? (
                <div className="mt-2">
                  <Box tone="hint">
                    <Rich t={x.note} />
                  </Box>
                </div>
              ) : null}
              <p className="mt-2">Πάρε τετράδιο και βρες τρία πράγματα:</p>
              <ol className="mt-1 list-decimal space-y-1 pl-6">
                {("pull" in x.fig ? ["Ποιες μάζες τραβάνε;", "Ποιο σημείο ή σώμα κοιτάει κάθε ερώτημα;", "Τι ζητάει: δύναμη, ένταση, μάζα ή θέση;"] : "orbit" in x.fig ? ["Ποιο σώμα είναι στο κέντρο και ποιο γυρίζει;", "Μένει στον ίδιο κύκλο, ή αλλάζει κάτι;", "Τι ζητάει κάθε ερώτημα: ταχύτητα, χρόνο, μάζα ή ενέργεια;"] : ["Πόσα σώματα έχει η ιστορία;", "Σε ποια σημεία του δρόμου αλλάζει κάτι;", "Τι ζητάει κάθε ερώτημα, και για ποιο σώμα;"]).map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ol>
              <div className="mt-4">
                <Box tone="note">
                  <p className="font-bold">Πώς δουλεύουμε εδώ</p>
                  <p>Πρώτα κάνεις σχέδιο: {x.plans.map((p) => p.name.toLowerCase()).join(", ")}. Μετά λύνεις κάθε ερώτημα στο τετράδιο και γράφεις το αποτέλεσμα. Αν κολλήσεις, ζητάς βοήθεια. Στο τέλος βλέπεις όλη τη λύση.</p>
                </Box>
              </div>
            </>
          ) : null}
          {plan ? <PlanScreen plan={plan} k={at - 1} tries={st.plan} onPick={(row, o) => save({ ...st, plan: { ...st.plan, [`${at - 1}-${row}`]: [...(st.plan[`${at - 1}-${row}`] ?? []), o] } })} /> : null}
          {cur >= 0 ? <PartScreen key={x.parts[cur].n} p={x.parts[cur]} s={part(cur)} set={(n) => save({ ...st, parts: { ...st.parts, [x.parts[cur].n]: { ...part(cur), ...n } } })} keys={x.keys} onRead={onRead} /> : null}
          {end ? (
            <div aria-live="polite">
              <p className="text-[18px] font-bold leading-7">Τελείωσες ολόκληρο το θέμα.</p>
              <p className="mt-1">
                Χωρίς βοήθεια: <b>{alone} από τα {x.parts.length} αποτελέσματα</b>. Με βοήθεια: <b>{helped}</b>.{x.parts.length - alone - helped ? ` Τα είδες λυμένα: ${x.parts.length - alone - helped}.` : ""}
              </p>
              <div className="mt-3 space-y-2">
                <Box tone="good">
                  <b>Τι κρατάω για το επόμενο θέμα: </b>
                  <Rich t={x.tell} />
                </Box>
                <Box tone="note">
                  <p className="font-bold">Άνοιξε το τετράδιό σου και σύγκρινε με τη λύση από κάτω</p>
                  <ul className="list-disc pl-5">
                    <li>Έγραψες σε κάθε ερώτημα ποιον νόμο βάζεις και γιατί ισχύει;</li>
                    {"pull" in x.fig ? <li>Έκανες σχήμα, με ένα βέλος για κάθε έλξη;</li> : null}
                    {x.parts.some((p) => p.form && !/(^|\s)(J|km|%|· U|s|h|kg|m\/s|rad\/s|N\/kg|J\/kg|ημέρες|°)$|^$/.test(p.form[1])) ? (
                      <>
                        {"pull" in x.fig ? null : (
                          <li>
                            <Rich t="Αντικατέστησες παντού το G·M_Γ με g₀·R_Γ²;" />
                          </li>
                        )}
                        <li>Στο αποτέλεσμα έμειναν μόνο γράμματα που δίνει η εκφώνηση;</li>
                      </>
                    ) : (
                      <>
                        <li>Έγραψες πρώτα τη σχέση με σύμβολα και μετά τους αριθμούς;</li>
                        <li>Έβαλες μονάδες σε κάθε αποτέλεσμα;</li>
                      </>
                    )}
                  </ul>
                </Box>
                {x.official ? (
                  <p className="text-sm leading-6 text-[#5c534c]">
                    <Rich t={x.official} />
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className="mt-auto flex flex-wrap items-center gap-2 bg-white/90 py-3 backdrop-blur-sm lg:sticky lg:bottom-0 lg:z-10">
            <button type="button" disabled={at === 0} onClick={() => go(at - 1)} className="min-h-11 rounded-2xl border-2 border-black/15 px-4 py-2 font-semibold disabled:opacity-40">
              ◀ Πίσω
            </button>
            {!end ? (
              <button type="button" disabled={(!!plan && !isDone(at)) || (at === last - 1 && closed.length > 0)} onClick={() => go(at + 1)} className="min-h-11 rounded-2xl bg-[#c9822f] px-5 py-2 font-semibold text-white disabled:opacity-40">
                {at === 0 ? "Πάμε στο σχέδιο ▶" : at === first - 1 ? "Πάμε να λύσουμε ▶" : at === last - 1 ? "Όλη η λύση ▶" : "Επόμενο ▶"}
              </button>
            ) : (
              <>
                <button type="button" onClick={() => save(START)} className="min-h-11 rounded-2xl border-2 border-black/15 px-4 py-2 font-semibold">
                  Ξανά από την αρχή
                </button>
                {onNext ? (
                  <button type="button" onClick={onNext} className="min-h-11 rounded-2xl bg-[#c9822f] px-5 py-2 font-semibold text-white">
                    Επόμενο θέμα ▶
                  </button>
                ) : null}
              </>
            )}
            {at === last - 1 && closed.length ? <span className="text-sm text-[#5c534c]">Μένουν: {closed.map((p) => p.n).join(", ")}</span> : null}
          </div>
        </div>
      </div>

      {end ? (
        <section className="mt-6">
          <h3 className="text-xl font-semibold">Όλη η λύση, όπως τη γράφω στο γραπτό</h3>
          <div className="mt-3 grid items-start gap-4 lg:grid-cols-2">
            {x.parts.map((p) => (
              <div key={p.n} className="rounded-2xl bg-[#fbf8f3] px-5 py-4 leading-7">
                <p>
                  <b>{p.n}. </b>
                  <Rich t={p.write} />
                </p>
                {p.help.steps.map(([, f], k) => (
                  <p key={f} className={`py-0.5 ${k === p.help.steps.length - 1 ? "font-bold" : ""}`}>
                    <MBlock t={f} />
                  </p>
                ))}
              </div>
            ))}
          </div>
          <p className="mt-2 text-sm text-[#5c534c]">
            <Rich t={x.keys} />
          </p>
        </section>
      ) : null}
    </div>
  );
}

export function ThemataD({ items, onRead }: { items: Thema[]; onRead: (beat: number) => void }) {
  // Κρατιέται στη συσκευή: ένα θέμα θέλει μισή ώρα στο τετράδιο και δεν πρέπει να χαθεί.
  const [all, setAll] = useState<Record<string, State>>(load);
  const [cur, setCur] = useState(() => lastThema(items));
  const x = items[cur];
  const top = useRef<HTMLDivElement>(null);
  const pick = (k: number) => {
    openThema(items[k].src);
    setCur(k);
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: "start" });
  };
  const solved = (t: Thema) => t.parts.every((p) => all[t.src]?.parts[p.n]?.ok);
  const save = (n: State) => {
    const next = { ...all, [x.src]: n };
    setAll(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // ιδιωτική περιήγηση
    }
  };
  return (
    <div ref={top} className="scroll-mt-4">
      {items.length > 1 ? (
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <div role="group" aria-label="Διάλεξε θέμα" className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-semibold">Θέμα</span>
            {items.map((t, k) => (
              <button key={t.src} type="button" aria-pressed={k === cur} aria-label={`Θέμα ${k + 1}: ${t.title}${solved(t) ? " (λύθηκε)" : ""}`} title={t.title} onClick={() => pick(k)} className={`h-10 min-w-10 rounded-full border-2 px-2.5 font-semibold ${k === cur ? "border-[#2c2825] bg-[#2c2825] text-white" : solved(t) ? "border-[#1f8a70]/40 bg-[#e9f6f1] text-[#155c4b]" : "border-black/10"}`}>
                {solved(t) ? "✓ " : ""}
                {k + 1}
              </button>
            ))}
          </div>
          <h3 className="text-[19px] font-bold">{x.title}</h3>
        </div>
      ) : null}
      <One key={x.src} x={x} st={all[x.src] ?? START} save={save} onRead={onRead} onNext={cur < items.length - 1 ? () => pick(cur + 1) : undefined} />
    </div>
  );
}
