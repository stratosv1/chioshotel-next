"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode, useRef } from "react";
import TYPOLOGIO_CASES from "@/components/mixalis/varytiko/typologio-cases.json";
import { plain } from "@/components/mixalis/pedio/AnimCard";
import { Rich } from "../thema2/Thema2Gym";
import { MBlock } from "../MathText";
import { STORY_GOTO_EVENT } from "../BackToStory";
import { STORIES, type Path, type Scene, type Snap, type Story, type Vis } from "./data";

/* ----------------------------- βοηθητικά ----------------------------- */

type TypCase = { id: string; n: number; title: string };
const CASES: TypCase[] = (TYPOLOGIO_CASES.groups as { cases: TypCase[] }[]).flatMap((g) => g.cases);
const CASE_BY_ID = new Map(CASES.map((c) => [c.id, c]));

/** 0,75 → «3/4», −0,25 → «−1/4», 0,0758 → «0,08». */
export function frac(x: number): string {
  if (Math.abs(x) < 1e-9) return "0";
  const sign = x < 0 ? "−" : "";
  const a = Math.abs(x);
  for (let d = 1; d <= 24; d++) {
    const n = Math.round(a * d);
    if (n > 0 && Math.abs(n / d - a) < 1e-6) return d === 1 ? `${sign}${n}` : `${sign}${n}/${d}`;
  }
  return sign + a.toFixed(a > 0.95 && a < 1 ? 3 : 2).replace(".", ",");
}

/** 1 → «g₀», −1 → «−GM/R», 1/4 → «1/4·g₀». */
export function times(x: number, unit: string): string {
  const f = frac(x);
  if (f === "0") return "0";
  if (f === "1") return unit;
  if (f === "−1") return `−${unit}`;
  return `${f}·${unit}`;
}

/** Ταχύτητα σε σχέση με την υ_δ: 1 → «υ_δ», 0 → «0». */
export function speed(v: number): string {
  if (v < 0.005) return "0";
  if (Math.abs(v - 1) < 0.005) return "υ_δ";
  return `${num(v)}·υ_δ`;
}

export function num(x: number, digits = 2): string {
  return x.toFixed(digits).replace(".", ",").replace(/,?0+$/, "") || "0";
}

/** Πόσο μακριά «φαίνεται» το r: 0 στην επιφάνεια, 1 στο άπειρο. */
const reach = (r: number) => (r >= 50 ? 1 : 1 - 1 / r);

const T = "transform 0.9s cubic-bezier(.4,.1,.2,1)";

/* ----------------------------- σκηνή ενέργειας ----------------------------- */

export function Arrow({ x1, y1, x2, y2, color, w = 3 }: { x1: number; y1: number; x2: number; y2: number; color: string; w?: number }) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 3) return null;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const hx = x2 - ux * 8;
  const hy = y2 - uy * 8;
  return (
    <g>
      <line x1={x1} y1={y1} x2={hx} y2={hy} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${hx - uy * 5},${hy + ux * 5} ${hx + uy * 5},${hy - ux * 5}`} fill={color} />
    </g>
  );
}

export function SpaceView({ r, K, path, live, air, still, earthR }: { r: number; K: number; path: Path; live?: boolean; air?: number; still?: boolean; earthR?: boolean }) {
  // Στις πίστες η ακτίνα γράφεται R με δείκτη Γ, όπως στους τύπους.
  const gamma = earthR ? <tspan dy="4" fontSize="11">Γ</tspan> : null;
  const v = Math.sqrt(Math.max(K, 0)); // σε υ_δ
  if (path === "ellipse") {
    // Γη στην εστία: r_Π = 2R (50 px), r_Α = 6R (150 px), R = 25 px
    const ex = 120;
    const cy = 125;
    return (
      <svg viewBox="0 0 320 250" className="h-auto w-full" role="img" aria-label="Ελλειπτική τροχιά γύρω από τη Γη">
        <ellipse cx={ex + 50} cy={cy} rx={100} ry={87} fill="none" stroke="#6a4c93" strokeDasharray="5 5" />
        <circle cx={ex} cy={cy} r={25} fill="#3d7fd6" />
        <circle cx={70} cy={cy} r={6} fill="#2c2825" />
        <Arrow x1={70} y1={cy} x2={70} y2={cy + 66} color="#1f8a70" />
        <text x={4} y={cy - 12} fontSize="13" fill="#2c2825" fontWeight="700">Π: γρήγορα</text>
        <text x={4} y={cy + 4} fontSize="11" fill="#857261">r = 2R</text>
        <circle cx={270} cy={cy} r={6} fill="#2c2825" />
        <Arrow x1={270} y1={cy} x2={270} y2={cy - 22} color="#1f8a70" />
        <text x={200} y={22} fontSize="13" fill="#2c2825" fontWeight="700">Α: αργά</text>
        <text x={200} y={36} fontSize="11" fill="#857261">r = 6R (δεξιά άκρη)</text>
      </svg>
    );
  }
  if (path === "escape") {
    const cx = 110;
    const cy = 150;
    const rho = 62;
    return (
      <svg viewBox="0 0 320 250" className="h-auto w-full" role="img" aria-label="Ο δορυφόρος παίρνει ώθηση και φεύγει από την τροχιά">
        <circle cx={cx} cy={cy} r={24} fill="#3d7fd6" />
        <circle cx={cx} cy={cy} r={rho} fill="none" stroke="#6a4c93" strokeDasharray="5 5" />
        <text x={cx - 30} y={cy + rho + 16} fontSize="12" fill="#6a4c93" fontWeight="700">
          κύκλος r = 2R
        </text>
        <path d={`M ${cx + rho} ${cy} C ${cx + rho} ${cy - 90}, ${cx + rho + 70} ${cy - 130}, 312 ${cy - 140}`} fill="none" stroke="#1f8a70" strokeDasharray="6 5" strokeWidth={2} />
        <text x={246} y={50} fontSize="12" fill="#1f8a70" fontWeight="700">
          προς το ∞
        </text>
        <Arrow x1={cx + rho} y1={cy} x2={cx + rho} y2={cy - 50} color="#6a4c93" w={2.5} />
        <Arrow x1={cx + rho + 8} y1={cy} x2={cx + rho + 8} y2={cy - 72} color="#1f8a70" />
        <Arrow x1={cx + rho - 4} y1={cy + 8} x2={cx + rho - 22} y2={cy + 8} color="#d9342b" w={2.5} />
        <circle cx={cx + rho} cy={cy} r={7} fill="#2c2825" />
        <text x={196} y={206} fontSize="11" fill="#2c2825">
          <tspan x={196} fill="#6a4c93" fontWeight="700">μωβ: υ στον κύκλο</tspan>
          <tspan x={196} dy="15" fill="#1f8a70" fontWeight="700">πράσινο: υ·√2 (ώθηση)</tspan>
        </text>
      </svg>
    );
  }
  if (path === "orbit") {
    const cx = 160;
    const cy = 135;
    const rho = 34 + 92 * reach(r);
    const dur = 3 + 1.1 * Math.pow(r, 1.5);
    return (
      <svg viewBox="0 0 320 250" className="h-auto w-full" role="img" aria-label="Ο δορυφόρος γύρω από τη Γη">
        <circle cx={cx} cy={cy} r={30} fill="#3d7fd6" />
        <circle cx={cx - 8} cy={cy - 9} r={10} fill="#7fb36a" opacity={0.8} />
        <circle cx={cx} cy={cy} r={rho} fill="none" stroke="#6a4c93" strokeDasharray="5 5" style={{ transition: "r 0.9s" }} />
        <text x={8} y={18} fontSize="13" fill="#6a4c93" fontWeight="700">
          κύκλος r = {num(r, 1)}R
        </text>
        <g style={{ transformOrigin: `${cx}px ${cy}px`, animation: `vary-orbit ${dur}s linear infinite` }}>
          <g style={{ transform: `translate(${cx + rho}px, ${cy}px)`, transition: T }}>
            <Arrow x1={0} y1={0} x2={0} y2={-(14 + 70 * v)} color="#1f8a70" />
            <Arrow x1={-2} y1={8} x2={-(12 + 26 / (r * r))} y2={8} color="#d9342b" w={2.5} />
            <circle r={7} fill="#2c2825" />
          </g>
        </g>
      </svg>
    );
  }
  // κατακόρυφη κίνηση
  const ground = 222;
  const top = 26;
  const atInf = r >= 50;
  const y = atInf ? top + 16 : ground - reach(r) * (ground - top);
  const dir = path === "up" ? -1 : path === "down" ? 1 : 0;
  return (
    <svg viewBox="0 0 320 250" className="h-auto w-full" role="img" aria-label="Το σώμα πάνω από τη Γη">
      <defs>
        <clipPath id="vary-earth-clip">
          <rect x="0" y="0" width="320" height="270" />
        </clipPath>
      </defs>
      <g clipPath="url(#vary-earth-clip)">
        <circle cx={160} cy={ground + 170} r={170} fill="#3d7fd6" />
        <ellipse cx={120} cy={ground + 24} rx={40} ry={14} fill="#7fb36a" opacity={0.85} />
      </g>
      {air && <circle cx={160} cy={ground + 170} r={170 + reach(air) * (ground - top)} fill="#9cc7ee" opacity={0.3} />}
      {air && (
        <text x={24} y={ground - reach(air) * (ground - top) + 6} fontSize="15" fill="#3d7fd6" fontWeight="700">
          αέρας
        </text>
      )}
      <line x1={160} y1={ground} x2={160} y2={top - 6} stroke="#c8bfb3" strokeDasharray="4 5" />
      {/* Στην κίνηση το λέει το υπόμνημα, με μεγαλύτερα γράμματα. */}
      {!live && (
        <text x={6} y={16} fontSize="12" fill="#857261">
          όχι σε κλίμακα
        </text>
      )}
      {[2, 4].map((rr) => (
        <g key={rr}>
          <line x1={150} x2={170} y1={ground - reach(rr) * (ground - top)} y2={ground - reach(rr) * (ground - top)} stroke="#c8bfb3" />
          <text x={176} y={ground - reach(rr) * (ground - top) + 4} fontSize={live ? 15 : 11} fill="#857261">
            r = {rr}R{gamma}
          </text>
        </g>
      ))}
      <text x={176} y={live ? ground - 8 : ground + 4} fontSize={live ? 15 : 11} fill="#857261">
        r = R{gamma}
      </text>
      <text x={atInf ? 176 : 152} y={atInf ? top + 22 : top - 10} fontSize="16" fill="#857261" fontWeight="700">
        ∞{atInf && !live ? "  (g = 0: δεν το τραβάει)" : ""}
      </text>
      <g style={{ transform: `translate(160px, ${y}px)`, transition: live ? "none" : T }}>
        {/* Στην κίνηση τα βέλη καταλήγουν στο ύψος του σώματος, για να μη χάνονται κάτω από το έδαφος. */}
        {live && v > 0.01 && (dir < 0 ? <Arrow x1={-16} y1={0} x2={-16} y2={-(10 + 24 * v)} color="#1f8a70" /> : <Arrow x1={-16} y1={-(12 + 45 * v)} x2={-16} y2={0} color="#1f8a70" />)}
        {live && !atInf && <Arrow x1={-32} y1={-Math.max(10, 44 / (r * r))} x2={-32} y2={0} color="#d9342b" w={2.5} />}
        {!live && dir !== 0 && v > 0.01 && <Arrow x1={0} y1={0} x2={0} y2={dir * (12 + 70 * v)} color="#1f8a70" />}
        {!live && !atInf && <Arrow x1={-22} y1={-6} x2={-22} y2={-6 + Math.max(10, 44 / (r * r))} color="#d9342b" w={2.5} />}
        <circle r={8} fill="#2c2825" />
        {v < 0.01 && !still && (
          <text x={live ? -90 : -70} y={4} fontSize={live ? 16 : 13} fontWeight="700" fill="#2c2825">
            υ = 0
          </text>
        )}
      </g>
    </svg>
  );
}

function Bars({ items }: { items: { label: string; v: number; color: string }[] }) {
  const max = Math.max(1, ...items.map((i) => Math.abs(i.v)));
  return (
    <div className="space-y-1.5">
      {items.map((it) => {
        const w = (Math.abs(it.v) / max) * 50;
        return (
          <div key={it.label} className="flex items-center gap-2 text-[14px]">
            <span className="w-10 shrink-0 font-bold" style={{ color: it.color }}>
              {it.label}
            </span>
            <div className="relative h-5 flex-1 rounded bg-[#f3efe8]">
              <div className="absolute inset-y-0 left-1/2 w-px bg-[#2c2825]" />
              <div
                className="absolute rounded"
                style={{
                  top: 2,
                  bottom: 2,
                  background: it.color,
                  width: `${w}%`,
                  left: it.v >= 0 ? "50%" : `${50 - w}%`,
                  transition: "all 0.9s cubic-bezier(.4,.1,.2,1)",
                }}
              />
            </div>
            <span className="w-14 shrink-0 text-right font-semibold tabular-nums text-[#1c2433]">{frac(it.v)}</span>
          </div>
        );
      })}
    </div>
  );
}

export function Readouts({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[14px] sm:grid-cols-4">
      {rows.map(([k, v]) => (
        <div key={k} className="flex flex-col">
          <dt className="text-[#857261]">{k}</dt>
          <dd className="font-semibold text-[#1c2433]">
            <Rich t={v} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Τρεις κάθετες μπάρες με λέξεις: κινητική (πάνω από το 0), δυναμική (κάτω από το 0), ολική. */
export function EnergyColumns({ K, U, showVerdict = true, H = 90, scale, say, live }: { K: number; U: number; showVerdict?: boolean; H?: number; scale?: number; say?: string; live?: boolean }) {
  const E = K + U;
  const max = scale ?? Math.max(1, Math.abs(K), Math.abs(U), Math.abs(E));
  const cols = [
    { label: "Κινητική K", sub: "λόγω ταχύτητας", v: K, color: "#1f8a70" },
    { label: "Δυναμική U", sub: "λόγω θέσης", v: U, color: "#6a4c93" },
    { label: "Ολική E", sub: "E = K + U", v: E, color: "#2c2825" },
  ];
  let verdict: string;
  if (K < 0.004 && E < -0.004) verdict = "Η ταχύτητα είναι μηδέν, άρα όλη η ενέργεια είναι δυναμική: E = U.";
  else if (E < -0.004) verdict = "Η ολική ενέργεια είναι αρνητική: το σώμα δεν μπορεί να φύγει για πάντα. Ή θα γυρίσει πίσω ή θα μείνει να γυρίζει γύρω από τη Γη.";
  else if (E <= 0.004) verdict = "Η ολική ενέργεια είναι μηδέν: το σώμα φτάνει στο άπειρο, αλλά εκεί η ταχύτητά του γίνεται μηδέν.";
  else verdict = "Η ολική ενέργεια είναι θετική: το σώμα φεύγει και φτάνει στο άπειρο με ταχύτητα.";
  if (say) verdict = say;
  return (
    <div>
      <div className="relative flex justify-around" style={{ height: 2 * H + 40 }}>
        <div className="absolute inset-x-0 border-t-2 border-[#2c2825]" style={{ top: H + 10 }} />
        <span className="absolute left-0 bg-[#fbf8f3] pr-1 text-xs font-semibold text-[#2c2825]" style={{ top: H + 1 }}>
          0
        </span>
        {cols.map((c) => {
          const h = (Math.abs(c.v) / max) * H;
          return (
            <div key={c.label} className="relative" style={{ width: 64 }}>
              <div
                className="absolute rounded-md"
                style={{
                  left: 6,
                  right: 6,
                  background: c.color,
                  height: h,
                  top: c.v >= 0 ? H + 10 - h : H + 10,
                  transition: live ? "none" : "all 0.9s cubic-bezier(.4,.1,.2,1)",
                }}
              />
              <span
                className="absolute text-center text-[15px] font-bold"
                style={{ left: -10, right: -10, color: c.color, top: c.v >= 0 ? H + 10 - h - 22 : H + 14 + h, transition: live ? "none" : "all 0.9s cubic-bezier(.4,.1,.2,1)" }}
              >
                {frac(c.v)}
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-1 flex justify-around text-center">
        {cols.map((c) => (
          <div key={c.label} className="w-24">
            <p className="text-[14px] font-bold leading-5" style={{ color: c.color }}>
              {c.label}
            </p>
            <p className="text-xs text-[#5c534c]">{c.sub}</p>
          </div>
        ))}
      </div>
      {showVerdict && <p className="mt-3 rounded-xl bg-white px-3 py-2 text-[15px] font-semibold leading-6 text-[#1c2433]">{verdict}</p>}
    </div>
  );
}

const FALL_MS = 4500;
const HOLD_MS = 1200;

/** Η πτώση από την αρχική θέση ως το έδαφος, με Play/Pause. Ο χρόνος βγαίνει από το dt = dr/υ. */
function FallAnim({ from, to }: { from: Snap; to: Snap }) {
  const E0 = from.K - (from.r >= 50 ? 0 : 1 / from.r);
  const air = to.K - 1 / to.r < E0 - 0.01 ? from.r : undefined; // η ολική μειώθηκε: πέρασε από αέρα
  const r0 = air ? 3 : Math.min(from.r, 8); // το «πολύ μακριά» ξεκινά από το πάνω μέρος του σχήματος
  const Kat = useCallback(
    (r: number) => {
      if (!air) return from.K + 1 / r - (from.r >= 50 ? 0 : 1 / from.r);
      if (r >= air) return from.K + 1 / r - 1 / air; // πριν μπει στον αέρα
      return to.K + ((from.K - to.K) * (r - 1)) / (air - 1);
    },
    [air, from, to],
  );
  const samples = useMemo(() => {
    const out = [{ t: 0, r: r0 }];
    const N = 300;
    const at = (s: number) => r0 - (r0 - 1) * s * s;
    for (let k = 1; k <= N; k++) {
      const a = at((k - 1) / N);
      const b = at(k / N);
      out.push({ t: out[k - 1].t + (a - b) / Math.sqrt(2 * Math.max(Kat((a + b) / 2), 1e-6)), r: b });
    }
    return out;
  }, [r0, Kat]);
  const [ms, setMs] = useState(0);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);
  useEffect(() => {
    if (!playing) return;
    let id = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      setMs((m) => (m + dt) % (FALL_MS + HOLD_MS));
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing]);
  const t = Math.min(ms / FALL_MS, 1) * samples[samples.length - 1].t;
  const j = Math.max(1, samples.findIndex((p) => p.t >= t));
  const a = samples[j - 1];
  const b = samples[j] ?? a;
  const r = ms >= FALL_MS ? 1 : a.r + ((b.r - a.r) * (t - a.t)) / (b.t - a.t || 1);
  const K = Math.max(Kat(r), 0);
  return (
    <div>
      <SpaceView r={r} K={K} path="down" live air={air} />
      <div className="mb-3 mt-6 flex justify-center">
        <button type="button" onClick={() => setPlaying((p) => !p)} className="rounded-2xl border-2 border-[#2c2825] bg-white px-5 py-2 text-sm font-semibold">
          {playing ? "❚❚ Pause" : "▶ Play"}
        </button>
      </div>
      <EnergyColumns K={K} U={-1 / r} H={55} showVerdict={false} live />
    </div>
  );
}

function EnergyVis({ r, K, path, note, snaps, say }: { r: number; K: number; path: Path; note?: string; snaps?: Snap[]; say?: string }) {
  const snapMax = snaps ? Math.max(1, ...snaps.flatMap((sn) => { const u = sn.r >= 50 ? 0 : -1 / sn.r; return [Math.abs(sn.K), Math.abs(u), Math.abs(sn.K + u)]; })) : 1;
  const inf = note === "∞";
  const U = -1 / r;
  const E = K + U;
  const rr = inf ? 99 : r;
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <figure className="rounded-2xl bg-[#fbf8f3] p-2">
          <figcaption className="px-2 pt-1 text-xs font-semibold uppercase tracking-wider text-[#857261]">Τι κάνει το σώμα</figcaption>
          {path === "down" && snaps?.length === 2 ? (
            <FallAnim key={`${snaps[0].label}-${snaps[1].label}`} from={snaps[0]} to={snaps[1]} />
          ) : (
            <SpaceView r={rr} K={inf ? Math.max(K - 1 / 6, 0) : K} path={path} />
          )}
          <p className="px-2 pb-1 text-xs text-[#5c534c]">
            <b className="text-[#1f8a70]">Πράσινο:</b> ταχύτητα · <b className="text-[#d9342b]">κόκκινο:</b> βάρος, προς το κέντρο (μικραίνει όσο απομακρύνεται)
          </p>
        </figure>
        <figure className="rounded-2xl bg-[#fbf8f3] p-3">
          <figcaption className="pb-2 text-xs font-semibold uppercase tracking-wider text-[#857261]">Οι ενέργειες τώρα</figcaption>
          {snaps && snaps.length > 0 ? (
            <div className="space-y-3">
              {snaps.map((sn, k) => (
                <div key={sn.label} className="rounded-xl border border-black/5 bg-white/60 p-2">
                  <p className="mb-1 text-[14px] font-bold text-[#1c2433]">
                    {k + 1}. {sn.label}
                    <span className="font-normal text-[#857261]"> · υ = <Rich t={speed(Math.sqrt(Math.max(sn.K, 0)))} /></span>
                  </p>
                  <EnergyColumns K={sn.K} U={sn.r >= 50 ? 0 : -1 / sn.r} showVerdict={k === snaps.length - 1} H={55} scale={snapMax} say={say} />
                </div>
              ))}
            </div>
          ) : (
            <EnergyColumns K={inf ? E : K} U={inf ? 0 : U} say={say} />
          )}
        </figure>
      </div>
      <div className="mt-3 rounded-2xl bg-[#fbf8f3] p-3">
        <Readouts
          rows={[
            ["θέση", inf ? "πολύ μακριά (∞)" : `r = ${num(r)}R`],
            ["ταχύτητα", `υ = ${speed(Math.sqrt(Math.max(inf ? E : K, 0)))}`],
            ["δυναμικό", inf ? "V = 0" : `V = ${times(-1 / r, "GM/R")}`],
            ["ένταση", inf ? "g = 0" : `g = ${times(1 / (r * r), "g₀")}`],
          ]}
        />
        <p className="mt-2 text-xs text-[#857261]">Οι ενέργειες μετριούνται σε «κομμάτια» G·M·m/R (όση είναι η δυναμική στην επιφάνεια, με αρνητικό πρόσημο). Η ταχύτητα σε σχέση με την ταχύτητα διαφυγής υ_δ.</p>
      </div>
    </div>
  );
}

/* ----------------------------- πεδίο: g και V ----------------------------- */

function FieldVis({ r, planet }: { r: number; planet?: boolean }) {
  const inf = r >= 50;
  const g = inf ? 0 : 1 / (r * r);
  const V = inf ? 0 : -1 / r;
  const X = (rr: number) => 36 + (Math.min(rr, 5) / 5) * 250;
  const gx = inf ? 300 : X(r);
  const gPath = Array.from({ length: 81 }, (_, i) => {
    const rr = 1 + (4 * i) / 80;
    const gg = 1 / (rr * rr);
    return `${X(rr).toFixed(1)},${(200 - gg * 160).toFixed(1)}`;
  }).join(" ");
  const vPath = Array.from({ length: 81 }, (_, i) => {
    const rr = 1 + (4 * i) / 80;
    return `${X(rr).toFixed(1)},${(30 + (1 / rr) * 160).toFixed(1)}`;
  }).join(" ");
  if (planet) {
    return (
      <div className="rounded-2xl bg-[#fbf8f3] p-3">
        <svg viewBox="0 0 320 200" className="mx-auto h-auto w-full max-w-lg" role="img" aria-label="Η Γη και ένας μεγαλύτερος πλανήτης με την ίδια πυκνότητα">
          <circle cx={80} cy={110} r={40} fill="#3d7fd6" />
          <text x={58} y={180} fontSize="13" fill="#2c2825" fontWeight="700">
            Γη: g₀
          </text>
          <Arrow x1={80} y1={50} x2={80} y2={68} color="#d9342b" />
          <circle cx={225} cy={110} r={70} fill="#c9822f" opacity={0.85} />
          <text x={150} y={196} fontSize="13" fill="#2c2825" fontWeight="700">
            Ίδια ρ, 2R: g = 2g₀
          </text>
          <Arrow x1={225} y1={10} x2={225} y2={38} color="#d9342b" />
        </svg>
        <p className="mt-1 text-center text-xs text-[#857261]">Με ίδια πυκνότητα: διπλάσια ακτίνα ⇒ 8 φορές μάζα ⇒ διπλάσια ένταση.</p>
      </div>
    );
  }
  return (
    <div className="rounded-2xl bg-[#fbf8f3] p-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <svg viewBox="0 0 320 230" className="h-auto w-full" role="img" aria-label="Η ένταση g σε συνάρτηση με την απόσταση από το κέντρο">
          <rect x={36} y={30} width={X(1) - 36} height={170} fill="#3d7fd6" opacity={0.18} />
          <text x={42} y={190} fontSize="11" fill="#1f6fd1">
            Γη
          </text>
          <line x1={36} y1={200} x2={306} y2={200} stroke="#2c2825" />
          <line x1={36} y1={200} x2={36} y2={20} stroke="#2c2825" />
          <text x={16} y={44} fontSize="12" fill="#2c2825">
            g₀
          </text>
          <text x={12} y={26} fontSize="13" fontWeight="700" fill="#1f6fd1">
            g
          </text>
          {[1, 2, 3, 4].map((k) => (
            <text key={k} x={X(k) - 6} y={216} fontSize="11" fill="#2c2825">
              {k}R
            </text>
          ))}
          <text x={296} y={216} fontSize="13" fill="#2c2825">
            r
          </text>
          <polyline points={gPath} fill="none" stroke="#1f6fd1" strokeWidth={3} />
          <g style={{ transform: `translate(${gx}px, ${200 - g * 160}px)`, transition: T }}>
            <circle r={7} fill="#2c2825" />
            <text x={gx > 230 ? -90 : 10} y={-8} fontSize="12" fontWeight="700" fill="#2c2825">
              g = {times(g, "g₀")}
            </text>
          </g>
        </svg>
        <svg viewBox="0 0 320 230" className="h-auto w-full" role="img" aria-label="Το δυναμικό V σε συνάρτηση με την απόσταση από το κέντρο">
          <line x1={36} y1={30} x2={306} y2={30} stroke="#2c2825" />
          <line x1={36} y1={210} x2={36} y2={20} stroke="#2c2825" />
          <text x={24} y={34} fontSize="11" fill="#2c2825">
            0
          </text>
          <text x={4} y={194} fontSize="11" fill="#2c2825">
            −GM/R
          </text>
          <text x={12} y={18} fontSize="13" fontWeight="700" fill="#6a4c93">
            V
          </text>
          {[1, 2, 3, 4].map((k) => (
            <text key={k} x={X(k) - 6} y={24} fontSize="11" fill="#2c2825">
              {k}R
            </text>
          ))}
          <polyline points={vPath} fill="none" stroke="#6a4c93" strokeWidth={3} />
          <rect x={36} y={30} width={X(1) - 36} height={180} fill="#3d7fd6" opacity={0.18} />
          {V !== null ? (
            <g style={{ transform: `translate(${gx}px, ${30 - V * 160}px)`, transition: T }}>
              <circle r={7} fill="#2c2825" />
              <text x={gx > 230 ? -120 : 12} y={24} fontSize="12" fontWeight="700" fill="#2c2825">
                V = {times(V, "GM/R")}
              </text>
            </g>
          ) : (
            <text x={60} y={120} fontSize="12" fill="#857261">
              (μέσα στη Γη: δεν το εξετάζουμε εδώ)
            </text>
          )}
        </svg>
      </div>
      <Readouts
        rows={[
          ["θέση", inf ? "πολύ μακριά (∞)" : r === 1 ? "επιφάνεια (r = R)" : r - 1 < 0.01 && r > 1 ? `h = ${Math.round((r - 1) * 6400 * 10) / 10} km` : `r = ${num(r)}R, h = ${num(r - 1)}R`],
          ["ένταση", `g = ${times(g, "g₀")}`],
          ["δυναμικό", `V = ${times(V, "GM/R")}`],
          ["βάρος 1 kg", `${num(10 * g, 3)} N`],
        ]}
      />
    </div>
  );
}

/* ----------------------------- δύο μάζες ----------------------------- */

function TwoVis({ d, mode, K1 = 0, K2 = 0, U, forces }: { d: number; mode: string; K1?: number; K2?: number; U: number; forces?: boolean }) {
  const cx = 160;
  const half = Math.min(125, 55 + 45 * d);
  const x1 = cx - half * (mode === "fall" ? 1 : 1);
  const x2 = cx + half * (mode === "fall" ? 0.5 : 1);
  const f = Math.min(40, 18 / (d * d));
  return (
    <div className="rounded-2xl bg-[#fbf8f3] p-3">
      <svg viewBox="0 0 320 190" className="mx-auto h-auto w-full max-w-xl" role="img" aria-label="Δύο μάζες που έλκονται">
        {mode === "three" ? (
          <>
            <polygon points="160,30 90,150 230,150" fill="none" stroke="#c8bfb3" strokeDasharray="5 5" />
            {[
              [160, 30],
              [90, 150],
              [230, 150],
            ].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={12} fill="#1f8a70" />
            ))}
            <Arrow x1={160} y1={30} x2={143} y2={60} color="#d9342b" />
            <Arrow x1={160} y1={30} x2={177} y2={60} color="#d9342b" />
            <Arrow x1={160} y1={30} x2={160} y2={78} color="#2c2825" w={2} />
            <text x={168} y={86} fontSize="12" fill="#2c2825">
              ΣF (60°)
            </text>
          </>
        ) : mode === "binary" ? (
          <>
            <circle cx={cx} cy={95} r={3} fill="#2c2825" />
            <circle cx={cx} cy={95} r={30} fill="none" stroke="#c8bfb3" strokeDasharray="4 4" />
            <circle cx={cx} cy={95} r={75} fill="none" stroke="#c8bfb3" strokeDasharray="4 4" />
            <g style={{ transformOrigin: `${cx}px 95px`, animation: "vary-orbit 6s linear infinite" }}>
              <circle cx={cx - 30} cy={95} r={16} fill="#1f8a70" />
              <circle cx={cx + 75} cy={95} r={9} fill="#c9822f" />
            </g>
            <text x={10} y={182} fontSize="12" fill="#5c534c">
              Κοινό κέντρο μάζας (τελεία): ίδια περίοδος, η βαριά κάνει μικρό κύκλο
            </text>
          </>
        ) : (
          <>
            <line x1={x1} y1={95} x2={x2} y2={95} stroke="#c8bfb3" strokeDasharray="5 5" style={{ transition: "all 0.9s" }} />
            <g style={{ transform: `translate(${x1}px, 95px)`, transition: T }}>
              <circle r={11} fill="#c9822f" />
              <text x={-10} y={32} fontSize="13" fontWeight="700" fill="#2c2825">
                m₁
              </text>
              <Arrow x1={14} y1={0} x2={14 + f} y2={0} color="#d9342b" />
              {mode === "fall" && <Arrow x1={0} y1={-18} x2={58} y2={-18} color="#1f8a70" />}
            </g>
            <g style={{ transform: `translate(${x2}px, 95px)`, transition: T }}>
              <circle r={16} fill="#1f8a70" />
              <text x={-10} y={36} fontSize="13" fontWeight="700" fill="#2c2825">
                m₂
              </text>
              <Arrow x1={-19} y1={0} x2={-19 - f} y2={0} color="#d9342b" />
              {mode === "fall" && <Arrow x1={0} y1={-24} x2={-29} y2={-24} color="#1f8a70" />}
            </g>
            {mode === "mid" && (
              <g>
                <circle cx={(x1 + x2) / 2} cy={95} r={4} fill="#2c2825" />
                <Arrow x1={(x1 + x2) / 2} y1={60} x2={(x1 + x2) / 2 - 30} y2={60} color="#1f6fd1" />
                <Arrow x1={(x1 + x2) / 2} y1={60} x2={(x1 + x2) / 2 + 45} y2={60} color="#1f6fd1" />
                <text x={(x1 + x2) / 2 - 60} y={45} fontSize="12" fill="#1f6fd1" fontWeight="700">
                  g₁ ← · → g₂ (αφαιρούνται)
                </text>
                {!forces && (<text x={(x1 + x2) / 2 - 70} y={150} fontSize="12" fill="#6a4c93" fontWeight="700">
                  V = V₁ + V₂ (προστίθενται)
                </text>)}
              </g>
            )}
            {mode === "apart" && (
              <text x={262} y={60} fontSize="16" fontWeight="700" fill="#857261">
                → ∞
              </text>
            )}
          </>
        )}
        {mode !== "binary" && (
          <text x={10} y={182} fontSize="12" fill="#5c534c">
            <tspan fill="#d9342b" fontWeight="700">κόκκινο</tspan> έλξη (ίσες, αντίθετες)
            {mode === "fall" ? (
              <>
                {" "}
                ·<tspan fill="#1f8a70" fontWeight="700"> πράσινο</tspan> ταχύτητα
              </>
            ) : null}
          </text>
        )}
      </svg>
      {!forces && (
      <div className="mt-2">
        <Bars
          items={[
            ...(mode === "fall"
              ? [
                  { label: "K₁", v: K1, color: "#c9822f" },
                  { label: "K₂", v: K2, color: "#1f8a70" },
                ]
              : []),
            { label: "U", v: U, color: "#6a4c93" },
            { label: "E", v: U + K1 + K2, color: "#2c2825" },
          ]}
        />
        <p className="mt-2 text-xs text-[#857261]">Ενέργειες σε μονάδες G·m₁·m₂/d (d = αρχική απόσταση{mode === "three" ? "· εδώ G·m²/α" : ""}).</p>
      </div>
      )}
    </div>
  );
}

/* ----------------------------- ζυγαριά ----------------------------- */

function ScaleVis({ mode, N }: { mode: string; N: number }) {
  const free = mode === "free" || mode === "orbit";
  const lift = mode === "up" || mode === "down" || mode === "free";
  return (
    <div className="rounded-2xl bg-[#fbf8f3] p-3">
      <svg viewBox="0 0 320 220" className="mx-auto h-auto w-full max-w-md" role="img" aria-label="Άνθρωπος πάνω σε ζυγαριά">
        {lift && <rect x={95} y={20} width={130} height={180} rx={6} fill="none" stroke="#857261" strokeWidth={2} />}
        {lift && <line x1={160} y1={0} x2={160} y2={20} stroke="#857261" strokeWidth={2} strokeDasharray={mode === "free" ? "3 6" : undefined} />}
        {mode === "orbit" && (
          <>
            <circle cx={40} cy={190} r={60} fill="#3d7fd6" opacity={0.5} />
            <rect x={95} y={20} width={130} height={180} rx={30} fill="none" stroke="#6a4c93" strokeWidth={2} />
          </>
        )}
        {mode === "equator" && <ellipse cx={160} cy={215} rx={150} ry={14} fill="#3d7fd6" opacity={0.35} />}
        <g style={{ transform: `translateY(${free ? -18 : 0}px)`, transition: T }}>
          <circle cx={160} cy={70} r={13} fill="#2c2825" />
          <rect x={148} y={86} width={24} height={62} rx={8} fill="#2c2825" />
          <Arrow x1={180} y1={110} x2={180} y2={160} color="#d9342b" />
          <text x={186} y={150} fontSize="13" fontWeight="700" fill="#d9342b">
            w = mg
          </text>
        </g>
        <rect x={130} y={170} width={60} height={14} rx={3} fill="#c9822f" />
        {N > 0.01 && <Arrow x1={140} y1={170} x2={140} y2={170 - 50 * N} color="#1f8a70" />}
        <text x={198} y={196} fontSize="13" fontWeight="700" fill="#1f8a70">
          N = {N === 0 ? "0" : N === 1 ? "mg" : `${num(N)}·mg`}
        </text>
        {mode === "up" && <Arrow x1={250} y1={150} x2={250} y2={100} color="#2c2825" />}
        {mode === "down" && <Arrow x1={250} y1={100} x2={250} y2={150} color="#2c2825" />}
        {(mode === "up" || mode === "down") && (
          <text x={258} y={130} fontSize="13" fill="#2c2825">
            a
          </text>
        )}
      </svg>
      <p className="text-center text-[15px] font-semibold text-[#1c2433]">
        Η ζυγαριά δείχνει: {N < 0.01 ? "0 (αβαρία)" : `${num(N)} × το βάρος`}
      </p>
    </div>
  );
}

export function SceneVis({ vis }: { vis: Vis }) {
  if (vis.k === "energy") return <EnergyVis r={vis.r} K={vis.K} path={vis.path} note={vis.note} snaps={vis.snaps} say={vis.say} />;
  if (vis.k === "field") return <FieldVis r={vis.r} planet={vis.planet} />;
  if (vis.k === "two") return <TwoVis d={vis.d} mode={vis.mode} K1={vis.K1} K2={vis.K2} U={vis.U} forces={vis.forces} />;
  return <ScaleVis mode={vis.mode} N={vis.N} />;
}

/* ----------------------------- μία ιστορία ----------------------------- */

function Block({ title, children, color }: { title: string; children: ReactNode; color?: string }) {
  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-wider" style={{ color: color ?? "#857261" }}>
        {title}
      </p>
      <div className="mt-1 text-[16px] leading-7 text-[#1c2433] sm:text-[17px] sm:leading-8">{children}</div>
    </div>
  );
}

function StoryCard({ story }: { story: Story }) {
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(false);
  const s: Scene = story.scenes[i];

  useEffect(() => {
    if (!play) return;
    const t = window.setTimeout(() => {
      if (i + 1 < story.scenes.length) setI(i + 1);
      else setPlay(false);
    }, 7000);
    return () => window.clearTimeout(t);
  }, [play, i, story.scenes.length]);

  const headRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = tabsRef.current;
    const tab = box?.children[i] as HTMLElement | undefined;
    if (box && tab) box.scrollTo({ left: tab.offsetLeft - box.offsetLeft - 8, behavior: "smooth" });
  }, [i]);
  // «← Πίσω» από μια λυμένη άσκηση: γυρνάμε σε αυτή την ιστορία και σε αυτό το στάδιο.
  useEffect(() => {
    const onGoto = (e: Event) => {
      const d = (e as CustomEvent<{ id: string; scene: number }>).detail;
      if (!d || d.id !== story.id) return;
      setPlay(false);
      setI(Math.max(0, Math.min(story.scenes.length - 1, d.scene)));
      requestAnimationFrame(() => headRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    };
    window.addEventListener(STORY_GOTO_EVENT, onGoto);
    return () => window.removeEventListener(STORY_GOTO_EVENT, onGoto);
  }, [story.id, story.scenes.length]);
  const go = (k: number, scroll: boolean) => {
    setPlay(false);
    setI(k);
    if (scroll) headRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const Nav = ({ bottom = false }: { bottom?: boolean }) => (
  <div className={`flex flex-wrap gap-1.5 ${bottom ? "mt-6" : "mt-3"}`}>
    <button
      type="button"
      disabled={i === 0}
      onClick={() => {
        setPlay(false);
        go(i - 1, bottom);
      }}
      className="rounded-xl border-2 border-[#2c2825] px-3 py-2 text-[15px] font-semibold disabled:opacity-30"
    >
      ← Πίσω
    </button>
    <button
      type="button"
      disabled={i + 1 >= story.scenes.length}
      onClick={() => {
        setPlay(false);
        go(i + 1, bottom);
      }}
      className="rounded-xl px-3 py-2 text-[15px] font-semibold text-white disabled:opacity-30"
      style={{ background: story.color }}
    >
      Επόμενο στάδιο →
    </button>
    <button
      type="button"
      onClick={() => {
        if (!play && i + 1 >= story.scenes.length) setI(0);
        setPlay((p) => !p);
        if (bottom) headRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
      className="rounded-xl border-2 px-3 py-2 text-[15px] font-semibold"
      style={{ borderColor: story.color, color: story.color }}
    >
      {play ? "❚❚ Παύση" : "▶ Παίξε όλα"}
    </button>
  </div>
  );

  return (
    <article
      id={story.id}
      data-back-origin=""
      data-back-story={story.id}
      data-back-scene={i}
      data-back-label={`Ιστορία ${story.n} · στάδιο ${i + 1}`}
      className="scroll-mt-20 border-t border-black/10 py-7 first:border-t-0 first:pt-2">
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-xl font-bold text-white" style={{ background: story.color }}>
          {story.n}
        </span>
        <div>
          <h3 className="text-xl font-semibold leading-snug tracking-tight text-[#1c2433] sm:text-2xl">{story.title}</h3>
          <p className="mt-1 text-[16px] leading-7 text-[#4d4138]">{story.intro}</p>
        </div>
      </div>
      <p className="mt-3 border-l-4 pl-3 text-[16px] font-semibold leading-7 text-[#1c2433]" style={{ borderColor: story.color }}>
        Το κλειδί: <Rich t={story.key} />
      </p>

      <div ref={tabsRef} className="mt-4 flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Οι στιγμές της ιστορίας">
        {story.scenes.map((sc, k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={k === i}
            onClick={() => {
              setPlay(false);
              setI(k);
            }}
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold transition ${k === i ? "text-white" : "bg-[#f3efe8] text-[#4d4138] hover:bg-[#e8e0d4]"}`}
            style={k === i ? { background: story.color } : undefined}
          >
            {k + 1}. <Rich t={sc.when.length > 34 ? `${sc.when.slice(0, 32)}…` : sc.when} />
          </button>
        ))}
      </div>

      <div ref={headRef} className="scroll-mt-20">
        <Nav />
      </div>

      <div className="mt-4">
        <p className="text-lg font-semibold text-[#1c2433]">
          <span className="text-[#857261]">({i + 1}/{story.scenes.length})</span> <Rich t={s.when} />
        </p>
        <div className="mt-3">
          <Block title="Τι γίνεται" color={story.color}>
            <Rich t={s.story} />
          </Block>
        </div>
        <div className="mt-4">
          <SceneVis vis={s.vis} />
        </div>
        <div className="mt-5 space-y-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider" style={{ color: story.color }}>
              Τι αλλάζει
            </p>
            <ul className="mt-2 divide-y divide-black/5 rounded-2xl bg-[#fbf8f3]">
              {s.changes.map((c) => (
                <li key={c.q} className="flex items-start gap-3 px-3 py-2 text-[16px] leading-6">
                  <span
                    className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold text-white ${
                      c.d === "up" ? "bg-[#1f8a70]" : c.d === "down" ? "bg-[#d9342b]" : c.d === "zero" ? "bg-[#2c2825]" : "bg-[#857261]"
                    }`}
                    aria-label={c.d === "up" ? "μεγαλώνει" : c.d === "down" ? "μικραίνει" : c.d === "zero" ? "γίνεται μηδέν" : "μένει ίδιο"}
                  >
                    {c.d === "up" ? "↑" : c.d === "down" ? "↓" : c.d === "zero" ? "0" : "="}
                  </span>
                  <span>
                    <b className="text-[#1c2433]">
                      <Rich t={c.q} />
                    </b>
                    <span className="text-[#4d4138]">
                      {" "}
                      · <Rich t={c.t} />
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border-2 p-4" style={{ borderColor: story.color }}>
            <p className="text-[17px] font-semibold text-[#1c2433]">
              <Rich t={s.whyQ} />
            </p>
            <p className="mt-1 text-[16px] leading-7 text-[#2c2825] sm:text-[17px] sm:leading-8">
              <Rich t={s.whyA} />
            </p>
          </div>
          <Block title="Τι γράφω στην άσκηση" color={story.color}>
            <span className="block rounded-xl bg-[#f6f2ec] px-3 py-2 text-[17px] font-semibold">
              {s.write.split(" · ").map((w, k) => (
                <span key={k} className="block py-0.5">
                  <MBlock t={w} />
                </span>
              ))}
            </span>
          </Block>
          {s.trap && (
            <p className="border-l-4 border-[#d9342b] pl-3 text-[15px] leading-7 text-[#7c1d17]">
              <b>Παγίδα:</b> <Rich t={s.trap} />
            </p>
          )}
          {s.cases.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-semibold text-[#857261]">Λυμένες ασκήσεις με κίνηση:</span>
              {s.cases.map((id) => {
                const c = CASE_BY_ID.get(id);
                if (!c) return null;
                return (
                  <a key={id} href={`#k${c.n}`} title={plain(c.title)} className="rounded-full border px-2.5 py-1 font-semibold hover:bg-[#f3efe8]" style={{ borderColor: story.color, color: story.color }}>
                    {id}
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Nav bottom />
    </article>
  );
}

/* ----------------------------- όλες μαζί ----------------------------- */

export function Stories() {
  const coverage = useMemo(() => {
    const where = new Map<string, number[]>();
    for (const st of STORIES) for (const sc of st.scenes) for (const id of sc.cases) where.set(id, [...new Set([...(where.get(id) ?? []), st.n])]);
    return CASES.map((c) => ({ ...c, stories: where.get(c.id) ?? [] }));
  }, []);

  return (
    <div>
      <style>{`@keyframes vary-orbit { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
@media (prefers-reduced-motion: reduce) { [style*="vary-orbit"] { animation: none !important; } }`}</style>
      <nav className="flex flex-wrap gap-1.5 text-sm font-semibold" aria-label="Οι 6 ιστορίες">
        {STORIES.map((st) => (
          <a key={st.id} href={`#${st.id}`} className="rounded-full px-3 py-1.5 text-white" style={{ background: st.color }}>
            {st.n}. {st.title.split(":")[0]}
          </a>
        ))}
      </nav>
      {STORIES.map((st) => (
        <StoryCard key={st.id} story={st} />
      ))}

      <details data-back-origin="" data-back-label="λίστα των 33 περιπτώσεων" className="mt-2 border-t border-black/10 pt-5">
        <summary className="cursor-pointer text-lg font-semibold text-[#1c2433]">Πού είναι κάθε μία από τις 33 περιπτώσεις;</summary>
        <ul className="mt-3 grid gap-x-6 gap-y-1 text-[15px] leading-6 sm:grid-cols-2">
          {coverage.map((c) => (
            <li key={c.id}>
              <a href={`#k${c.n}`} className="font-semibold text-[#8a5417]">
                {c.id}
              </a>{" "}
              <Rich t={c.title} /> · <span className="text-[#857261]">{c.stories.length ? `ιστορία ${c.stories.join(", ")}` : "—"}</span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
