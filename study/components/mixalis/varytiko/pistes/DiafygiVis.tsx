"use client";

// Το σχήμα κάθε εκτόξευσης προς τα πάνω. Δύο μπάρες: πόση κινητική ενέργεια έχει το σώμα, και πόση χρειάζεται
// για να φύγει από εκεί που είναι (G·M·m/r). Όσο ανεβαίνει μόνο του, μικραίνουν μαζί, κατά το ίδιο κομμάτι.
import { Arrow } from "../stories/Stories";
import { Dot } from "./Dot";
import type { Case, FamilyVis } from "./family";
import { BODY, MiniArrow, Shape, T } from "./PtosiVis";
import type { Mark } from "./ptoseis4";

/** Τόσο μακριά (σε ακτίνες) που λέμε «πολύ μακριά»: η Γη δεν το τραβάει πια σχεδόν καθόλου. */
export const FAR = 400;
/** Σώμα που ανεβαίνει. r σε ακτίνες του πλανήτη, ενέργειες για 1 kg σε μονάδες g₀·R_Γ. */
export type UpScene = {
  on: "earth" | "planet";
  /** Πώς λέγεται, όταν δεν είναι η Γη. */
  bodyName?: string;
  look: "piece" | "ship";
  r0: number;
  K0: number;
  /** G·M/R του πλανήτη. Για τη Γη 1. */
  gm: number;
  /** Ποια απόσταση είναι στην κορυφή του σχήματος. */
  top: number;
  /** Πού σταματά κάθε κομμάτι της κίνησης. */
  stops: number[];
  /** Μηχανές από την αρχή ως το to: σταθερή δύναμη F (σε m·g₀), ή σταθερή επιτάχυνση a (σε g₀). */
  engine?: { to: number; F: number } | { to: number; a: number };
  /** Εκεί που σταματά η ερώτηση, το σώμα συνεχίζει να ανεβαίνει. */
  more?: boolean;
  marks: (Mark & { /** Τα γράμματα πιο ψηλά από τη γραμμή, για να μην πέφτουν πάνω στο έδαφος. */ up?: boolean })[];
};

const GROUND = 330;
const TOP = 64;
const X = 250;
const R = 330;
const VEL = "#1f8a70";
const WEIGHT = "#d9342b";
const PUSH = "#e08a1e";
const HAS = "#e0b04a";
const NEED = "#3d7fd6";

/** Μία στιγμή. Ενέργειες για 1 kg, σε μονάδες g₀·R_Γ. */
export type UpNow = { r: number; y: number; K: number; need: number; down: boolean; burning: boolean; leg: number; p: number };

const f = (r: number) => 1 - 1 / Math.sqrt(r);
const heightOf = (s: UpScene, r: number) => GROUND - ((GROUND - TOP) * f(r)) / f(s.top);

/** Κινητική ενέργεια σε απόσταση r: από τις μηχανές όσο δουλεύουν, μετά από τη διατήρηση της ενέργειας. */
function kinetic(s: UpScene, r: number): number {
  const e = s.engine;
  if (!e) return Math.max(s.K0 - s.gm * (1 / s.r0 - 1 / r), 0);
  const at = Math.min(r, e.to);
  const gained = "F" in e ? e.F * (at - s.r0) - s.gm * (1 / s.r0 - 1 / at) : e.a * (at - s.r0);
  return r <= e.to ? Math.max(gained, 0) : Math.max(gained - s.gm * (1 / e.to - 1 / r), 0);
}

/** Πίνακας χρόνου για κάθε κομμάτι: η κίνηση στο σχήμα είναι τόσο γρήγορη όσο η ταχύτητα. */
function legsOf(s: UpScene) {
  const ends = [s.r0, ...s.stops];
  return s.stops.map((to, i) => {
    const [a, b] = [f(ends[i]), f(to)];
    const at = (q: number) => 1 / (1 - (a + (b - a) * q)) ** 2;
    const pts = [{ t: 0, r: ends[i] }];
    for (let n = 1; n <= 240; n++) {
      const speed = Math.sqrt(kinetic(s, at((n - 0.5) / 240))) + 0.03;
      pts.push({ t: pts[n - 1].t + Math.abs(b - a) / 240 / speed, r: at(n / 240) });
    }
    return pts;
  });
}

export function motionOf(s: UpScene) {
  const legs = legsOf(s);
  const total = legs.reduce((a, l) => a + l[l.length - 1].t, 0);
  const ends = [s.r0, ...s.stops];
  return {
    legs: legs.length,
    ms: (leg: number) => Math.max((legs[leg][legs[leg].length - 1].t / total) * 4800, 1500),
    at: (leg: number, p: number): UpNow => {
      let r = ends[Math.min(leg, legs.length)];
      if (p > 0 && leg < legs.length) {
        const pts = legs[leg];
        const time = p * pts[pts.length - 1].t;
        const j = Math.max(1, pts.findIndex((x) => x.t >= time - 1e-12));
        const [a, b] = [pts[j - 1], pts[j]];
        r = p >= 1 ? b.r : a.r + ((b.r - a.r) * (time - a.t)) / (b.t - a.t || 1);
      }
      const down = leg < legs.length && ends[leg + 1] < ends[leg];
      return { r, y: heightOf(s, r), K: kinetic(s, r), need: s.gm / r, down, burning: !!s.engine && leg === 0, leg, p };
    },
  };
}

export const barMax = (s: UpScene) => Math.max(s.gm / s.r0, ...[s.r0, ...s.stops, ...(s.engine ? [s.engine.to] : [])].map((r) => kinetic(s, r)));

/** Έχει και χρειάζεται. Η μαύρη γραμμή δείχνει πόσο πρέπει να φτάσει η πρώτη μπάρα. */
function Bars({ now, max, x, w }: { now: UpNow; max: number; x: number; w: number }) {
  const u = 236 / max;
  const y = (v: number) => GROUND - v * u;
  const x2 = x + w + 10;
  const label = { fontSize: 13, fill: "#2c2825", textAnchor: "middle" as const };
  return (
    <g>
      {[x, x2].map((bx) => (
        <rect key={bx} x={bx} y={GROUND - 236} width={w} height={236} rx={4} fill="#f1ece4" />
      ))}
      <rect x={x} y={y(now.K)} width={w} height={now.K * u} fill={HAS} />
      <rect x={x2} y={y(now.need)} width={w} height={now.need * u} fill={NEED} />
      <line x1={x - 4} x2={x2 + w + 4} y1={y(now.need)} y2={y(now.need)} stroke="#2c2825" strokeWidth={1.5} strokeDasharray="5 3" />
      <line x1={x - 5} x2={x2 + w + 5} y1={GROUND} y2={GROUND} stroke="#2c2825" strokeWidth={2} />
      <text x={x + w / 2} y={GROUND + 17} {...label}>
        έχει
      </text>
      <text x={x2 + w / 2} y={GROUND + 17} {...label}>
        θέλει
      </text>
    </g>
  );
}

/** size: full = με όλες τις ετικέτες, half = για σύγκριση δίπλα δίπλα, mini = εικονίδιο του χάρτη. */
export function DiafygiVis({ scene, now, size, label, max }: { scene: UpScene; now: UpNow; size: "full" | "half" | "mini"; label: string; max?: number }) {
  const full = size === "full";
  const mini = size === "mini";
  const box = full ? "0 8 560 362" : size === "half" ? "78 8 330 364" : "40 -22 420 388";
  const big = mini ? 2 : size === "half" ? 1.35 : 1.15;
  const planet = BODY[scene.on];
  const y0 = heightOf(scene, scene.r0);
  const end = Math.max(...scene.stops);
  const yEnd = heightOf(scene, end);
  const speed = 8 * Math.sqrt(2 * now.K);
  const long = 10 + 3.6 * speed;
  const way = now.down ? 1 : -1;
  // Στην κορυφή του σχήματος το βέλος κατεβαίνει λίγο, για να φαίνεται ολόκληρο.
  const tail = Math.max(now.y - 4, 18 + (now.down ? 0 : long));
  const pull = Math.min(12 + (46 * scene.gm) / (now.r * now.r), 58);
  const text = { fontSize: 15, fill: "#2c2825" } as const;
  const leaves = end >= FAR;
  return (
    <svg viewBox={box} className="h-auto w-full" role="img" aria-label={label}>
      <circle cx={X} cy={GROUND + R} r={R} fill={planet.fill} />
      <ellipse cx={X - 70} cy={GROUND + 28} rx={40} ry={10} fill={planet.spot} opacity={0.85} />
      <ellipse cx={X + 84} cy={GROUND + 31} rx={32} ry={7} fill={planet.spot} opacity={0.7} />
      {!mini && (
        <text x={X} y={GROUND + 28} fontSize={16} fontWeight={700} fill="#fff" textAnchor="middle">
          {scene.bodyName ?? planet.name}
        </text>
      )}
      <line x1={X} x2={X} y1={y0} y2={leaves ? 12 : yEnd} stroke="#a89c8e" strokeWidth={mini ? 5 : 2} strokeDasharray="5 6" />
      {scene.more && <line x1={X} x2={X} y1={yEnd} y2={yEnd - 60} stroke="#d8d0c5" strokeWidth={mini ? 4 : 2} strokeDasharray="2 7" />}
      {scene.engine && (
        <>
          <line x1={X} x2={X} y1={y0} y2={heightOf(scene, scene.engine.to)} stroke={PUSH} strokeWidth={mini ? 14 : 8} opacity={0.35} strokeLinecap="round" />
          <line x1={X - 34} x2={X + 34} y1={heightOf(scene, scene.engine.to)} y2={heightOf(scene, scene.engine.to)} stroke={PUSH} strokeWidth={mini ? 6 : 2.5} />
        </>
      )}
      {scene.r0 > 1 && <line x1={X - 30} x2={X + 30} y1={y0} y2={y0} stroke="#857261" strokeWidth={mini ? 6 : 2.5} />}
      <Shape look={scene.look} x={X} y={now.y} s={big} fire={now.burning} />
      {!mini && speed > 1 && <Arrow x1={X - 28} y1={tail} x2={X - 28} y2={tail + way * long} color={VEL} />}
      {!mini && now.r < FAR / 2 && <Arrow x1={X - 44} y1={now.y - pull} x2={X - 44} y2={now.y - 2} color={WEIGHT} w={2.5} />}
      {!mini && now.burning && <Arrow x1={X + 28} y1={now.y - 2} x2={X + 28} y2={now.y - 58} color={PUSH} />}
      {mini && <MiniArrow x={X - 62} y1={y0 - 6} y2={leaves ? Math.min(yEnd, y0 - 90) : Math.min(yEnd, y0 - 60)} color={scene.engine ? PUSH : VEL} />}
      {mini && !leaves && !scene.more && <MiniArrow x={X + 62} y1={Math.min(yEnd, y0 - 60)} y2={y0 - 6} color={WEIGHT} />}
      {!mini && <Bars now={now} max={max ?? barMax(scene)} x={full ? 34 : 88} w={full ? 32 : 26} />}
      {full &&
        scene.marks.map((m) => {
          const y = heightOf(scene, m.r);
          const base = m.r === 1 ? y - 22 : m.up ? y - 18 : y - 4;
          return (
            <g key={m.name}>
              <line x1={X + 12} x2={X + 76} y1={y} y2={y} stroke="#a89c8e" strokeWidth={1.5} />
              <text x={X + 82} y={base} {...text} fontWeight={700}>
                <T t={m.name} />
              </text>
              {(m.t || m.ask) && (
                <text x={X + 82} y={base + 19} {...text} fontWeight={m.ask ? 700 : 400} fill={m.ask ? "#8a5417" : text.fill}>
                  <T t={m.ask ?? m.t!} />
                </text>
              )}
            </g>
          );
        })}
    </svg>
  );
}

function Legend({ x, compare }: { x: Case<UpScene>; compare?: boolean }) {
  return (
    <p className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-0.5 text-[13px] leading-5 text-[#5c534c]">
      <Dot c={VEL}>ταχύτητα</Dot>
      <Dot c={WEIGHT}>βάρος</Dot>
      {x.scene.engine && <Dot c={PUSH}>μηχανές</Dot>}
      <span>
        <Dot c={HAS}>κινητική ενέργεια που έχει</Dot> <Dot c={NEED}>ενέργεια που θέλει για να φύγει από εκεί</Dot>
      </span>
      <span>{compare ? "Τα σχήματα δεν είναι σε κλίμακα." : "Το σχήμα δεν είναι σε κλίμακα."}</span>
    </p>
  );
}

export const UP_VIS: FamilyVis<UpScene, UpNow> = {
  motionOf,
  Vis: DiafygiVis,
  Legend,
  thumb: (scene) => motionOf(scene).at(0, 0),
  max: (a, b) => Math.max(barMax(a), barMax(b)),
};
