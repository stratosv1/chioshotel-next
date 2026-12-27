"use client";

// Το σχήμα κάθε πτώσης: πλανήτης, διαδρομή, βέλη, και μία μπάρα που δείχνει από πού ήρθε η κινητική ενέργεια.
// Όσο κινείται δεν φαίνονται αριθμοί. Η κίνηση ακολουθεί τη διατήρηση της ενέργειας.
import { Arrow } from "../stories/Stories";
import { Dot } from "./Dot";
import type { Case, FamilyVis } from "./family";
import type { FallScene, FarScene, NearScene, Ptosi } from "./ptoseis4";

const GROUND = 330;
const X = 250;
const VEL = "#1f8a70";
const WEIGHT = "#d9342b";
const PUSH = "#e08a1e";
const HAD = "#e0b04a";
const GAVE = "#3d7fd6";

/** Μία στιγμή της πτώσης. y: ύψος στο σχήμα. had / gave / lost: τα κομμάτια της κινητικής ενέργειας. */
export type Now = { y: number; r: number; v: number; had: number; gave: number; lost: number; leg: number; p: number };

/* ─────────── μεγάλο ύψος ─────────── */

const topOf = (s: FarScene) => (s.other === "up" ? 104 : 58);
const heightOf = (s: FarScene, r: number) => {
  const f = (x: number) => 1 - 1 / Math.sqrt(x);
  return GROUND - (GROUND - topOf(s)) * (f(r) / f(s.r0));
};

function energies(s: FarScene, r: number) {
  let gave = s.gm * (1 / r - (s.inf ? 0 : 1 / s.r0));
  // Το «πολύ μακριά» σχεδιάζεται σε πεπερασμένο ύψος: εκεί η πτώση δεν έχει δώσει ακόμα τίποτα.
  if (s.inf) gave -= (s.gm / s.r0) * ((r - 1) / (s.r0 - 1)) ** 2;
  let lost = 0;
  if (s.rockets) lost = (s.rockets * (s.r0 - r)) / (s.r0 - 1);
  if (s.air && s.stops.at(-1) === 1 && r < s.air.r) {
    const enter = energies({ ...s, air: undefined }, s.air.r).K;
    const K = s.air.K + ((enter - s.air.K) * (r - 1)) / (s.air.r - 1);
    lost = s.K0 + gave - K;
  }
  return { gave, lost, K: Math.max(s.K0 + gave - lost, 0) };
}

/** Πίνακας χρόνου για κάθε κομμάτι της διαδρομής, από dt = dr / υ. */
function farLegs(s: FarScene) {
  const ends = [s.r0, ...s.stops];
  return s.stops.map((to, i) => {
    const from = ends[i];
    const at = (q: number) => from - (from - to) * (i === 0 ? q * q : q);
    const pts = [{ t: 0, r: from }];
    for (let n = 1; n <= 240; n++) {
      const [a, b] = [at((n - 1) / 240), at(n / 240)];
      pts.push({ t: pts[n - 1].t + (a - b) / Math.sqrt(Math.max(energies(s, (a + b) / 2).K, 0.4)), r: b });
    }
    return pts;
  });
}

/* ─────────── κοντά στο έδαφος: Σελήνη, g = 1,6 m/s² ─────────── */

const NEAR = {
  piece: { stops: [7.5], v0: 10, h: 120, top: 70 },
  race: { stops: [7.5, 12], v0: 10, h: 120, top: 70 },
  throw: { stops: [3], v0: 0, h: 7.2, top: 110 },
} as const;
const fallen = (mode: NearScene["mode"], sec: number) => Math.min(NEAR[mode].v0 * sec + 0.8 * sec * sec, NEAR[mode].h);

/** Διάρκεια και κατάσταση για κάθε κομμάτι. p: πόσο από το κομμάτι έχει περάσει, 0 ως 1. */
export function motionOf(scene: Ptosi["scene"]) {
  if (scene.k === "near") {
    const m = NEAR[scene.mode];
    const ends = [0, ...m.stops];
    const total = m.stops[m.stops.length - 1];
    return {
      legs: m.stops.length,
      ms: (leg: number) => ((ends[leg + 1] - ends[leg]) / total) * 4800,
      at: (leg: number, p: number): Now => {
        const sec = ends[leg] + ((ends[leg + 1] ?? ends[leg]) - ends[leg]) * p;
        const d = fallen(scene.mode, sec);
        const K0 = scene.mode === "throw" ? 72 : 50;
        return { y: GROUND - ((GROUND - m.top) * (m.h - d)) / m.h, r: sec, v: Math.sqrt(m.v0 ** 2 + 3.2 * d), had: K0, gave: 1.6 * d, lost: 0, leg, p };
      },
    };
  }
  const legs = farLegs(scene);
  const total = legs.reduce((a, l) => a + l[l.length - 1].t, 0);
  return {
    legs: legs.length,
    ms: (leg: number) => Math.max((legs[leg][legs[leg].length - 1].t / total) * 4600, 1300),
    at: (leg: number, p: number): Now => {
      let r = leg >= legs.length ? scene.stops[scene.stops.length - 1] : [scene.r0, ...scene.stops][leg];
      if (p > 0 && leg < legs.length) {
        const pts = legs[leg];
        const time = p * pts[pts.length - 1].t;
        const j = Math.max(1, pts.findIndex((x) => x.t >= time - 1e-12));
        const [a, b] = [pts[j - 1], pts[j]];
        r = p >= 1 ? b.r : a.r + ((b.r - a.r) * (time - a.t)) / (b.t - a.t || 1);
      }
      const e = energies(scene, r);
      return { y: heightOf(scene, r), r, v: Math.sqrt(e.K), had: scene.K0, gave: e.gave, lost: e.lost, leg, p };
    },
  };
}

/* ─────────── σχέδια ─────────── */

/** Δείκτες στο SVG: R_Γ, υ_{αρχ}. */
export function T({ t }: { t: string }) {
  let down = false;
  return t.split(/(_\{[^}]+\}|_[ΓΠΣFδ∞])/).map((x, k) => {
    const sub = x[0] === "_";
    const dy = sub === down ? undefined : sub ? "4" : "-4";
    if (x) down = sub;
    return (
      <tspan key={k} dy={x ? dy : undefined} fontSize={sub ? "0.72em" : undefined}>
        {sub ? x.replace(/[_{}]/g, "") : x}
      </tspan>
    );
  });
}

export function Shape({ look, x, y, s = 1, faint, fire }: { look: FarScene["look"]; x: number; y: number; s?: number; faint?: boolean; fire?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={faint ? 0.4 : 1}>
      {/* Το (0,0) είναι το κάτω άκρο, ώστε στο έδαφος να πατάει. */}
      {fire && <path d="M-6 0 L0 18 L6 0 Z" fill={PUSH} />}
      {look === "rock" && <path d="M-11 -9 L-6 -19 L5 -21 L12 -12 L9 -2 L-3 0 Z" fill="#6b5a4b" stroke="#3f342a" strokeWidth="1.5" />}
      {look === "piece" && <path d="M-9 -3 L-7 -16 L3 -18 L9 -9 L5 0 Z" fill="#7a7f88" stroke="#3b3f46" strokeWidth="1.5" />}
      {look === "ship" && (
        <>
          <path d="M-8 0 V-18 Q0 -34 8 -18 V0 Z" fill="#f4f1ec" stroke="#2c2825" strokeWidth="1.8" />
          <circle cx="0" cy="-16" r="3" fill={GAVE} />
          <path d="M-8 -7 L-13 0 H-8 M8 -7 L13 0 H8" fill="#c2551f" stroke="#2c2825" strokeWidth="1.2" />
        </>
      )}
      {look === "lander" && (
        <>
          <path d="M-7 -6 L-13 0 M7 -6 L13 0" stroke="#2c2825" strokeWidth="2" />
          <rect x="-10" y="-20" width="20" height="14" rx="4" fill="#e8c77a" stroke="#2c2825" strokeWidth="1.8" />
          <circle cx="0" cy="-13" r="3" fill={GAVE} />
        </>
      )}
    </g>
  );
}

/** Χοντρό βέλος για τα μικρά σχήματα του χάρτη. */
export function MiniArrow({ x, y1, y2, color }: { x: number; y1: number; y2: number; color: string }) {
  const s = y2 > y1 ? 1 : -1;
  return <path d={`M${x - 5} ${y1} H${x + 5} V${y2 - 32 * s} H${x + 19} L${x} ${y2} L${x - 19} ${y2 - 32 * s} H${x - 5} Z`} fill={color} />;
}

export const BODY = {
  earth: { fill: "#3d7fd6", spot: "#7fb36a", name: "Γη" },
  planet: { fill: "#c98a4b", spot: "#a9692f", name: "πλανήτης" },
  star: { fill: "#8f7bd1", spot: "#b9aae8", name: "άστρο" },
} as const;

/** Από πού ήρθε η κινητική ενέργεια: όση είχε, όση έδωσε η πτώση, μείον όση του πήραν. */
function EnergyBar({ now, max, x }: { now: Now; max: number; x: number }) {
  const u = 250 / max;
  const total = now.had + now.gave;
  const left = Math.max(total - now.lost, 0);
  const had = Math.min(now.had, left);
  const y = (v: number) => GROUND - v * u;
  return (
    <g>
      <rect x={x} y={GROUND - 250} width={34} height={250} rx={4} fill="#f1ece4" />
      <rect x={x} y={y(had)} width={34} height={had * u} fill={HAD} />
      <rect x={x} y={y(left)} width={34} height={Math.max(left - had, 0) * u} fill={GAVE} />
      {now.lost * u > 0.5 && <rect x={x + 1} y={y(total)} width={32} height={now.lost * u} fill="#fbdcd8" stroke={WEIGHT} strokeWidth={1.5} strokeDasharray="4 3" />}
      <line x1={x - 5} x2={x + 39} y1={GROUND} y2={GROUND} stroke="#2c2825" strokeWidth={2} />
    </g>
  );
}

export const barMax = (scene: Ptosi["scene"]) => {
  if (scene.k === "near") return (scene.mode === "throw" ? 72 : 50) + 1.6 * NEAR[scene.mode].h;
  const last = energies(scene, scene.stops[scene.stops.length - 1]);
  return scene.K0 + last.gave;
};
/** Στην ερώτηση με τον χρόνο η ενέργεια δεν βοηθάει, άρα η μπάρα λείπει. */
export const hasBar = (scene: Ptosi["scene"]) => scene.k === "far" || scene.mode !== "race";

/**
 * size: full = με όλες τις ετικέτες, half = για σύγκριση δίπλα δίπλα, mini = εικονίδιο του χάρτη.
 * max: κοινή κλίμακα της μπάρας, για να συγκρίνονται δύο πτώσεις.
 */
export function PtosiVis({ scene, now, size, label, max }: { scene: Ptosi["scene"]; now: Now; size: "full" | "half" | "mini"; label: string; max?: number }) {
  const full = size === "full";
  const mini = size === "mini";
  const box = full ? "0 8 560 362" : size === "half" ? "78 8 330 364" : "40 -22 420 388";
  const big = mini ? 2 : size === "half" ? 1.35 : 1.15;
  const bar = !mini && hasBar(scene) ? <EnergyBar now={now} max={max ?? barMax(scene)} x={full ? 58 : 92} /> : null;
  const resting = now.leg === 0 && now.p === 0;
  const text = { fontSize: 15, fill: "#2c2825" } as const;

  if (scene.k === "near") {
    const sec = now.r;
    const ground = (
      <>
        <rect x={0} y={GROUND} width={560} height={80} fill="#cfcac3" />
        {[70, 210, 330, 470].map((cx, k) => (
          <ellipse key={cx} cx={cx} cy={GROUND + 18 + (k % 2) * 16} rx={26 - (k % 2) * 8} ry={6} fill="#b9b3aa" />
        ))}
      </>
    );
    if (scene.mode === "throw") {
      const x0 = full ? 190 : 170;
      const x = x0 + (sec / 3) * (full ? 260 : 190);
      const path = Array.from({ length: 31 }, (_, n) => `${n ? "L" : "M"}${x0 + (n / 30) * (full ? 260 : 190)} ${GROUND - 220 + 220 * (n / 30) ** 2}`).join(" ");
      return (
        <svg viewBox={box} className="h-auto w-full" role="img" aria-label={label}>
          {ground}
          <path d={`M${x0 - 42} ${GROUND} V${GROUND - 214} H${x0 - 8} V${GROUND} Z`} fill="#b9b3aa" />
          <g transform={`translate(${x0 - 26} ${GROUND - 214}) scale(${mini ? 1.5 : 1})`} stroke="#2c2825" strokeWidth={2} fill="#f4f1ec">
            <path d="M-4 0 V-12 M4 0 V-12" />
            <rect x={-7} y={-28} width={14} height={17} rx={4} />
            <circle cx={0} cy={-35} r={7} />
            <path d="M7 -24 L17 -20" />
          </g>
          <path d={path} fill="none" stroke="#a89c8e" strokeWidth={mini ? 5 : 2} strokeDasharray="5 6" />
          <line x1={x0} x2={x0} y1={GROUND - 220} y2={GROUND} stroke="#d8d0c5" strokeWidth={mini ? 4 : 2} strokeDasharray="5 6" />
          {!mini && now.y < GROUND - 1 && <line x1={x0} x2={x} y1={now.y - 8} y2={now.y - 8} stroke="#6a4c93" strokeWidth={1.5} strokeDasharray="2 4" />}
          <circle cx={x0} cy={now.y - 8} r={mini ? 11 : 7} fill="#a89c8e" />
          <circle cx={x} cy={now.y - 8} r={mini ? 13 : 8} fill="#2c2825" />
          {!mini && !(sec >= 3) && <Arrow x1={x} y1={now.y - 8} x2={x + 46} y2={now.y - 8} color={VEL} />}
          {!mini && sec > 0.2 && sec < 3 && <Arrow x1={x} y1={now.y - 8} x2={x} y2={now.y - 8 + 14 + 16 * sec} color="#6a4c93" />}
          {bar}
          {full && (
            <>
              <text x={x0 + 14} y={GROUND - 236} {...text} fontWeight={700}>
                Αρχή: <tspan fontWeight={400}>ταχύτητα μόνο στο πλάι</tspan>
              </text>
              <text x={x0 + 130} y={GROUND + 28} {...text} fontWeight={700} textAnchor="middle" fill="#8a5417">
                x = ;
              </text>
              <Arrow x1={x0 + 104} y1={GROUND + 23} x2={x0 + 4} y2={GROUND + 23} color="#8a5417" w={1.5} />
              <Arrow x1={x0 + 156} y1={GROUND + 23} x2={x0 + 256} y2={GROUND + 23} color="#8a5417" w={1.5} />
            </>
          )}
        </svg>
      );
    }
    const race = scene.mode === "race";
    const px = full ? 330 : 300;
    const lx = full ? 215 : 195;
    const landerY = GROUND - ((GROUND - 70) * (120 - Math.min(10 * sec, 120))) / 120;
    return (
      <svg viewBox={box} className="h-auto w-full" role="img" aria-label={label}>
        {ground}
        <line x1={px} x2={px} y1={70} y2={GROUND} stroke="#a89c8e" strokeWidth={mini ? 5 : 2} strokeDasharray="5 6" />
        {race && <line x1={lx} x2={lx} y1={70} y2={GROUND} stroke="#a89c8e" strokeWidth={mini ? 5 : 2} strokeDasharray="5 6" />}
        <Shape look="lander" x={lx} y={landerY} s={big * 1.35} faint={!race && !resting} fire={sec < 12} />
        <Shape look="piece" x={px} y={now.y} s={big} />
        {!mini && now.y < GROUND - 0.5 && <Arrow x1={px + 26} y1={now.y - 10} x2={px + 26} y2={now.y - 10 + 8 + 2.4 * now.v} color={VEL} />}
        {!mini && now.y < GROUND - 0.5 && <Arrow x1={px + 40} y1={now.y - 10} x2={px + 40} y2={now.y + 16} color={WEIGHT} w={2.5} />}
        {!mini && race && landerY < GROUND - 0.5 && <Arrow x1={lx + 32} y1={landerY - 14} x2={lx + 32} y2={landerY + 18} color={VEL} />}
        {bar}
        {full && (
          <>
            <text x={px + 58} y={64} {...text} fontWeight={700}>
              Αρχή: ύψος h
            </text>
            <text x={px + 58} y={83} {...text}>
              {race ? "ίδια ταχύτητα" : "τρέχει ήδη"}
            </text>
            <text x={px + 58} y={GROUND - 28} {...text} fontWeight={700}>
              Τέλος: έδαφος
            </text>
            <text x={px + 58} y={GROUND - 8} {...text} fontWeight={700} fill="#8a5417">
              <T t={race ? "t₁ = ;  t₂ = ;" : "υ_{τελ} = ;"} />
            </text>
          </>
        )}
      </svg>
    );
  }

  const planet = BODY[scene.on];
  const R = 330;
  const y0 = heightOf(scene, scene.r0);
  const end = scene.stops[scene.stops.length - 1];
  const yEnd = heightOf(scene, end);
  const landed = now.y > GROUND - 0.5;
  const inAir = !!scene.air && end === 1 && now.r < scene.air.r - 1e-6;
  const burning = !!scene.rockets && !landed;
  const airY = scene.air ? heightOf(scene, scene.air.r) : 0;
  const pull = Math.min(12 + (46 * scene.gm) / 64 / (now.r * now.r), 58);
  const speed = 10 + 4.6 * now.v;
  const moving = now.v > 0.8;
  const flown = now.leg + now.p; // πόσο προχώρησε η κίνηση, για το άλλο σώμα
  const angle = -Math.min(flown, 1) * 0.24;
  const orbitR = R + GROUND - y0;
  return (
    <svg viewBox={box} className="h-auto w-full" role="img" aria-label={label}>
      {scene.air && <circle cx={X} cy={GROUND + R} r={R + GROUND - airY} fill="#9cc7ee" opacity={0.35} />}
      <circle cx={X} cy={GROUND + R} r={R} fill={planet.fill} />
      <ellipse cx={X - 70} cy={GROUND + 28} rx={40} ry={10} fill={planet.spot} opacity={0.85} />
      <ellipse cx={X + 84} cy={GROUND + 31} rx={32} ry={7} fill={planet.spot} opacity={0.7} />
      {!mini && (
        <text x={X} y={GROUND + 28} fontSize={16} fontWeight={700} fill="#fff" textAnchor="middle">
          {planet.name}
        </text>
      )}
      <line x1={X} x2={X} y1={scene.inf ? 24 : y0} y2={yEnd} stroke="#a89c8e" strokeWidth={mini ? 5 : 2} strokeDasharray="5 6" />
      {end > 1 && <line x1={X} x2={X} y1={yEnd} y2={GROUND} stroke="#d8d0c5" strokeWidth={mini ? 4 : 2} strokeDasharray="2 7" />}
      {end > 1 && <line x1={X - 38} x2={X + 38} y1={yEnd} y2={yEnd} stroke="#c2551f" strokeWidth={mini ? 7 : 3} />}
      {scene.other === "orbit" && (
        <>
          <path d={`M${X} ${y0} A${orbitR} ${orbitR} 0 0 0 ${X - orbitR * Math.sin(0.24)} ${GROUND + R - orbitR * Math.cos(0.24)}`} fill="none" stroke="#6a4c93" strokeWidth={mini ? 4 : 1.5} strokeDasharray="4 6" />
          <g transform={`rotate(${(angle * 180) / Math.PI} ${X} ${GROUND + R})`}>
            <g transform={`rotate(-90 ${X - 18} ${y0 - 8})`}>
              <Shape look="ship" x={X - 18} y={y0 + 4} s={big * 0.85} faint={flown > 0} />
            </g>
          </g>
        </>
      )}
      {scene.other === "up" && !mini && (
        <>
          {flown === 0 && <path d={`M${X} ${y0 - 42} l5 14 14 -5 -8 13 13 8 -15 3 2 15 -11 -10 -11 10 2 -15 -15 -3 13 -8 -8 -13 14 5 z`} fill="#f6c453" opacity={0.9} />}
          <Shape look="piece" x={X} y={y0 - 20 - Math.min(flown, 1) * 150} s={big} faint={flown > 0} />
        </>
      )}
      {scene.other === "up" && mini && <MiniArrow x={X + 58} y1={y0 + 16} y2={y0 - 74} color="#a89c8e" />}
      {inAir && !landed && <path d={`M${X - 17} ${now.y - 4} Q${X} ${now.y - 74} ${X + 17} ${now.y - 4} Q${X} ${now.y + 14} ${X - 17} ${now.y - 4} Z`} fill="#f0873a" opacity={0.55} />}
      <Shape look={scene.look} x={X} y={now.y} s={big} fire={burning} />
      {/* Τα βέλη καταλήγουν στο ύψος του σώματος, για να μη χάνονται κάτω από το έδαφος. */}
      {moving && !mini && <Arrow x1={X - 28} y1={now.y - speed} x2={X - 28} y2={now.y - 2} color={VEL} />}
      {!mini && !(scene.inf && resting) && <Arrow x1={X - 44} y1={now.y - pull} x2={X - 44} y2={now.y - 2} color={WEIGHT} w={2.5} />}
      {!mini && (burning || (inAir && !landed)) && <Arrow x1={X + 28} y1={now.y - 2} x2={X + 28} y2={now.y - 56} color={PUSH} />}
      {mini && <MiniArrow x={X - 62} y1={y0 + 6} y2={Math.min(yEnd, y0 + 170)} color={scene.K0 > 0 ? VEL : WEIGHT} />}
      {bar}
      {full &&
        scene.marks.map((m) => {
          const y = heightOf(scene, m.r);
          const low = m.r === 1;
          const base = low ? y - 24 : y - 4;
          return (
            <g key={m.name}>
              <line x1={X + 12} x2={X + 66} y1={y} y2={y} stroke="#a89c8e" strokeWidth={1.5} />
              <text x={X + 72} y={base} {...text} fontWeight={700}>
                <T t={m.name} />
              </text>
              {(m.t || m.ask) && (
                <text x={X + 72} y={base + 19} {...text} fontWeight={m.ask ? 700 : 400} fill={m.ask ? "#8a5417" : text.fill}>
                  <T t={m.ask ?? m.t!} />
                </text>
              )}
            </g>
          );
        })}
    </svg>
  );
}

function Legend({ x, compare }: { x: Case<FallScene>; compare?: boolean }) {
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

export const FALL_VIS: FamilyVis<FallScene, Now> = {
  motionOf,
  Vis: PtosiVis,
  Legend,
  thumb: (scene) => motionOf(scene).at(0, scene.k === "near" ? 0.5 : 0),
  // Ίδια κλίμακα στις μπάρες, μόνο όταν είναι συγκρίσιμες.
  max: (a, b) => (a.k === "far" && b.k === "far" ? Math.max(barMax(a), barMax(b)) : undefined),
};
