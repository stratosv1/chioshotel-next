"use client";

// Το σχήμα των δορυφόρων: το κεντρικό σώμα, οι κύκλοι και ό,τι γυρίζει γύρω του. Το κόκκινο βέλος (βάρος) δείχνει
// πάντα το κέντρο, το πράσινο (ταχύτητα) είναι κάθετο σε αυτό όσο η τροχιά είναι κύκλος.
// Μονάδες: r σε ακτίνες του κεντρικού σώματος, ταχύτητες σε √(g₀·R), ενέργειες για 1 kg σε g₀·R.
import { Arrow } from "../stories/Stories";
import { Dot } from "./Dot";
import type { Case, FamilyVis } from "./family";
import { T } from "./PtosiVis";

/** Ένα κομμάτι δρόμου. turns: γύροι (θετικοί = αντίθετα από το ρολόι). */
export type Leg =
  /** Κύκλος, ή σπείρα όταν αλλάζει το r. push: 1 = μηχανές, −1 = αέρας. */
  | { k: "arc"; r: [number, number]; turns: number; push?: 1 | -1 }
  /** Τον μεταφέρουν ίσια προς τα πάνω. */
  | { k: "lift"; r: [number, number] }
  /** Κινείται μόνο του από r με ταχύτητα v κάθετη στην ακτίνα, ως το έδαφος ή ως την απόσταση to. */
  | { k: "fly"; r: number; v: number; to: number }
  /** Έλλειψη με το κεντρικό σώμα στην εστία. from, to: κλάσμα της περιόδου (0 = πιο κοντά). */
  | { k: "ellipse"; a: number; e: number; from: number; to: number }
  /** Δεν υπάρχει πια: κόλλησε με άλλο. */
  | { k: "gone" };

export type Body = {
  name?: string;
  color: string;
  look?: "sat" | "ball";
  /** Πόσο μεγάλο ζωγραφίζεται. */
  size?: number;
  /** Πού ξεκινά, σε γύρους: 0 = δεξιά, 0,25 = πάνω. */
  at: number;
  legs: Leg[];
  /** Από αυτό το κομμάτι και μετά είναι το συσσωμάτωμα. */
  merged?: { leg: number; name: string; size: number };
};

export type OrbitScene = {
  centre: "earth" | "jupiter" | "sun";
  /** Πόσα px είναι η ακτίνα του κεντρικού σώματος. */
  px: number;
  /** Το κέντρο του σχήματος, όταν δεν είναι στη μέση (έλλειψη). */
  dx?: number;
  bodies: Body[];
  rings: number[];
  /** Διάρκεια κάθε κομματιού σε ms. */
  ms: number[];
  /** Ετικέτες δεξιά, με γραμμή ως το σημείο που δείχνουν. when: από ποιο κομμάτι και μετά. */
  marks: { r: number; turn: number; y: number; name: string; t?: string; ask?: string; when?: number }[];
  /** Σημείο στο έδαφος που γυρίζει μαζί με τη Γη. */
  spot?: boolean;
  /** Μπάρες κινητικής, δυναμικής, ολικής. */
  bars?: boolean;
  /** Μετρητές γύρων. */
  count?: boolean;
  /** Η ταχύτητα της αρχής μένει ζωγραφισμένη. */
  ghost?: boolean;
  /** px για κάθε μονάδα ταχύτητας. */
  vk?: number;
  /** Ποια στιγμή δείχνει ο χάρτης. */
  thumb?: [number, number];
  /** Οι δύο τροχιές δεν είναι σε σύγκριση: άλλο υπόμνημα. */
  hideWeight?: boolean;
};

const CY = 189;
const W_MAX = 80;
const VEL = "#1f8a70";
const WEIGHT = "#d9342b";
const PUSH = "#e08a1e";
const AIR = "#8a6f55";
const KIN = "#e0b04a";
const POT = "#3d7fd6";
const TOT = "#6a4c93";
export const SAT_A = "#2c2825";
export const SAT_B = "#a3541c";

const CENTRE = {
  earth: { fill: "#3d7fd6", spot: "#7fb36a", name: "Γη" },
  jupiter: { fill: "#c98a4b", spot: "#a9692f", name: "Δίας" },
  sun: { fill: "#f0b429", spot: "#e59a12", name: "Ήλιος" },
} as const;

/** Πού είναι και πώς κινείται ένα σώμα. a: γωνία σε rad. vr προς τα έξω, vt κάθετα στην ακτίνα. */
type State = { r: number; a: number; vr: number; vt: number; push: number; gone: boolean };
export type OrbitNow = { leg: number; p: number; bodies: (State & { turns: number })[]; spin: number };

const TAU = 2 * Math.PI;

type Track = { at: (p: number) => State; turns: (p: number) => number };

/** Σώμα που κινείται μόνο με το βάρος του: μικρά βήματα χρόνου. */
function fly(l: Extract<Leg, { k: "fly" }>, a0: number): Track {
  let [x, y, vx, vy] = [l.r * Math.cos(a0), l.r * Math.sin(a0), -l.v * Math.sin(a0), l.v * Math.cos(a0)];
  const pts = [[x, y, vx, vy]];
  const dt = 0.004;
  for (let n = 0; n < 40000; n++) {
    const r = Math.hypot(x, y);
    if (n > 0 && (r <= 1 || r >= l.to)) break;
    const g = 1 / (r * r * r);
    vx -= x * g * dt;
    vy -= y * g * dt;
    x += vx * dt;
    y += vy * dt;
    pts.push([x, y, vx, vy]);
  }
  const at = (p: number): State => {
    const [px, py, ux, uy] = pts[Math.min(Math.round(p * (pts.length - 1)), pts.length - 1)];
    const r = Math.max(Math.hypot(px, py), 1);
    const a = Math.atan2(py, px);
    return { r, a, vr: ux * Math.cos(a) + uy * Math.sin(a), vt: -ux * Math.sin(a) + uy * Math.cos(a), push: 0, gone: false };
  };
  return { at, turns: () => 0 };
}

function ellipse(l: Extract<Leg, { k: "ellipse" }>, a0: number): Track {
  const at = (p: number): State => {
    const M = TAU * (l.from + (l.to - l.from) * p);
    let E = M;
    for (let i = 0; i < 12; i++) E -= (E - l.e * Math.sin(E) - M) / (1 - l.e * Math.cos(E));
    const r = l.a * (1 - l.e * Math.cos(E));
    const nu = 2 * Math.atan2(Math.sqrt(1 + l.e) * Math.sin(E / 2), Math.sqrt(1 - l.e) * Math.cos(E / 2));
    const h = Math.sqrt(l.a * (1 - l.e * l.e));
    return { r, a: a0 + nu, vr: (l.e * Math.sin(nu)) / h, vt: h / r, push: 0, gone: false };
  };
  return { at, turns: (p) => l.from + (l.to - l.from) * p };
}

function arc(l: Extract<Leg, { k: "arc" }>, a0: number): Track {
  const N = 240;
  const rAt = (p: number) => l.r[0] + (l.r[1] - l.r[0]) * p;
  const sum = [0];
  for (let n = 1; n <= N; n++) sum.push(sum[n - 1] + rAt((n - 0.5) / N) ** -1.5);
  const turns = (p: number) => {
    const x = p * N;
    const i = Math.min(Math.floor(x), N - 1);
    return (l.turns * (sum[i] + (sum[i + 1] - sum[i]) * (x - i))) / sum[N];
  };
  return {
    turns,
    at: (p) => ({ r: rAt(p), a: a0 + TAU * turns(p), vr: 0, vt: Math.sign(l.turns) / Math.sqrt(rAt(p)), push: l.push ?? 0, gone: false }),
  };
}

const still = (r: number, a: number): State => ({ r, a, vr: 0, vt: 0, push: 0, gone: false });

/** Τα κομμάτια ενός σώματος, το ένα μετά το άλλο. */
function tracksOf(b: Body): Track[] {
  let a = b.at * TAU;
  const tracks: Track[] = [];
  for (const l of b.legs) {
    let t: Track;
    if (l.k === "arc") t = arc(l, a);
    else if (l.k === "fly") t = fly(l, a);
    // Η έλλειψη μετράει τη γωνία από το πιο κοντινό σημείο, άρα δεν μαζεύει γωνία.
    else if (l.k === "ellipse") t = ellipse(l, b.at * TAU);
    else {
      const here = a;
      t = l.k === "lift" ? { at: (p) => still(l.r[0] + (l.r[1] - l.r[0]) * p, here), turns: () => 0 } : { at: () => ({ ...still(1, here), gone: true }), turns: () => 0 };
    }
    a = t.at(1).a;
    tracks.push(t);
  }
  return tracks;
}

function motionOf(s: OrbitScene) {
  const tracks = s.bodies.map(tracksOf);
  const legs = s.ms.length;
  return {
    legs,
    ms: (leg: number) => s.ms[leg],
    at: (leg: number, p: number): OrbitNow => {
      const [k, q] = leg >= legs ? [legs - 1, 1] : [leg, p];
      const bodies = tracks.map((t) => ({ ...t[k].at(q), turns: t.slice(0, k).reduce((sum, x) => sum + x.turns(1), 0) + t[k].turns(q) }));
      return { leg, p, bodies, spin: bodies[0].turns };
    },
  };
}

/** Η γραμμή της διαδρομής, για ό,τι δεν είναι κύκλος. */
function wayOf(b: Body) {
  return tracksOf(b).map((t, k) => {
    const l = b.legs[k];
    if (l.k === "gone" || l.k === "lift" || (l.k === "arc" && l.r[0] === l.r[1])) return null;
    return Array.from({ length: 161 }, (_, n) => t.at(n / 160));
  });
}

function Craft({ x, y, look, size, color }: { x: number; y: number; look: Body["look"]; size: number; color: string }) {
  if (look === "ball") return <circle cx={x} cy={y} r={size} fill={color} stroke="#fff" strokeWidth={1.5} />;
  const s = size / 8;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-18 -4 H-7 V4 H-18 Z M7 -4 H18 V4 H7 Z" fill="#8fb3dd" stroke="#2c2825" strokeWidth={1.2} />
      <rect x={-6} y={-7} width={12} height={14} rx={3} fill={color} stroke="#fff" strokeWidth={1.2} />
    </g>
  );
}

function BigArrow({ x, y, dx, dy, color }: { x: number; y: number; dx: number; dy: number; color: string }) {
  const len = Math.hypot(dx, dy);
  return <path transform={`translate(${x} ${y}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`} d={`M0 -5 H${len - 26} V-17 L${len} 0 L${len - 26} 17 V5 H0 Z`} fill={color} />;
}

/** Κινητική πάνω από το μηδέν, δυναμική κάτω, και η ολική: το άθροισμά τους. */
function Bars({ K, r }: { K: number; r: number }) {
  const zero = 128;
  const u = 205;
  const rows: [string, number, string][] = [["K", K, KIN], ["U", -1 / r, POT], ["E", K - 1 / r, TOT]];
  return (
    <g>
      <line x1={10} x2={122} y1={zero} y2={zero} stroke="#2c2825" strokeWidth={2} />
      <text x={6} y={zero - 6} fontSize={13} fill="#5c534c">
        0
      </text>
      {rows.map(([name, v, color], k) => (
        <g key={name}>
          <rect x={20 + k * 34} y={v > 0 ? zero - v * u : zero} width={26} height={Math.abs(v) * u} fill={color} />
          <text x={33 + k * 34} y={v > 0 || name === "K" ? zero + 17 : zero - 8} fontSize={15} fontWeight={700} fill="#2c2825" textAnchor="middle">
            {name}
          </text>
        </g>
      ))}
    </g>
  );
}

/** size: full = με ετικέτες, half = για σύγκριση δίπλα δίπλα, mini = εικονίδιο του χάρτη. */
function OrbitVis({ scene, now, size, label }: { scene: OrbitScene; now: OrbitNow; size: "full" | "half" | "mini"; label: string }) {
  const full = size === "full";
  const mini = size === "mini";
  const cx = scene.bars ? 268 : 178;
  const fx = cx + (scene.dx ?? 0);
  const box = full ? "0 8 560 362" : size === "half" ? `${cx - 172} 8 344 362` : `${cx - 172} ${CY - 172} 344 344`;
  const c = CENTRE[scene.centre];
  const at = (r: number, a: number): [number, number] => [fx + r * scene.px * Math.cos(a), CY - r * scene.px * Math.sin(a)];
  const vk = scene.vk ?? 70;
  const text = { fontSize: 15, fill: "#2c2825" } as const;
  const arrow = (s: State, from: [number, number], k: number, color: string, w: number, vr = s.vr, vt = s.vt) => {
    const dx = (vr * Math.cos(s.a) - vt * Math.sin(s.a)) * k;
    const dy = -(vr * Math.sin(s.a) + vt * Math.cos(s.a)) * k;
    return mini ? <BigArrow x={from[0]} y={from[1]} dx={(dx / Math.hypot(dx, dy)) * 96} dy={(dy / Math.hypot(dx, dy)) * 96} color={color} /> : <Arrow x1={from[0]} y1={from[1]} x2={from[0] + dx} y2={from[1] + dy} color={color} w={w} />;
  };
  const start = scene.ghost ? tracksOf(scene.bodies[0])[0].at(0) : null;
  const labelX = 372 + (scene.bars ? 62 : 0);
  return (
    <svg viewBox={box} className="h-auto w-full" role="img" aria-label={label}>
      {scene.rings.map((r) => (
        <circle key={r} cx={fx} cy={CY} r={r * scene.px} fill="none" stroke="#a89c8e" strokeWidth={mini ? 5 : 1.8} strokeDasharray={mini ? "14 10" : "5 6"} />
      ))}
      {scene.bodies.flatMap((b, i) =>
        wayOf(b).map((pts, k) =>
          pts ? <path key={`${i}-${k}`} d={`M${pts.map((s) => at(s.r, s.a).map((v) => v.toFixed(1)).join(" ")).join(" L")}`} fill="none" stroke={b.legs[k].k === "arc" ? "#d8b98a" : "#a89c8e"} strokeWidth={mini ? 5 : 1.8} strokeDasharray={mini ? "14 10" : "5 6"} /> : null,
        ),
      )}
      <circle cx={fx} cy={CY} r={scene.px} fill={c.fill} />
      <g transform={`rotate(${scene.spot ? -now.spin * 360 : 0} ${fx} ${CY})`}>
        <ellipse cx={fx + scene.px * 0.35} cy={CY - scene.px * 0.45} rx={scene.px * 0.38} ry={scene.px * 0.2} fill={c.spot} opacity={0.85} />
        <ellipse cx={fx - scene.px * 0.3} cy={CY + scene.px * 0.5} rx={scene.px * 0.34} ry={scene.px * 0.17} fill={c.spot} opacity={0.7} />
        {scene.spot && <circle cx={fx + scene.px} cy={CY} r={mini ? 9 : 5} fill={WEIGHT} stroke="#fff" strokeWidth={1.5} />}
        {scene.spot && !mini && <line x1={fx + scene.px} x2={fx + scene.px * (scene.rings[0] ?? 1)} y1={CY} y2={CY} stroke={WEIGHT} strokeWidth={1.5} strokeDasharray="2 5" />}
      </g>
      {!mini && (scene.px >= 20 ? (
        <text x={fx} y={CY + 5} fontSize={scene.px > 40 ? 16 : 13} fontWeight={700} fill={scene.centre === "sun" ? "#2c2825" : "#fff"} textAnchor="middle">
          {c.name}
        </text>
      ) : null)}
      {full &&
        scene.marks.map((m) => {
          if (now.leg < (m.when ?? 0)) return null;
          const [x, y] = at(m.r, m.turn * TAU);
          return (
            <g key={m.name}>
              <path d={`M${x} ${y} L${labelX - 8} ${m.y - 5}`} stroke="#c9bfb3" strokeWidth={1.3} fill="none" />
              <circle cx={x} cy={y} r={3.5} fill="#857261" />
              <text x={labelX} y={m.y} {...text} fontWeight={700}>
                <T t={m.name} />
              </text>
              {(m.t || m.ask) && (
                <text x={labelX} y={m.y + 19} {...text} fontWeight={m.ask ? 700 : 400} fill={m.ask ? "#8a5417" : text.fill}>
                  <T t={m.ask ?? m.t!} />
                </text>
              )}
            </g>
          );
        })}
      {start && !mini && <g opacity={0.45}>{arrow(start, at(start.r, start.a), vk, VEL, 3)}</g>}
      {now.bodies.map((s, i) => {
        const b = scene.bodies[i];
        if (s.gone) return null;
        const leg = Math.min(now.leg, b.legs.length - 1);
        const one = b.merged && leg >= b.merged.leg ? b.merged : null;
        const [x, y] = at(s.r, s.a);
        const px = (one?.size ?? b.size ?? 8) * (mini ? 2.6 : 1);
        const pull = Math.min(12 + 60 / (s.r * s.r), W_MAX);
        const moves = Math.hypot(s.vr, s.vt) > 0.02;
        const name = one?.name ?? b.name;
        return (
          <g key={i}>
            {!mini && !scene.hideWeight && <Arrow x1={x} y1={y} x2={x - Math.cos(s.a) * (pull + px)} y2={y + Math.sin(s.a) * (pull + px)} color={WEIGHT} w={2.5} />}
            {moves && arrow(s, [x, y], vk, VEL, 3)}
            {!mini && s.push !== 0 && arrow({ ...s, vr: 0 }, [x, y], s.push * 34, s.push > 0 ? PUSH : AIR, 5, 0, Math.sign(s.vt))}
            <Craft x={x} y={y} look={b.look} size={px} color={b.color} />
            {!mini && name && (
              <text x={x + Math.cos(s.a) * 24} y={y - Math.sin(s.a) * 24 + 5} fontSize={14} fontWeight={700} fill={b.color} textAnchor="middle">
                <T t={name} />
              </text>
            )}
          </g>
        );
      })}
      {full && scene.bars && <Bars K={(now.bodies[0].vr ** 2 + now.bodies[0].vt ** 2) / 2} r={now.bodies[0].r} />}
      {full && scene.count && (
        <g>
          <text x={labelX} y={300} {...text} fontWeight={700}>
            Γύροι
          </text>
          {now.bodies.map((s, i) => (
            <text key={i} x={labelX} y={322 + i * 21} {...text} fontWeight={700} fill={scene.bodies[i].color}>
              <T t={`${scene.bodies[i].name}: ${s.turns.toFixed(1).replace(".", ",")}`} />
            </text>
          ))}
        </g>
      )}
    </svg>
  );
}

function Legend({ x, compare }: { x: Case<OrbitScene>; compare?: boolean }) {
  const pushes = x.scene.bodies.flatMap((b) => b.legs.map((l) => (l.k === "arc" ? l.push : undefined)));
  return (
    <p className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-0.5 text-[13px] leading-5 text-[#5c534c]">
      <Dot c={VEL}>ταχύτητα</Dot>
      {!x.scene.hideWeight && <Dot c={WEIGHT}>{x.scene.centre === "earth" ? "βάρος" : "έλξη"}</Dot>}
      {pushes.includes(1) && <Dot c={PUSH}>μηχανές</Dot>}
      {pushes.includes(-1) && <Dot c={AIR}>αντίσταση του αέρα</Dot>}
      {x.scene.bars && !compare && (
        <span>
          <Dot c={KIN}>κινητική</Dot> <Dot c={POT}>δυναμική</Dot> <Dot c={TOT}>ολική ενέργεια</Dot>
        </span>
      )}
      <span>{compare ? "Τα σχήματα δεν είναι στην ίδια κλίμακα." : "Το σχήμα δεν είναι σε κλίμακα."}</span>
    </p>
  );
}

export const ORBIT_VIS: FamilyVis<OrbitScene, OrbitNow> = {
  motionOf,
  Vis: OrbitVis,
  Legend,
  thumb: (scene) => motionOf(scene).at(scene.thumb?.[0] ?? 0, scene.thumb?.[1] ?? 0.001),
};
