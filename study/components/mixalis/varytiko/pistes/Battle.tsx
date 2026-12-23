"use client";

// Η Μάχη: μία ερώτηση τη φορά. Σε λάθος, δείχνει ποια σκέψη οδήγησε εκεί, το εξηγεί αλλιώς,
// στέλνει στο σωστό βήμα της θεωρίας και δίνει μία νέα παρόμοια ερώτηση.
import { useRef, useState, type ReactNode } from "react";
import { BANK, type BankQ } from "../quiz/bank";
import { Rich } from "../thema2/Thema2Gym";
import { BATTLE_HELP, type BattleHelp } from "./battleHelp";
import { QUIZ_EXTRA } from "./extra";
import type { Pista } from "./plan";

const ALL_Q = [...BANK.easy, ...BANK.medium, ...BANK.hard, ...QUIZ_EXTRA];
const starsOf = (share: number) => (share >= 0.9 ? 3 : share >= 0.7 ? 2 : share >= 0.5 ? 1 : 0);

export type BattleMemory = { i: number; picked: number | null; twin: boolean; missed: { id: string; fixed: boolean }[] };
const START: BattleMemory = { i: 0, picked: null, twin: false, missed: [] };

type Ask = Pick<BankQ, "stem" | "opts" | "ok" | "sol"> & { wrong?: Record<number, string> };

/** Η λύση, μία πράξη τη φορά. */
function Solution({ sol }: { sol: string[] }) {
  const [n, setN] = useState(1);
  return (
    <div className="rounded-2xl bg-[#f6f2ec] p-4">
      <ol className="list-decimal space-y-2 pl-5 text-[16px] leading-7">
        {sol.slice(0, n).map((t) => (
          <li key={t}>
            <Rich t={t} />
          </li>
        ))}
      </ol>
      {n < sol.length ? (
        <button type="button" onClick={() => setN(n + 1)} className="mt-3 min-h-10 rounded-full border-2 border-[#c9822f] bg-white px-4 py-1.5 font-semibold text-[#8a5417]">
          Επόμενη πράξη ({n + 1} / {sol.length})
        </button>
      ) : null}
    </div>
  );
}

function Lines({ t }: { t: string }): ReactNode {
  return t.split("\n").map((x) => (
    <p key={x} className="mt-1">
      <Rich t={x} />
    </p>
  ));
}

export function Battle({ p, stars, onStars, memory, onRead }: { p: Pista; stars: number; onStars: (n: number) => void; memory: Record<string, BattleMemory>; onRead: (beat: number) => void }) {
  const qs = p.quiz.map((id) => ALL_Q.find((q) => q.id === id)!).filter(Boolean);
  const [st, setSt] = useState<BattleMemory>(memory[p.id] ?? START);
  const [sol, setSol] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const save = (n: BattleMemory) => {
    memory[p.id] = n;
    setSt(n);
  };
  const go = (n: BattleMemory) => {
    save(n);
    setSol(false);
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: "start" });
  };
  const { i, picked, twin, missed } = st;
  const readButton = (h: BattleHelp) => (
    <button type="button" onClick={() => onRead(h.beat)} className="min-h-11 rounded-2xl border-2 border-black/15 bg-white px-4 py-2 text-left font-semibold text-[#2c2825]">
      📖 Ξαναδιάβασε: {h.read}
    </button>
  );

  if (i >= qs.length) {
    const ok = qs.length - missed.length;
    const share = ok / qs.length;
    const got = starsOf(share);
    return (
      <div className="mx-auto max-w-2xl rounded-3xl bg-[#fbf8f3] p-6 text-center sm:p-8">
        <p className="text-4xl tracking-widest text-[#e0a100]">{"★".repeat(got) + "☆".repeat(3 - got)}</p>
        <p className="mt-3 text-xl font-semibold">
          {ok} στις {qs.length} σωστές με την πρώτη
        </p>
        <p className="mt-1 text-[#5c534c]">{share >= 0.8 ? "Είσαι έτοιμος για τις ασκήσεις." : "Ξαναδές πρώτα τα βήματα που σε μπέρδεψαν και ξαναδοκίμασε. Χρειάζονται 8 στα 10 σωστά."}</p>
        {missed.length ? (
          <ul className="mt-4 space-y-2 text-left">
            {missed.map(({ id, fixed }) => {
              const h = BATTLE_HELP[id];
              return (
                <li key={id} className="rounded-2xl bg-white p-3">
                  <p className="mb-2 font-semibold">
                    {qs.find((q) => q.id === id)!.topic}
                    {h ? <span className="ml-2 text-sm font-normal text-[#5c534c]">{fixed ? "✓ έλυσες σωστά την παρόμοια" : "θέλει ακόμα λίγο διάβασμα"}</span> : null}
                  </p>
                  {h ? readButton(h) : null}
                </li>
              );
            })}
          </ul>
        ) : null}
        <button type="button" onClick={() => go(START)} className="mt-5 rounded-2xl bg-[#2c2825] px-6 py-3 font-semibold text-white">
          Ξανά η μάχη
        </button>
      </div>
    );
  }

  const main = qs[i];
  const help = BATTLE_HELP[main.id];
  const q: Ask = twin && help ? help.twin : { ...main, wrong: help?.wrong };
  const right = picked === q.ok;
  const pick = (k: number) => {
    if (picked !== null) return;
    // Χωρίς έτοιμη εξήγηση ανοίγει αμέσως η λύση.
    if (k !== q.ok && (twin || !help)) setSol(true);
    let m = missed;
    if (twin) {
      if (k === q.ok) m = missed.map((x) => (x.id === main.id ? { ...x, fixed: true } : x));
    } else if (k !== q.ok) m = [...missed, { id: main.id, fixed: false }];
    save({ ...st, picked: k, missed: m });
  };
  const needsTwin = picked !== null && !right && !twin && !!help;
  const next = () => {
    if (needsTwin) return go({ ...st, picked: null, twin: true });
    if (i + 1 >= qs.length) onStars(Math.max(stars, starsOf((qs.length - missed.length) / qs.length)));
    go({ ...st, i: i + 1, picked: null, twin: false });
  };

  return (
    <div ref={top} className={`mx-auto scroll-mt-4 ${picked === null ? "max-w-3xl" : "max-w-3xl items-start gap-8 lg:grid lg:max-w-none lg:grid-cols-2"}`}>
      <div>
        <p className="text-sm font-semibold text-[#857261]">
          {twin ? "Παρόμοια ερώτηση" : `Ερώτηση ${i + 1} από ${qs.length}`} · {main.topic}
        </p>
        <p className="mt-2 text-[19px] leading-8">
          <Rich t={q.stem} />
        </p>
        {picked === null ? <p className="mt-2 text-[15px] text-[#5c534c]">Πες πρώτα με δικά σου λόγια το γιατί. Μετά διάλεξε.</p> : null}
        <div className="mt-3 grid gap-2">
          {q.opts.map((t, k) => (
            <button
              key={`${main.id}-${twin}-${k}`}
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
        <p className="mt-2 text-xs text-[#5b6577]">Πηγή: δική μας ερώτηση, στη μορφή του Θέματος Β.</p>
      </div>

      {picked !== null ? (
        <div className="mt-4 space-y-3 lg:mt-0" aria-live="polite">
          {right ? (
            <p className="rounded-2xl bg-[#e9f6f1] px-4 py-3 text-[16px] leading-7 text-[#155c4b]">
              <b>Σωστά.</b> Το σκέφτηκες για τον ίδιο λόγο; Έλεγξέ το στη λύση.
            </p>
          ) : (
            <>
              {q.wrong?.[picked] ? (
                <div className="rounded-2xl bg-[#fcecea] px-4 py-3 text-[16px] leading-7 text-[#7c1d17]">
                  <p className="font-bold">Τι πήγε στραβά</p>
                  <Lines t={q.wrong[picked]} />
                </div>
              ) : null}
              {help && !twin ? (
                <div role="group" aria-label="Εξήγηση" className="flex gap-2">
                  {(["Δες το αλλιώς", "Η λύση"] as const).map((t, k) => (
                    <button key={t} type="button" aria-pressed={sol === (k === 1)} onClick={() => setSol(k === 1)} className={`min-h-10 rounded-full border-2 px-4 py-1.5 font-semibold ${sol === (k === 1) ? "border-[#2c2825] bg-[#2c2825] text-white" : "border-black/10"}`}>
                      {t}
                    </button>
                  ))}
                </div>
              ) : null}
              {help && !twin && !sol ? (
                <div className="rounded-2xl bg-[#eef3fc] px-4 py-3 text-[16px] leading-7">
                  <Lines t={help.again} />
                </div>
              ) : null}
            </>
          )}
          {sol ? <Solution key={`${main.id}-${twin}`} sol={q.sol} /> : null}
          <div className="flex flex-wrap gap-2">
            {right && !sol ? (
              <button type="button" onClick={() => setSol(true)} className="min-h-11 rounded-2xl border-2 border-[#c9822f] px-4 py-2 font-semibold text-[#8a5417]">
                Δείξε τη λύση
              </button>
            ) : null}
            {!right && help ? readButton(help) : null}
            <button type="button" onClick={next} className="min-h-11 rounded-2xl bg-[#c9822f] px-5 py-2 font-semibold text-white">
              {needsTwin ? "Δοκίμασε μία παρόμοια ▶" : i + 1 < qs.length ? "Επόμενη ερώτηση ▶" : "Τα αστέρια μου ▶"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
