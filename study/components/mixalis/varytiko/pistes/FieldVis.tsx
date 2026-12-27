"use client";

// Το σχήμα της Πίστας 2: το πεδίο γύρω από έναν πλανήτη.
// climb: ένα σώμα σε απόσταση r από το κέντρο. Οι μπάρες δείχνουν g (1/r²) και V (1/r) σε σχέση με την επιφάνεια.
// throw: βολή κοντά στο έδαφος, όπου το g μένει ίδιο.
// two: η Γη και ένας άλλος πλανήτης, με τις εντάσεις στις δύο επιφάνειες.
import { Dot } from "./Dot";
import type { Case, FamilyVis, Moment } from "./family";
import { Label } from "./Lymenes";

export const FIELD = { g: "#d9342b", V: "#6a4c93", planet: "#3d7fd6", move: "#2c2825" };
type Dim = { f: number; from: "center" | "ground"; r: number; t: string };
export type FieldScene =
  | {
      k: "climb";
      /** Απόσταση από το κέντρο σε κάθε στάση, σε ακτίνες του πλανήτη. */
      frames: number[];
      bars: ("g" | "V")[];
      /** Σημάδι πάνω σε μια μπάρα: η τιμή που δίνει η άσκηση, ως κλάσμα της επιφάνειας. */
      goal?: { bar: "g" | "V"; at: number; t: string };
      /** Δείχνει και το βέλος της μετατόπισης, για το πρόσημο του έργου. */
      work?: true;
      dims: Dim[];
    }
  | { k: "throw" }
  | {
      k: "two";
      /** Ο άλλος πλανήτης σε κάθε στάση: μάζα και ακτίνα, σε σχέση με της Γης. */
      frames: { M: number; R: number }[];
      name: string;
      dims: [string, string];
    };
export type FieldNow = Moment & { r: number; from: number; M: number; R: number; t: number };

const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const stops = (s: FieldScene) => (s.k === "throw" ? 2 : s.frames.length);

function motionOf(scene: FieldScene) {
  const last = stops(scene) - 1;
  return {
    legs: last,
    ms: () => (scene.k === "throw" ? 3000 : 2400),
    at: (leg: number, p: number): FieldNow => {
      const i = Math.min(leg, last);
      const j = Math.min(leg + 1, last);
      const t = p <= 0 ? 0 : smooth(p);
      const now = { leg, p: Math.max(0, p), r: 1, from: 1, M: 1, R: 1, t: 0 };
      if (scene.k === "throw") return { ...now, t: Math.min(1, leg + Math.max(0, p)) };
      if (scene.k === "climb") return { ...now, r: mix(scene.frames[i], scene.frames[j], t), from: p > 0 ? scene.frames[i] : scene.frames[Math.max(0, i - 1)] };
      return { ...now, M: mix(scene.frames[i].M, scene.frames[j].M, t), R: mix(scene.frames[i].R, scene.frames[j].R, t) };
    },
  };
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

const SIZE = { full: { w: 4, f: 17, dot: 7, bar: 15 }, half: { w: 7, f: 30, dot: 11, bar: 22 }, mini: { w: 13, f: 0, dot: 17, bar: 30 } } as const;
/** Το κέντρο της Γης στο σχήμα, και πόσο μεγάλη είναι μία ακτίνα. */
const [X0, Y0, U] = [30, 92, 95];
/** Οι μπάρες: από πού ξεκινούν και πόσο μήκος έχει η τιμή της επιφάνειας. */
const [B0, BW] = [66, 440];

export function FieldVis({ scene, now, size, label }: { scene: FieldScene; now: FieldNow; size: "full" | "half" | "mini"; label: string }) {
  const { w, f, dot, bar } = SIZE[size];
  const mini = size === "mini";
  const T = ({ x, y, c = "#2c2825", a = "middle", b, s = f, children }: { x: number; y: number; c?: string; a?: "start" | "middle" | "end"; b?: boolean; s?: number; children: string }) =>
    f ? (
      <text x={x} y={y} fontSize={s} fill={c} textAnchor={a} fontWeight={b ? 700 : 500}>
        <Label t={children} />
      </text>
    ) : null;
  /** Όταν η ζητούμενη τιμή είναι πάνω στη δεύτερη μπάρα, η πρώτη ανεβαίνει για να χωρέσει το κείμενο. */
  const lift = size === "full" && scene.k === "climb" && scene.goal && scene.bars.indexOf(scene.goal.bar) === 1 ? 24 : 0;
  const barY = (i: number, n: number) => 284 - (n - i) * (bar + (mini ? 8 : 12)) - (i ? 0 : lift);
  const rest = now.p === 0;

  /** part: πόσο έμεινε από την τιμή της επιφάνειας. Το V μετριέται προς τα πίσω από το 0. */
  const Bar = ({ i, n, kind, part, name, full = BW, end }: { i: number; n: number; kind: "g" | "V"; part: number; name: string; full?: number; end?: string }) => {
    const y = barY(i, n);
    const len = Math.max(2, full * part);
    const x = kind === "V" ? B0 + full - len : B0;
    return (
      <g>
        <T x={B0 - 10} y={y + bar - (size === "half" ? 0 : 2)} a="end" c={FIELD[kind]} b>
          {name}
        </T>
        <rect x={B0} y={y} width={full} height={bar} rx={mini ? 6 : 4} fill="#fff" stroke="#c8bfb3" strokeWidth={mini ? 4 : 1.5} strokeDasharray={mini ? undefined : "5 4"} />
        <rect x={x} y={y} width={len} height={bar} rx={mini ? 6 : 4} fill={FIELD[kind]} stroke={FIELD[kind]} strokeWidth={mini ? 4 : 1.5} />
        {end ? (
          <T x={B0 + full + 6} y={y + bar - 2} a="start" c="#5c534c">
            {end}
          </T>
        ) : null}
      </g>
    );
  };

  let body;
  if (scene.k === "climb") {
    const x = X0 + U * now.r;
    const L = 80 / now.r ** 2;
    const n = scene.bars.length;
    const goal = scene.goal;
    const gx = goal ? (goal.bar === "V" ? B0 + BW * (1 - goal.at) : B0 + BW * goal.at) : 0;
    body = (
      <>
        <circle cx={X0} cy={Y0} r={U} fill={FIELD.planet} fillOpacity={0.3} stroke={FIELD.planet} strokeWidth={mini ? 5 : 2} />
        <line x1={X0} x2={546} y1={Y0} y2={Y0} stroke="#c8bfb3" strokeWidth={mini ? 5 : 2} strokeDasharray={mini ? undefined : "6 6"} />
        {mini ? null : <circle cx={X0} cy={Y0} r={w} fill="#24487f" />}
        {scene.work && Math.abs(now.r - now.from) > 0.02 ? <Tip x1={X0 + U * now.from} y1={Y0 - 26 - 7 * w} x2={x} y2={Y0 - 26 - 7 * w} color={FIELD.move} w={mini ? 11 : w} /> : null}
        <line x1={x} x2={x} y1={Y0} y2={Y0 - 24} stroke="#b9b1a8" strokeWidth={mini ? 4 : 1.5} />
        <Tip x1={x} y1={Y0 - 24} x2={x - Math.max(L, mini ? 26 : 9)} y2={Y0 - 24} color={FIELD.g} w={mini ? 11 : w} />
        <circle cx={x} cy={Y0} r={dot} fill="#fff" stroke="#2c2825" strokeWidth={w * 0.8} />
        {scene.bars.map((k, i) => (
          <Bar key={k} i={i} n={n} kind={k} part={k === "g" ? 1 / now.r ** 2 : 1 / now.r} name={k} end={k === "V" ? "0" : undefined} />
        ))}
        {goal ? (
          <>
            <path d={`M${gx} ${barY(scene.bars.indexOf(goal.bar), n) - (mini ? 6 : 7)}v${bar + (mini ? 12 : 14)}`} stroke="#2c2825" strokeWidth={mini ? 8 : w * 0.9} />
            {size === "full" ? (
              <T x={Math.max(gx, B0 + 30)} y={barY(scene.bars.indexOf(goal.bar), n) - 11} b>
                {goal.t}
              </T>
            ) : null}
          </>
        ) : null}
        {size === "full" && rest
          ? scene.dims
              .filter((d) => d.f === now.leg)
              .map((d, i) => {
                const [a, b] = [d.from === "center" ? X0 : X0 + U, X0 + U * d.r];
                const y = Y0 + 34 + i * 36;
                return (
                  <g key={d.t + i}>
                    <path d={`M${a} ${y}H${b}M${a} ${y - 6}v12M${b} ${y - 6}v12`} stroke="#2f6bd8" strokeWidth="2" fill="none" />
                    <text x={b - a > 9 * d.t.length ? (a + b) / 2 : b + 8} y={b - a > 9 * d.t.length ? y - 8 : y + 5} fontSize={16} textAnchor={b - a > 9 * d.t.length ? "middle" : "start"} fill="#24487f" fontWeight={600}>
                      <Label t={d.t} />
                    </text>
                  </g>
                );
              })
          : null}
      </>
    );
  } else if (scene.k === "throw") {
    // Η βολή του 21387: σε όλη τη διαδρομή το βέλος του g μένει ίδιο.
    const [xa, xb, ya, yb] = [70, 470, 46, 186];
    const at = (t: number): [number, number] => [mix(xa, xb, t), mix(ya, yb, t * t)];
    const path = (to: number) =>
      Array.from({ length: 31 }, (_, i) => at((i / 30) * to))
        .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
        .join("");
    const [x, y] = at(now.t);
    body = (
      <>
        <rect x="0" y={yb + dot} width="560" height={mini ? 104 : 34} fill="#d9d5cf" />
        <T x={12} y={yb + dot + (size === "half" ? 28 : 23)} a="start" c="#5c534c" s={size === "half" ? 26 : 16}>
          έδαφος της Σελήνης
        </T>
        <path d={path(1)} fill="none" stroke="#c8bfb3" strokeWidth={mini ? 5 : 2} strokeDasharray={mini ? undefined : "6 6"} />
        <path d={path(now.t)} fill="none" stroke="#2c2825" strokeWidth={mini ? 7 : w * 0.7} />
        {[0, 0.5, 0.85].filter((t) => t < now.t - 0.06).map((t) => <Tip key={t} x1={at(t)[0]} y1={at(t)[1]} x2={at(t)[0]} y2={at(t)[1] + 40} color="#efa9a4" w={mini ? 10 : w} />)}
        <Tip x1={x} y1={y} x2={x} y2={y + 40} color={FIELD.g} w={mini ? 11 : w} />
        <circle cx={x} cy={y} r={dot} fill="#fff" stroke="#2c2825" strokeWidth={w * 0.8} />
        {size === "full" && rest && now.leg === 0 ? (
          <>
            <path d={`M44 ${ya}V${yb + dot}M38 ${ya}h12M38 ${yb + dot}h12`} stroke="#2f6bd8" strokeWidth="2" fill="none" />
            <T x={34} y={122} a="end" c="#24487f" b>
              h
            </T>
          </>
        ) : null}
        <Bar i={0} n={1} kind="g" part={1} name="g" />
      </>
    );
  } else {
    const [cy, R1] = [106, 31];
    const at: [number, number, number, string, string, number][] = [
      [140, R1, 1, "Γη", scene.dims[0], 1],
      [400, R1 * now.R, now.M / now.R ** 2, scene.name, scene.dims[1], now.M / now.R ** 3],
    ];
    body = (
      <>
        {at.map(([cx, R, g, name, dim, dens], i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r={R} fill={FIELD.planet} fillOpacity={Math.min(0.75, 0.62 * Math.sqrt(dens))} stroke={FIELD.planet} strokeWidth={mini ? 5 : 2} />
            <Tip x1={cx} y1={cy - R} x2={cx} y2={cy - R + Math.max(28 * g, mini ? 14 : 7)} color={FIELD.g} w={mini ? 9 : w} />
            <circle cx={cx} cy={cy - R - dot * 0.7} r={dot * 0.7} fill="#fff" stroke="#2c2825" strokeWidth={w * 0.7} />
            {size === "full" ? (
              <>
                <path d={`M${cx} ${cy}H${cx + R}`} stroke="#24487f" strokeWidth="2" />
                <T x={cx + R + 8} y={cy + 6} a="start" c="#24487f" b>
                  {i && !rest ? "" : i && now.leg < scene.frames.length - 1 ? "" : dim}
                </T>
              </>
            ) : null}
            <T x={cx} y={R > 45 ? cy + R * 0.55 : cy + R + f + 4} c={R > 45 ? "#1f2f4a" : "#5c534c"} b>
              {name}
            </T>
          </g>
        ))}
        {/* Κοινή κλίμακα: το g της Γης έχει πάντα το ίδιο μήκος. */}
        {at.map(([, , g], i) => {
          const y = barY(i, 2);
          return (
            <g key={i}>
              <T x={B0 - 10} y={y + bar - (size === "half" ? 0 : 2)} a="end" c={FIELD.g} b>
                {i ? "g_Π" : "g_Γ"}
              </T>
              <rect x={B0} y={y} width={Math.max(3, 145 * g)} height={bar} rx={mini ? 6 : 4} fill={i ? FIELD.g : "#e98a84"} />
            </g>
          );
        })}
        {mini ? null : <path d={`M${B0 + 145} ${barY(0, 2) - 4}V286`} stroke="#8a7a6b" strokeWidth="1.5" strokeDasharray="4 4" />}
      </>
    );
  }
  return (
    <svg viewBox="0 0 560 290" className="h-auto w-full" role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true}>
      {body}
    </svg>
  );
}

function Legend({ x }: { x: Case<FieldScene>; compare?: boolean }) {
  const s = x.scene;
  return (
    <p className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-0.5 text-[13px] leading-5 text-[#5c534c]">
      <Dot c={FIELD.g}>ένταση g: πόσο τραβιέται κάθε κιλό</Dot>
      {s.k === "climb" && s.bars.includes("V") ? <Dot c={FIELD.V}>δυναμικό V: αρνητικό, το 0 είναι δεξιά</Dot> : null}
      {s.k === "climb" && s.work ? <Dot c={FIELD.move}>η μετατόπιση</Dot> : null}
      <span>{s.k === "climb" ? "Όλη η μπάρα είναι η τιμή στην επιφάνεια." : s.k === "throw" ? "Το σχήμα δεν είναι σε κλίμακα." : "Πιο σκούρος πλανήτης: πιο πυκνό υλικό."}</span>
    </p>
  );
}

export const FIELD_VIS: FamilyVis<FieldScene, FieldNow> = {
  motionOf,
  Vis: FieldVis,
  Legend,
  thumb: (scene) => (scene.k === "throw" ? { ...motionOf(scene).at(0, 0), t: 0.62, p: 0.6 } : motionOf(scene).at(stops(scene) - 1, 0)),
};
