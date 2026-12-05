"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Civ } from "@/lib/sideris/history-types";
import { CIV_INFO } from "@/lib/sideris/history-extra";

/* ───────── βοηθητικά ───────── */

/** Πεζά, χωρίς τόνους και διαλυτικά, χωρίς τελικό σίγμα, για να συγκρίνουμε απαντήσεις. */
export function norm(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/ς/g, "σ")
    .replace(/[«»"'.,;:·!()\-–]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function shuffle<T>(arr: readonly T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function sample<T>(arr: readonly T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}

/** Χωρίζει «κείμενο [σωστό|εναλλακτικό] κείμενο» σε κομμάτια. */
export function parseBlanks(text: string): ({ t: string } | { answers: string[] })[] {
  const out: ({ t: string } | { answers: string[] })[] = [];
  const re = /\[([^\]]+)\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ t: text.slice(last, m.index) });
    out.push({ answers: m[1].split("|") });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ t: text.slice(last) });
  return out;
}

export function blankOk(value: string, answers: string[]) {
  const v = norm(value);
  return v.length > 0 && answers.some((a) => norm(a) === v);
}

/* ───────── αποθήκευση προόδου ───────── */

type Progress = {
  known: Record<string, boolean>; // ενότητες ύλης και ερωτήσεις που «ξέρει»
  mistakes: Record<string, number>; // κλειδί άσκησης → φορές λάθος
  cards: Record<string, number>; // όρος → πόσες φορές «το ήξερα»
  exams: { at: number; title: string; score: number }[];
  best: Record<string, number>;
};

const EMPTY: Progress = { known: {}, mistakes: {}, cards: {}, exams: [], best: {} };
const KEY = "sideris-istoria-v1";

type Store = {
  p: Progress;
  setKnown: (id: string, v: boolean) => void;
  miss: (key: string) => void;
  fixMiss: (key: string) => void;
  cardKnown: (term: string) => void;
  addExam: (title: string, score: number) => void;
  setBest: (mode: string, score: number) => void;
  reset: () => void;
};

const Ctx = createContext<Store | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [p, setP] = useState<Progress>(EMPTY);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setP({ ...EMPTY, ...JSON.parse(raw) });
    } catch {
      /* αγνοούμε */
    }
  }, []);

  const update = useCallback((fn: (p: Progress) => Progress) => {
    setP((prev) => {
      const next = fn(prev);
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* αγνοούμε */
      }
      return next;
    });
  }, []);

  const store = useMemo<Store>(
    () => ({
      p,
      setKnown: (id, v) => update((s) => ({ ...s, known: { ...s.known, [id]: v } })),
      miss: (key) => update((s) => ({ ...s, mistakes: { ...s.mistakes, [key]: (s.mistakes[key] ?? 0) + 1 } })),
      fixMiss: (key) =>
        update((s) => {
          if (!(key in s.mistakes)) return s;
          const m = { ...s.mistakes };
          delete m[key];
          return { ...s, mistakes: m };
        }),
      cardKnown: (term) => update((s) => ({ ...s, cards: { ...s.cards, [term]: (s.cards[term] ?? 0) + 1 } })),
      addExam: (title, score) => update((s) => ({ ...s, exams: [...s.exams, { at: Date.now(), title, score }].slice(-30) })),
      setBest: (mode, score) => update((s) => (score > (s.best[mode] ?? -1) ? { ...s, best: { ...s.best, [mode]: score } } : s)),
      reset: () => update(() => EMPTY),
    }),
    [p, update],
  );

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useProgress() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useProgress έξω από ProgressProvider");
  return s;
}

/* ───────── μικρά στοιχεία UI ───────── */

export function CivTag({ civ, small }: { civ: Civ | "all"; small?: boolean }) {
  if (civ === "all") {
    return <span className={`inline-flex items-center rounded-full bg-[#ece6dc] px-2.5 py-0.5 font-semibold text-[#5f5045] ${small ? "text-xs" : "text-sm"}`}>Σύγκριση</span>;
  }
  const c = CIV_INFO[civ];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-semibold ${small ? "text-xs" : "text-sm"}`}
      style={{ background: c.soft, color: c.ink }}
    >
      <span className="inline-block h-2 w-2 rounded-full" style={{ background: c.color }} />
      {c.name}
    </span>
  );
}

export function Card({ civ, children, className = "" }: { civ?: Civ | "all"; children: React.ReactNode; className?: string }) {
  const color = civ && civ !== "all" ? CIV_INFO[civ].color : "#d9d1c5";
  return (
    <div className={`rounded-2xl border border-black/10 bg-white p-5 shadow-sm sm:p-6 ${className}`} style={{ borderLeft: `5px solid ${color}` }}>
      {children}
    </div>
  );
}

export function Btn({
  children,
  onClick,
  kind = "plain",
  disabled,
  className = "",
  pressed,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  kind?: "plain" | "primary" | "ghost";
  disabled?: boolean;
  className?: string;
  pressed?: boolean;
}) {
  const base = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";
  const styles =
    kind === "primary"
      ? "bg-[#1d2a44] text-white hover:bg-[#2a3a5c]"
      : kind === "ghost"
        ? "text-[#5f5045] hover:bg-black/5"
        : pressed
          ? "border border-[#1d2a44] bg-[#1d2a44] text-white"
          : "border border-black/15 bg-white text-[#2c2825] hover:bg-[#f7f4ef]";
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-pressed={pressed} className={`${base} ${styles} ${className}`}>
      {children}
    </button>
  );
}

export function SectionTitle({ kicker, title, lead }: { kicker?: string; title: string; lead?: string }) {
  return (
    <div className="mb-5">
      {kicker && <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#857261]">{kicker}</p>}
      <h2 className="mt-1 font-serif text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
      {lead && <p className="mt-2 max-w-3xl text-sm leading-6 text-[#6b625b] sm:text-base">{lead}</p>}
    </div>
  );
}

export function Src({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return <span className="ml-1 whitespace-nowrap text-xs font-medium text-[#8a7d70]">({children})</span>;
}

/** Ερώτηση ανάπτυξης: γράφει, ανοίγει πρότυπο, τσεκάρει σημεία. */
export function OpenAnswer({
  id,
  a,
  points,
  onScore,
  locked,
}: {
  id: string;
  a: string;
  points: string[];
  onScore?: (checked: number, total: number) => void;
  locked?: boolean;
}) {
  const { p, setKnown } = useProgress();
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState<boolean[]>(() => points.map(() => false));

  useEffect(() => {
    onScore?.(checked.filter(Boolean).length, points.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checked]);

  const count = checked.filter(Boolean).length;
  return (
    <div className="mt-3">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Γράψε την απάντησή σου εδώ (ή πες την δυνατά) και μετά δες το πρότυπο…"
        className="min-h-28 w-full rounded-xl border border-black/15 bg-[#fcfbf8] p-3 text-base leading-7 outline-none focus:border-[#1d2a44]"
        disabled={locked}
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Btn onClick={() => setOpen((o) => !o)}>{open ? "Κρύψε το πρότυπο" : "Δες την πρότυπη απάντηση"}</Btn>
        {!onScore && (
          <Btn pressed={!!p.known[id]} onClick={() => setKnown(id, !p.known[id])}>
            {p.known[id] ? "✓ Την ξέρω" : "Την ξέρω"}
          </Btn>
        )}
      </div>
      {open && (
        <div className="sx-pop mt-3 rounded-xl bg-[#eef5ef] p-4">
          <p className="text-[15px] leading-7">{a}</p>
          <p className="mt-3 text-sm font-semibold text-[#2b5a3b]">Τσέκαρε τα σημεία που έγραψες ({count}/{points.length}):</p>
          <ul className="mt-1 space-y-1">
            {points.map((pt, i) => (
              <li key={pt}>
                <label className="flex cursor-pointer items-start gap-3 py-1 text-[15px]">
                  <input
                    type="checkbox"
                    className="mt-1 h-5 w-5 shrink-0 accent-[#2b5a3b]"
                    checked={checked[i]}
                    onChange={() => setChecked((c) => c.map((v, j) => (j === i ? !v : v)))}
                  />
                  <span>{pt}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
