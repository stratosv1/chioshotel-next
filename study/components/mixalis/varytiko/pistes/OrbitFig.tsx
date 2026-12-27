// Ακίνητο σχήμα για ό,τι γυρίζει σε κύκλο (Πίστα 5): το κεντρικό σώμα, οι κύκλοι και οι δορυφόροι, με τα ονόματα δεξιά.
// Για τις Λυμένες και τις μεγάλες ασκήσεις. Γεμίζει με ό,τι βρίσκει ο μαθητής.
import { Arrow } from "../stories/Stories";
import { T } from "./PtosiVis";

type Line = { t: string; on?: number };
export type OrbitRing = {
  /** Ακτίνα του κύκλου σε ακτίνες του κεντρικού σώματος. Infinity = φεύγει. */
  r: number;
  /** Φαίνεται όταν απαντηθεί αυτό. Χωρίς τιμή: από την αρχή. */
  on?: number;
  /** Πού είναι πάνω στον κύκλο, σε γύρους: 0 = δεξιά, 0,25 = πάνω. */
  turn: number;
  /** Προς τα πού πάει: 1 = αντίθετα από το ρολόι. 0 = στέκεται. */
  dir?: 1 | -1 | 0;
  /** Βέλος έλξης προς το κέντρο. */
  pull?: true;
  name: string;
  /** Οι γραμμές κάτω από το όνομα. */
  lines: Line[];
  color?: string;
  /** none = μόνο ετικέτα, για το κεντρικό σώμα. */
  look?: "sat" | "ball" | "none";
};
export type OrbitFig = {
  orbit: OrbitRing[];
  centre: "earth" | "jupiter" | "planet";
  label: string;
  /** Κομμάτι του κύκλου που χρωματίζεται: από πού ως πού, σε γύρους. */
  arcs?: { r: number; from: number; to: number; on?: number; color?: string }[];
};

const INK = { fontSize: 15, fill: "#2c2825" } as const;
const TAU = 2 * Math.PI;
const FILL = { earth: ["#dbe8f7", "#8fb2e3", "Γη"], jupiter: ["#f3dfc4", "#c98a4b", "Δίας"], planet: ["#ece4da", "#a89c8e", ""] } as const;

export function OrbitFigure({ fig, seen, ghost }: { fig: OrbitFig; seen: (on: number) => boolean; ghost?: number | null }) {
  const on = (x: { on?: number }) => x.on === undefined || seen(x.on);
  const far = Math.max(...fig.orbit.map((o) => o.r).filter(Number.isFinite));
  const px = (fig.orbit.some((o) => o.r === Infinity) ? 80 : 92) / far;
  const [cx, X] = [118, 262];
  // Οι ετικέτες πιάνουν από την αρχή τη θέση τους, ώστε το σχήμα να μη χοροπηδάει.
  let y = 4;
  const blocks = fig.orbit.map((o) => {
    const top = y;
    y += 21 * (1 + o.lines.length) + 10;
    return top;
  });
  const h = Math.max(216, y);
  const cy = h / 2;
  const at = (r: number, turn: number): [number, number] => [cx + r * px * Math.cos(TAU * turn), cy - r * px * Math.sin(TAU * turn)];
  const [fill, edge, name] = FILL[fig.centre];
  const rings = [...new Set(fig.orbit.filter((o) => on(o) && o.r > 1 && Number.isFinite(o.r)).map((o) => o.r))];
  return (
    <svg viewBox={`0 0 540 ${h}`} className="w-full" role="img" aria-label={fig.label}>
      {rings.map((r) => (
        <circle key={r} cx={cx} cy={cy} r={r * px} fill="none" stroke="#a89c8e" strokeWidth="1.8" strokeDasharray="5 6" />
      ))}
      {(fig.arcs ?? []).filter(on).map((a) => {
        const [x1, y1] = at(a.r, a.from);
        const [x2, y2] = at(a.r, a.to);
        return <path key={`${a.from}-${a.to}`} d={`M${x1} ${y1}A${a.r * px} ${a.r * px} 0 ${Math.abs(a.to - a.from) > 0.5 ? 1 : 0} ${a.to > a.from ? 0 : 1} ${x2} ${y2}`} fill="none" stroke={a.color ?? "#e08a1e"} strokeWidth="6" opacity="0.75" />;
      })}
      <circle cx={cx} cy={cy} r={px} fill={fill} stroke={edge} strokeWidth="2" />
      {px > 17 && name ? (
        <text x={cx} y={cy + 5} textAnchor="middle" fontSize="13" fontWeight="600" fill="#2c2825">
          {name}
        </text>
      ) : null}
      {fig.orbit.map((o, k) => {
        if (!on(o)) return null;
        const away = o.r === Infinity;
        const [x, yy] = at(away ? far : o.r, o.turn);
        const c = o.color ?? "#c2551f";
        const [ux, uy] = [Math.cos(TAU * o.turn), -Math.sin(TAU * o.turn)];
        const dir = o.dir ?? 1;
        const pull = Math.min(34, o.r * px * 0.6);
        return (
          <g key={o.name}>
            <path d={`M${x + (away ? ux * 30 : 0)} ${yy + (away ? uy * 30 : 0)}L${X - 8} ${blocks[k] + 12}`} stroke="#d5cbbf" strokeWidth="1.3" fill="none" />
            {away ? (
              <Arrow x1={x + ux * 8} y1={yy + uy * 8} x2={x + ux * 32} y2={yy + uy * 32} color={c} w={3} />
            ) : (
              <>
                {o.pull ? <Arrow x1={x} y1={yy} x2={x - ux * pull} y2={yy - uy * pull} color="#d9342b" w={3} /> : null}
                {dir ? <Arrow x1={x} y1={yy} x2={x + uy * 34 * dir} y2={yy - ux * 34 * dir} color="#1f8a70" w={3} /> : null}
                {o.look === "none" ? null : <circle cx={x} cy={yy} r={o.look === "ball" ? 9 : 7} fill={c} stroke="#fff" strokeWidth="1.5" />}
              </>
            )}
            <text x={X} y={blocks[k] + 17} {...INK} fontWeight="700" style={{ fill: c }}>
              <T t={o.name} />
            </text>
            {o.lines.map((l, i) =>
              on(l) ? (
                <text key={l.t} x={X} y={blocks[k] + 17 + 21 * (i + 1)} {...INK}>
                  <T t={l.t} />
                </text>
              ) : null,
            )}
          </g>
        );
      })}
      {typeof ghost === "number" && ghost <= 1.05 * far ? (
        <g>
          <circle cx={cx} cy={cy} r={Math.max(ghost * px, 5)} fill="none" stroke="#d9342b" strokeWidth="3" strokeDasharray="4 3" />
          <text x={cx} y={h - 4} textAnchor="middle" {...INK} style={{ fill: "#7c1d17" }} fontWeight="600" stroke="#fff" strokeWidth="5" paintOrder="stroke">
            εδώ το έβαλες
          </text>
        </g>
      ) : null}
    </svg>
  );
}
