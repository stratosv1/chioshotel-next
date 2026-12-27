"use client";

// Τα κινούμενα σχήματα των πιστών. Κάθε σχήμα ζωγραφίζεται από λίγες παραμέτρους p.
// Ανάμεσα σε δύο στάσεις οι παράμετροι αλλάζουν με το mix, που κρατά τη σωστή φυσική.
import type { ReactNode } from "react";
import { Arrow, SpaceView } from "../stories/Stories";

export type P = Record<string, number>;
export type Col = { name: string; v: number; color: string };
type Stage = { draw: (p: P) => ReactNode; cols?: (p: P) => Col[]; legend: [string, string, string][]; mix?: (a: P, b: P, t: number) => P };

const GREEN = "#1f8a70";
const RED = "#d9342b";
const BLUE = "#3d7fd6";
const DARK = "#2c2825";
const GREY = "#857261";
const PURPLE = "#6a4c93";
const ORANGE = "#c9822f";

const smooth = (t: number) => t * t * (3 - 2 * t);
/** Απλή ομαλή μετάβαση όλων των παραμέτρων. */
export const blend = (a: P, b: P, t: number): P => Object.fromEntries(Object.keys(b).map((k) => [k, (a[k] ?? b[k]) + (b[k] - (a[k] ?? b[k])) * smooth(t)]));
const linear = (a: P, b: P, t: number): P => Object.fromEntries(Object.keys(b).map((k) => [k, (a[k] ?? b[k]) + (b[k] - (a[k] ?? b[k])) * t]));

const energy = (p: P): Col[] => [
  { name: "Κινητική K", v: p.K, color: GREEN },
  { name: "Δυναμική U", v: p.U, color: PURPLE },
  { name: "Ολική E", v: p.K + p.U, color: DARK },
];
const Uof = (r: number) => (r >= 50 ? 0 : -64 / r);

/** Κατακόρυφη κίνηση με διατήρηση ενέργειας, ή με μηχανή (b.eng = 1). Χρόνος από dt = dr/υ. */
function vertical(a: P, b: P, t: number): P {
  const r0 = Math.min(a.r, 12);
  const r1 = Math.min(b.r, 12);
  const E = a.K + Uof(a.r);
  const Kat = (r: number) => (b.eng ? (b.K * (r - r0)) / (r1 - r0) : Math.max(E - Uof(r), 0));
  // Πυκνά σημεία εκεί όπου η ταχύτητα είναι μικρή: στην αρχή της πτώσης ή στο τέλος της ανόδου.
  const slowEnd = !b.eng && r1 > r0;
  const at = (s: number) => r0 + (r1 - r0) * (slowEnd ? 1 - (1 - s) * (1 - s) : s * s);
  const N = 200;
  const ts = [0];
  for (let k = 1; k <= N; k++) ts.push(ts[k - 1] + Math.abs(at(k / N) - at((k - 1) / N)) / Math.sqrt(Math.max(Kat((at(k / N) + at((k - 1) / N)) / 2), 1e-3)));
  const time = t * ts[N];
  const j = Math.max(1, ts.findIndex((x) => x >= time));
  const r = at((j - 1 + (time - ts[j - 1]) / (ts[j] - ts[j - 1] || 1)) / N);
  return { ...b, r, K: Kat(r), U: Uof(r), dir: r1 > r0 ? -1 : 1 };
}

/** Κυκλική τροχιά που μπορεί να αλλάζει ακτίνα: ψηλότερα γυρίζει πιο αργά (Kepler). */
function orbiting(a: P, b: P, t: number): P {
  const r = (s: number) => a.r + (b.r - a.r) * smooth(s);
  const w = (s: number) => Math.pow(Math.max(r(s), 1), -1.5);
  let done = 0;
  let all = 0;
  for (let k = 0; k < 80; k++) {
    all += w((k + 0.5) / 80);
    done += w((t * (k + 0.5)) / 80) * t;
  }
  return { ...linear(a, b, t), r: r(t), turn: a.turn + (b.turn - a.turn) * (done / all) };
}

/** Έλλειψη 2R–6R (a = 4R, e = 1/2): ίσα εμβαδά σε ίσους χρόνους. nu = γωνία από το περίγειο. */
const meanOf = (nu: number) => {
  const turns = Math.floor((nu + Math.PI) / (2 * Math.PI));
  const E = 2 * Math.atan(Math.tan((nu - turns * 2 * Math.PI) / 2) / Math.sqrt(3));
  return E - 0.5 * Math.sin(E) + turns * 2 * Math.PI;
};
function kepler(a: P, b: P, t: number): P {
  const Ma = meanOf(a.nu + 1e-9);
  const M = Ma + (meanOf(b.nu - 1e-9) - Ma) * t;
  let E = M;
  for (let k = 0; k < 12; k++) E -= (E - 0.5 * Math.sin(E) - M) / (1 - 0.5 * Math.cos(E));
  const turns = Math.floor((E + Math.PI) / (2 * Math.PI));
  const nu = 2 * Math.atan(Math.sqrt(3) * Math.tan((E - turns * 2 * Math.PI) / 2)) + turns * 2 * Math.PI;
  const r = 3 / (1 + 0.5 * Math.cos(nu));
  return { nu, K: 64 * (1 / r - 1 / 8), U: -64 / r };
}

function Svg({ children, label, h = 250 }: { children: ReactNode; label: string; h?: number }) {
  return (
    <svg viewBox={`0 0 320 ${h}`} className="mx-auto h-auto w-full max-w-[330px]" role="img" aria-label={label}>
      {children}
    </svg>
  );
}
function T({ x, y, c = DARK, s = 15, a = "middle", children }: { x: number; y: number; c?: string; s?: number; a?: "start" | "middle" | "end"; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={s} fontWeight={700} fill={c} textAnchor={a}>
      {children}
    </text>
  );
}
const Earth = ({ cx, cy, r }: { cx: number; cy: number; r: number }) => (
  <>
    <circle cx={cx} cy={cy} r={r} fill={BLUE} />
    <ellipse cx={cx - r * 0.25} cy={cy - r * 0.25} rx={r * 0.35} ry={r * 0.25} fill="#7fb36a" />
  </>
);

/** Σώμα σε κύκλο γύρω από τη Γη. pull/speed: μήκη βελών. */
function Orbit({ p, sun, geo, clock }: { p: P; sun?: boolean; geo?: boolean; /** Κρατά στο σχήμα την αρχή: ταχύτητα και τόξο που έκανε. */ clock?: boolean }) {
  const [cx, cy] = [160, 125];
  const unit = clock ? 40 : 22;
  const px = unit * (p.r <= 4 ? p.r : 4.4);
  const x = cx + px * Math.cos(p.turn);
  const y = cy - px * Math.sin(p.turn);
  const v = 14 + 42 * Math.sqrt(Math.max(p.K, 0) / 16);
  const f = 14 + 60 / (p.r * p.r);
  return (
    <Svg label="Σώμα σε κυκλική τροχιά">
      {sun ? <circle cx={cx} cy={cy} r={26} fill="#f0b429" /> : <Earth cx={cx} cy={cy} r={unit} />}
      {p.r > 1.05 && <circle cx={cx} cy={cy} r={px} fill="none" stroke={PURPLE} strokeDasharray="5 5" />}
      {geo && (
        <>
          <line x1={cx + 22 * Math.cos(p.turn)} y1={cy - 22 * Math.sin(p.turn)} x2={x} y2={y} stroke={ORANGE} strokeDasharray="3 4" />
          <circle cx={cx + 22 * Math.cos(p.turn)} cy={cy - 22 * Math.sin(p.turn)} r={6} fill={ORANGE} />
        </>
      )}
      {clock && (
        <>
          <polyline points={Array.from({ length: 61 }, (_, n) => [cx + px * Math.cos((p.turn * n) / 60), cy - px * Math.sin((p.turn * n) / 60)].join()).join(" ")} fill="none" stroke={ORANGE} strokeWidth={4} />
          <g opacity={0.35}>
            <Arrow x1={cx + px} y1={cy} x2={cx + px} y2={cy - v} color={GREEN} />
          </g>
          <circle cx={cx + px} cy={cy} r={5} fill="#fff" stroke={ORANGE} strokeWidth={2} />
        </>
      )}
      {p.K > 0.01 && <Arrow x1={x} y1={y} x2={x - v * Math.sin(p.turn)} y2={y - v * Math.cos(p.turn)} color={GREEN} />}
      {p.r > 1.05 && <Arrow x1={x} y1={y} x2={x - f * Math.cos(p.turn)} y2={y + f * Math.sin(p.turn)} color={RED} />}
      <circle cx={x} cy={y} r={sun ? 9 : 7} fill={sun ? BLUE : DARK} />
    </Svg>
  );
}

/** Δύο δορυφόροι, ακτίνες 1 προς 4: a και b είναι οι γύροι που έκαναν. */
function Two({ p }: { p: P }) {
  const [cx, cy] = [130, 125];
  return (
    <Svg label="Δύο δορυφόροι σε δύο κύκλους">
      <Earth cx={cx} cy={cy} r={14} />
      {([[28, p.a, 44, DARK, "1"], [104, p.b, 22, ORANGE, "2"]] as const).map(([R, n, v, color, name]) => {
        const f = 2 * Math.PI * n;
        const [x, y] = [cx + R * Math.cos(f), cy - R * Math.sin(f)];
        return (
          <g key={name}>
            <circle cx={cx} cy={cy} r={R} fill="none" stroke={PURPLE} strokeDasharray="5 5" />
            <Arrow x1={x} y1={y} x2={x - v * Math.sin(f)} y2={y - v * Math.cos(f)} color={GREEN} />
            <circle cx={x} cy={y} r={7} fill={color} />
            <T x={x + 14 * Math.cos(f)} y={y - 14 * Math.sin(f) + 5} c={color}>{name}</T>
          </g>
        );
      })}
      <T x={262} y={40} a="start">Γύροι</T>
      <T x={262} y={62} a="start">1: {p.a.toFixed(1).replace(".", ",")}</T>
      <T x={262} y={84} c={ORANGE} a="start">2: {p.b.toFixed(1).replace(".", ",")}</T>
    </Svg>
  );
}

function Ellipse({ p }: { p: P }) {
  const [fx, fy, k] = [112, 125, 24];
  const r = 3 / (1 + 0.5 * Math.cos(p.nu));
  const x = fx - k * r * Math.cos(p.nu);
  const y = fy + k * r * Math.sin(p.nu);
  const [tx, ty] = [Math.sin(p.nu), 0.5 + Math.cos(p.nu)];
  const L = (60 * Math.sqrt(p.K / 24)) / Math.hypot(tx, ty);
  return (
    <Svg label="Ελλειπτική τροχιά γύρω από τη Γη">
      <ellipse cx={fx + 2 * k} cy={fy} rx={4 * k} ry={4 * k * 0.866} fill="none" stroke={PURPLE} strokeDasharray="5 5" />
      <Earth cx={fx} cy={fy} r={k} />
      <T x={38} y={130}>Π</T>
      <T x={284} y={130}>Α</T>
      <Arrow x1={x} y1={y} x2={x + tx * L} y2={y + ty * L} color={GREEN} />
      <circle cx={x} cy={y} r={7} fill={DARK} />
    </Svg>
  );
}

function Escape({ p }: { p: P }) {
  const [cx, cy, k] = [120, 160, 30];
  const at = (nu: number) => {
    const r = 4 / (1 + Math.cos(nu));
    return [cx + k * r * Math.cos(nu), cy - k * r * Math.sin(nu)];
  };
  const [x, y] = at(p.nu);
  const L = 20 + 32 * Math.sqrt(p.K / 16);
  return (
    <Svg label="Ο δορυφόρος παίρνει ώθηση και φεύγει">
      <Earth cx={cx} cy={cy} r={k} />
      <circle cx={cx} cy={cy} r={2 * k} fill="none" stroke={PURPLE} strokeDasharray="5 5" />
      <polyline points={Array.from({ length: 40 }, (_, n) => at((n / 39) * 1.76).join()).join(" ")} fill="none" stroke={GREEN} strokeDasharray="6 5" strokeWidth={2} />
      <T x={150} y={18} c={GREEN} a="start">προς το ∞</T>
      {p.K > 0.01 && <Arrow x1={x} y1={y} x2={x - L * Math.sin(p.nu / 2)} y2={y - L * Math.cos(p.nu / 2)} color={GREEN} />}
      <circle cx={x} cy={y} r={7} fill={DARK} />
    </Svg>
  );
}

/** Δύο δορυφόροι σε αντίθετη φορά. s: 0–1 πλησιάζουν, 1 συγκρούονται, 1–2 πέφτουν μαζί. */
function Crash({ p }: { p: P }) {
  const [cx, cy] = [160, 140];
  const th = Math.min(p.s, 1) * (Math.PI / 2);
  const y = cy - 100 + 50 * Math.max(p.s - 1, 0) ** 2;
  return (
    <Svg label="Δύο δορυφόροι συγκρούονται και πέφτουν">
      <Earth cx={cx} cy={cy} r={50} />
      <circle cx={cx} cy={cy} r={100} fill="none" stroke={PURPLE} strokeDasharray="5 5" />
      {p.s < 1 ? (
        [1, -1].map((d) => {
          const x = cx + d * 100 * Math.cos(th);
          const yy = cy - 100 * Math.sin(th);
          return (
            <g key={d}>
              <Arrow x1={x} y1={yy} x2={x - d * 40 * Math.sin(th)} y2={yy - 40 * Math.cos(th)} color={GREEN} />
              <circle cx={x} cy={yy} r={8} fill={d > 0 ? DARK : ORANGE} />
            </g>
          );
        })
      ) : (
        <>
          {p.s > 1.05 && <Arrow x1={cx - 22} y1={y - 12 - 34 * (p.s - 1)} x2={cx - 22} y2={y} color={GREEN} />}
          <circle cx={cx - 6} cy={y - 5} r={8} fill={ORANGE} />
          <circle cx={cx + 6} cy={y - 5} r={8} fill={DARK} />
        </>
      )}
    </Svg>
  );
}

/** Δύο σώματα που έλκονται. d: απόσταση, m1/m2: μεγέθη, f: μήκος βέλους έλξης, v1/v2: ταχύτητες. */
function Pair({ p }: { p: P }) {
  const share = p.cm ? p.m2 / (p.m1 + p.m2) : 0.5;
  const x1 = 160 - p.d * share;
  const x2 = 160 + p.d * (1 - share);
  const [r1, r2] = [11 * Math.cbrt(p.m1), 11 * Math.cbrt(p.m2)];
  return (
    <Svg label="Δύο σώματα που έλκονται" h={170}>
      <line x1={x1} x2={x2} y1={80} y2={80} stroke="#c8bfb3" strokeDasharray="5 5" />
      <circle cx={x1} cy={80} r={r1} fill={ORANGE} />
      <circle cx={x2} cy={80} r={r2} fill={GREEN} />
      <T x={x1} y={126}>m₁</T>
      <T x={x2} y={126}>m₂</T>
      <Arrow x1={x1} y1={80} x2={x1 + p.f} y2={80} color={RED} />
      <Arrow x1={x2} y1={80} x2={x2 - p.f} y2={80} color={RED} />
      {p.v1 > 0.05 && <Arrow x1={x1} y1={48} x2={x1 + 11 * p.v1} y2={48} color={DARK} />}
      {p.v2 > 0.05 && <Arrow x1={x2} y1={48} x2={x2 - 11 * p.v2} y2={48} color={DARK} />}
    </Svg>
  );
}
/** Πλησιάζουν από την ηρεμία: U = −12/δ (J), δ = d/αρχική. m₂ = 2·m₁, άρα K₁ = 2·K₂. */
function approach(a: P, b: P, t: number): P {
  const k = (s: number) => a.q + (b.q - a.q) * s * s;
  const N = 100;
  const ts = [0];
  for (let n = 1; n <= N; n++) ts.push(ts[n - 1] + (k((n - 1) / N) - k(n / N)) / Math.sqrt(Math.max(12 / k((n - 0.5) / N) - 12, 1e-3)));
  const j = Math.max(1, ts.findIndex((x) => x >= t * ts[N]));
  return nearing(k((j - 1 + (t * ts[N] - ts[j - 1]) / (ts[j] - ts[j - 1])) / N));
}
export const nearing = (q: number): P => {
  const K = 12 / q - 12;
  return { q, d: 210 * q, cm: 1, m1: 1, m2: 2, f: Math.min(14 / (q * q), 46), v1: Math.sqrt((4 * K) / 3), v2: Math.sqrt(K / 3), K1: (2 * K) / 3, K2: K / 3, U: -12 / q };
};

/** Μικρό σώμα ανάμεσα σε m₁ (G·m₁ = 4·10¹⁴) και m₂ = 4·m₁, σε απόσταση 60.000 km. x σε χιλιάδες km. */
export const midway = (x: number) => ({ g1: 400 / (x * x), g2: 1600 / ((60 - x) * (60 - x)), V1: -400 / x, V2: -1600 / (60 - x) });
function Mid({ p }: { p: P }) {
  const { g1, g2 } = midway(p.x);
  const X = 40 + 4 * p.x;
  const L = (g: number) => 8 + 15 * Math.min(g, 4);
  return (
    <Svg label="Μικρό σώμα ανάμεσα σε δύο μάζες" h={170}>
      <line x1={40} x2={280} y1={85} y2={85} stroke="#c8bfb3" strokeDasharray="5 5" />
      <circle cx={40} cy={85} r={13} fill={ORANGE} />
      <circle cx={280} cy={85} r={21} fill={GREEN} />
      <T x={40} y={128}>m₁</T>
      <T x={272} y={128}>m₂ = 4·m₁</T>
      <Arrow x1={X} y1={42} x2={X - L(g1)} y2={42} color={ORANGE} />
      <Arrow x1={X} y1={58} x2={X + L(g2)} y2={58} color={GREEN} />
      <circle cx={X} cy={85} r={7} fill={DARK} />
    </Svg>
  );
}

/** Ισόπλευρο τρίγωνο. a, b: οι δύο δυνάμεις στην πάνω μάζα, s: η συνισταμένη, e1–e3: τα ζευγάρια. */
/** Σημείο έξω από τις δύο μάζες, y χιλιάδες km αριστερά από το m₁: οι δύο εντάσεις δείχνουν προς την ίδια μεριά. */
export const outside = (y: number) => ({ g1: 400 / (y * y), g2: 1600 / ((60 + y) * (60 + y)) });
function Out({ p }: { p: P }) {
  const { g1, g2 } = outside(p.y);
  const X = 172 - 2 * p.y;
  const L = (g: number) => 10 + 34 * g;
  return (
    <Svg label="Μικρό σώμα έξω από τις δύο μάζες, στην ίδια ευθεία" h={170}>
      <line x1={20} x2={296} y1={95} y2={95} stroke="#c8bfb3" strokeDasharray="5 5" />
      <circle cx={172} cy={95} r={13} fill={ORANGE} />
      <circle cx={286} cy={95} r={21} fill={GREEN} />
      <T x={172} y={138}>m₁</T>
      <T x={274} y={138}>m₂ = 4·m₁</T>
      <Arrow x1={X} y1={30} x2={X + L(g1)} y2={30} color={ORANGE} />
      <Arrow x1={X} y1={46} x2={X + L(g2)} y2={46} color={GREEN} />
      <Arrow x1={X} y1={66} x2={X + L(g1) + L(g2)} y2={66} color={DARK} w={4} />
      <circle cx={X} cy={95} r={7} fill={DARK} />
    </Svg>
  );
}
function Tri({ p }: { p: P }) {
  const pts = [[160, 40], [70, 196], [250, 196]];
  const pairs = [[0, 1], [0, 2], [1, 2]];
  return (
    <Svg label="Τρεις ίσες μάζες σε ισόπλευρο τρίγωνο" h={230}>
      {pairs.map(([i, j], n) => (
        <line key={n} x1={pts[i][0]} y1={pts[i][1]} x2={pts[j][0]} y2={pts[j][1]} stroke={(p[`e${n + 1}`] ?? 0) > 0.5 ? PURPLE : "#c8bfb3"} strokeWidth={1.5 + 4 * (p[`e${n + 1}`] ?? 0)} strokeDasharray={(p[`e${n + 1}`] ?? 0) > 0.5 ? undefined : "5 5"} />
      ))}
      {pts.map(([x, y], n) => (
        <circle key={x} cx={x} cy={y} r={13} fill={p.a === undefined ? GREEN : [GREY, ORANGE, GREEN][n]} />
      ))}
      <Arrow x1={160} y1={40} x2={160 - 35 * (p.a ?? 0)} y2={40 + 60.6 * (p.a ?? 0)} color={ORANGE} />
      <Arrow x1={160} y1={40} x2={160 + 35 * (p.b ?? 0)} y2={40 + 60.6 * (p.b ?? 0)} color={GREEN} />
      <Arrow x1={160} y1={40} x2={160} y2={40 + 121 * (p.s ?? 0)} color={DARK} />
    </Svg>
  );
}

function Binary({ p }: { p: P }) {
  const [cx, cy] = [160, 125];
  const [c, s] = [Math.cos(p.turn), Math.sin(p.turn)];
  return (
    <Svg label="Διπλός αστέρας">
      <circle cx={cx} cy={cy} r={40} fill="none" stroke="#c8bfb3" strokeDasharray="4 4" />
      <circle cx={cx} cy={cy} r={100} fill="none" stroke="#c8bfb3" strokeDasharray="4 4" />
      <line x1={cx - 40 * c} y1={cy + 40 * s} x2={cx + 100 * c} y2={cy - 100 * s} stroke="#c8bfb3" />
      <circle cx={cx} cy={cy} r={4} fill={DARK} />
      <Arrow x1={cx - 40 * c} y1={cy + 40 * s} x2={cx - 5 * c} y2={cy + 5 * s} color={RED} />
      <Arrow x1={cx + 100 * c} y1={cy - 100 * s} x2={cx + 65 * c} y2={cy - 65 * s} color={RED} />
      <circle cx={cx - 40 * c} cy={cy + 40 * s} r={17} fill={GREEN} />
      <circle cx={cx + 100 * c} cy={cy - 100 * s} r={12} fill={ORANGE} />
    </Svg>
  );
}

function Planet({ p }: { p: P }) {
  const g = p.M / (p.R * p.R);
  const y = 238 - 80 * p.R;
  return (
    <Svg label="Πλανήτης με σώμα στην επιφάνειά του">
      <circle cx={160} cy={238} r={Math.max(80 * p.R, 1)} fill={p.R > 1.02 || p.M > 1.02 ? ORANGE : BLUE} fillOpacity={0.45 + 0.07 * p.M} />
      <Arrow x1={160} y1={y - 7} x2={160} y2={y - 7 + 14 + 26 * g} color={RED} />
      <circle cx={160} cy={y - 7} r={7} fill={DARK} />
    </Svg>
  );
}

/** Ζυγαριά. N, w σε N. a: επιτάχυνση ασανσέρ (+ πάνω). f: μετατόπιση των ορόφων σε px. */
function Scale({ p, where }: { p: P; where: "lift" | "orbit" | "equator" }) {
  const free = p.N < 1 && where !== "equator" ? 1 : 0;
  const cut = where === "lift" && p.cut;
  const spin = p.turn ?? 0;
  const R = where === "orbit" ? 34 : 28;
  return (
    <Svg label="Άνθρωπος πάνω σε ζυγαριά">
      {where === "lift" &&
        [0, 1, 2, 3, 4, 5].map((n) => {
          const y = ((((n * 50 + p.f) % 300) + 300) % 300) - 20;
          return <line key={n} x1={20} x2={76} y1={y} y2={y} stroke="#c8bfb3" strokeWidth={4} />;
        })}
      {where !== "equator" && <rect x={88} y={24} width={150} height={196} rx={where === "orbit" ? 30 : 6} fill="none" stroke={GREY} strokeWidth={2} />}
      {where === "lift" && <line x1={163} x2={163} y1={0} y2={cut ? 9 : 24} stroke={GREY} strokeWidth={2} />}
      {where !== "lift" && (
        <>
          <Earth cx={44} cy={60} r={where === "orbit" ? 24 : 28} />
          {where === "orbit" && <circle cx={44} cy={60} r={R} fill="none" stroke={PURPLE} strokeDasharray="4 4" />}
          <circle cx={44 + R * Math.cos(spin)} cy={60 - R * Math.sin(spin)} r={6} fill={DARK} />
        </>
      )}
      <g transform={`translate(0 ${-16 * free})`}>
        <circle cx={163} cy={82} r={14} fill={DARK} />
        <rect x={150} y={99} width={26} height={68} rx={8} fill={DARK} />
        <Arrow x1={188} y1={110} x2={188} y2={110 + p.w / 9} color={RED} />
      </g>
      <rect x={130} y={190} width={66} height={16} rx={3} fill={ORANGE} />
      {p.N > 1 && <Arrow x1={138} y1={190} x2={138} y2={190 - p.N / 9} color={GREEN} />}
      {Math.abs(p.a ?? 0) > 0.1 && <Arrow x1={268} y1={p.a > 0 ? 150 : 90} x2={268} y2={p.a > 0 ? 90 : 150} color={DARK} />}
      {Math.abs(p.a ?? 0) > 0.1 && <T x={286} y={126}>a</T>}
    </Svg>
  );
}

const SPEED: [string, string, string] = [GREEN, "Πράσινο", "ταχύτητα"];
const WEIGHT: [string, string, string] = [RED, "Κόκκινο", "βάρος"];
/** Στο SpaceView οι μεγάλες αποστάσεις είναι στριμωγμένες για να χωρέσουν. */
const NOT_TO_SCALE: [string, string, string] = ["#5c534c", "Προσοχή", "οι αποστάσεις δεν είναι σε κλίμακα"];
const scaleLegend: [string, string, string][] = [WEIGHT, [GREEN, "Πράσινο", "δύναμη N της ζυγαριάς"]];
const scaleCols = (p: P): Col[] => [
  { name: "Βάρος w", v: p.w, color: RED },
  { name: "Ζυγαριά N", v: p.N, color: GREEN },
];
/** Προς το «πάρα πολύ μακριά» (r = 99) το σώμα ανεβαίνει ως την κορυφή του σχήματος, περίπου 12R. */
const rise = (a: P, b: P, t: number): P => blend(a, { ...b, r: Math.min(b.r, 12) }, t);
const field = (p: P) => <SpaceView r={p.r} K={0} path="rest" live earthR still />;

export const STAGES: Record<string, Stage> = {
  vertical: { draw: (p) => <SpaceView r={p.r} K={p.K / 64} path={p.dir < 0 ? "up" : p.dir > 0 ? "down" : "rest"} live earthR />, cols: energy, legend: [SPEED, WEIGHT, NOT_TO_SCALE], mix: vertical },
  gfield: { draw: field, cols: (p) => [{ name: "Ένταση g", v: p.r >= 50 ? 0 : 10 / (p.r * p.r), color: BLUE }], legend: [WEIGHT, NOT_TO_SCALE], mix: rise },
  vfield: { draw: field, cols: (p) => [{ name: "Δυναμικό V", v: Uof(p.r), color: PURPLE }], legend: [WEIGHT, NOT_TO_SCALE], mix: rise },
  lift: { draw: field, cols: (p) => [{ name: "Δυναμική U", v: Uof(p.r), color: PURPLE }], legend: [WEIGHT, NOT_TO_SCALE], mix: rise },
  liftplain: { draw: (p) => <div className="mx-auto max-w-[270px]">{field(p)}</div>, legend: [WEIGHT, NOT_TO_SCALE] },
  planet: { draw: (p) => <Planet p={p} />, cols: (p) => [{ name: "Ένταση g", v: (10 * p.M) / (p.R * p.R), color: BLUE }], legend: [[RED, "Κόκκινο", "βάρος του σώματος"]] },
  orbit: { draw: (p) => <Orbit p={p} />, legend: [SPEED, WEIGHT], mix: orbiting },
  orbitE: { draw: (p) => <Orbit p={p} />, cols: energy, legend: [SPEED, WEIGHT], mix: orbiting },
  clock: { draw: (p) => <Orbit p={p} clock />, legend: [SPEED, WEIGHT, [ORANGE, "Πορτοκαλί", "το κομμάτι του κύκλου που έκανε"]], mix: orbiting },
  two: {
    draw: (p) => <Two p={p} />,
    cols: () => [
      { name: "Ταχύτητα υ₁", v: 5.66, color: DARK },
      { name: "Ταχύτητα υ₂", v: 2.83, color: ORANGE },
    ],
    legend: [SPEED, [DARK, "Μαύρος", "ο κοντινός, 1"], [ORANGE, "Πορτοκαλί", "ο μακρινός, 2"]],
    mix: linear,
  },
  geo: { draw: (p) => <Orbit p={p} geo />, legend: [SPEED, WEIGHT, [ORANGE, "Πορτοκαλί", "ένα σημείο στον ισημερινό"]], mix: orbiting },
  sun: { draw: (p) => <Orbit p={p} sun />, legend: [SPEED, [RED, "Κόκκινο", "έλξη του Ήλιου"]], mix: orbiting },
  ellipse: { draw: (p) => <Ellipse p={p} />, cols: energy, legend: [SPEED], mix: kepler },
  escape: {
    draw: (p) => <Escape p={p} />,
    cols: energy,
    legend: [SPEED],
    mix: (a, b, t) => {
      if (b.nu === a.nu) return linear(a, b, t);
      const nu = b.nu * t;
      const r = 4 / (1 + Math.cos(nu));
      return { nu, K: 64 / r, U: -64 / r };
    },
  },
  crash: {
    draw: (p) => <Crash p={p} />,
    cols: energy,
    legend: [SPEED],
    mix: (a, b, t) => {
      if (b.s <= 1) return { s: t, K: 16, U: -32 };
      const r = 2 - t * t;
      return { s: 1 + t, K: 64 / r - 32, U: -64 / r };
    },
  },
  force: {
    draw: (p) => <Pair p={p} />,
    cols: (p) => [
      { name: "Δύναμη στο m₁", v: p.F, color: ORANGE },
      { name: "Δύναμη στο m₂", v: p.F, color: GREEN },
    ],
    legend: [[RED, "Κόκκινο", "η έλξη που δέχεται το κάθε σώμα"]],
  },
  apart: { draw: (p) => <Pair p={{ ...p, d: 230 * (1 - 0.6 / p.q), f: 34 / (p.q * p.q) }} />, cols: (p) => [{ name: "Δυναμική U", v: p.q >= 50 ? 0 : -12 / p.q, color: PURPLE }], legend: [[RED, "Κόκκινο", "έλξη"]], mix: (a, b, t) => ({ ...b, q: b.q >= 50 ? a.q + 14 * smooth(t) : a.q + (b.q - a.q) * smooth(t) }) },
  approach: {
    draw: (p) => <Pair p={p} />,
    cols: (p) => [
      { name: "K του m₁", v: p.K1, color: ORANGE },
      { name: "K του m₂", v: p.K2, color: GREEN },
      { name: "Δυναμική U", v: p.U, color: PURPLE },
      { name: "Ολική E", v: p.K1 + p.K2 + p.U, color: DARK },
    ],
    legend: [[RED, "Κόκκινο", "έλξη"], [DARK, "Μαύρο", "ταχύτητα"]],
    mix: approach,
  },
  midg: {
    draw: (p) => <Mid p={p} />,
    cols: (p) => [
      { name: "Ένταση g₁", v: midway(p.x).g1, color: ORANGE },
      { name: "Ένταση g₂", v: midway(p.x).g2, color: GREEN },
      { name: "Μέτρο ολικής", v: Math.abs(midway(p.x).g1 - midway(p.x).g2), color: DARK },
    ],
    legend: [[ORANGE, "Πορτοκαλί", "ένταση από το m₁"], [GREEN, "Πράσινο", "ένταση από το m₂"]],
  },
  outg: {
    draw: (p) => <Out p={p} />,
    cols: (p) => [
      { name: "Ένταση g₁", v: outside(p.y).g1, color: ORANGE },
      { name: "Ένταση g₂", v: outside(p.y).g2, color: GREEN },
      { name: "Μέτρο ολικής", v: outside(p.y).g1 + outside(p.y).g2, color: DARK },
    ],
    legend: [[ORANGE, "Πορτοκαλί", "ένταση από το m₁"], [GREEN, "Πράσινο", "ένταση από το m₂"], [DARK, "Μαύρο", "η ολική"]],
  },
  midV: {
    draw: (p) => <Mid p={p} />,
    cols: (p) => [
      { name: "Από το m₁", v: midway(p.x).V1, color: ORANGE },
      { name: "Από το m₂", v: midway(p.x).V2, color: GREEN },
      { name: "Ολικό V", v: midway(p.x).V1 + midway(p.x).V2, color: DARK },
    ],
    legend: [[ORANGE, "Πορτοκαλί", "ένταση από το m₁"], [GREEN, "Πράσινο", "ένταση από το m₂"]],
  },
  triF: { draw: (p) => <Tri p={p} />, legend: [[ORANGE, "Πορτοκαλί", "έλξη από την αριστερή μάζα"], [GREEN, "Πράσινο", "έλξη από τη δεξιά μάζα"], [DARK, "Μαύρο", "η συνισταμένη"]] },
  triU: { draw: (p) => <Tri p={p} />, cols: (p) => [{ name: "Δυναμική U", v: -10 * (p.e1 + p.e2 + p.e3), color: PURPLE }], legend: [[PURPLE, "Μωβ", "τα ζευγάρια που μετρήσαμε"]] },
  binary: { draw: (p) => <Binary p={p} />, legend: [[RED, "Κόκκινο", "η έλξη"], [DARK, "Τελεία", "κέντρο μάζας"]], mix: linear },
  lift7: { draw: (p) => <Scale p={p} where="lift" />, cols: scaleCols, legend: scaleLegend, mix: (a, b, t) => ({ ...blend(a, b, Math.min(t * 4, 1)), cut: b.cut ?? 0, a: b.a ?? 0, f: a.f + (b.f - a.f) * t * t }) },
  orbit7: { draw: (p) => <Scale p={p} where="orbit" />, cols: scaleCols, legend: scaleLegend, mix: linear },
  spin7: { draw: (p) => <Scale p={p} where="equator" />, cols: scaleCols, legend: scaleLegend, mix: (a, b, t) => {
    const u = a.u + (b.u - a.u) * t;
    return { u, w: 600, N: 600 * (1 - u * u), turn: a.turn + (b.turn - a.turn) * t };
  } },
};
