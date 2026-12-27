"use client";

// «Ποιο εργαλείο;»: διαβάζει μια φράση άσκησης και διαλέγει νόμο, χωρίς πράξεις.
// Σε λάθος βλέπει γιατί δεν ταιριάζει, και δοκιμάζει μία παρόμοια φράση.
import { useRef, useState } from "react";
import { MBlock } from "../MathText";
import { Rich } from "../thema2/Thema2Gym";
import type { ToolGame, ToolRow, Zero } from "./tools4";

export type ToolMemory = { i: number; twin: boolean; tool: number | null; /** Η δεύτερη απάντηση: ενέργεια που είναι μηδέν, ή θέση στο next.opts. */ zero: Zero | number | null; missed: number[] };
const START: ToolMemory = { i: 0, twin: false, tool: null, zero: null, missed: [] };
const ZEROS: [Zero, string][] = [["K", "Η κινητική"], ["U", "Η δυναμική"], ["both", "Και οι δύο"], ["none", "Καμία"]];
const hasK = (z: Zero | number) => z === "K" || z === "both";
const hasU = (z: Zero | number) => z === "U" || z === "both";

/** Τι σημαίνουν τα σύμβολα που υπάρχουν στο t. */
const keyOf = (game: ToolGame, t: string) => `${game.keys.filter(([sym]) => t.includes(sym)).map(([, say]) => say).join(", ")}.`;

/** Η εκφώνηση. Μετά την απάντηση φωτίζονται οι λέξεις που δείχνουν το εργαλείο. */
function Phrase({ t, lit }: { t: string; lit: boolean }) {
  // Ο αριθμός μένει στην ίδια γραμμή με τη μονάδα του.
  return t.replace(/(\d) (?=k?m)/g, "$1\u00a0").split(/\[\[(.*?)\]\]/).map((x, k) =>
    k % 2 ? (
      <span key={k} className={lit ? "rounded bg-[#ffe58a] px-1 font-semibold" : ""}>
        <Rich t={x} />
      </span>
    ) : (
      <Rich key={k} t={x} />
    ),
  );
}

export function ToolTable({ rows, missed = [], onRead }: { rows: ToolRow[]; missed?: string[]; onRead: (beat: number) => void }) {
  const cell = "border-b border-black/10 px-3 py-2.5 text-left align-middle";
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[16px] leading-7">
        <thead>
          <tr className="text-[15px] text-[#5c534c]">
            <th className={cell}>Η άσκηση λέει…</th>
            <th className={cell}>Εργαλείο</th>
            <th className={cell}>Τι γράφω πρώτα</th>
            <th className={cell}>Θεωρία</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className={missed.includes(r.id) ? "bg-[#fcecea]" : ""}>
              <td className={cell}>
                {r.says}
                {missed.includes(r.id) ? <span className="block text-sm font-semibold text-[#a3271f]">Εδώ έκανες λάθος</span> : null}
              </td>
              <td className={`${cell} font-semibold`}>
                <Rich t={r.tool} />
              </td>
              <td className={cell}>
                <Rich t={r.first} />
              </td>
              <td className={cell}>
                <button type="button" onClick={() => onRead(r.beat)} className="whitespace-nowrap font-semibold text-[#8a5417] underline underline-offset-2">
                  Βήμα {r.step}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function WhichTool({ id, game, memory, onRead, doneLabel, onDone }: { id: string; game: ToolGame; memory: Record<string, ToolMemory>; onRead: (beat: number) => void; doneLabel: string; onDone: () => void }) {
  const [st, setSt] = useState<ToolMemory>(memory[id] ?? START);
  const top = useRef<HTMLDivElement>(null);
  const save = (n: ToolMemory) => {
    memory[id] = n;
    setSt(n);
  };
  const go = (n: ToolMemory) => {
    save(n);
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: "start" });
  };
  const { i, twin, tool, zero, missed } = st;
  const { items, tools } = game;

  if (i >= items.length) {
    const ok = items.length - missed.length;
    const need = Math.ceil(items.length * 0.8);
    return (
      <div ref={top} className="scroll-mt-4 space-y-4">
        <div className="rounded-3xl bg-[#fbf8f3] px-6 py-5">
          <p className="text-xl font-semibold">
            Βρήκες {ok} στα {items.length} με την πρώτη.
          </p>
          <p className="mt-1 text-[16px] text-[#5c534c]">
            {ok >= need ? "Ξέρεις ποιο εργαλείο να πιάσεις. Πάμε στις ασκήσεις." : `Ξαναδές τις κόκκινες γραμμές και δοκίμασε άλλη μία φορά. Χρειάζονται τουλάχιστον ${need} στα ${items.length}.`}
          </p>
        </div>
        <h3 className="text-xl font-semibold tracking-tight">Ο πίνακας της πίστας</h3>
        <ToolTable rows={game.rows} missed={[...new Set(missed.map((k) => items[k].row))]} onRead={onRead} />
        <p className="text-sm text-[#5c534c]">
          <Rich t={keyOf(game, game.rows.map((x) => x.tool + x.first).join(" "))} /> Τον πίνακα θα τον βρεις και πάνω από τις ασκήσεις.
        </p>
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" onClick={() => go(START)} className="min-h-11 rounded-2xl border-2 border-black/15 px-5 py-2 font-semibold">
            Ξανά από την αρχή
          </button>
          <button type="button" onClick={onDone} className="min-h-11 rounded-2xl bg-[#c9822f] px-5 py-2 font-semibold text-white">
            {doneLabel}
          </button>
        </div>
      </div>
    );
  }

  const q = twin ? items[i].twin : items[i].ask;
  const toolOk = tool === q.tool;
  /** Η δεύτερη μικρή ερώτηση, όταν υπάρχει. */
  const two = q.start ? { q: "Στην αρχή, ποια ενέργεια είναι μηδέν;", opts: ZEROS, ok: q.start.zero } : q.next ? { q: q.next.q, opts: q.next.opts.map((t, k): [number, string] => [k, t]), ok: q.next.ok } : null;
  const askZero = toolOk && !!two;
  const zeroOk = !!two && zero === two.ok;
  const done = tool !== null && (!toolOk || !two || zero !== null);
  const right = done && toolOk && (!two || zeroOk);
  const miss = twin || missed.includes(i) ? missed : [...missed, i];
  const pickTool = (k: number) => tool === null && save({ ...st, tool: k, missed: k === q.tool ? missed : miss });
  const pickZero = (z: Zero | number) => zero === null && save({ ...st, zero: z, missed: z === two!.ok ? missed : miss });
  const again = done && !right && !twin;
  // Σε λάθος εργαλείο δείχνουμε μόνο το γιατί: τη γραμμή θα τη φτιάξει στην παρόμοια φράση.
  const full = done && (toolOk || twin);
  const next = () => go(again ? { ...st, twin: true, tool: null, zero: null } : { i: i + 1, twin: false, tool: null, zero: null, missed });
  const row = game.rows.find((r) => r.id === items[i].row)!;
  const choice = (picked: boolean, good: boolean, open: boolean) =>
    open ? "border-black/10 bg-white hover:border-[#c9822f]" : good ? "border-[#1f8a70] bg-[#e9f6f1]" : picked ? "border-[#d9342b] bg-[#fcecea]" : "border-black/5 opacity-60";

  return (
    <div ref={top} className="scroll-mt-4 items-start gap-8 lg:grid lg:grid-cols-2">
      <div>
        <p className="text-sm font-semibold text-[#857261]">{twin ? "Παρόμοια φράση" : `Φράση ${i + 1} από ${items.length}`} · Δεν κάνεις πράξεις, διαλέγεις μόνο εργαλείο.</p>
        <p className="mt-2 text-[19px] leading-9">
          <Phrase t={q.text} lit={done} />
        </p>
        <p className="mt-3 font-bold">1. Ποιο εργαλείο;</p>
        <div role="group" aria-label="Ποιο εργαλείο;" className="mt-2 grid gap-2">
          {tools.map((t, k) => (
            <button key={t} type="button" disabled={tool !== null} onClick={() => pickTool(k)} className={`min-h-12 rounded-2xl border-2 px-4 py-2 text-left text-[16px] leading-7 ${choice(k === tool, k === q.tool, tool === null)}`}>
              <Rich t={t} />
            </button>
          ))}
        </div>
        {askZero ? (
          <>
            <p className="mt-4 font-bold">
              2. <Rich t={two!.q} />
            </p>
            <div role="group" aria-label={two!.q} className={`mt-2 grid gap-2 ${q.start ? "grid-cols-2 sm:grid-cols-4" : "sm:grid-cols-3"}`}>
              {two!.opts.map(([z, t]) => (
                <button key={z} type="button" disabled={zero !== null} onClick={() => pickZero(z)} className={`min-h-12 rounded-2xl border-2 px-3 py-2 text-[16px] ${choice(z === zero, z === two!.ok, zero === null)}`}>
                  <Rich t={t} />
                </button>
              ))}
            </div>
          </>
        ) : null}
        <p className="mt-3 text-xs text-[#5b6577]">Πηγή: δική μας φράση, όπως τη λένε τα θέματα.</p>
      </div>

      <div className="mt-5 space-y-3 text-[16px] leading-7 lg:mt-0" aria-live="polite">
        {tool === null ? (
          <div className="rounded-2xl bg-[#eef3fc] px-5 py-4">
            <p className="font-bold">Πώς το σκέφτομαι</p>
            <ol className="mt-2 space-y-3">
              {game.method.map((m, k) => (
                <li key={m.q}>
                  <p className="font-semibold">
                    {k + 1}. {m.q}
                  </p>
                  <p>
                    <Rich t={m.a} />
                  </p>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <>
            {!toolOk ? (
              <div className="rounded-2xl bg-[#fcecea] px-4 py-3 text-[#7c1d17]">
                <p className="font-bold">Δεν ταιριάζει εδώ</p>
                <p>
                  <Rich t={q.no[tool]} />
                </p>
              </div>
            ) : null}
            <div className="rounded-2xl bg-[#e9f6f1] px-4 py-3 text-[#155c4b]">
              <p className="font-bold">
                {toolOk ? "Σωστό εργαλείο. " : "Το σωστό: "}
                {toolOk ? null : <Rich t={tools[q.tool]} />}
              </p>
              <p>
                <Rich t={q.why} />
              </p>
            </div>
            {q.start && full ? (
              <div className={`rounded-2xl px-4 py-3 ${toolOk && !zeroOk ? "bg-[#fcecea] text-[#7c1d17]" : "bg-[#f6f2ec]"}`}>
                <p className="font-bold">{toolOk && !zeroOk ? "Στην αρχή, όχι ακριβώς" : "Στην αρχή"}</p>
                {[
                  ["Κινητική: ", q.start.K, zero !== null && hasK(zero) !== hasK(q.start.zero)] as const,
                  ["Δυναμική: ", q.start.U, zero !== null && hasU(zero) !== hasU(q.start.zero)] as const,
                ].map(([name, t, bad]) => (
                  <p key={name}>
                    <b>
                      {bad ? "❌ " : ""}
                      {name}
                    </b>
                    <Rich t={t} />
                  </p>
                ))}
              </div>
            ) : null}
            {q.next && full ? (
              <div className={`rounded-2xl px-4 py-3 ${toolOk && !zeroOk ? "bg-[#fcecea] text-[#7c1d17]" : "bg-[#f6f2ec]"}`}>
                <p className="font-bold">{toolOk && !zeroOk ? "Όχι ακριβώς" : <Rich t={q.next.opts[q.next.ok]} />}</p>
                {toolOk && typeof zero === "number" && !zeroOk ? (
                  <p>
                    <Rich t={q.next.no[zero]} />
                  </p>
                ) : null}
                <p>
                  <Rich t={q.next.why} />
                </p>
              </div>
            ) : null}
            {done ? (
              <>
                {full ? (
                  <div className="rounded-2xl border border-black/10 px-4 py-3">
                    <p className="font-bold">Η πρώτη γραμμή που γράφω</p>
                    <p>
                      <Rich t={q.say} />
                    </p>
                    <p className="py-1 text-center text-[18px]">
                      <MBlock t={q.line} />
                    </p>
                    <p className="text-sm text-[#5c534c]">
                      <Rich t={keyOf(game, q.line)} />
                    </p>
                  </div>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  {!right ? (
                    <button type="button" onClick={() => onRead(row.beat)} className="min-h-11 rounded-2xl border-2 border-black/15 bg-white px-4 py-2 font-semibold">
                      📖 Ξαναδιάβασε: Βήμα {row.step}
                    </button>
                  ) : null}
                  <button type="button" onClick={next} className="min-h-11 rounded-2xl bg-[#c9822f] px-5 py-2 font-semibold text-white">
                    {again ? "Δοκίμασε μία παρόμοια ▶" : i + 1 < items.length ? "Επόμενη φράση ▶" : "Ο πίνακάς μου ▶"}
                  </button>
                </div>
              </>
            ) : (
              <p className="px-1 text-[#5c534c]">{q.start ? "Τώρα απάντησε και στο 2: τι έχει το σώμα τη στιγμή που ξεκινάω να γράφω." : "Τώρα απάντησε και στο 2."}</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
