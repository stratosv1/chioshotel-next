"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import TYPOLOGIO_CASES from "@/components/mixalis/varytiko/typologio-cases.json";
import { Rich } from "../thema2/Thema2Gym";
import { STORIES, type Path, type Scene, type Story, type Vis } from "./data";

/* ----------------------------- βοηθητικά ----------------------------- */

type TypCase = { id: string; n: number; title: string };
const CASES: TypCase[] = (TYPOLOGIO_CASES.groups as { cases: TypCase[] }[]).flatMap((g) => g.cases);
const CASE_BY_ID = new Map(CASES.map((c) => [c.id, c]));

/** 0,75 → «3/4», −0,25 → «−1/4», 0,0758 → «0,08». */
function frac(x: number): string {
  if (Math.abs(x) < 1e-9) return "0";
  const sign = x < 0 ? "−" : "";
  const a = Math.abs(x);
  for (let d = 1; d <= 24; d++) {
    const n = Math.round(a * d);
    if (n > 0 && Math.abs(n / d - a) < 1e-6) return d === 1 ? `${sign}${n}` : `${sign}${n}/${d}`;
  }
  return sign + a.toFixed(2).replace(".", ",");
}

/** 1 → «g₀», −1 → «−GM/R», 1/4 → «1/4·g₀». */
function times(x: number, unit: string): string {
  const f = frac(x);
  if (f === "1") return unit;
  if (f === "−1") return `−${unit}`;
  return `${f}·${unit}`;
}

function num(x: number, digits = 2): string {
  return x.toFixed(digits).replace(".", ",").replace(/,?0+$/, "") || "0";
}

/** Πόσο μακριά «φαίνεται» το r: 0 στην επιφάνεια, 1 στο άπειρο. */
const reach = (r: number) => (r >= 50 ? 1 : 1 - 1 / r);

const T = "transform 0.9s cubic-bezier(.4,.1,.2,1)";

/* ----------------------------- σκηνή ενέργειας ----------------------------- */

function Arrow({ x1, y1, x2, y2, color, w = 3 }: { x1: number; y1: number; x2: number; y2: number; color: string; w?: number }) {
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

function SpaceView({ r, K, path }: { r: number; K: number; path: Path }) {
  const v = Math.sqrt(Math.max(K, 0)); // σε υ_δ
  if (path === "ellipse") {
    const ex = 110;
    const cy = 135;
    return (
      <svg viewBox="0 0 320 250" className="h-auto w-full" role="img" aria-label="Ελλειπτική τροχιά γύρω από τη Γη">
        <ellipse cx={ex + 60} cy={cy} rx={100} ry={80} fill="none" stroke="#6a4c93" strokeDasharray="5 5" />
        <circle cx={ex} cy={cy} r={28} fill="#3d7fd6" />
        <circle cx={70} cy={cy} r={6} fill="#2c2825" />
        <Arrow x1={70} y1={cy} x2={70} y2={cy + 72} color="#1f8a70" />
        <text x={8} y={cy - 12} fontSize="13" fill="#2c2825" fontWeight="700">Π: γρήγορα</text>
        <circle cx={270} cy={cy} r={6} fill="#2c2825" />
        <Arrow x1={270} y1={cy} x2={270} y2={cy - 30} color="#1f8a70" />
        <text x={222} y={cy + 30} fontSize="13" fill="#2c2825" fontWeight="700">Α: αργά</text>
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
  const y = ground - reach(r) * (ground - top);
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
      <line x1={160} y1={ground} x2={160} y2={top - 6} stroke="#c8bfb3" strokeDasharray="4 5" />
      {[2, 4].map((rr) => (
        <g key={rr}>
          <line x1={150} x2={170} y1={ground - reach(rr) * (ground - top)} y2={ground - reach(rr) * (ground - top)} stroke="#c8bfb3" />
          <text x={176} y={ground - reach(rr) * (ground - top) + 4} fontSize="11" fill="#857261">
            r = {rr}R
          </text>
        </g>
      ))}
      <text x={176} y={ground + 4} fontSize="11" fill="#857261">
        r = R
      </text>
      <text x={152} y={top - 10} fontSize="16" fill="#857261" fontWeight="700">
        ∞
      </text>
      <g style={{ transform: `translate(160px, ${y}px)`, transition: T }}>
        {dir !== 0 && v > 0.01 && <Arrow x1={0} y1={0} x2={0} y2={dir * (12 + 70 * v)} color="#1f8a70" />}
        <Arrow x1={-22} y1={-6} x2={-22} y2={-6 + Math.max(10, 44 / (r * r))} color="#d9342b" w={2.5} />
        <circle r={8} fill="#2c2825" />
        {v < 0.01 && (
          <text x={-70} y={4} fontSize="13" fontWeight="700" fill="#2c2825">
            υ = 0
          </text>
        )}
      </g>
    </svg>
  );
}

/** Το «πηγάδι»: καμπύλη U = −1/r, οριζόντια γραμμή E, και η K = η απόσταση ανάμεσά τους. */
function WellView({ r, K }: { r: number; K: number }) {
  const inf = r >= 50;
  const U = inf ? 0 : -1 / r;
  const E = K + U;
  const X = (rr: number) => (rr >= 50 ? 296 : 44 + ((Math.min(rr, 6) - 1) / 5) * 228);
  const vmax = Math.max(0.3, E + 0.3);
  const Y = (v: number) => 24 + ((vmax - v) / (vmax + 1.1)) * 206;
  const curve = Array.from({ length: 80 }, (_, i) => {
    const rr = 1 + (5 * i) / 79;
    return `${X(rr).toFixed(1)},${Y(-1 / rr).toFixed(1)}`;
  }).join(" ");
  const xr = X(r);
  return (
    <svg viewBox="0 0 320 270" className="h-auto w-full" role="img" aria-label="Το πηγάδι της ενέργειας: καμπύλη δυναμικής ενέργειας και γραμμή ολικής ενέργειας">
      <line x1={44} y1={Y(0)} x2={312} y2={Y(0)} stroke="#2c2825" strokeWidth={1.2} />
      <line x1={44} y1={16} x2={44} y2={236} stroke="#2c2825" strokeWidth={1.2} />
      <text x={30} y={Y(0) + 4} fontSize="11" fill="#2c2825">
        0
      </text>
      <text x={22} y={Y(-1) + 4} fontSize="11" fill="#2c2825">
        −1
      </text>
      <line x1={40} x2={48} y1={Y(-1)} y2={Y(-1)} stroke="#2c2825" />
      <text x={40} y={252} fontSize="11" fill="#2c2825">
        R
      </text>
      <text x={X(2) - 6} y={252} fontSize="11" fill="#2c2825">
        2R
      </text>
      <text x={X(4) - 6} y={252} fontSize="11" fill="#2c2825">
        4R
      </text>
      <text x={X(6) - 6} y={252} fontSize="11" fill="#2c2825">
        6R
      </text>
      <text x={292} y={252} fontSize="13" fill="#2c2825" fontWeight="700">
        ∞
      </text>
      <polyline points={curve} fill="none" stroke="#6a4c93" strokeWidth={3} />
      <line x1={X(6)} y1={Y(-1 / 6)} x2={296} y2={Y(-0.02)} stroke="#6a4c93" strokeWidth={3} strokeDasharray="3 4" />
      <text x={X(1.25)} y={Y(-1) + 4} fontSize="12" fill="#6a4c93" fontWeight="700">
        U(r) = −GMm/r
      </text>
      <g style={{ transform: `translateY(${Y(E)}px)`, transition: T }}>
        <line x1={44} x2={312} y1={0} y2={0} stroke="#2c2825" strokeWidth={2} strokeDasharray="7 5" />
        <text x={52} y={-6} fontSize="12" fontWeight="700" fill="#2c2825">
          E = {frac(E)}
        </text>
      </g>
      <g style={{ transform: `translate(${xr}px, 0px)`, transition: T }}>
        {K > 0.004 && <line x1={0} x2={0} y1={Y(U)} y2={Y(E)} stroke="#1f8a70" strokeWidth={5} style={{ transition: "all 0.9s" }} />}
        {K > 0.004 && (
          <text x={6} y={(Y(U) + Y(E)) / 2 + 4} fontSize="12" fontWeight="700" fill="#1f8a70">
            K
          </text>
        )}
        <circle cx={0} cy={Y(U)} r={7} fill="#2c2825" style={{ transition: "cy 0.9s" }} />
      </g>
      <text x={50} y={14} fontSize="11" fill="#5c534c">
        ενέργεια σε G·M·m/R
      </text>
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
                className="absolute inset-y-0.5 rounded"
                style={{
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

function Readouts({ rows }: { rows: [string, string][] }) {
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

function EnergyVis({ r, K, path, note }: { r: number; K: number; path: Path; note?: string }) {
  const inf = note === "∞";
  const U = -1 / r;
  const E = K + U;
  const rr = inf ? 99 : r;
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <figure className="rounded-2xl bg-[#fbf8f3] p-2">
          <figcaption className="px-2 pt-1 text-xs font-semibold uppercase tracking-wider text-[#857261]">Τι κάνει το σώμα</figcaption>
          <SpaceView r={rr} K={inf ? Math.max(K - 1 / 6, 0) : K} path={path} />
          <p className="px-2 pb-1 text-xs text-[#5c534c]">
            <b className="text-[#1f8a70]">Πράσινο:</b> ταχύτητα · <b className="text-[#d9342b]">κόκκινο:</b> βάρος, προς το κέντρο (μικραίνει όσο απομακρύνεται)
          </p>
        </figure>
        <figure className="rounded-2xl bg-[#fbf8f3] p-2">
          <figcaption className="px-2 pt-1 text-xs font-semibold uppercase tracking-wider text-[#857261]">Το πηγάδι της ενέργειας</figcaption>
          <WellView r={rr} K={inf ? E : K} />
          <p className="px-2 pb-1 text-xs text-[#5c534c]">
            <b className="text-[#6a4c93]">Μωβ:</b> δυναμική U σε κάθε r · <b>διακεκομμένη:</b> ολική E (σταθερή χωρίς τριβές) · <b className="text-[#1f8a70]">πράσινο:</b> K = E − U. Όπου η E
            ακουμπά την U, η ταχύτητα μηδενίζεται.
          </p>
        </figure>
      </div>
      <div className="mt-3 rounded-2xl bg-[#fbf8f3] p-3">
        <Bars
          items={[
            { label: "K", v: inf ? E : K, color: "#1f8a70" },
            { label: "U", v: inf ? 0 : U, color: "#6a4c93" },
            { label: "E", v: E, color: "#2c2825" },
          ]}
        />
        <Readouts
          rows={[
            ["θέση", inf ? "πολύ μακριά (∞)" : `r = ${num(r)}R`],
            ["ταχύτητα", `υ = ${inf ? (E > 0.001 ? `${num(Math.sqrt(E))}·υ_δ` : "0") : K < 0.001 ? "0" : `${num(Math.sqrt(K))}·υ_δ`}`],
            ["δυναμικό", inf ? "V = 0" : `V = ${times(-1 / r, "GM/R")}`],
            ["ένταση", inf ? "g = 0" : `g = ${times(1 / (r * r), "g₀")}`],
          ]}
        />
        <p className="mt-2 text-xs text-[#857261]">Ενέργειες σε μονάδες G·M·m/R (= m·g₀·R). Η ταχύτητα σε υ_δ: υ/υ_δ = √K.</p>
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
              (μέσα στη Γη: εκτός ύλης)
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

function TwoVis({ d, mode, K1 = 0, K2 = 0, U }: { d: number; mode: string; K1?: number; K2?: number; U: number }) {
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
                <text x={(x1 + x2) / 2 - 70} y={150} fontSize="12" fill="#6a4c93" fontWeight="700">
                  V = V₁ + V₂ (προστίθενται)
                </text>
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
          N = {num(N)}·mg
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

function SceneVis({ vis }: { vis: Vis }) {
  if (vis.k === "energy") return <EnergyVis r={vis.r} K={vis.K} path={vis.path} note={vis.note} />;
  if (vis.k === "field") return <FieldVis r={vis.r} planet={vis.planet} />;
  if (vis.k === "two") return <TwoVis d={vis.d} mode={vis.mode} K1={vis.K1} K2={vis.K2} U={vis.U} />;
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

  return (
    <article id={story.id} className="scroll-mt-20 border-t border-black/10 py-7 first:border-t-0 first:pt-2">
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

      <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Οι στιγμές της ιστορίας">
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

      <div className="mt-4">
        <p className="text-lg font-semibold text-[#1c2433]">
          <span className="text-[#857261]">({i + 1}/{story.scenes.length})</span> <Rich t={s.when} />
        </p>
        <div className="mt-3">
          <SceneVis vis={s.vis} />
        </div>
        <div className="mt-5 space-y-4">
          <Block title="Τι γίνεται" color={story.color}>
            <Rich t={s.story} />
          </Block>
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
            <span className="inline-block rounded-xl bg-[#f6f2ec] px-3 py-1.5 font-semibold">
              <Rich t={s.write} />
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
                  <a key={id} href={`#k${c.n}`} title={c.title} className="rounded-full border px-2.5 py-1 font-semibold hover:bg-[#f3efe8]" style={{ borderColor: story.color, color: story.color }}>
                    {id}
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={i === 0}
          onClick={() => {
            setPlay(false);
            setI(i - 1);
          }}
          className="rounded-2xl border-2 border-[#2c2825] px-4 py-2.5 font-semibold disabled:opacity-30"
        >
          ← Προηγούμενη στιγμή
        </button>
        <button
          type="button"
          disabled={i + 1 >= story.scenes.length}
          onClick={() => {
            setPlay(false);
            setI(i + 1);
          }}
          className="rounded-2xl px-4 py-2.5 font-semibold text-white disabled:opacity-30"
          style={{ background: story.color }}
        >
          Επόμενη στιγμή →
        </button>
        <button
          type="button"
          onClick={() => {
            if (!play && i + 1 >= story.scenes.length) setI(0);
            setPlay((p) => !p);
          }}
          className="rounded-2xl border-2 px-4 py-2.5 font-semibold"
          style={{ borderColor: story.color, color: story.color }}
        >
          {play ? "❚❚ Παύση" : "▶ Παίξε όλη την ιστορία"}
        </button>
      </div>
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

      <details className="mt-2 border-t border-black/10 pt-5">
        <summary className="cursor-pointer text-lg font-semibold text-[#1c2433]">Πού είναι κάθε μία από τις 45 περιπτώσεις;</summary>
        <ul className="mt-3 grid gap-x-6 gap-y-1 text-[15px] leading-6 sm:grid-cols-2">
          {coverage.map((c) => (
            <li key={c.id}>
              <a href={`#k${c.n}`} className="font-semibold text-[#8a5417]">
                {c.id}
              </a>{" "}
              {c.title} · <span className="text-[#857261]">{c.stories.length ? `ιστορία ${c.stories.join(", ")}` : "—"}</span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
