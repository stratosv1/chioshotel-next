"use client";

// «Παραδείγματα»: οι πτώσεις ως μία οικογένεια. Πρώτα ο χάρτης της οικογένειας, μετά κάθε πτώση με κίνηση,
// τι άλλαξε από μια άλλη πτώση, και πώς αυτό αλλάζει τη σχέση. Αριθμητικές πράξεις δεν έχει: αυτές είναι στις ασκήσεις.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MBlock } from "../MathText";
import { WrongThought } from "../Reveal";
import { Rich } from "./Lymenes";
import { barMax, hasBar, motionOf, PtosiVis } from "./PtosiVis";
import { FAMILY, TRAITS, type Ptosi, type Rel } from "./ptoseis4";

const LETTERS = "ΑΒΓΔΕ";
const COLORS = ["#c2551f", "#1f7a63", "#3b6fb6", "#a33a2c", "#6a4c93"];
const SIDES = ["Κινητική στην αρχή", "Δυναμική στην αρχή", "Κινητική στο τέλος", "Δυναμική στο τέλος", "Θερμότητα"];

export type PtoseisMemory = { cur: number | null; part: number; seen: number[] };

/* ─────────── κίνηση ─────────── */

type Motion = ReturnType<typeof motionOf>;

/** Οι χρόνοι στους οποίους η κίνηση φτάνει σε στάση. */
const stopTimes = (m: Motion) => Array.from({ length: m.legs }, (_, k) => m.ms(k)).reduce<number[]>((a, ms) => [...a, a[a.length - 1] + ms], [0]);

function nowAt(m: Motion, times: number[], t: number) {
  const last = times.length - 1;
  if (t >= times[last]) return m.at(last, 0);
  const leg = Math.max(0, times.findIndex((x) => x > t) - 1);
  return m.at(leg, (t - times[leg]) / (times[leg + 1] - times[leg]));
}

/** Τρέχει ως την επόμενη στάση και σταματά εκεί. */
function useRun(stops: number[]) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const end = stops[stops.length - 1];
  useEffect(() => {
    if (!playing) return;
    let id = 0;
    let prev = performance.now();
    let x = t;
    const goal = stops.find((s) => s > x + 0.5) ?? end;
    const tick = (n: number) => {
      x = Math.min(x + Math.min(n - prev, 100), goal);
      prev = n;
      setT(x);
      if (x >= goal) return setPlaying(false);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- το t διαβάζεται μόνο όταν πατηθεί Play
  }, [playing]);
  const done = t >= end;
  const press = () => {
    if (done) return setT(0);
    if (!playing && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setT(stops.find((s) => s > t + 0.5) ?? end);
    setPlaying(!playing);
  };
  return { t, playing, done, press };
}

const BTN = "min-h-11 rounded-2xl border-2 border-[#2c2825] bg-white px-6 py-2 font-semibold";

function PlayButton({ run }: { run: ReturnType<typeof useRun> }) {
  return (
    <button type="button" onClick={run.press} className={`${BTN} w-44 shrink-0 whitespace-nowrap px-2`}>
      {run.playing ? "Παύση" : run.done ? "Από την αρχή" : run.t > 0 ? "Συνέχισε" : "Δες την πτώση"}
    </button>
  );
}

const Dot = ({ c, children }: { c: string; children: ReactNode }) => (
  <span className="whitespace-nowrap">
    <span aria-hidden className="mr-1 inline-block h-3 w-3 rounded-sm align-[-1px]" style={{ background: c }} />
    {children}
  </span>
);

function Legend({ x, compare }: { x: Ptosi; compare?: boolean }) {
  const s = x.scene;
  const lost = s.k === "far" && (s.rockets ? "πήραν οι πύραυλοι" : s.air && s.stops.at(-1) === 1 ? "πήρε ο αέρας" : "");
  return (
    <p className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-0.5 text-[13px] leading-5 text-[#5c534c]">
      <Dot c="#1f8a70">{s.k === "near" && s.mode === "throw" ? "ταχύτητα στο πλάι" : "ταχύτητα"}</Dot>
      {s.k === "near" && s.mode === "throw" ? <Dot c="#6a4c93">ταχύτητα προς τα κάτω</Dot> : <Dot c="#d9342b">βάρος</Dot>}
      {lost && <Dot c="#e08a1e">{s.k === "far" && s.rockets ? "πύραυλοι" : "αντίσταση του αέρα"}</Dot>}
      {hasBar(s) && (
        <span>
          <b>Κινητική ενέργεια:</b> <Dot c="#e0b04a">είχε ήδη</Dot> <Dot c="#3d7fd6">έδωσε η πτώση</Dot> {lost && <Dot c="#efa39b">{lost}</Dot>}
        </span>
      )}
      <span>{compare ? "Τα σχήματα δεν είναι σε κλίμακα." : "Το σχήμα δεν είναι σε κλίμακα."}</span>
    </p>
  );
}

function OneFall({ x }: { x: Ptosi }) {
  const m = useMemo(() => motionOf(x.scene), [x]);
  const times = useMemo(() => stopTimes(m), [m]);
  const run = useRun(times);
  const now = nowAt(m, times, run.t);
  const rest = now.p === 0;
  const say = run.t === 0 ? x.start : rest ? x.at[now.leg - 1] : x.moving[now.leg];
  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-black/10 bg-[#fdfcfa]">
        <PtosiVis scene={x.scene} now={now} size="full" label={x.name} />
      </div>
      <Legend x={x} />
      <div className="mt-2 flex min-h-[4.5rem] items-center gap-4">
        <PlayButton run={run} />
        <p className="flex-1 text-[16px] font-semibold leading-6" aria-live="polite">
          <Rich t={say} />
        </p>
      </div>
    </div>
  );
}

/** Δύο πτώσεις δίπλα δίπλα, που ξεκινούν μαζί. */
function TwoFalls({ a, b, na, nb }: { a: Ptosi; b: Ptosi; na: number; nb: number }) {
  const [ma, mb] = useMemo(() => [motionOf(a.scene), motionOf(b.scene)], [a, b]);
  const [ta, tb] = useMemo(() => [stopTimes(ma), stopTimes(mb)], [ma, mb]);
  const run = useRun(useMemo(() => [0, Math.max(ta[ta.length - 1], tb[tb.length - 1])], [ta, tb]));
  // Ίδια κλίμακα στις μπάρες, μόνο όταν είναι συγκρίσιμες.
  const max = a.scene.k === b.scene.k && a.scene.k === "far" ? Math.max(barMax(a.scene), barMax(b.scene)) : undefined;
  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        {([[a, ma, ta, na, "Πριν"], [b, mb, tb, nb, "Τώρα"]] as const).map(([x, m, t, n, when]) => (
          <figure key={x.id} className={`overflow-hidden rounded-2xl border-2 bg-[#fdfcfa] ${when === "Τώρα" ? "border-[#c9822f]" : "border-black/10"}`}>
            <figcaption className="px-3 pt-2 text-[14px] leading-5">
              <b>{when}: πτώση {n}</b>
              <span className="block min-h-10 text-[#5c534c]">{x.name}</span>
            </figcaption>
            <PtosiVis scene={x.scene} now={nowAt(m, t, run.t)} size="half" label={x.name} max={max} />
          </figure>
        ))}
      </div>
      <Legend x={b} compare />
      <p className="mt-3 text-center">
        <button type="button" onClick={run.press} className={BTN}>
          {run.playing ? "Παύση" : run.done ? "Από την αρχή" : run.t > 0 ? "Συνέχισε" : "Δες τις δύο μαζί"}
        </button>
      </p>
    </div>
  );
}

/* ─────────── η σχέση ─────────── */

/** Όροι σε στήλες: η παλιά και η νέα σχέση, η μία κάτω από την άλλη. */
function Terms({ before, now }: { before?: { t: string[]; n: number }; now: Extract<Rel, { now: string[][] }> }) {
  const n = Math.max(now.now[0].length, before?.t.length ?? 0);
  const signs = ["", "+", "=", "+", "+"];
  const cells = (row: string[], mark: boolean) =>
    Array.from({ length: n }, (_, k) => (
      <td key={k} className="p-0.5 text-center align-middle">
        <span className="flex items-center justify-center gap-1">
          <span className="w-3 shrink-0 text-center font-bold">{row[k] && !(row[k].startsWith("−") && k !== 2 && k > 0) ? signs[k] : ""}</span>
          {row[k] ? (
            <span className={`whitespace-nowrap rounded-lg px-1 py-1 ${mark && now.hi.includes(k) ? "bg-[#fde7c7]" : ""} ${mark && now.un === k ? "outline outline-2 outline-dashed outline-[#1f8a70]" : ""}`}>
              <MBlock t={row[k]} />
            </span>
          ) : null}
        </span>
      </td>
    ));
  return (
    <table className="w-full table-fixed text-[15px]">
      <thead>
        <tr className="text-[12px] leading-4 text-[#857261]">
          {SIDES.slice(0, n).map((h) => (
            <th key={h} scope="col" className="px-0.5 pb-1 font-semibold">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {before && (
          <>
            <tr>
              <th colSpan={n} scope="rowgroup" className="pt-1 text-left text-[14px] font-semibold text-[#857261]">
                Στην πτώση {before.n} έγραφα:
              </th>
            </tr>
            <tr className="text-[#857261]">{cells(before.t, false)}</tr>
            <tr>
              <th colSpan={n} scope="rowgroup" className="border-t border-black/10 pt-2 text-left text-[14px] font-bold">
                Τώρα γράφω:
              </th>
            </tr>
          </>
        )}
        {now.now.map((r) => (
          <tr key={r.join()}>{cells(r, true)}</tr>
        ))}
      </tbody>
    </table>
  );
}

const line = (t: string[]) => t.map((x, k) => (k === 0 ? x : k === 2 ? ` = ${x}` : x.startsWith("−") ? ` − ${x.slice(1)}` : ` + ${x}`)).join("");

function Relation({ x, old, oldN }: { x: Ptosi; old?: Ptosi; oldN: number }) {
  const r = x.rel;
  const prev = old && "now" in old.rel ? old.rel.now[old.rel.now.length - 1] : undefined;
  return (
    <div>
      <div className="rounded-2xl bg-[#eef3fc] px-3 py-2">
        {"free" in r ? (
          <>
            {prev && (
              <>
                <p className="text-[14px] font-semibold text-[#857261]">Στην πτώση {oldN} έγραφα:</p>
                <p className="pb-1 text-center text-[16px] text-[#857261]">
                  <MBlock t={line(prev)} />
                </p>
              </>
            )}
            <p className="border-t border-black/10 pt-2 text-[14px] font-bold">Τώρα γράφω:</p>
            {r.free.map((f) => (
              <p key={f} className="text-center text-[17px] font-semibold">
                <MBlock t={f} />
              </p>
            ))}
          </>
        ) : (
          <>
            {r.first && (
              <p className="mb-1 text-[15px]">
                <b>Πρώτα, στη διάσπαση: </b>
                <span className="rounded-lg bg-[#fde7c7] px-2 py-1 font-semibold">
                  <MBlock t={r.first} />
                </span>
              </p>
            )}
            <Terms before={prev && { t: prev, n: oldN }} now={r} />
            {r.after && (
              <p className="mt-1 text-[15px]">
                <b>Μετά, στη διάσπαση: </b>
                <span className="rounded-lg bg-[#fde7c7] px-2 py-1 font-semibold">
                  <MBlock t={r.after} />
                </span>
              </p>
            )}
            <p className="mt-2 flex flex-wrap gap-x-4 text-[13px] text-[#5c534c]">
              {r.hi.length > 0 && <Dot c="#fde7c7">αυτό άλλαξε</Dot>}
              <span>
                <span aria-hidden className="mr-1 inline-block h-3 w-4 rounded-sm align-[-1px] outline outline-2 outline-dashed outline-[#1f8a70]" /> εδώ είναι το άγνωστο
              </span>
            </p>
          </>
        )}
      </div>
      <ul className="mt-2 space-y-1.5">
        {x.chg.map(([what, why]) => (
          <li key={what} className="text-[15px] leading-6">
            <b className="text-[#8a5417]">
              <Rich t={what} />
            </b>
            <span className="block">
              <Rich t={why} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ─────────── ο χάρτης ─────────── */

function Family({ items, seen, onOpen, onDone }: { items: Ptosi[]; seen: number[]; onOpen: (k: number) => void; onDone: () => void }) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-2xl font-semibold tracking-tight">Μία οικογένεια: οι πτώσεις</h3>
        <button type="button" onClick={onDone} className="min-h-10 font-semibold text-[#2f5d8a] underline underline-offset-4">
          Πάμε στη Μάχη
        </button>
      </div>
      <div className="mt-2 grid gap-3 text-[16px] leading-6 lg:grid-cols-2">
        <p className="rounded-2xl bg-[#e8f4f0] px-4 py-2.5">
          <b>Τι κοινό έχουν όλες: </b>κάτι τραβάει το σώμα προς τα κάτω. Όσο πέφτει, η δυναμική του ενέργεια γίνεται κινητική.
        </p>
        <p className="rounded-2xl bg-[#fdf3e4] px-4 py-2.5">
          <b>Τι αλλάζει: </b>πώς ξεκινά, τι συναντά στον δρόμο, και πού σταματά η ερώτηση. Αυτά αλλάζουν και τη σχέση που γράφω.
        </p>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {FAMILY.map(([name, rel], g) => (
          <section key={name}>
            <h4 className="border-b-4 pb-1 text-[16px] font-bold leading-5" style={{ borderColor: COLORS[g] }}>
              {LETTERS[g]}. {name}
              <span className="block text-[15px] font-semibold leading-6" style={{ color: COLORS[g] }}>
                <Rich t={rel} />
              </span>
            </h4>
            <ul className="mt-2 space-y-2">
              {items.map((x, k) =>
                x.beat !== g ? null : (
                  <li key={x.id}>
                    <button type="button" onClick={() => onOpen(k)} className="flex w-full items-center gap-2 rounded-xl border-2 border-black/10 bg-white p-1.5 text-left hover:border-[#c9822f]">
                      <span className="w-[88px] shrink-0 overflow-hidden rounded-lg bg-[#fdfcfa]">
                        <PtosiVis scene={x.scene} now={motionOf(x.scene).at(0, x.scene.k === "near" ? 0.5 : 0)} size="mini" label="" />
                      </span>
                      <span className="text-[14px] font-semibold leading-[18px]">
                        {k + 1}. {x.name}
                        {seen.includes(k) && <span className="ml-1 text-[#1f8a70]" aria-label="το είδες">✓</span>}
                      </span>
                    </button>
                  </li>
                ),
              )}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

/* ─────────── μία πτώση ─────────── */

export function Ptoseis({ id, items, memory, onRead, onSolved, onAsk, onDone }: { id: string; items: Ptosi[]; memory: Record<string, PtoseisMemory>; onRead: (beat: number) => void; onSolved: (src: string) => void; onAsk: (thema?: string) => void; onDone: () => void }) {
  const [st, setSt] = useState<PtoseisMemory>(memory[id] ?? { cur: null, part: 0, seen: [] });
  const top = useRef<HTMLDivElement>(null);
  const save = (n: PtoseisMemory) => {
    memory[id] = n;
    setSt(n);
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: "start" });
  };
  const open = (k: number | null, part = 0) => save({ ...st, cur: k, part });
  if (st.cur === null)
    return (
      <div ref={top} className="scroll-mt-4">
        <Family items={items} seen={st.seen} onOpen={(k) => open(k)} onDone={onDone} />
      </div>
    );

  const x = items[st.cur];
  const old = items.find((y) => y.id === x.vs);
  const oldN = old ? items.indexOf(old) + 1 : 0;
  const n = st.cur + 1;
  const parts: [string, ReactNode][] = [
    [
      "Τι γίνεται",
      <div key="a">
        <p className="text-[16px] leading-7">
          <Rich t={x.story} />
        </p>
        <ul className="mt-3 divide-y divide-black/5 rounded-2xl bg-[#fbf8f3]">
          {TRAITS.map((q, k) => (
            <li key={q} className="px-4 py-2 text-[16px] leading-6">
              <b>{q}</b>
              {old && x.changed.includes(k) && <span className="ml-2 rounded-full bg-[#fde7c7] px-2 py-0.5 text-[13px] font-semibold text-[#8a5417]">αλλάζει</span>}
              <span className="block">
                <Rich t={x.traits[k]} />
              </span>
            </li>
          ))}
        </ul>
      </div>,
    ],
    [
      "Τι ζητάει",
      <div key="b" className="space-y-3 text-[16px] leading-7">
        <p className="rounded-2xl bg-[#fbf8f3] px-4 py-3 text-[17px] font-semibold">
          <Rich t={x.ask} />
        </p>
        <div>
          <b>Ξέρω:</b>
          <ul className="list-disc pl-5">
            {x.know.map((t) => (
              <li key={t}>
                <Rich t={t} />
              </li>
            ))}
          </ul>
        </div>
        <p>
          <b>Ψάχνω: </b>
          <Rich t={x.seek} />
        </p>
        <p className="text-[14px] leading-5 text-[#857261]">
          Από: {x.src}
          {x.also ? <span className="block">Ίδια περίπτωση: {x.also}</span> : null}
        </p>
      </div>,
    ],
    [
      "Τι άλλαξε",
      <dl key="c" className="space-y-3 text-[16px] leading-7">
        <div className="rounded-2xl bg-[#e8f4f0] px-4 py-3">
          <dt className="font-bold">{old ? `Τι ίδιο έχει με την πτώση ${oldN}` : "Η βασική πτώση"}</dt>
          <dd>
            <Rich t={x.same} />
          </dd>
        </div>
        <div className="rounded-2xl bg-[#fdf3e4] px-4 py-3">
          <dt className="font-bold">Τι αλλάζει</dt>
          <dd>
            <Rich t={x.diff} />
          </dd>
        </div>
        <div className="rounded-2xl border-2 border-[#2c2825] px-4 py-3">
          <dt className="font-bold">{old ? "Γιατί αυτό αλλάζει τη σκέψη μου" : "Η ιδέα που κρατάω"}</dt>
          <dd>
            <Rich t={x.so} />
          </dd>
        </div>
      </dl>,
    ],
    ["Η σχέση", <Relation key="d" x={x} old={old} oldN={oldN} />],
    [
      "Πώς λύνεται",
      <div key="e" className="text-[16px] leading-7">
        <div className="rounded-2xl bg-[#e8f4f0] px-4 py-3">
          <p className="text-[17px] font-bold">
            <Rich t={x.law} />
          </p>
          <p>
            <Rich t={x.why} />
          </p>
        </div>
        <p className="mt-3 font-bold">Με αυτή τη σειρά:</p>
        <ol className="list-decimal space-y-1 pl-6">
          {x.plan.map((t) => (
            <li key={t}>
              <Rich t={t} />
            </li>
          ))}
        </ol>
        {x.go && (
          <p className="mt-3">
            {"solved" in x.go ? (
              <button type="button" onClick={() => onSolved((x.go as { solved: string }).solved)} className="min-h-10 font-semibold text-[#2f5d8a] underline underline-offset-4">
                Δες τη λυμένη, με τις πράξεις
              </button>
            ) : (
              <button type="button" onClick={() => onAsk("thema" in x.go! ? x.go.thema : undefined)} className="min-h-10 font-semibold text-[#2f5d8a] underline underline-offset-4">
                {"thema" in x.go ? `Λύσε το στις Ασκήσεις, μέσα στο ολόκληρο θέμα (ερώτημα ${x.go.part})` : "Τις πράξεις θα τις κάνεις στις Ασκήσεις"}
              </button>
            )}
          </p>
        )}
      </div>,
    ],
    ["Πρόσεξε", <WrongThought key="f" w={x.wrong} />],
  ];
  const lastPart = st.part === parts.length - 1;
  const lastCase = n === items.length;
  const next = () => {
    if (!lastPart) return open(st.cur, st.part + 1);
    const seen = st.seen.includes(st.cur!) ? st.seen : [...st.seen, st.cur!];
    save({ cur: lastCase ? null : n, part: 0, seen });
  };
  const compare = !!old && st.part === 2;
  return (
    <div ref={top} className="grid scroll-mt-4 items-start gap-6 lg:grid-cols-2 lg:gap-10">
      <div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <button type="button" onClick={() => open(null)} className="rounded-full border-2 border-black/15 px-3 py-1 text-[14px] font-semibold">
            Όλη η οικογένεια
          </button>
          <span className="text-sm font-semibold" style={{ color: COLORS[x.beat] }}>
            {LETTERS[x.beat]}. {FAMILY[x.beat][0]}
          </span>
        </div>
        <h3 className="mb-2 mt-1.5 text-[22px] font-semibold leading-7 tracking-tight">
          {n}. {x.name}
        </h3>
        {compare ? <TwoFalls key={`c${x.id}`} a={old} b={x} na={oldN} nb={n} /> : <OneFall key={x.id} x={x} />}
      </div>
      <div className="flex flex-col lg:min-h-[480px]">
        <div className="flex flex-wrap gap-1" role="group" aria-label="Κομμάτια της πτώσης">
          {parts.map(([label], k) => (
            <button key={label} type="button" aria-pressed={k === st.part} onClick={() => open(st.cur, k)} className={`rounded-full border-2 px-2 py-1 text-[13px] font-semibold ${k === st.part ? "border-[#2c2825] bg-[#2c2825] text-white" : "border-black/10 text-[#4d4138]"}`}>
              {label}
            </button>
          ))}
        </div>
        <div key={`${x.id}-${st.part}`} className="mt-3 flex-1">
          {parts[st.part][1]}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" disabled={st.part === 0 && n === 1} onClick={() => (st.part > 0 ? open(st.cur, st.part - 1) : open(st.cur! - 1, parts.length - 1))} className="min-h-11 rounded-2xl border-2 border-[#2c2825] px-4 py-2 font-semibold disabled:opacity-30">
            Πίσω
          </button>
          <button type="button" onClick={next} className={`min-h-11 rounded-2xl px-5 py-2 font-semibold text-white ${lastPart ? "bg-[#2c2825]" : "bg-[#c9822f]"}`}>
            {!lastPart ? `Μετά: ${parts[st.part + 1][0]}` : lastCase ? "Πίσω σε όλη την οικογένεια" : "Επόμενη πτώση"}
          </button>
          {lastPart && lastCase && (
            <button type="button" onClick={onDone} className="min-h-11 font-semibold text-[#2f5d8a] underline underline-offset-4">
              Πάμε στη Μάχη
            </button>
          )}
          <button type="button" onClick={() => onRead(x.beat)} className="ml-auto min-h-10 text-sm font-semibold text-[#8a5417] underline underline-offset-2">
            📖 Θεωρία: Βήμα {LETTERS[x.beat]}
          </button>
        </div>
      </div>
    </div>
  );
}
