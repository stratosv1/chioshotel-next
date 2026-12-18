import type { Fig } from "./generators";

const INK = "#2c2825";
const SOFT = "#857261";
const EARTH = "#1f6fd1";
const ACC = "#c9822f";

function Label({ x, y, children, anchor = "middle", color = INK, size = 20 }: { x: number; y: number; children: string; anchor?: "start" | "middle" | "end"; color?: string; size?: number }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={600} fill={color} fontFamily="inherit">
      {children}
    </text>
  );
}

function Earth({ cx, cy, r, label = "Γη" }: { cx: number; cy: number; r: number; label?: string }) {
  return (
    <g>
      <defs>
        <radialGradient id={`eg-${cx}-${r}`} cx="35%" cy="35%">
          <stop offset="0%" stopColor="#8fc1ff" />
          <stop offset="100%" stopColor={EARTH} />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#eg-${cx}-${r})`} />
      <Label x={cx} y={cy + 5} color="#fff" size={16}>
        {label}
      </Label>
    </g>
  );
}

function HeightFig({ pts }: { pts: { lab: string; r: number | "inf" }[] }) {
  const finite = pts.map((p) => (p.r === "inf" ? 0 : p.r));
  const maxR = Math.max(2, ...finite);
  const hasInf = pts.some((p) => p.r === "inf");
  const span = hasInf ? 490 : 540;
  const k = Math.min(62, (span - 12) / (maxR + 1));
  const cx = k + 12;
  const cy = 125;
  const xOf = (r: number | "inf") => (r === "inf" ? 545 : cx + r * k);
  return (
    <svg viewBox="0 0 580 210" className="h-auto w-full" role="img" aria-label="Σχήμα: η Γη και τα σημεία της άσκησης">
      <line x1={cx} y1={cy} x2={560} y2={cy} stroke={SOFT} strokeDasharray="4 5" />
      <Earth cx={cx} cy={cy} r={k} />
      <circle cx={cx} cy={cy} r={3} fill="#fff" />
      <Label x={cx + k / 2} y={cy + 22} color="#fff" size={16}>
        R
      </Label>
      {pts.map((p, i) => {
        const x = xOf(p.r);
        const up = i % 2 === 0;
        return (
          <g key={i}>
            {p.r === "inf" ? (
              <Label x={x} y={cy + 6} size={22} color={ACC}>
                ∞
              </Label>
            ) : (
              <>
                <circle cx={x} cy={cy} r={7} fill={ACC} stroke="#fff" strokeWidth={2}>
                  <animate attributeName="r" values="6;8;6" dur="2.4s" repeatCount="indefinite" />
                </circle>
                {p.r > 1 && (
                  <g>
                    <line x1={cx + k} y1={up ? cy - 24 : cy + 24} x2={x} y2={up ? cy - 24 : cy + 24} stroke={ACC} strokeWidth={1.5} />
                    <line x1={cx + k} y1={cy - 30 + (up ? 0 : 48)} x2={cx + k} y2={cy - 18 + (up ? 0 : 48)} stroke={ACC} />
                    <line x1={x} y1={cy - 30 + (up ? 0 : 48)} x2={x} y2={cy - 18 + (up ? 0 : 48)} stroke={ACC} />
                  </g>
                )}
              </>
            )}
            <Label x={x} y={up ? cy - 36 : cy + 50} color={INK}>
              {p.lab}
            </Label>
          </g>
        );
      })}
      <Label x={cx} y={cy + k + 22} anchor="middle" color={SOFT} size={16}>
        κέντρο
      </Label>
    </svg>
  );
}

function TwoFig({ N, ratioPx, newton }: { N: string; ratioPx: number; newton?: boolean }) {
  const r1 = 16;
  const r2 = Math.min(40, 16 * ratioPx);
  return (
    <svg viewBox="0 0 580 170" className="h-auto w-full" role="img" aria-label="Σχήμα: δύο μάζες σε απόσταση">
      <line x1={80} y1={80} x2={500} y2={80} stroke={SOFT} strokeDasharray="4 5" />
      <circle cx={80} cy={80} r={r1} fill="#6a4c93" />
      <circle cx={500} cy={80} r={r2} fill="#6a4c93" />
      <Label x={80} y={80 - r1 - 10}>{newton ? "m₁" : "m"}</Label>
      <Label x={500} y={80 - r2 - 10}>{N}</Label>
      <line x1={80} y1={140} x2={500} y2={140} stroke={INK} markerStart="url(#a2)" markerEnd="url(#a1)" />
      <defs>
        <marker id="a1" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" fill={INK} />
        </marker>
        <marker id="a2" markerWidth="8" markerHeight="8" refX="1" refY="4" orient="auto">
          <path d="M8,0 L0,4 L8,8 z" fill={INK} />
        </marker>
      </defs>
      <Label x={290} y={165}>{newton ? "r" : "d"}</Label>
      {newton ? (
        <g>
          <line x1={80 + r1} y1={80} x2={140} y2={80} stroke={ACC} strokeWidth={3} markerEnd="url(#a1)" />
          <line x1={500 - r2} y1={80} x2={440} y2={80} stroke={ACC} strokeWidth={3} markerEnd="url(#a1)" />
          <Label x={150} y={112} color={ACC}>F</Label>
          <Label x={430} y={112} color={ACC}>F</Label>
        </g>
      ) : (
      <g>
        <circle cx={250} cy={80} r={5} fill={ACC}>
          <animate attributeName="cx" values="215;265;215" dur="4s" repeatCount="indefinite" />
        </circle>
        <Label x={250} y={112} color={ACC}>
          Σ ;
        </Label>
      </g>
      )}
    </svg>
  );
}

function PlanetsFig({ a, kR }: { a: string; kR: number }) {
  const r1 = 34;
  const r2 = Math.min(80, 34 * kR);
  return (
    <svg viewBox="0 0 580 200" className="h-auto w-full" role="img" aria-label="Σχήμα: η Γη και ο πλανήτης">
      <Earth cx={120} cy={100} r={r1} />
      <Label x={120} y={100 + r1 + 26} color={SOFT}>
        M, R
      </Label>
      <circle cx={400} cy={100} r={r2} fill="#c9822f" opacity={0.85} />
      <Label x={400} y={105} color="#fff" size={16}>
        Πλανήτης
      </Label>
      <Label x={400} y={Math.min(196, 100 + r2 + 22)} color={SOFT}>
        {`${a}, ${kR === 1 ? "R" : `${kR}R`}`}
      </Label>
    </svg>
  );
}

function OrbitsFig({ r1, r2 }: { r1: number; r2: number }) {
  const max = Math.max(r1, r2);
  const px = (r: number) => 26 + (r / max) * 66;
  const dur = (r: number) => `${(4 * Math.pow(r / Math.min(r1, r2), 1.5)).toFixed(2)}s`;
  const orbits = r1 === r2 ? [r1] : [r1, r2];
  return (
    <svg viewBox="0 0 580 210" className="h-auto w-full" role="img" aria-label="Σχήμα: δορυφόροι σε κυκλικές τροχιές">
      <Earth cx={290} cy={105} r={22} label="" />
      {orbits.map((r, i) => (
        <g key={i}>
          <circle cx={290} cy={105} r={px(r)} fill="none" stroke={SOFT} strokeDasharray="3 5" />
          <g>
            <animateTransform attributeName="transform" type="rotate" from="0 290 105" to="360 290 105" dur={dur(r)} repeatCount="indefinite" />
            <rect x={290 + px(r) - 6} y={99} width={12} height={12} rx={2} fill={i === 0 ? ACC : "#d9342b"} />
          </g>
          <Label x={290} y={105 - px(r) - 5} color={i === 0 ? ACC : "#d9342b"} size={16}>
            {orbits.length === 1 ? "τροχιά r" : i === 0 ? "τροχιά 1" : "τροχιά 2"}
          </Label>
        </g>
      ))}
      <Label x={560} y={200} anchor="end" color={SOFT} size={16}>
        οι περίοδοι στο σχήμα είναι σωστές αναλογικά (Kepler)
      </Label>
    </svg>
  );
}

function PathFig() {
  return (
    <svg viewBox="0 0 580 210" className="h-auto w-full" role="img" aria-label="Σχήμα: δύο διαδρομές από το Α στο Β">
      <Earth cx={60} cy={190} r={70} />
      <circle cx={210} cy={120} r={7} fill={ACC} />
      <circle cx={420} cy={60} r={7} fill={ACC} />
      <Label x={196} y={142}>Α</Label>
      <Label x={436} y={54}>Β</Label>
      <line x1={210} y1={120} x2={420} y2={60} stroke={INK} strokeWidth={2} />
      <path d="M210,120 C260,20 330,200 520,150 C580,130 500,40 420,60" fill="none" stroke="#6a4c93" strokeWidth={2} strokeDasharray="6 5" />
      <Label x={300} y={80} color={INK}>W₁</Label>
      <Label x={520} y={190} color="#6a4c93">W₂</Label>
      <circle r={5} fill="#6a4c93">
        <animateMotion dur="5s" repeatCount="indefinite" path="M210,120 C260,20 330,200 520,150 C580,130 500,40 420,60" />
      </circle>
    </svg>
  );
}

function LaunchFig({ hR }: { hR: number | null }) {
  const top = hR === null ? 10 : 50;
  return (
    <svg viewBox="0 0 580 220" className="h-auto w-full" role="img" aria-label="Σχήμα: κατακόρυφη εκτόξευση">
      <Earth cx={290} cy={330} r={150} />
      <line x1={290} y1={180} x2={290} y2={top} stroke={SOFT} strokeDasharray="4 5" />
      {hR !== null && (
        <>
          <line x1={250} y1={top} x2={330} y2={top} stroke={ACC} strokeWidth={2} />
          <Label x={340} y={top + 5} anchor="start" color={ACC}>
            υ = 0 · h = ;
          </Label>
        </>
      )}
      {hR === null && (
        <Label x={300} y={24} anchor="start" color={ACC}>
          → ∞ (διαφυγή)
        </Label>
      )}
      <circle cx={290} cy={176} r={7} fill={ACC}>
        <animate
          attributeName="cy"
          values={hR === null ? `176;${top}` : `176;${top};176`}
          keyTimes={hR === null ? "0;1" : "0;0.5;1"}
          keySplines={hR === null ? "0.2 0.6 0.4 1" : "0.2 0.6 0.4 1;0.6 0 0.8 0.4"}
          calcMode="spline"
          dur={hR === null ? "2.5s" : "4s"}
          repeatCount="indefinite"
        />
      </circle>
      <Label x={300} y={200} anchor="start" color="#fff" size={16}>
        υ₀
      </Label>
    </svg>
  );
}

export function Figure({ fig }: { fig: Fig }) {
  switch (fig.k) {
    case "height":
      return <HeightFig pts={fig.pts} />;
    case "two":
      return <TwoFig N={fig.N} ratioPx={fig.ratioPx} newton={fig.newton} />;
    case "planets":
      return <PlanetsFig a={fig.a} kR={fig.kR} />;
    case "orbits":
      return <OrbitsFig r1={fig.r1} r2={fig.r2} />;
    case "path":
      return <PathFig />;
    case "launch":
      return <LaunchFig hR={fig.hR} />;
  }
}
