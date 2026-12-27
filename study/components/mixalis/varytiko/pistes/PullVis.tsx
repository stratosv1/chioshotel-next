"use client";

// Τα σχήματα της έλξης (Πίστα 1): μάζες που μένουν ακίνητες, και ένα σημείο ή σώμα που κοιτάμε.
// PullVis: με κίνηση, για τα Παραδείγματα. Τα βέλη υπολογίζονται από τον νόμο, μάζα/απόσταση².
// PullFigure: ακίνητο, για τις Λυμένες και τις μεγάλες ασκήσεις. Γεμίζει με ό,τι βρίσκει ο μαθητής.
import type { ReactNode } from "react";
import { Dot } from "./Dot";
import type { Case, FamilyVis, Moment } from "./family";
import { Label } from "./Lymenes";

export const PULL = { first: "#c9822f", second: "#1f8a70", third: "#3d7fd6", fourth: "#6a4c93", sum: "#2c2825", force: "#d9342b", point: "#2c2825" };
const BY_MASS = [PULL.first, PULL.second, PULL.third, PULL.fourth];

type Frame = {
  /** Κάθε μάζα: x, y στο σχήμα (560 × 290), και πόση είναι. */
  m: [number, number, number][];
  /** Το σημείο ή το σώμα που κοιτάω. */
  p?: [number, number];
  /** Πόσο έχει βγει το βέλος κάθε μάζας, και της συνισταμένης (0 ως 1). Χωρίς τιμή: ολόκληρο. */
  on?: number[];
  s?: number;
};
export type PullScene = {
  frames: Frame[];
  names: string[];
  /** Πόσο μεγάλη ζωγραφίζεται κάθε μάζα. Χωρίς τιμή: από τη μάζα της. */
  radii?: number[];
  /** Το όνομα κάθε μάζας μπαίνει πάνω της αντί για κάτω. */
  over?: boolean[];
  probe?: { t: string; body?: true; r?: number; /** Πού γράφεται το όνομα: dx, dy από το σημείο. */ at?: [number, number] };
  /** Δύο σώματα που τραβιούνται μεταξύ τους: δύο ίσα βέλη. */
  pair?: true;
  /** Εικονοστοιχεία για κάθε μονάδα έλξης. */
  scale: number;
  /** Δείχνει και το συνολικό βέλος. */
  sum?: true;
  /** Οι μάζες δεν είναι πάνω στην ίδια ευθεία: τα βέλη ξεκινούν από το ίδιο το σημείο. */
  wide?: true;
  lines?: [number, number][];
  /** Αποστάσεις κάτω από την ευθεία, όταν σταματά η κίνηση στη στάση f. */
  dims?: { f: number; x1: number; x2: number; t: string; row?: 1 }[];
  /** Ρυθμός σε κάθε κομμάτι. in: ξεκινά αργά και επιταχύνεται. out: φρενάρει. Χωρίς τιμή: ομαλά. */
  pace?: ("in" | "out")[];
  /** F: δυνάμεις σε σώμα. g: εντάσεις σε σημείο. */
  sym: "F" | "g";
};
export type PullNow = Moment & { frame: Required<Pick<Frame, "m">> & Frame };

const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function motionOf(scene: PullScene) {
  const fs = scene.frames;
  const full = (f: Frame) => ({ ...f, on: f.on ?? f.m.map(() => 1), s: f.s ?? 1 });
  return {
    legs: fs.length - 1,
    ms: () => 2300,
    at: (leg: number, p: number): PullNow => {
      const a = full(fs[Math.min(leg, fs.length - 1)]);
      const b = full(fs[Math.min(leg + 1, fs.length - 1)]);
      if (p <= 0) return { leg, p: 0, frame: a };
      const pace = scene.pace?.[leg];
      const t = pace === "in" ? p * p : pace === "out" ? 1 - (1 - p) ** 2 : smooth(p);
      return {
        leg,
        p,
        frame: {
          m: a.m.map((x, i) => x.map((v, k) => mix(v, b.m[i][k], t)) as [number, number, number]),
          p: a.p && b.p ? [mix(a.p[0], b.p[0], t), mix(a.p[1], b.p[1], t)] : undefined,
          on: a.on.map((v, i) => mix(v, b.on[i], t)),
          s: mix(a.s, b.s, t),
        },
      };
    },
  };
}

/** Το βέλος που τραβάει το σημείο p προς τη μάζα m: μάζα/απόσταση², με φορά προς τη μάζα. */
export function pullOf(p: [number, number], m: [number, number, number]) {
  const [dx, dy] = [(m[0] - p[0]) / 100, (m[1] - p[1]) / 100];
  const r = Math.hypot(dx, dy);
  const g = m[2] / (r * r);
  return { g, x: (g * dx) / r, y: (g * dy) / r };
}

function Tip({ x1, y1, x2, y2, color, w }: { x1: number; y1: number; x2: number; y2: number; color: string; w: number }) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 2) return null;
  const [ux, uy] = [(x2 - x1) / len, (y2 - y1) / len];
  const h = Math.min(3.2 * w, len);
  const [hx, hy] = [x2 - ux * h, y2 - uy * h];
  return (
    <g>
      {len > h ? <line x1={x1} y1={y1} x2={hx} y2={hy} stroke={color} strokeWidth={w} strokeLinecap="round" /> : null}
      <polygon points={`${x2},${y2} ${hx - uy * 1.7 * w},${hy + ux * 1.7 * w} ${hx + uy * 1.7 * w},${hy - ux * 1.7 * w}`} fill={color} />
    </g>
  );
}

const MAX = 150;
const SIZE = { full: { w: 4, f: 17, dot: 7 }, half: { w: 7, f: 30, dot: 10 }, mini: { w: 15, f: 0, dot: 16 } } as const;

export function PullVis({ scene, now, size, label }: { scene: PullScene; now: PullNow; size: "full" | "half" | "mini"; label: string }) {
  const { w, f, dot } = SIZE[size];
  const { m, p, on = [], s = 1 } = now.frame;
  const mini = size === "mini";
  const R = (i: number) => (scene.radii?.[i] ?? 4 + 9 * Math.cbrt(m[i][2])) * (mini ? 1.7 : size === "half" ? 1.25 : 1);
  const L = (g: number, k = 1) => Math.sign(g) * Math.min(Math.abs(g) * scene.scale, MAX) * k;
  const T = ({ x, y, c = PULL.sum, a = "middle", b, children }: { x: number; y: number; c?: string; a?: "start" | "middle" | "end"; b?: boolean; children: string }) =>
    f ? (
      <text x={Math.min(x, 556 - children.length * f * 0.3)} y={y} fontSize={f} fill={c} textAnchor={a} fontWeight={b ? 700 : 500}>
        {children}
      </text>
    ) : null;
  // Στη μικρογραφία τα βέλη είναι πιο λεπτά και πιο κοντά, για να χωράνε όλα.
  const aw = mini ? 11 : w;
  const step = mini ? 42 : 6 * w;
  const arrows: ReactNode[] = [];
  if (scene.pair) {
    const F = (m[0][2] * m[1][2]) / ((m[1][0] - m[0][0]) / 100) ** 2;
    [0, 1].forEach((i) => {
      const y = m[0][1] - (i ? 40 : 40 + step);
      const to = m[i][0] + (i ? -1 : 1) * Math.max(L(F), 9);
      arrows.push(<Tip key={i} x1={m[i][0]} y1={y} x2={to} y2={y} color={PULL.force} w={aw} />);
    });
  } else if (p) {
    const pulls = m.map((x) => pullOf(p, x));
    if (scene.wide) {
      pulls.forEach((g, i) => {
        const k = L(g.g, on[i]) / g.g;
        arrows.push(<Tip key={i} x1={p[0]} y1={p[1]} x2={p[0] + g.x * k} y2={p[1] + g.y * k} color={BY_MASS[i]} w={w} />);
      });
      if (scene.sum) {
        const [x, y] = [pulls.reduce((a, g) => a + g.x, 0), pulls.reduce((a, g) => a + g.y, 0)];
        const g = Math.hypot(x, y);
        // Οι έλξεις σβήνουν: δεν μένει βέλος.
        if (g * scene.scale > 1) arrows.push(<Tip key="s" x1={p[0]} y1={p[1]} x2={p[0] + (x / g) * L(g, s)} y2={p[1] + (y / g) * L(g, s)} color={PULL.sum} w={w * 1.25} />);
      }
    } else {
      const y0 = p[1] - 32;
      pulls.forEach((g, i) => {
        const y = y0 - step * (m.length - 1 - i + (scene.sum ? 1 : 0));
        if (on[i] > 0.01) arrows.push(<Tip key={i} x1={p[0]} y1={y} x2={p[0] + L(g.x, on[i])} y2={y} color={BY_MASS[i]} w={aw} />);
      });
      const x = pulls.reduce((a, g) => a + g.x, 0);
      if (scene.sum && s > 0.01 && Math.abs(x) * scene.scale > 1) arrows.push(<Tip key="s" x1={p[0]} y1={y0} x2={p[0] + L(x, s)} y2={y0} color={PULL.sum} w={aw * 1.25} />);
    }
  }
  const rest = now.p === 0;
  const lineY = m[0][1];
  return (
    <svg viewBox="0 0 560 290" className="h-auto w-full" role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true}>
      {scene.wide ? (
        <>
          {(scene.lines ?? []).map(([i, j]) => {
            const at = (k: number) => (k < 0 ? p! : m[k]);
            return <line key={`${i}-${j}`} x1={at(i)[0]} y1={at(i)[1]} x2={at(j)[0]} y2={at(j)[1]} stroke="#c8bfb3" strokeWidth={mini ? 5 : 2} strokeDasharray={mini ? undefined : "6 6"} />;
          })}
        </>
      ) : (
        <line x1={24} x2={536} y1={lineY} y2={lineY} stroke="#c8bfb3" strokeWidth={mini ? 5 : 2} strokeDasharray={mini ? undefined : "6 6"} />
      )}
      {m.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={R(i)} fill={scene.pair ? "#8a7a6b" : BY_MASS[i]} fillOpacity={0.9} />
          <T x={x} y={scene.over?.[i] ? y - R(i) - 9 : y + R(i) + f + 2} c="#5c534c" b>
            {scene.names[i]}
          </T>
        </g>
      ))}
      {p && !scene.wide && arrows.length ? <line x1={p[0]} x2={p[0]} y1={p[1]} y2={p[1] - 32 - step * (m.length - 1 + (scene.sum ? 1 : 0))} stroke="#b9b1a8" strokeWidth={mini ? 4 : 1.5} /> : null}
      {arrows}
      {p ? (
        <>
          {scene.probe?.body ? <circle cx={p[0]} cy={p[1]} r={scene.probe.r ? scene.probe.r * (mini ? 1.7 : size === "half" ? 1.25 : 1) : dot * 1.3} fill="#8a7a6b" stroke={PULL.point} strokeWidth={w / 2} /> : <circle cx={p[0]} cy={p[1]} r={dot} fill="#fff" stroke={PULL.point} strokeWidth={w * 0.8} />}
          <T x={p[0] + (scene.probe?.at?.[0] ?? 0) * (f / 17)} y={p[1] + (scene.probe?.at ? scene.probe.at[1] * (f / 17) : dot + f + 6)} b>
            {scene.probe?.t ?? ""}
          </T>
        </>
      ) : null}
      {size === "full" && rest
        ? (scene.dims ?? [])
            .filter((d) => d.f === now.leg)
            .map((d) => {
              const y = lineY + (d.row ? 104 : 74);
              return (
                <g key={d.t + d.x1}>
                  <path d={`M${d.x1} ${y}H${d.x2}M${d.x1} ${y - 6}v12M${d.x2} ${y - 6}v12`} stroke="#2f6bd8" strokeWidth="2" fill="none" />
                  <text x={(d.x1 + d.x2) / 2} y={y - 8} fontSize={16} textAnchor="middle" fill="#24487f" fontWeight={600}>
                    <Label t={d.t} />
                  </text>
                </g>
              );
            })
        : null}
    </svg>
  );
}

function Legend({ x, compare }: { x: Case<PullScene>; compare?: boolean }) {
  const { scene: s } = x;
  const what = s.sym === "F" ? "έλξη" : "ένταση";
  return (
    <p className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-0.5 text-[13px] leading-5 text-[#5c534c]">
      {s.pair ? (
        <Dot c={PULL.force}>η έλξη, ένα βέλος σε κάθε σώμα</Dot>
      ) : (
        <>
          {s.names.map((n, i) => (
            <Dot key={i} c={BY_MASS[i]}>
              {what} από {n}
            </Dot>
          ))}
          {s.sum ? <Dot c={PULL.sum}>το αποτέλεσμα</Dot> : null}
        </>
      )}
      <span>{compare ? "Τα βέλη των δύο σχημάτων δεν έχουν την ίδια κλίμακα." : "Τα μεγέθη των μαζών δεν είναι σε κλίμακα."}</span>
    </p>
  );
}

export const PULL_VIS: FamilyVis<PullScene, PullNow> = {
  motionOf,
  Vis: PullVis,
  Legend,
  // Δύο σώματα: στην αρχή, όπου τα βέλη είναι ακόμα μεγάλα. Αλλιώς στο τέλος, με το αποτέλεσμα.
  thumb: (scene) => motionOf(scene).at(scene.pair ? 0 : scene.frames.length - 1, 0),
};

/* ─────────── ακίνητο σχήμα ─────────── */

/** Ένα κομμάτι του σχήματος (540 × ύψος h). on: πότε φαίνεται. Χωρίς on φαίνεται από την αρχή. */
export type Shape = { on?: number } & (
  | { k: "ball"; x: number; y: number; r: number; c?: string; t: string; at?: [number, number] }
  | { k: "dot"; x: number; y: number; t: string; at?: [number, number] }
  | { k: "arrow"; x: number; y: number; dx: number; dy: number; c: string; t?: string; at?: [number, number] }
  | { k: "dim"; x1: number; x2: number; y: number; t: string }
  | { k: "line"; x1: number; y1: number; x2: number; y2: number; t?: string; at?: [number, number] }
  | { k: "text"; x: number; y: number; t: string; c?: string }
);
export type PullFig = { pull: Shape[]; h: number; label: string; /** Ευθεία πάνω στην οποία μπαίνουν οι θέσεις του σχεδίου. */ y?: number; /** Τα ονόματα είναι πάνω από την ευθεία, άρα το «εδώ το έβαλες» μπαίνει κάτω. */ under?: boolean };

export function PullFigure({ fig, seen, ghost }: { fig: PullFig; seen: (on: number) => boolean; ghost?: number | null }) {
  const INK = { fontSize: 15, fontWeight: 600 } as const;
  const text = (x: number, y: number, t: string, c = "#2c2825", key?: string) => (
    <text key={key} x={x} y={y} textAnchor="middle" {...INK} fill={c}>
      <Label t={t} />
    </text>
  );
  return (
    <svg viewBox={`0 0 540 ${fig.h}`} className="w-full" role="img" aria-label={fig.label}>
      {fig.pull.map((s, i) => {
        if (s.on !== undefined && !seen(s.on)) return null;
        switch (s.k) {
          case "ball":
            return (
              <g key={i}>
                <circle cx={s.x} cy={s.y} r={s.r} fill={s.c ?? "#8a7a6b"} />
                {text(s.x + (s.at?.[0] ?? 0), s.y + (s.at?.[1] ?? s.r + 18), s.t)}
              </g>
            );
          case "dot":
            return (
              <g key={i}>
                <circle cx={s.x} cy={s.y} r={6} fill="#fff" stroke="#2c2825" strokeWidth={3} />
                {text(s.x + (s.at?.[0] ?? 0), s.y + (s.at?.[1] ?? 24), s.t)}
              </g>
            );
          case "arrow":
            return (
              <g key={i}>
                <Tip x1={s.x} y1={s.y} x2={s.x + s.dx} y2={s.y + s.dy} color={s.c} w={3.5} />
                {s.t ? text(s.x + s.dx + (s.at?.[0] ?? 0), s.y + s.dy + (s.at?.[1] ?? -10), s.t, s.c) : null}
              </g>
            );
          case "dim":
            return (
              <g key={i}>
                <path d={`M${s.x1} ${s.y}H${s.x2}M${s.x1} ${s.y - 5}v10M${s.x2} ${s.y - 5}v10`} stroke="#2f6bd8" strokeWidth="2" fill="none" />
                {text((s.x1 + s.x2) / 2, s.y + 18, s.t, "#24487f")}
              </g>
            );
          case "line":
            return (
              <g key={i}>
                <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke="#b9b1a8" strokeWidth="1.5" strokeDasharray="5 5" />
                {s.t ? text((s.x1 + s.x2) / 2 + (s.at?.[0] ?? 0), (s.y1 + s.y2) / 2 + (s.at?.[1] ?? -8), s.t, "#24487f") : null}
              </g>
            );
          default:
            return text(s.x, s.y, s.t, s.c, String(i));
        }
      })}
      {typeof ghost === "number" && fig.y !== undefined ? (
        <g>
          <circle cx={ghost} cy={fig.y} r="9" fill="none" stroke="#d9342b" strokeWidth="3" strokeDasharray="4 3" />
          {text(Math.max(56, Math.min(484, ghost)), fig.under ? fig.y + 48 : fig.y - 20, "εδώ το έβαλες", "#7c1d17")}
        </g>
      ) : null}
    </svg>
  );
}
