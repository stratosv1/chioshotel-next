"use client";

// Κίνηση για τη σκηνή «Έκρηξη ή σύγκρουση πάνω στην τροχιά»: φαίνεται το πριν, η στιγμή της έκρηξης/κρούσης και το μετά.
// Μονάδες: R = 1, G·M = 1. Κύκλος r = 2R ⇒ υ = √(1/2). Οι τροχιές μετά το συμβάν υπολογίζονται από τον νόμο του Newton,
// δεν είναι ζωγραφισμένες στο χέρι. Η κλίμακα (R = 36 px) είναι ίδια για τη Γη και για τις τροχιές.

import { useEffect, useState } from "react";
import { Rich } from "../thema2/Thema2Gym";

type P = { x: number; y: number; v: number; vx: number; vy: number };
type Piece = { name: string; vx: number; color: string; size: number; tag: string };
type Row = { who: string; color: string; v: string; K: string; U: string; E: string; out: string };
type Mode = {
  id: string;
  tab: string;
  collision: boolean;
  bang: string;
  pieces: Piece[];
  say: [string, string, string];
  ado: string;
  before: string;
  rows: Row[];
};

const V0 = Math.SQRT1_2;
const W = V0 / 2; // γωνιακή ταχύτητα στον κύκλο r = 2
const PX = 36;
const CX = 122;
const CY = 158;
const RATE = 1.3; // μονάδες χρόνου ανά δευτερόλεπτο
const PRE = 3;
const FREEZE = 2.4;
const POST = 6;
const HOLD = 1.6;
const TOTAL = PRE + FREEZE + POST + HOLD;
const DT = 0.004;

const ORANGE = "#c9822f";
const INK = "#2c2825";
const GREEN = "#1f8a70";

const MODES: Mode[] = [
  {
    id: "fall",
    tab: "Έκρηξη: το ένα φεύγει, το άλλο πέφτει",
    collision: false,
    bang: "ΕΚΡΗΞΗ!",
    pieces: [
      { name: "1", vx: 2, color: ORANGE, size: 6, tag: "2υ" },
      { name: "2", vx: 0, color: INK, size: 6, tag: "υ₂ = 0" },
    ],
    say: [
      "Ο δορυφόρος γυρίζει ήρεμα στον κύκλο με ταχύτητα υ.",
      "Σπάει σε δύο ίσα κομμάτια. Το 1 τινάζεται μπροστά με 2υ, το 2 μένει για μια στιγμή ακίνητο.",
      "Το 1 έχει ταχύτητα μεγαλύτερη από τη διαφυγή (√2·υ): φεύγει για πάντα. Το 2 δεν έχει ταχύτητα: πέφτει κατακόρυφα στη Γη.",
    ],
    ado: "m·υ = (m/2)·2υ + (m/2)·0",
    before: "Δορυφόρος πριν",
    rows: [
      { who: "Κομμάτι 1", color: ORANGE, v: "2υ", K: "1", U: "−1/2", E: "+1/2", out: "E > 0: φεύγει στο άπειρο" },
      { who: "Κομμάτι 2", color: INK, v: "0", K: "0", U: "−1/2", E: "−1/2", out: "ακίνητο: πέφτει στη Γη" },
    ],
  },
  {
    id: "orbit",
    tab: "Έκρηξη: το ένα φεύγει, το άλλο μένει σε τροχιά",
    collision: false,
    bang: "ΕΚΡΗΞΗ!",
    pieces: [
      { name: "1", vx: Math.SQRT2, color: ORANGE, size: 7, tag: "√2·υ" },
      { name: "2", vx: -1, color: INK, size: 4.5, tag: "υ" },
    ],
    say: [
      "Ο δορυφόρος γυρίζει ήρεμα στον κύκλο με ταχύτητα υ.",
      "Σπάει σε δύο άνισα κομμάτια. Το μεγάλο (1) πάει μπροστά με √2·υ, το μικρό (2) τινάζεται πίσω με υ.",
      "Το 1 έχει ακριβώς την ταχύτητα διαφυγής: φεύγει οριακά. Το 2 έχει την ταχύτητα του κύκλου: μένει στην ίδια τροχιά, με αντίθετη φορά.",
    ],
    ado: "m·υ = m₁·√2·υ − m₂·υ",
    before: "Δορυφόρος πριν",
    rows: [
      { who: "Κομμάτι 1", color: ORANGE, v: "√2·υ", K: "1/2", U: "−1/2", E: "0", out: "E = 0: φεύγει οριακά στο άπειρο" },
      { who: "Κομμάτι 2", color: INK, v: "υ (πίσω)", K: "1/4", U: "−1/2", E: "−1/4", out: "ίδια E με πριν: ίδια τροχιά, ανάποδα" },
    ],
  },
  {
    id: "crash",
    tab: "Σύγκρουση: κολλάνε και πέφτουν",
    collision: true,
    bang: "ΣΥΓΚΡΟΥΣΗ!",
    pieces: [{ name: "1+2", vx: 0, color: INK, size: 9, tag: "V = 0" }],
    say: [
      "Δύο ίσοι δορυφόροι στην ίδια τροχιά έρχονται ο ένας πάνω στον άλλο, με ίδια ταχύτητα υ.",
      "Συγκρούονται μετωπικά και κολλάνε. Οι ορμές τους είναι αντίθετες, άρα το συσσωμάτωμα σταματά.",
      "Χωρίς ταχύτητα δεν μένει σε τροχιά: το συσσωμάτωμα πέφτει κατακόρυφα στη Γη.",
    ],
    ado: "m·υ − m·υ = 2m·V ⇒ V = 0",
    before: "Κάθε δορυφόρος πριν",
    rows: [{ who: "Συσσωμάτωμα", color: INK, v: "0", K: "0", U: "−1/2", E: "−1/2", out: "ακίνητο: πέφτει στη Γη" }],
  },
];

/** Η πορεία ενός κομματιού μετά το συμβάν, από το πάνω σημείο του κύκλου. Σταματά όταν χτυπήσει τη Γη. */
function trajectory(vx0: number): P[] {
  let x = 0;
  let y = 2;
  let vx = vx0 * V0;
  let vy = 0;
  const out: P[] = [{ x, y, vx, vy, v: Math.hypot(vx, vy) }];
  for (let i = 0; i < Math.ceil((POST * RATE) / DT); i++) {
    if (Math.hypot(x, y) > 1) {
      let r3 = Math.hypot(x, y) ** 3;
      vx -= (x / r3) * (DT / 2);
      vy -= (y / r3) * (DT / 2);
      x += vx * DT;
      y += vy * DT;
      r3 = Math.hypot(x, y) ** 3;
      vx -= (x / r3) * (DT / 2);
      vy -= (y / r3) * (DT / 2);
    }
    out.push({ x, y, vx, vy, v: Math.hypot(vx, vy) });
  }
  return out;
}

const PATHS: P[][][] = MODES.map((m) => m.pieces.map((p) => trajectory(p.vx)));

const sx = (x: number) => CX + x * PX;
const sy = (y: number) => CY - y * PX;

function VArrow({ x, y, dx, dy, tag }: { x: number; y: number; dx: number; dy: number; tag?: string }) {
  const len = Math.hypot(dx, dy);
  if (len < 4) return null;
  const ux = dx / len;
  const uy = dy / len;
  const hx = x + dx - ux * 8;
  const hy = y + dy - uy * 8;
  return (
    <g>
      <line x1={x} y1={y} x2={hx} y2={hy} stroke={GREEN} strokeWidth={3} strokeLinecap="round" />
      <polygon points={`${x + dx},${y + dy} ${hx - uy * 5},${hy + ux * 5} ${hx + uy * 5},${hy - ux * 5}`} fill={GREEN} />
      {tag && (
        <text x={x + dx + (dx >= 0 ? 5 : -5)} y={y + dy + 5} textAnchor={dx >= 0 ? "start" : "end"} fontSize="14" fontWeight="700" fill={GREEN}>
          {tag}
        </text>
      )}
    </g>
  );
}

/** Λάμψη: αστέρι, κύμα και θραύσματα. s = δευτερόλεπτα από τη στιγμή του συμβάντος. */
function Flash({ s, word }: { s: number; word: string }) {
  const x = sx(0);
  const y = sy(2);
  const grow = Math.min(1, s / 0.22);
  const fade = Math.max(0, Math.min(1, (FREEZE + 0.4 - s) / 1.1));
  const star = (R: number) =>
    Array.from({ length: 24 }, (_, i) => {
      const a = (i * Math.PI) / 12;
      const q = i % 2 ? R * 0.5 : R * (i % 4 ? 0.82 : 1);
      return `${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)}`;
    }).join(" ");
  const ring = Math.min(1, s / 1.1);
  const fly = 1 - Math.exp(-s * 2.2);
  return (
    <g>
      <circle cx={x} cy={y} r={12 + 46 * ring} fill="none" stroke="#e2571f" strokeWidth={3} opacity={0.8 * (1 - ring)} />
      <g opacity={fade}>
        <polygon points={star(36 * grow)} fill="#f2a01f" />
        <polygon points={star(22 * grow)} fill="#ffe27a" />
        {Array.from({ length: 11 }, (_, i) => {
          const a = i * 2.4;
          const d = (34 + ((i * 13) % 26)) * fly;
          return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d} r={1.6 + (i % 3) * 0.6} fill="#d9342b" />;
        })}
        <text x={x} y={24} textAnchor="middle" fontSize="20" fontWeight="800" fill="#d9342b">
          {word}
        </text>
      </g>
    </g>
  );
}

function Body({ x, y, size, color, name }: { x: number; y: number; size: number; color: string; name?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={size} fill={color} stroke="#fff" strokeWidth={1.2} />
      {name && (
        <text x={x} y={y + size + 14} textAnchor="middle" fontSize="13" fontWeight="700" fill={color} stroke="#fbf8f3" strokeWidth={3} paintOrder="stroke">
          {name}
        </text>
      )}
    </g>
  );
}

export function BurstVis() {
  const [mi, setMi] = useState(0);
  const [t, setT] = useState(0);
  const [run, setRun] = useState(true);
  const m = MODES[mi];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRun(false);
      setT(PRE + 1);
    }
  }, []);

  useEffect(() => {
    if (!run) return;
    let id = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      setT((p) => (p + dt) % TOTAL);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [run]);

  const phase = t < PRE ? 0 : t < PRE + FREEZE ? 1 : 2;
  const since = t - PRE;
  const post = Math.max(0, Math.min(POST, t - PRE - FREEZE));
  const idx = Math.round((post * RATE) / DT);
  const ang = (PRE - t) * RATE * W; // γωνία που απομένει ως το πάνω σημείο

  const starts = [0, PRE, PRE + FREEZE];
  const names = ["1. Πριν", m.collision ? "2. Η σύγκρουση" : "2. Η έκρηξη", "3. Μετά"];

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Διάλεξε περίπτωση">
        {MODES.map((q, k) => (
          <button
            key={q.id}
            type="button"
            aria-pressed={k === mi}
            onClick={() => {
              setMi(k);
              setT(run ? 0 : PRE + 1);
            }}
            className={`rounded-xl border-2 px-3 py-2 text-left text-[15px] font-semibold ${k === mi ? "border-[#6a4c93] bg-[#6a4c93] text-white" : "border-[#6a4c93]/40 text-[#6a4c93]"}`}
          >
            {q.tab}
          </button>
        ))}
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <figure className="rounded-2xl bg-[#fbf8f3] p-2">
          <svg viewBox="0 0 400 262" className="h-auto w-full" role="img" aria-label={`${m.tab}. ${m.say.join(" ")}`}>
            <circle cx={CX} cy={CY} r={PX * 2} fill="none" stroke="#6a4c93" strokeDasharray="5 5" />
            <text x={CX} y={CY + PX * 2 + 18} textAnchor="middle" fontSize="13" fontWeight="700" fill="#6a4c93">
              κύκλος r = 2R
            </text>
            <circle cx={CX} cy={CY} r={PX} fill="#3d7fd6" />
            <circle cx={CX - 9} cy={CY + 8} r={11} fill="#7fb36a" opacity={0.8} />
            <text x={CX + 8} y={CY + 5} fontSize="13" fontWeight="700" fill="#fff">
              Γη
            </text>

            {phase === 0 &&
              (m.collision ? [-1, 1] : [-1]).map((side) => {
                const x = sx(2 * Math.sin(side * ang));
                const y = sy(2 * Math.cos(ang));
                return (
                  <g key={side}>
                    <VArrow x={x} y={y} dx={-side * 28 * Math.cos(ang)} dy={-28 * Math.sin(ang)} tag="υ" />
                    <Body x={x} y={y} size={m.collision ? 7 : 9} color={INK} />
                  </g>
                );
              })}

            {phase === 2 &&
              m.pieces.map((p, k) => {
                const path = PATHS[mi][k].slice(0, idx + 1).filter((_, i) => i % 25 === 0 || i === idx);
                return (
                  <polyline
                    key={p.name}
                    points={path.map((q) => `${sx(q.x).toFixed(1)},${sy(q.y).toFixed(1)}`).join(" ")}
                    fill="none"
                    stroke={p.color}
                    strokeWidth={2.5}
                    strokeDasharray="2 5"
                    strokeLinecap="round"
                  />
                );
              })}

            {phase > 0 && since < FREEZE + 0.4 && <Flash s={since} word={m.bang} />}

            {phase > 0 &&
              m.pieces.map((p, k) => {
                const q = PATHS[mi][k][Math.min(idx, PATHS[mi][k].length - 1)];
                const landed = Math.hypot(q.x, q.y) <= 1;
                // στη στιγμή του συμβάντος τα κομμάτια ανοίγουν ελάχιστα, για να φαίνονται χωριστά
                const open = phase === 1 && m.pieces.length > 1 ? (k === 0 ? 9 : -9) * Math.min(1, since / 0.4) : 0;
                const x = sx(q.x) + open;
                const y = sy(q.y);
                const s = 28 / V0;
                return (
                  <g key={p.name}>
                    {!landed && <VArrow x={x} y={y} dx={q.vx * s} dy={-q.vy * s} tag={phase === 1 ? p.tag : undefined} />}
                    {phase === 1 && p.vx === 0 && (
                      <text x={x - 14} y={y + 5} textAnchor="end" fontSize="14" fontWeight="700" fill={GREEN} stroke="#fbf8f3" strokeWidth={3} paintOrder="stroke">
                        {p.tag}
                      </text>
                    )}
                    <Body x={x} y={y} size={p.size} color={p.color} name={landed ? undefined : p.name} />
                    {landed && (
                      <text x={x + 14} y={y - 8} fontSize="13" fontWeight="700" fill="#d9342b" stroke="#fbf8f3" strokeWidth={3} paintOrder="stroke">
                        χτύπησε στη Γη
                      </text>
                    )}
                  </g>
                );
              })}
            {phase === 2 && !m.collision && (
              <text x={392} y={40} textAnchor="end" fontSize="13" fontWeight="700" fill={ORANGE}>
                το 1 φεύγει προς το ∞
              </text>
            )}
          </svg>
          <div className="flex flex-wrap gap-1.5 px-1 pb-1">
            {names.map((n, k) => (
              <button
                key={n}
                type="button"
                aria-pressed={phase === k}
                onClick={() => setT(starts[k] + (run ? 0 : [0.5, 1, 2][k]))}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold ${phase === k ? "bg-[#d9342b] text-white" : "bg-[#f0e9dd] text-[#4d4138]"}`}
              >
                {n}
              </button>
            ))}
            <button type="button" onClick={() => setRun((v) => !v)} className="rounded-full border-2 border-[#2c2825] px-3 py-1 text-sm font-semibold">
              {run ? "❚❚ Παύση" : "▶ Συνέχισε"}
            </button>
          </div>
          <p className="px-2 pb-1 text-xs text-[#5c534c]">
            <b className="text-[#1f8a70]">Πράσινο:</b> ταχύτητα. Στη στιγμή της {m.collision ? "σύγκρουσης" : "έκρηξης"} ο χρόνος «παγώνει» λίγο για να τη δεις.
          </p>
        </figure>

        <div className="rounded-2xl bg-[#fbf8f3] p-3 text-[#1c2433]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#857261]">Τι βλέπεις</p>
          <ol className="mt-1 space-y-1">
            {m.say.map((line, k) => (
              <li key={k} className={`rounded-xl px-3 py-2 text-[15px] leading-6 ${phase === k ? "bg-white font-semibold" : "text-[#5c534c]"}`}>
                {k + 1}. <Rich t={line} />
              </li>
            ))}
          </ol>
          <p className="mt-3 text-[15px] font-semibold">
            ΑΔΟ: <Rich t={m.ado} />
          </p>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-left text-[15px]">
              <thead className="text-[#857261]">
                <tr>
                  {["", "ταχύτητα", "K", "U", "E"].map((h, k) => (
                    <th key={k} className="py-1 pr-2 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[{ who: m.before, color: "#6a4c93", v: "υ", K: "1/4", U: "−1/2", E: "−1/4", out: "E < 0: γυρίζει στον κύκλο" }, ...m.rows].map((r) => (
                  <tr key={r.who} className="border-t border-black/10 align-top">
                    <td className="py-1.5 pr-2">
                      <b style={{ color: r.color }}>{r.who}</b>
                      <span className="block text-[13px] leading-5 text-[#5c534c]">{r.out}</span>
                    </td>
                    {[r.v, r.K, r.U, r.E].map((c, k) => (
                      <td key={k} className="whitespace-nowrap py-1.5 pr-2 font-semibold">
                        <Rich t={c} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs leading-5 text-[#857261]">
            Η U είναι ίδια πριν και αμέσως μετά, γιατί η θέση δεν άλλαξε. Άλλαξε μόνο η ταχύτητα. Για κάθε σώμα οι ενέργειες μετριούνται σε G·M·m/R, με τη δική του μάζα m.
          </p>
        </div>
      </div>
    </div>
  );
}
