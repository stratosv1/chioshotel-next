"use client";

import { useState, type ReactNode } from "react";
import { Note } from "@/components/mixalis/omali/shared";
import { Quiz, ThinkCard, type ThinkQuestion } from "@/components/mixalis/omali/Think";

/**
 * «Σημειώσεις από τα βίντεο»: καθαρογραμμένη η παράδοση των τριών βίντεο (βαρυτική έλξη, βαρυτικό πεδίο,
 * ταχύτητα διαφυγής και δορυφόροι), με σχήματα, λυμένα παραδείγματα και ερωτήσεις κατανόησης.
 * Τα λάθη της απομαγνητοφώνησης/παράδοσης έχουν διορθωθεί (π.χ. g(2R) = g₀/4, όχι g₀/2).
 */

/* ---------- μικρά βοηθητικά ---------- */

function F({ n, d }: { n: ReactNode; d: ReactNode }) {
  return (
    <span className="mx-0.5 inline-flex flex-col items-center align-middle leading-tight">
      <span className="border-b border-current px-1 pb-0.5">{n}</span>
      <span className="px-1 pt-0.5">{d}</span>
    </span>
  );
}

function Formula({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <div className="my-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl border border-black/10 bg-[#fbf8f3] px-4 py-3">
      <span className="text-lg font-semibold text-[#1c2433] sm:text-xl">{children}</span>
      {note ? <span className="text-sm text-[#5c534c]">{note}</span> : null}
    </div>
  );
}

function P({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-[15px] leading-7 text-[#3d3530]">{children}</p>;
}

function H3({ children }: { children: ReactNode }) {
  return <h3 className="mt-8 text-lg font-semibold tracking-tight text-[#1c2433] sm:text-xl">{children}</h3>;
}

type Example = { title: string; asks: ReactNode; steps: ReactNode[]; answer: ReactNode };

function Solved({ ex, n }: { ex: Example; n: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-4 rounded-2xl border border-[#1f6fd1]/25 bg-[#f1f6fd] p-4 sm:p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1f6fd1]">Λυμένο παράδειγμα {n}</p>
      <p className="mt-1 text-base font-semibold text-[#1c2433]">{ex.title}</p>
      <div className="mt-2 text-[15px] leading-7 text-[#3d3530]">{ex.asks}</div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="mt-3 rounded-full bg-[#1f6fd1] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[#1858a8]"
      >
        {open ? "Κρύψε τη λύση" : "Δείξε τη λύση"}
      </button>
      {open ? (
        <div className="mt-3 space-y-2">
          <ol className="space-y-2">
            {ex.steps.map((s, i) => (
              <li key={i} className="flex gap-3 text-[15px] leading-7 text-[#3d3530]">
                <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#1f6fd1]/15 text-xs font-bold text-[#1f6fd1]">{i + 1}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
          <p className="rounded-xl bg-white px-3 py-2 text-[15px] font-semibold text-[#245c3d]">Απάντηση: {ex.answer}</p>
        </div>
      ) : null}
    </div>
  );
}

function Checks({ questions }: { questions: ThinkQuestion[] }) {
  return (
    <div className="mt-6 grid gap-3 lg:grid-cols-2">
      {questions.map((q, i) => (
        <ThinkCard key={i} question={q} label="Το κατάλαβες;" index={i + 1} />
      ))}
    </div>
  );
}

/* ---------- σχήματα ---------- */

/** Ήλιος–Γη: F και F′ ίσες και αντίθετες, ίδια r για νόμο και κεντρομόλο. */
function SunEarthFigure() {
  return (
    <svg viewBox="0 0 640 220" className="mt-4 w-full max-w-3xl" role="img" aria-label="Ο Ήλιος και η Γη έλκονται με ίσες και αντίθετες δυνάμεις F και F′">
      <defs>
        <marker id="vn-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="#d9342b" />
        </marker>
      </defs>
      <circle cx="320" cy="110" r="42" fill="#f4b740" />
      <text x="320" y="115" textAnchor="middle" fontSize="15" fontWeight="600" fill="#5f4630">Ήλιος</text>
      <circle cx="560" cy="110" r="16" fill="#3a7bd5" />
      <text x="560" y="150" textAnchor="middle" fontSize="14" fill="#1c2433">Γη</text>
      <line x1="362" y1="110" x2="544" y2="110" stroke="#857261" strokeDasharray="3 4" />
      <text x="440" y="100" textAnchor="middle" fontSize="14" fill="#857261">r (διάκεντρος)</text>
      <line x1="540" y1="122" x2="470" y2="122" stroke="#d9342b" strokeWidth="3" markerEnd="url(#vn-arr)" />
      <text x="505" y="160" textAnchor="middle" fontSize="15" fontWeight="600" fill="#d9342b">F</text>
      <line x1="364" y1="122" x2="434" y2="122" stroke="#d9342b" strokeWidth="3" markerEnd="url(#vn-arr)" />
      <text x="399" y="160" textAnchor="middle" fontSize="15" fontWeight="600" fill="#d9342b">F′ = −F</text>
      <text x="320" y="206" textAnchor="middle" fontSize="13" fill="#5c534c">Η F κρατάει τη Γη σε κύκλο: παίζει τον ρόλο της κεντρομόλου.</text>
    </svg>
  );
}

/** Διάγραμμα g–r: g₀ στο R, g₀/4 στο 2R, g₀/9 στο 3R. */
function GraphGr() {
  const X0 = 60, Y0 = 220, sx = 110, top = 30; // r σε μονάδες R, g σε μονάδες g₀
  const gy = (g: number) => Y0 - g * (Y0 - top);
  const pts: string[] = [];
  for (let r = 1; r <= 4.6; r += 0.05) pts.push(`${X0 + r * sx},${gy(1 / (r * r))}`);
  const marks = [
    { r: 1, g: 1, t: "g₀" },
    { r: 2, g: 1 / 4, t: "g₀/4" },
    { r: 3, g: 1 / 9, t: "g₀/9" },
  ];
  return (
    <svg viewBox="0 0 640 260" className="mt-4 w-full max-w-3xl" role="img" aria-label="Διάγραμμα της έντασης g σε σχέση με την απόσταση r από το κέντρο της Γης">
      <line x1={X0} y1={Y0} x2="620" y2={Y0} stroke="#2c2825" />
      <line x1={X0} y1={Y0} x2={X0} y2="15" stroke="#2c2825" />
      <text x="612" y={Y0 + 22} fontSize="14" fill="#2c2825">r</text>
      <text x={X0 - 8} y="20" textAnchor="end" fontSize="14" fill="#2c2825">g</text>
      <polyline points={pts.join(" ")} fill="none" stroke="#1f6fd1" strokeWidth="3" />
      {marks.map((m) => (
        <g key={m.r}>
          <line x1={X0 + m.r * sx} y1={Y0} x2={X0 + m.r * sx} y2={gy(m.g)} stroke="#9aa7b8" strokeDasharray="3 4" />
          <line x1={X0} y1={gy(m.g)} x2={X0 + m.r * sx} y2={gy(m.g)} stroke="#9aa7b8" strokeDasharray="3 4" />
          <circle cx={X0 + m.r * sx} cy={gy(m.g)} r="5" fill="#1f6fd1" />
          <text x={X0 - 8} y={gy(m.g) + 5} textAnchor="end" fontSize="13" fill="#1f6fd1">{m.t}</text>
          <text x={X0 + m.r * sx} y={Y0 + 20} textAnchor="middle" fontSize="13" fill="#2c2825">{m.r === 1 ? "R" : `${m.r}R`}</text>
        </g>
      ))}
      <text x="360" y="70" fontSize="14" fill="#1f6fd1">g = g₀·(R/r)²</text>
      <text x="360" y="92" fontSize="13" fill="#5c534c">2R ⇒ g₀/4 · 3R ⇒ g₀/9</text>
    </svg>
  );
}

/** Πεπλατυσμένη Γη + Έβερεστ (καθ' υπερβολή). */
function FlatEarthFigure() {
  return (
    <svg viewBox="0 0 640 270" className="mt-4 w-full max-w-3xl" role="img" aria-label="Πεπλατυσμένη Γη: η ακτίνα στους πόλους είναι μικρότερη από την ακτίνα στον ισημερινό· στην κορυφή του Έβερεστ η απόσταση από το κέντρο είναι μεγαλύτερη">
      <ellipse cx="200" cy="135" rx="140" ry="112" fill="#dbe9fb" stroke="#3a7bd5" strokeWidth="2" />
      <circle cx="200" cy="135" r="4" fill="#2c2825" />
      <line x1="200" y1="135" x2="200" y2="23" stroke="#d9342b" strokeWidth="2.5" />
      <text x="208" y="70" fontSize="14" fontWeight="600" fill="#d9342b">R πόλου</text>
      <line x1="200" y1="135" x2="340" y2="135" stroke="#1f8a70" strokeWidth="2.5" />
      <text x="270" y="128" textAnchor="middle" fontSize="14" fontWeight="600" fill="#1f8a70">R ισημερινού</text>
      <text x="200" y="265" textAnchor="middle" fontSize="13" fill="#5c534c">R πόλου &lt; R ισημερινού ⇒ g πόλου &gt; g ισημερινού</text>

      <path d="M380 210 Q470 205 560 210" fill="none" stroke="#3a7bd5" strokeWidth="2" />
      <path d="M440 208 L470 120 L500 208 Z" fill="#b9a58f" stroke="#857261" />
      <path d="M462 143 L470 120 L478 143 Z" fill="#ffffff" />
      <text x="470" y="110" textAnchor="middle" fontSize="13" fill="#2c2825">Έβερεστ ≈ 8,8 km</text>
      <line x1="530" y1="208" x2="530" y2="120" stroke="#6a4c93" strokeDasharray="3 4" />
      <text x="538" y="168" fontSize="13" fill="#6a4c93">+h</text>
      <text x="470" y="236" textAnchor="middle" fontSize="13" fill="#5c534c">r = R + h ⇒ λίγο μικρότερο g</text>
      <text x="470" y="254" textAnchor="middle" fontSize="12" fill="#857261">(σχήμα καθ' υπερβολή: R ≈ 6.400 km)</text>
    </svg>
  );
}

/** E–r για τις τρεις περιπτώσεις της κατακόρυφης βολής από την επιφάνεια. */
function GraphEr() {
  const X0 = 70, Y0 = 150, sx = 90; // r σε μονάδες R
  const k = 75; // |U(R)| σε px
  const uy = (r: number) => Y0 + k / r;
  const curve: string[] = [];
  for (let r = 1; r <= 6; r += 0.05) curve.push(`${X0 + r * sx},${uy(r)}`);
  const Eneg = -k / 2.4; // υ₀ < υ_δ : φτάνει ως r_max = 2,4R
  const rmax = 2.4;
  return (
    <svg viewBox="0 0 640 260" className="mt-4 w-full max-w-3xl" role="img" aria-label="Διάγραμμα μηχανικής ενέργειας σε σχέση με το r για τις τρεις περιπτώσεις της αρχικής ταχύτητας">
      <line x1={X0} y1={Y0} x2="625" y2={Y0} stroke="#2c2825" />
      <line x1={X0} y1="245" x2={X0} y2="15" stroke="#2c2825" />
      <text x="622" y={Y0 + 20} fontSize="14" fill="#2c2825">r</text>
      <text x={X0 - 8} y="22" textAnchor="end" fontSize="14" fill="#2c2825">E</text>
      <text x={X0 - 8} y={Y0 + 5} textAnchor="end" fontSize="13" fill="#2c2825">0</text>
      <polyline points={curve.join(" ")} fill="none" stroke="#9aa7b8" strokeWidth="2" strokeDasharray="5 5" />
      <text x="620" y={Y0 + 70} textAnchor="end" fontSize="12" fill="#857261">U = −GMm/r</text>
      <line x1={X0 + sx} y1={Y0 - 10} x2={X0 + sx} y2={Y0 + 10} stroke="#2c2825" />
      <text x={X0 + sx} y={Y0 - 16} textAnchor="middle" fontSize="13" fill="#2c2825">R</text>

      {/* υ₀ > υ_δ */}
      <line x1={X0 + sx} y1={Y0 - 55} x2="610" y2={Y0 - 55} stroke="#1f8a70" strokeWidth="3" />
      <text x="620" y={Y0 - 63} textAnchor="end" fontSize="13" fontWeight="600" fill="#1f8a70">υ₀ &gt; υ_δ ⇒ E &gt; 0: φεύγει και του περισσεύει ταχύτητα</text>
      {/* υ₀ = υ_δ */}
      <line x1={X0 + sx} y1={Y0} x2="610" y2={Y0} stroke="#c9822f" strokeWidth="3" />
      <text x="600" y={Y0 - 8} textAnchor="end" fontSize="13" fontWeight="600" fill="#c9822f">υ₀ = υ_δ ⇒ E = 0: φεύγει «οριακά»</text>
      {/* υ₀ < υ_δ */}
      <line x1={X0 + sx} y1={Y0 - Eneg} x2={X0 + rmax * sx} y2={Y0 - Eneg} stroke="#d9342b" strokeWidth="3" />
      <line x1={X0 + rmax * sx} y1={Y0} x2={X0 + rmax * sx} y2={Y0 - Eneg} stroke="#d9342b" strokeDasharray="3 4" />
      <circle cx={X0 + rmax * sx} cy={Y0 - Eneg} r="5" fill="#d9342b" />
      <text x={X0 + rmax * sx} y={Y0 - 16} textAnchor="middle" fontSize="13" fill="#d9342b">r_max</text>
      <text x={X0 + rmax * sx + 14} y={Y0 - Eneg + 5} fontSize="13" fontWeight="600" fill="#d9342b">υ₀ &lt; υ_δ ⇒ E &lt; 0: σταματά στο r_max</text>
    </svg>
  );
}

/** Διάγραμμα V–r έξω από τη Γη: αρνητικό, ανεβαίνει προς το 0. */
function GraphVr() {
  const X0 = 60, Y0 = 40, sx = 100, k = 170; // V(R) = −k px
  const vy = (r: number) => Y0 + k / r;
  const pts: string[] = [];
  for (let r = 1; r <= 5.5; r += 0.05) pts.push(`${X0 + r * sx},${vy(r)}`);
  const marks = [
    { r: 1, t: "−GM/R" },
    { r: 2, t: "−GM/2R" },
    { r: 4, t: "−GM/4R" },
  ];
  return (
    <svg viewBox="0 0 640 240" className="mt-4 w-full max-w-3xl" role="img" aria-label="Διάγραμμα του δυναμικού V σε σχέση με την απόσταση r: πάντα αρνητικό, πλησιάζει το μηδέν όσο μεγαλώνει το r">
      <line x1={X0} y1={Y0} x2="625" y2={Y0} stroke="#2c2825" />
      <line x1={X0} y1="20" x2={X0} y2="230" stroke="#2c2825" />
      <text x="618" y={Y0 - 8} fontSize="14" fill="#2c2825">r</text>
      <text x={X0 - 8} y="26" textAnchor="end" fontSize="14" fill="#2c2825">V</text>
      <text x={X0 - 8} y={Y0 + 5} textAnchor="end" fontSize="13" fill="#2c2825">0</text>
      <polyline points={pts.join(" ")} fill="none" stroke="#6a4c93" strokeWidth="3" />
      {marks.map((m) => (
        <g key={m.r}>
          <line x1={X0 + m.r * sx} y1={Y0} x2={X0 + m.r * sx} y2={vy(m.r)} stroke="#9aa7b8" strokeDasharray="3 4" />
          <circle cx={X0 + m.r * sx} cy={vy(m.r)} r="5" fill="#6a4c93" />
          <text x={X0 + m.r * sx} y={Y0 - 8} textAnchor="middle" fontSize="13" fill="#2c2825">{m.r === 1 ? "R" : `${m.r}R`}</text>
          <text x={X0 + m.r * sx + 8} y={vy(m.r) + 18} fontSize="13" fill="#6a4c93">{m.t}</text>
        </g>
      ))}
      <text x="420" y="200" fontSize="14" fill="#6a4c93">V = −GM/r</text>
      <text x="420" y="220" fontSize="13" fill="#5c534c">πάντα &lt; 0 · μεγαλώνει προς το 0</text>
    </svg>
  );
}

/** Τρεις μάζες σε τρίγωνο και σημείο Α: δυναμικό = άθροισμα αριθμών. */
function TriangleFigure() {
  const A = { x: 320, y: 128 };
  const M = [
    { x: 320, y: 25, t: "m₁", r: "r₁" },
    { x: 200, y: 215, t: "m₂", r: "r₂" },
    { x: 440, y: 215, t: "m₃", r: "r₃" },
  ];
  return (
    <svg viewBox="0 0 640 250" className="mt-4 w-full max-w-3xl" role="img" aria-label="Τρεις μάζες στις κορυφές τριγώνου και ένα σημείο Α· οι αποστάσεις r1, r2, r3 βρίσκονται με γεωμετρία">
      <polygon points={M.map((m) => `${m.x},${m.y}`).join(" ")} fill="none" stroke="#c9b9a6" strokeWidth="2" />
      {M.map((m, i) => (
        <g key={i}>
          <line x1={A.x} y1={A.y} x2={m.x} y2={m.y} stroke="#6a4c93" strokeDasharray="4 4" />
          <text x={(A.x + m.x) / 2 + (i === 0 ? 10 : i === 1 ? -14 : 14)} y={(A.y + m.y) / 2 + (i === 0 ? 0 : -6)} textAnchor="middle" fontSize="13" fill="#6a4c93">{m.r}</text>
          <circle cx={m.x} cy={m.y} r="13" fill="#3a7bd5" />
          <text x={m.x} y={m.y + 5} textAnchor="middle" fontSize="12" fontWeight="600" fill="#ffffff">{m.t}</text>
        </g>
      ))}
      <circle cx={A.x} cy={A.y} r="5" fill="#d9342b" />
      <text x={A.x + 10} y={A.y + 20} fontSize="14" fontWeight="600" fill="#d9342b">Α</text>
      <text x="470" y="80" fontSize="14" fill="#1c2433">V<tspan fontSize="10" dy="4">Α</tspan><tspan dy="-4"> = V₁ + V₂ + V₃</tspan></text>
      <text x="470" y="102" fontSize="13" fill="#5c534c">αριθμοί, όχι βελάκια</text>
    </svg>
  );
}

/** Διπλό αστέρι: m_Α = 4m_Β γύρω από το κοινό κέντρο μάζας Κ. */
function BinaryFigure() {
  const K = { x: 250, y: 120 }, rA = 25, rB = 100;
  const Sub = ({ a, b }: { a: string; b: string }) => (
    <>
      {a}
      <tspan fontSize="10" dy="4">{b}</tspan>
      <tspan dy="-4"> </tspan>
    </>
  );
  return (
    <svg viewBox="0 0 640 240" className="mt-4 w-full max-w-3xl" role="img" aria-label="Δύο αστέρια με μάζες 4m και m περιστρέφονται γύρω από το κοινό κέντρο μάζας Κ, που είναι πιο κοντά στο βαρύ αστέρι">
      <circle cx={K.x} cy={K.y} r={rA} fill="none" stroke="#c9822f" strokeDasharray="5 5" />
      <circle cx={K.x} cy={K.y} r={rB} fill="none" stroke="#1f6fd1" strokeDasharray="5 5" />
      <line x1={K.x - rA} y1={K.y} x2={K.x + rB} y2={K.y} stroke="#857261" />
      <circle cx={K.x - rA} cy={K.y} r="17" fill="#f4b740" />
      <text x={K.x - rA} y={K.y + 5} textAnchor="middle" fontSize="13" fontWeight="600" fill="#5f4630">Α</text>
      <circle cx={K.x} cy={K.y} r="4" fill="#2c2825" />
      <text x={K.x + 4} y={K.y - 10} fontSize="13" fill="#2c2825">Κ</text>
      <circle cx={K.x + rB} cy={K.y} r="9" fill="#3a7bd5" />
      <text x={K.x + rB + 16} y={K.y + 5} fontSize="13" fontWeight="600" fill="#1f6fd1">Β</text>
      <text x={K.x - 10} y={K.y + 36} textAnchor="middle" fontSize="12" fill="#c9822f">d/5</text>
      <text x={K.x + 55} y={K.y + 20} textAnchor="middle" fontSize="12" fill="#1f6fd1">4d/5</text>
      <text x="420" y="60" fontSize="14" fill="#1c2433"><Sub a="m" b="Α" />= 4·<Sub a="m" b="Β" /></text>
      <text x="420" y="84" fontSize="13" fill="#5c534c">ίδια ω, ίδια T</text>
      <text x="420" y="108" fontSize="13" fill="#5c534c"><Sub a="m" b="Α" />·<Sub a="r" b="Α" />= <Sub a="m" b="Β" />·<Sub a="r" b="Β" /></text>
      <text x="420" y="132" fontSize="13" fill="#5c534c"><Sub a="r" b="Α" />+ <Sub a="r" b="Β" />= d</text>
    </svg>
  );
}

/** Τρία ίσα αστέρια σε ισόπλευρο τρίγωνο πάνω σε κύκλο. */
function ThreeStarsFigure() {
  const C = { x: 220, y: 125 }, R = 95;
  const pts = [-90, 30, 150].map((a) => ({ x: C.x + R * Math.cos((a * Math.PI) / 180), y: C.y + R * Math.sin((a * Math.PI) / 180) }));
  const A = pts[0];
  const toward = (p: { x: number; y: number }, len: number) => {
    const dx = p.x - A.x, dy = p.y - A.y, n = Math.hypot(dx, dy);
    return { x: A.x + (dx / n) * len, y: A.y + (dy / n) * len };
  };
  const f1 = toward(pts[1], 60), f2 = toward(pts[2], 60);
  return (
    <svg viewBox="0 0 640 250" className="mt-4 w-full max-w-3xl" role="img" aria-label="Τρία ίσα αστέρια σε ισόπλευρο τρίγωνο πλευράς L πάνω σε κύκλο· η συνισταμένη των δύο έλξεων δείχνει προς το κέντρο">
      <defs>
        <marker id="vn-arr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="#d9342b" />
        </marker>
      </defs>
      <circle cx={C.x} cy={C.y} r={R} fill="none" stroke="#9aa7b8" strokeDasharray="5 5" />
      <polygon points={pts.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="#c9b9a6" strokeWidth="2" />
      <line x1={C.x} y1={C.y} x2={pts[1].x} y2={pts[1].y} stroke="#6a4c93" strokeDasharray="3 4" />
      <text x={(C.x + pts[1].x) / 2 + 4} y={(C.y + pts[1].y) / 2 - 6} fontSize="13" fill="#6a4c93">R = L/√3</text>
      <circle cx={C.x} cy={C.y} r="4" fill="#2c2825" />
      <line x1={A.x} y1={A.y} x2={f1.x} y2={f1.y} stroke="#d9342b" strokeWidth="2.5" markerEnd="url(#vn-arr2)" />
      <line x1={A.x} y1={A.y} x2={f2.x} y2={f2.y} stroke="#d9342b" strokeWidth="2.5" markerEnd="url(#vn-arr2)" />
      <line x1={A.x} y1={A.y} x2={A.x} y2={A.y + 104} stroke="#1f8a70" strokeWidth="3" markerEnd="url(#vn-arr2)" />
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="11" fill="#f4b740" />
          <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="11" fontWeight="600" fill="#5f4630">m</text>
        </g>
      ))}
      <text x={(pts[1].x + pts[2].x) / 2} y={pts[1].y + 22} textAnchor="middle" fontSize="13" fill="#2c2825">L</text>
      <text x="400" y="70" fontSize="14" fill="#d9342b">F = G·m²/L² (κάθε έλξη)</text>
      <text x="400" y="94" fontSize="14" fill="#1f8a70">ΣF = √3·F, προς το κέντρο</text>
      <text x="400" y="118" fontSize="13" fill="#5c534c">γωνία ανάμεσα στις F: 60°</text>
    </svg>
  );
}

/* ---------- περιεχόμενο ---------- */

const EX_A: Example[] = [
  {
    title: "Πόσο μεγάλη είναι η έλξη Ήλιου–Γης;",
    asks: (
      <>
        M<sub>Ήλ</sub> = 2·10³⁰ kg, M<sub>Γ</sub> = 6·10²⁴ kg, r = 1,5·10¹¹ m, G = 6,67·10⁻¹¹ N·m²/kg². Βρες τη δύναμη που ασκεί ο Ήλιος στη Γη και τη
        δύναμη που ασκεί η Γη στον Ήλιο.
      </>
    ),
    steps: [
      <>Γράφω τον νόμο της παγκόσμιας έλξης: F = G·M<sub>Ήλ</sub>·M<sub>Γ</sub>/r². Η r είναι η απόσταση από κέντρο σε κέντρο.</>,
      <>Αριθμητής: 6,67·10⁻¹¹ · 2·10³⁰ · 6·10²⁴ = 80·10⁴³ = 8·10⁴⁴.</>,
      <>Παρονομαστής: r² = (1,5·10¹¹)² = 2,25·10²².</>,
      <>F = 8·10⁴⁴ / 2,25·10²² ≈ 3,6·10²² N.</>,
      <>Από τον 3ο νόμο του Newton (δράση–αντίδραση) η Γη τραβάει τον Ήλιο με F′ ίσου μέτρου και αντίθετης φοράς. Ο Ήλιος δεν «κουνιέται» αισθητά επειδή έχει τεράστια μάζα (α = F/M πολύ μικρή), όχι επειδή δέχεται μικρότερη δύναμη.</>,
    ],
    answer: <>F = F′ ≈ 3,6·10²² N, αντίθετης φοράς.</>,
  },
  {
    title: "Διπλό αστέρι: m_Α = 4·m_Β σε απόσταση d",
    asks: (
      <>
        Δύο αστέρια Α και Β με m<sub>Α</sub> = 4m<sub>Β</sub> απέχουν d (διάκεντρος) και περιστρέφονται γύρω από το κοινό κέντρο μάζας τους. Το σύστημα είναι
        μονωμένο: η μόνη δύναμη είναι η μεταξύ τους έλξη. Βρες τις ακτίνες r<sub>Α</sub>, r<sub>Β</sub> και τις ταχύτητες υ<sub>Α</sub>, υ<sub>Β</sub>.
      </>
    ),
    steps: [
      <>Πού είναι το κέντρο μάζας Κ; Σκέψου μια ράβδο με τα δύο σώματα που θες να ισορροπήσει πάνω σε μια ακίδα: η ακίδα μπαίνει <b>πιο κοντά στο βαρύ</b>. Το Κ είναι ανάμεσά τους, πιο κοντά στο Α.</>,
      <>Τα δύο αστέρια είναι πάντα απέναντι, άρα έχουν <b>ίδια περίοδο</b> T και ίδια γωνιακή ταχύτητα ω = 2π/T.</>,
      <>Η έλξη F = G·m<sub>Α</sub>m<sub>Β</sub>/d² είναι η μόνη δύναμη σε κάθε αστέρι, άρα η κεντρομόλος του: F = m<sub>Α</sub>ω²r<sub>Α</sub> = m<sub>Β</sub>ω²r<sub>Β</sub> (με υ = ωr).</>,
      <>Το ω² φεύγει: m<sub>Α</sub>r<sub>Α</sub> = m<sub>Β</sub>r<sub>Β</sub> ⇒ 4m<sub>Β</sub>r<sub>Α</sub> = m<sub>Β</sub>r<sub>Β</sub> ⇒ r<sub>Β</sub> = 4r<sub>Α</sub>.</>,
      <>r<sub>Α</sub> + r<sub>Β</sub> = d ⇒ 5r<sub>Α</sub> = d ⇒ <b>r<sub>Α</sub> = d/5</b> και <b>r<sub>Β</sub> = 4d/5</b>.</>,
      <>Για το Β: G·m<sub>Α</sub>m<sub>Β</sub>/d² = m<sub>Β</sub>υ<sub>Β</sub>²/r<sub>Β</sub> ⇒ υ<sub>Β</sub>² = G·m<sub>Α</sub>·(4d/5)/d² = 4Gm<sub>Α</sub>/(5d) = 16Gm<sub>Β</sub>/(5d) ⇒ υ<sub>Β</sub> = 4·√(Gm<sub>Β</sub>/(5d)).</>,
      <>Για το Α: G·m<sub>Α</sub>m<sub>Β</sub>/d² = m<sub>Α</sub>υ<sub>Α</sub>²/r<sub>Α</sub> ⇒ υ<sub>Α</sub>² = G·m<sub>Β</sub>·(d/5)/d² ⇒ υ<sub>Α</sub> = √(Gm<sub>Β</sub>/(5d)).</>,
      <>Έλεγχος: ίδια ω ⇒ υ<sub>Β</sub>/υ<sub>Α</sub> = r<sub>Β</sub>/r<sub>Α</sub> = 4. ✓ Το ελαφρύ αστέρι κάνει μεγάλο κύκλο και τρέχει 4 φορές πιο γρήγορα.</>,
    ],
    answer: (
      <>
        r<sub>Α</sub> = d/5, r<sub>Β</sub> = 4d/5 · υ<sub>Α</sub> = √(Gm<sub>Β</sub>/5d), υ<sub>Β</sub> = 4·√(Gm<sub>Β</sub>/5d). (Στο βίντεο η υ<sub>Β</sub> βγαίνει
        λάθος· με τον έλεγχο υ<sub>Β</sub> = 4υ<sub>Α</sub> το βλέπεις αμέσως.)
      </>
    ),
  },
  {
    title: "Τρία ίσα αστέρια σε ισόπλευρο τρίγωνο",
    asks: (
      <>
        Τρεις όμοιες σφαίρες μάζας m κινούνται ομαλά πάνω σε κύκλο, ώστε κάθε στιγμή να σχηματίζουν ισόπλευρο τρίγωνο πλευράς L. Το σύστημα είναι μονωμένο. Βρες την
        ταχύτητα περιστροφής.
      </>
    ),
    steps: [
      <>Κοιτάω τη σφαίρα Α. Δέχεται δύο έλξεις, από τη Β και τη Γ, με ίσο μέτρο F = G·m²/L² (ίσες μάζες, ίσες αποστάσεις), και γωνία 60° μεταξύ τους.</>,
      <>Συνισταμένη με τον νόμο των συνημιτόνων: ΣF = √(F² + F² + 2F·F·συν60°) = √(3F²) = √3·F. Δείχνει πάνω στη διχοτόμο, δηλαδή <b>προς το κέντρο του κύκλου</b>: είναι η κεντρομόλος.</>,
      <>Ακτίνα: στο ισόπλευρο τρίγωνο το κέντρο Κ είναι και σημείο τομής των διχοτόμων. Στο ορθογώνιο τρίγωνο ΒΚΔ (Δ μέσο της ΒΓ): ΒΔ = L/2 και γωνία 30°, άρα R = ΒΚ = (L/2)/συν30° = L/√3.</>,
      <>Κεντρομόλος: √3·G·m²/L² = m·υ²/R = m·υ²·√3/L.</>,
      <>Η m φεύγει, το √3 φεύγει, ένα L φεύγει: G·m/L = υ² ⇒ υ = √(Gm/L).</>,
    ],
    answer: <>υ = √(G·m/L), ίδια και για τις τρεις σφαίρες.</>,
  },
];

const EX_B: Example[] = [
  {
    title: "Ένταση σε ύψος h = R (η άσκηση που αρχίζει στο βίντεο)",
    asks: <>Πόση είναι η ένταση του βαρυτικού πεδίου σε σημείο Α που απέχει από την επιφάνεια της Γης όσο η ακτίνα της; Δίνεται g₀ = 10 m/s².</>,
    steps: [
      <>Το r μετριέται πάντα <b>από το κέντρο</b> της Γης: r = R + h = R + R = 2R.</>,
      <>Στην επιφάνεια: g₀ = GM/R². Στο Α: g = GM/(2R)² = GM/(4R²).</>,
      <>Διαιρώ κατά μέλη: g/g₀ = R²/(4R²) = 1/4. Τα G και M φεύγουν, γι' αυτό δεν χρειάζεται να τα ξέρω.</>,
      <>g = g₀/4 = 10/4 = 2,5 m/s².</>,
    ],
    answer: <>g = 2,5 m/s² (το ένα τέταρτο, όχι το μισό!). Όποιος ζυγίζει 800 N στην επιφάνεια, εκεί πάνω θα ζύγιζε μόλις 200 N.</>,
  },
  {
    title: "Πόλοι ή ισημερινός: πού είναι μεγαλύτερο το g;",
    asks: <>R<sub>πόλου</sub> = 6.357 km, R<sub>ισημερινού</sub> = 6.378 km. Θεωρώντας ότι όλη η μάζα είναι στο κέντρο, βρες τον λόγο g<sub>πόλου</sub>/g<sub>ισημερινού</sub>.</>,
    steps: [
      <>g<sub>π</sub> = GM/R<sub>π</sub>² και g<sub>ι</sub> = GM/R<sub>ι</sub>².</>,
      <>Διαιρώ κατά μέλη: g<sub>π</sub>/g<sub>ι</sub> = (R<sub>ι</sub>/R<sub>π</sub>)².</>,
      <>R<sub>ι</sub>/R<sub>π</sub> = 6.378/6.357 ≈ 1,0033 ⇒ στο τετράγωνο ≈ 1,0066.</>,
      <>Ο λόγος είναι μεγαλύτερος από 1, άρα g<sub>πόλου</sub> &gt; g<sub>ισημερινού</sub>, κατά περίπου 0,7%.</>,
      <>Οι μετρήσεις δίνουν 9,832 m/s² στους πόλους και 9,780 m/s² στον ισημερινό (≈ 0,5%). Το απλό μοντέλο βρίσκει σωστά <b>ποιο</b> είναι μεγαλύτερο· το ακριβές «πόσο» το επηρεάζουν κι άλλα πράγματα (π.χ. η περιστροφή της Γης), που δεν τα ζητάει το σχολικό.</>,
    ],
    answer: <>g<sub>π</sub>/g<sub>ι</sub> ≈ 1,0066, δηλαδή g<sub>πόλου</sub> &gt; g<sub>ισημερινού</sub>.</>,
  },
  {
    title: "Πόσο «ελαφρύτερος» είμαι στην κορυφή του Έβερεστ;",
    asks: <>Ύψος Έβερεστ h ≈ 8.850 m, R = 6.400 km, g₀ = 9,81 m/s². Πόσο είναι το g στην κορυφή;</>,
    steps: [
      <>r = R + h = 6.400 km + 8,85 km = 6.408,85 km.</>,
      <>g = g₀·(R/r)² = 9,81·(6.400/6.408,85)².</>,
      <>6.400/6.408,85 ≈ 0,99862 ⇒ στο τετράγωνο ≈ 0,99724.</>,
      <>g ≈ 9,81 · 0,99724 ≈ 9,78 m/s². Μικραίνει μόλις κατά 0,3%, επειδή τα 8,8 km είναι πολύ λίγα μπροστά στα 6.400 km.</>,
    ],
    answer: <>g ≈ 9,78 m/s²: μικρότερο, αλλά ελάχιστα.</>,
  },
  {
    title: "Μάζα ή βάρος;",
    asks: <>Ένας άνθρωπος λέει «το βάρος μου είναι 85 κιλά». Πόση είναι η μάζα του και πόσο το βάρος του στη Γη (g = 10 m/s²) και στη Σελήνη (g<sub>Σ</sub> = 1,6 m/s²);</>,
    steps: [
      <>Τα 85 kg είναι η <b>μάζα</b>: πόση ύλη έχει το σώμα. Δεν αλλάζει όπου κι αν πάει.</>,
      <>Το <b>βάρος</b> είναι η δύναμη της παγκόσμιας έλξης πάνω του: w = m·g, σε Newton.</>,
      <>Στη Γη: w = 85·10 = 850 N.</>,
      <>Στη Σελήνη: w = 85·1,6 = 136 N. Η μάζα μένει 85 kg.</>,
    ],
    answer: <>m = 85 kg παντού · w = 850 N στη Γη, 136 N στη Σελήνη.</>,
  },
];

const EX_C: Example[] = [
  {
    title: "Η ταχύτητα διαφυγής της Γης",
    asks: <>Με g₀ = 9,81 m/s² και R = 6.400 km, βρες με ποια ελάχιστη ταχύτητα πρέπει να εκτοξευτεί ένα σώμα από την επιφάνεια για να ξεφύγει από το πεδίο της Γης.</>,
    steps: [
      <>Μόνο το βάρος (συντηρητική δύναμη) ⇒ ΑΔΜΕ από την επιφάνεια (Α) μέχρι το άπειρο (Γ).</>,
      <>«Ελάχιστη» σημαίνει ότι φτάνει στο άπειρο με υ = 0. Εκεί K = 0 και U = 0.</>,
      <>½·m·υ<sub>δ</sub>² − GMm/R = 0 ⇒ η m απλοποιείται ⇒ υ<sub>δ</sub> = √(2GM/R).</>,
      <>Με GM = g₀R²: υ<sub>δ</sub> = √(2g₀R) = √(2·9,81·6,4·10⁶) = √(1,256·10⁸) ≈ 1,12·10⁴ m/s.</>,
    ],
    answer: <>υ<sub>δ</sub> ≈ 11,2 km/s, ίδια για κάθε μάζα.</>,
  },
  {
    title: "Πετάω σώμα με 8 km/s κατακόρυφα: ως πού φτάνει;",
    asks: <>g₀ = 10 m/s², R = 6.400 km. Ένα σώμα εκτοξεύεται κατακόρυφα με υ₀ = 8 km/s. Σε ποιο ύψος σταματά;</>,
    steps: [
      <>Συγκρίνω με την υ<sub>δ</sub> = √(2·10·6,4·10⁶) ≈ 11,3 km/s. Είναι 8 &lt; 11,3, άρα E &lt; 0: θα σταματήσει κάπου και θα ξαναπέσει.</>,
      <>ΑΔΜΕ από την επιφάνεια ως το ψηλότερο σημείο (υ = 0): ½υ₀² − GM/R = −GM/r (διαίρεσα με m).</>,
      <>Βάζω GM = g₀R² = 10·(6,4·10⁶)² = 4,096·10¹⁴. Και GM/R = g₀R = 6,4·10⁷.</>,
      <>½υ₀² = ½·(8·10³)² = 3,2·10⁷. Άρα 3,2·10⁷ − 6,4·10⁷ = −GM/r ⇒ GM/r = 3,2·10⁷.</>,
      <>r = 4,096·10¹⁴ / 3,2·10⁷ = 1,28·10⁷ m = 2R. Άρα h = r − R = R = 6.400 km.</>,
    ],
    answer: <>Φτάνει σε ύψος h = R = 6.400 km και ξαναπέφτει. (Με mgh θα έβρισκες μόλις 3.200 km: λάθος, γιατί το g δεν μένει σταθερό.)</>,
  },
  {
    title: "Δορυφόρος σε χαμηλή τροχιά",
    asks: <>g₀ = 9,81 m/s², R = 6.400 km. Πόση είναι η ταχύτητα και η περίοδος ενός δορυφόρου που κινείται πολύ κοντά στην επιφάνεια (h ≪ R);</>,
    steps: [
      <>Η μόνη δύναμη είναι το βάρος (έλξη της Γης) και παίζει τον ρόλο της κεντρομόλου: GMm/r² = m·υ²/r ⇒ υ = √(GM/r).</>,
      <>Σε χαμηλό ύψος r ≈ R και GM = g₀R² ⇒ υ = √(g₀R) = √(9,81·6,4·10⁶) ≈ 7.920 m/s.</>,
      <>T = 2πR/υ = 2π·6,4·10⁶ / 7.920 ≈ 5.080 s ≈ 85 λεπτά.</>,
      <>Αυτή είναι η <b>μεγαλύτερη</b> ταχύτητα που μπορεί να έχει δορυφόρος σε κυκλική τροχιά γύρω από τη Γη· πιο ψηλά χρειάζεται μικρότερη.</>,
    ],
    answer: <>υ ≈ 7,9 km/s, T ≈ 85 min.</>,
  },
  {
    title: "Ενέργειες δορυφόρου σε ύψος h = R",
    asks: <>Δορυφόρος μάζας 1.000 kg σε ύψος h = R. g₀ = 10 m/s², R = 6.400 km. Βρες K, U, E και την κεντρομόλο επιτάχυνσή του.</>,
    steps: [
      <>r = 2R = 1,28·10⁷ m και GM = g₀R² = 4,096·10¹⁴ m³/s².</>,
      <>K = ½mυ² = GMm/(2r) = 4,096·10¹⁴·1.000 / (2·1,28·10⁷) = 1,6·10¹⁰ J.</>,
      <>U = −GMm/r = −3,2·10¹⁰ J, δηλαδή U = −2K.</>,
      <>E = K + U = −1,6·10¹⁰ J, δηλαδή E = −K. Αρνητική: ο δορυφόρος είναι «δεμένος» με τη Γη.</>,
      <>α<sub>κ</sub> = g στο σημείο της τροχιάς = g₀/4 = 2,5 m/s².</>,
    ],
    answer: <>K = 1,6·10¹⁰ J · U = −3,2·10¹⁰ J · E = −1,6·10¹⁰ J · α<sub>κ</sub> = 2,5 m/s².</>,
  },
];

const CHECK_A: ThinkQuestion[] = [
  {
    prompt: "Διπλό αστέρι: το Α έχει 4 φορές τη μάζα του Β. Ποιο κάνει τον μικρότερο κύκλο γύρω από το κοινό κέντρο μάζας;",
    choices: ["Το Α (το βαρύ)", "Το Β (το ελαφρύ)", "Κάνουν ίσους κύκλους", "Το Α μένει ακίνητο"],
    correct: 0,
    explain: "Ίδια ω και ίδια δύναμη ⇒ m_Α·r_Α = m_Β·r_Β. Το βαρύ είναι πιο κοντά στο κέντρο μάζας: r_Α = d/5, r_Β = 4d/5. Ακίνητο δεν μένει, απλώς κάνει μικρό κύκλο.",
  },
  {
    prompt: "Στο διπλό αστέρι, τι είναι ίδιο και για τα δύο αστέρια;",
    choices: ["Η ταχύτητα υ", "Η ακτίνα r", "Η περίοδος T (και η ω)", "Η κεντρομόλος επιτάχυνση"],
    correct: 2,
    explain: "Είναι πάντα απέναντι, πάνω στην ίδια ευθεία με το κέντρο μάζας, άρα κάνουν τον γύρο στον ίδιο χρόνο. Ίδια είναι και η δύναμη (δράση–αντίδραση), όχι όμως η επιτάχυνση: α = F/m.",
  },
  {
    prompt: "Ο Ήλιος έλκει τη Γη με δύναμη F. Με πόση δύναμη έλκει η Γη τον Ήλιο;",
    choices: ["Πολύ μικρότερη, γιατί η Γη έχει μικρή μάζα", "Ίση σε μέτρο και αντίθετης φοράς", "Μηδέν: μόνο ο Ήλιος έλκει", "Μεγαλύτερη, γιατί η Γη κινείται"],
    correct: 1,
    explain: "Δράση–αντίδραση (3ος νόμος του Newton): F′ = −F. Ίδιο μέτρο, ίδια διεύθυνση, αντίθετη φορά. Αυτό που διαφέρει είναι το αποτέλεσμα: ο Ήλιος, με τεράστια μάζα, αποκτά ελάχιστη επιτάχυνση.",
  },
  {
    prompt: "Η απόσταση r στον τύπο F = G·m₁·m₂/r² μετριέται:",
    choices: ["Από την επιφάνεια του ενός στην επιφάνεια του άλλου", "Από το κέντρο του ενός στο κέντρο του άλλου (διάκεντρος)", "Από την επιφάνεια της Γης προς τα πάνω", "Όπως βολεύει"],
    correct: 1,
    explain: "Θεωρούμε τα σώματα σφαίρες με όλη τη μάζα στο κέντρο τους, άρα r είναι η διάκεντρος. Σε σώμα σε ύψος h πάνω από τη Γη: r = R + h.",
  },
  {
    prompt: "Ποια δύναμη παίζει τον ρόλο της κεντρομόλου στην κίνηση της Γης γύρω από τον Ήλιο;",
    choices: ["Η φυγόκεντρος", "Η έλξη του Ήλιου (παγκόσμια έλξη)", "Το βάρος της Γης προς το κέντρο της", "Καμία, η Γη κινείται από αδράνεια"],
    correct: 1,
    explain: "Είναι η μόνη δύναμη που ασκείται στη Γη, άρα είναι και η συνισταμένη· αφού η Γη κάνει (σχεδόν) κυκλική κίνηση, αυτή η συνισταμένη είναι η κεντρομόλος: GMm/r² = m·υ²/r.",
  },
];

const CHECK_B: ThinkQuestion[] = [
  {
    prompt: "Σε απόσταση r = 2R από το κέντρο της Γης, η ένταση είναι:",
    choices: ["g₀/2", "g₀/4", "2g₀", "g₀"],
    correct: 1,
    explain: "g = g₀·(R/r)² = g₀·(1/2)² = g₀/4. Η απόσταση μπαίνει στο τετράγωνο: διπλάσια απόσταση ⇒ τέσσερις φορές μικρότερη ένταση. Σε 3R: g₀/9.",
    whyWrong: { 0: "Το «μισό» είναι το πιο συχνό λάθος. Θυμήσου: η απόσταση μπαίνει στο τετράγωνο." },
  },
  {
    prompt: "Η μονάδα 1 N/kg της έντασης είναι ίδια με:",
    choices: ["1 m/s", "1 m/s²", "1 J/kg", "1 N·m"],
    correct: 1,
    explain: "g = F/m και από τον 2ο νόμο του Newton α = F/m. Άρα η ένταση σε ένα σημείο είναι η επιτάχυνση που θα αποκτήσει εκεί ένα σώμα: 1 N/kg = 1 m/s².",
  },
  {
    prompt: "Η Γη είναι πεπλατυσμένη στους πόλους. Τι ισχύει;",
    choices: ["g πόλων < g ισημερινού", "g πόλων > g ισημερινού", "Είναι ίσα, γιατί η μάζα είναι ίδια", "Δεν μπορούμε να ξέρουμε"],
    correct: 1,
    explain: "Στους πόλους είμαστε πιο κοντά στο κέντρο (μικρότερη ακτίνα), και αφού g = GM/R², εκεί το g είναι μεγαλύτερο: 9,832 m/s² έναντι 9,780 m/s².",
  },
  {
    prompt: "Ένα σώμα έχει μάζα 85 kg στη Γη. Στη Σελήνη η μάζα του είναι:",
    choices: ["85 kg", "Περίπου 14 kg", "850 N", "Μηδέν"],
    correct: 0,
    explain: "Η μάζα (ποσότητα ύλης) δεν αλλάζει. Αλλάζει το βάρος w = m·g, επειδή αλλάζει το g.",
  },
];

const CHECK_C: ThinkQuestion[] = [
  {
    prompt: "Η ταχύτητα διαφυγής από την επιφάνεια της Γης εξαρτάται από τη μάζα του σώματος;",
    choices: ["Ναι, τα βαριά θέλουν μεγαλύτερη", "Ναι, τα ελαφριά θέλουν μεγαλύτερη", "Όχι, η m απλοποιείται: υ_δ = √(2g₀R)", "Μόνο αν το σώμα είναι πολύ μεγάλο"],
    correct: 2,
    explain: "Στην ΑΔΜΕ η m υπάρχει σε κάθε όρο (½mυ² και GMm/R) και φεύγει. Η υ_δ εξαρτάται μόνο από τον πλανήτη (M και R).",
  },
  {
    prompt: "Ένα σώμα εκτοξεύεται κατακόρυφα με υ₀ μικρότερη από την υ_δ. Τι ισχύει για τη μηχανική του ενέργεια;",
    choices: ["E > 0 και ξεφεύγει", "E = 0 και ξεφεύγει οριακά", "E < 0: φτάνει σε ένα r_max και ξαναπέφτει", "E < 0 και ξεφεύγει πιο αργά"],
    correct: 2,
    explain: "Στο ψηλότερο σημείο K = 0, άρα E = U = −GMm/r_max < 0. Αφού η E διατηρείται, είναι αρνητική σε όλη τη διαδρομή. Αρνητική E σημαίνει «δεμένο» σώμα.",
  },
  {
    prompt: "Δορυφόρος σε κυκλική τροχιά έχει K = 5·10⁹ J. Πόση είναι η μηχανική του ενέργεια;",
    choices: ["+5·10⁹ J", "−5·10⁹ J", "−10·10⁹ J", "0"],
    correct: 1,
    explain: "Για κάθε δορυφόρο σε κύκλο: U = −2K, άρα E = K + U = −K = −5·10⁹ J (και U = −10·10⁹ J).",
    whyWrong: { 2: "Αυτή είναι η δυναμική ενέργεια U = −2K, όχι η ολική." },
  },
  {
    prompt: "Ένας δορυφόρος σε ύψος h = R από την επιφάνεια. Πόση είναι η κεντρομόλος επιτάχυνσή του; (g₀ = 10 m/s²)",
    choices: ["10 m/s²", "5 m/s²", "2,5 m/s²", "0, αφού δεν πέφτει"],
    correct: 2,
    explain: "Η κεντρομόλος δύναμη είναι το βάρος εκεί, m·g, άρα α_κ = g στο ύψος της τροχιάς = g₀/4 = 2,5 m/s². Ο δορυφόρος «πέφτει» συνεχώς προς τη Γη, αλλά τρέχει τόσο ώστε να μη φτάνει ποτέ.",
  },
];

const EX_V: Example[] = [
  {
    title: "Δυναμικό στην επιφάνεια και σε ύψος h = R",
    asks: <>g₀ = 10 m/s², R = 6.400 km. Βρες το δυναμικό του πεδίου της Γης στην επιφάνεια και σε ύψος h = R.</>,
    steps: [
      <>V = −GM/r, και με το «κολπάκι» GM = g₀R².</>,
      <>Στην επιφάνεια r = R: V = −g₀R²/R = −g₀R = −10·6,4·10⁶ = −6,4·10⁷ J/kg.</>,
      <>Σε ύψος h = R είναι r = 2R: V = −g₀R²/(2R) = −g₀R/2 = −3,2·10⁷ J/kg.</>,
      <>Δες τη διαφορά με την ένταση: διπλάσια απόσταση ⇒ το δυναμικό <b>μισό</b> (1/r), ενώ η ένταση <b>τέταρτο</b> (1/r²).</>,
    ],
    answer: <>V<sub>επιφ</sub> = −6,4·10⁷ J/kg · V(2R) = −3,2·10⁷ J/kg (μεγαλύτερο, πιο κοντά στο 0).</>,
  },
  {
    title: "Τρεις ίσες μάζες σε ισόπλευρο τρίγωνο: δυναμικό στο κέντρο",
    asks: <>Τρεις μάζες m = 10 kg στις κορυφές ισόπλευρου τριγώνου πλευράς α = 1 m. G = 6,67·10⁻¹¹ N·m²/kg². Βρες το δυναμικό και την ένταση στο κέντρο Κ του τριγώνου.</>,
    steps: [
      <>Γεωμετρία: η απόσταση κάθε κορυφής από το κέντρο ισόπλευρου τριγώνου είναι r = α/√3 = 1/1,732 ≈ 0,577 m.</>,
      <>Κάθε μάζα δίνει στο Κ δυναμικό V₁ = −Gm/r = −6,67·10⁻¹¹·10/0,577 ≈ −1,156·10⁻⁹ J/kg.</>,
      <>Το δυναμικό είναι μονόμετρο: απλώς προσθέτω τους τρεις αριθμούς. V<sub>Κ</sub> = 3·V₁ ≈ −3,47·10⁻⁹ J/kg.</>,
      <>Η ένταση όμως είναι διάνυσμα: τρία ίσα βελάκια σε γωνίες 120° αλληλοαναιρούνται, άρα g<sub>Κ</sub> = 0.</>,
    ],
    answer: <>V<sub>Κ</sub> ≈ −3,47·10⁻⁹ J/kg, ενώ g<sub>Κ</sub> = 0. Μηδενική ένταση δεν σημαίνει μηδενικό δυναμικό!</>,
  },
  {
    title: "Έργο του βάρους από την επιφάνεια σε ύψος R",
    asks: <>Σώμα m = 100 kg μεταφέρεται από την επιφάνεια (Α) σε ύψος h = R (Β). g₀ = 10 m/s², R = 6.400 km. Πόσο είναι το έργο του βάρους;</>,
    steps: [
      <>Τύπος: W<sub>Α→Β</sub> = m·(V<sub>Α</sub> − V<sub>Β</sub>). Ισχύει για οποιαδήποτε διαδρομή, γιατί το πεδίο είναι συντηρητικό.</>,
      <>Από το παράδειγμα πριν: V<sub>Α</sub> = −6,4·10⁷ J/kg και V<sub>Β</sub> = −3,2·10⁷ J/kg.</>,
      <>V<sub>Α</sub> − V<sub>Β</sub> = −6,4·10⁷ − (−3,2·10⁷) = −3,2·10⁷ J/kg.</>,
      <>W = 100·(−3,2·10⁷) = −3,2·10⁹ J. Αρνητικό: το βάρος αντιστέκεται όταν ανεβάζουμε το σώμα.</>,
    ],
    answer: <>W<sub>βάρους</sub> = −3,2·10⁹ J (με m·g·h θα έβρισκες −6,4·10⁹ J: λάθος για τόσο μεγάλο ύψος).</>,
  },
  {
    title: "Δυναμική ενέργεια συστήματος τριών μαζών",
    asks: <>Οι ίδιες τρεις μάζες m = 10 kg στις κορυφές ισόπλευρου τριγώνου πλευράς 1 m. Πόση είναι η δυναμική ενέργεια του συστήματος;</>,
    steps: [
      <>Γράφω έναν όρο −G·m<sub>i</sub>·m<sub>j</sub>/r<sub>ij</sub> για <b>κάθε ζευγάρι</b>: (1,2), (1,3), (2,3). Τρεις μάζες ⇒ τρία ζευγάρια.</>,
      <>Όλα τα ζευγάρια απέχουν 1 m και έχουν m·m = 100 kg², άρα κάθε όρος = −6,67·10⁻¹¹·100/1 = −6,67·10⁻⁹ J.</>,
      <>U<sub>συστ</sub> = 3·(−6,67·10⁻⁹) ≈ −2·10⁻⁸ J.</>,
      <>Σημασία: για να «διαλύσω» το σύστημα (να πάνε όλες στο άπειρο) πρέπει να δώσω +2·10⁻⁸ J.</>,
    ],
    answer: <>U<sub>συστ</sub> ≈ −2·10⁻⁸ J.</>,
  },
];

const CHECK_V: ThinkQuestion[] = [
  {
    prompt: "Απομακρυνόμαστε από τη Γη. Το δυναμικό V = −GM/r:",
    choices: ["Μικραίνει", "Μεγαλώνει και πλησιάζει το 0", "Μένει σταθερό", "Γίνεται θετικό μετά από κάποια απόσταση"],
    correct: 1,
    explain: "Το κλάσμα GM/r μικραίνει, αλλά έχει μείον μπροστά. Η απόλυτη τιμή μικραίνει, άρα η αλγεβρική τιμή μεγαλώνει (π.χ. από −6 σε −3). Θετικό δεν γίνεται ποτέ: στο άπειρο είναι 0.",
    whyWrong: { 0: "Μικραίνει η απόλυτη τιμή. Επειδή είναι αρνητικό, η τιμή του μεγαλώνει: −3 > −6." },
  },
  {
    prompt: "Δύο μάζες δημιουργούν πεδίο. Το δυναμικό σε ένα σημείο Α βρίσκεται:",
    choices: ["Με Πυθαγόρειο, όπως η ένταση", "Προσθέτοντας αλγεβρικά τα δυναμικά της κάθε μάζας", "Μόνο από τη μεγαλύτερη μάζα", "Αφαιρώντας το μικρό από το μεγάλο"],
    correct: 1,
    explain: "Το δυναμικό είναι μονόμετρο μέγεθος (αριθμός, όχι βελάκι): V_Α = −Gm₁/r₁ − Gm₂/r₂. Μόνο η ένταση θέλει διανύσματα.",
  },
  {
    prompt: "Ποιος τύπος δίνει το έργο του βάρους όταν μια μάζα m πάει από το Α στο Β;",
    choices: ["W = m·(V_Β − V_Α)", "W = m·(V_Α − V_Β)", "W = V_Α − V_Β", "W = m·g·h πάντα"],
    correct: 1,
    explain: "V_Α − V_Β = W_Α→Β/m, άρα W_Α→Β = m·(V_Α − V_Β): «αρχή μείον τέλος». Το m·g·h ισχύει μόνο κοντά στην επιφάνεια.",
  },
  {
    prompt: "Τέσσερις μάζες στις κορυφές τετραγώνου. Πόσους όρους έχει η δυναμική ενέργεια του συστήματος;",
    choices: ["4", "6", "8", "12"],
    correct: 1,
    explain: "Έναν όρο για κάθε ζευγάρι: 4 πλευρές + 2 διαγώνιοι = 6 (γενικά n·(n−1)/2). Πρόσεξε: στις διαγώνιους η απόσταση είναι α√2.",
  },
];

const FINAL: ThinkQuestion[] = [
  ...CHECK_A.slice(0, 1),
  ...CHECK_B.slice(0, 3),
  ...CHECK_V.slice(0, 3),
  ...CHECK_C,
  {
    prompt: "Ανεβάζουμε έναν δορυφόρο σε ψηλότερη κυκλική τροχιά. Η ταχύτητά του:",
    choices: ["Μεγαλώνει", "Μικραίνει", "Μένει ίδια", "Γίνεται μηδέν"],
    correct: 1,
    explain: "υ = √(GM/r): μεγαλύτερο r ⇒ μικρότερη ταχύτητα (και μεγαλύτερη περίοδος). Η πιο γρήγορη κυκλική τροχιά είναι η χαμηλή, με ≈ 7,9 km/s.",
  },
];

/* ---------- η ενότητα ---------- */

export function VideoNotes() {
  return (
    <div className="px-1 sm:px-2">
      <Note tone="info" title="Τι είναι αυτό">
        Τα βίντεο του κεφαλαίου (βαρυτική έλξη, βαρυτικό πεδίο, δυναμικό, ταχύτητα διαφυγής και δορυφόροι) γραμμένα καθαρά, με τη σειρά που τα λέει ο καθηγητής. Όπου το βίντεο
        έκανε λάθος, εδώ είναι διορθωμένο. Κάθε κομμάτι τελειώνει με λυμένα παραδείγματα και ερωτήσεις «Το κατάλαβες;».
      </Note>

      {/* ---------------- Α ---------------- */}
      <H3>Α · Η έλξη Ήλιου–Γης και ο νόμος της παγκόσμιας έλξης</H3>
      <P>
        Η Γη γυρίζει γύρω από τον Ήλιο σε τροχιά που στην πραγματικότητα είναι ελαφρώς ελλειπτική, αλλά τη θεωρούμε <b>κυκλική</b>. Για να κάνει ένα σώμα κυκλική
        κίνηση, πρέπει να του ασκούνται δυνάμεις με συνισταμένη που παίζει τον ρόλο της <b>κεντρομόλου</b>. Χωρίς δύναμη, δεν υπάρχει κεντρομόλος και δεν υπάρχει
        κύκλος.
      </P>
      <P>
        Στη Γη ασκείται <b>μία μόνο</b> δύναμη: η F με την οποία την έλκει ο Ήλιος. Από τον 3ο νόμο του Newton, η Γη έλκει τον Ήλιο με δύναμη F′ = −F: ίδιο μέτρο,
        ίδια διεύθυνση, αντίθετη φορά.
      </P>
      <SunEarthFigure />
      <P>Αυτή η F είναι η δύναμη της <b>παγκόσμιας έλξης</b>. Για δύο σώματα με μάζες m₁ και m₂:</P>
      <Formula note={<>G = 6,67·10⁻¹¹ N·m²/kg²: σταθερά, δεν εξαρτάται από καμία μάζα</>}>
        F = G·<F n="m₁·m₂" d="r²" />
      </Formula>
      <P>
        Τα σώματα τα θεωρούμε σφαίρες, με όλη τη μάζα συγκεντρωμένη στο κέντρο τους. Γι' αυτό η <b>r είναι η διάκεντρος</b>: το τμήμα που ενώνει τα δύο κέντρα.
      </P>
      <P>
        Για τη Γη γύρω από τον Ήλιο, η F είναι η μόνη δύναμη, άρα και η κεντρομόλος. Η r του νόμου είναι η ίδια με την ακτίνα της τροχιάς:
      </P>
      <Formula note="η m_Γ φεύγει, το ένα r φεύγει">
        G·<F n={<>M<sub>Ήλ</sub>·m<sub>Γ</sub></>} d="r²" /> = <F n={<>m<sub>Γ</sub>·υ²</>} d="r" /> ⇒ υ = √<F n={<>G·M<sub>Ήλ</sub></>} d="r" />
      </Formula>
      <P>Αν ξέρουμε τη μάζα του Ήλιου και την απόσταση, βρίσκουμε αμέσως την ταχύτητα της Γης. Με τον ίδιο τρόπο βρίσκουμε την ταχύτητα της Σελήνης γύρω από τη Γη.</P>
      <p className="mt-5 text-base font-semibold text-[#1c2433]">Εφαρμογές από το βίντεο: πολλά σώματα που γυρίζουν μαζί</p>
      <P>
        Η ίδια ιδέα δουλεύει όταν γυρίζουν δύο ή τρία αστέρια το ένα γύρω από το άλλο: σε κάθε σώμα, η συνισταμένη των έλξεων που δέχεται είναι η κεντρομόλος
        του. Στο διπλό αστέρι τα δύο σώματα γυρίζουν γύρω από το <b>κοινό κέντρο μάζας</b> με την <b>ίδια περίοδο</b>.
      </P>
      <BinaryFigure />
      <ThreeStarsFigure />
      {EX_A.map((ex, i) => (
        <Solved key={i} ex={ex} n={i + 1} />
      ))}
      <Checks questions={CHECK_A} />

      {/* ---------------- Β ---------------- */}
      <H3>Β · Το βαρυτικό πεδίο και η ένταση g</H3>
      <P>
        Θυμήσου τον ηλεκτρισμό: γύρω από ένα φορτίο Q ο χώρος γίνεται <b>ηλεκτροστατικό πεδίο</b>, και η ένταση σε ένα σημείο είναι η δύναμη σε ένα δοκιμαστικό
        φορτίο q διά το q. Ακριβώς το ίδιο κάνουμε εδώ: γύρω από μια μάζα M ο χώρος γίνεται <b>βαρυτικό πεδίο</b>. Όποια μάζα m βρεθεί μέσα του δέχεται δύναμη.
      </P>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="rounded-2xl border border-black/10 bg-[#fbf8f3] px-4 py-3 text-[15px]">
          <b>Ηλεκτρισμός:</b> F = k·<F n="Q·q" d="r²" />, E = <F n="F" d="q" />
        </div>
        <div className="rounded-2xl border border-black/10 bg-[#fbf8f3] px-4 py-3 text-[15px]">
          <b>Βαρύτητα:</b> F = G·<F n="M·m" d="r²" />, g = <F n="F" d="m" />
        </div>
      </div>
      <P>Αντικαθιστώ την F στον ορισμό της έντασης και η m (το «δοκιμαστικό» σώμα) φεύγει:</P>
      <Formula note="ανάλογη της M που φτιάχνει το πεδίο, αντιστρόφως ανάλογη του r²">
        g = <F n="F" d="m" /> = G·<F n="M" d="r²" />
      </Formula>
      <P>
        <b>Μονάδα:</b> 1 N/kg. Γιατί είναι ίδια με 1 m/s²; Αν η μόνη δύναμη στο σώμα είναι η F, ο 2ος νόμος του Newton δίνει α = F/m, ακριβώς όπως g = F/m. Άρα η
        ένταση σε ένα σημείο είναι η <b>επιτάχυνση</b> που αποκτά εκεί ένα σώμα. Γι' αυτό τη λέμε και «επιτάχυνση της βαρύτητας».
      </P>

      <p className="mt-5 text-base font-semibold text-[#1c2433]">Από τι εξαρτάται το g πάνω στη Γη</p>
      <P>
        <b>1. Το γεωγραφικό πλάτος.</b> Η Γη δεν είναι τέλεια σφαίρα: είναι πεπλατυσμένη στους πόλους, άρα R<sub>πόλου</sub> &lt; R<sub>ισημερινού</sub>. Γράφω το g
        και στα δύο σημεία και διαιρώ κατά μέλη (το GM φεύγει):
      </P>
      <Formula note="> 1, άρα g πόλου > g ισημερινού">
        <F n={<>g<sub>πόλου</sub></>} d={<>g<sub>ισημερινού</sub></>} /> = (<F n={<>R<sub>ισημερινού</sub></>} d={<>R<sub>πόλου</sub></>} />)²
      </Formula>
      <P>
        <b>2. Το υψόμετρο.</b> Στην κορυφή του Έβερεστ (≈ 8,8 km) είμαστε 8,8 km πιο μακριά από το κέντρο, άρα το g είναι λίγο μικρότερο. Από το διάστημα δεν θα
        έβλεπες «καρούμπαλο»: 8,8 km δίπλα στα 6.400 km της ακτίνας είναι σχεδόν τίποτα. Γενικά, για σώμα σε ύψος h:
      </P>
      <FlatEarthFigure />
      <Formula note="το r πάντα από το κέντρο της Γης">
        r = R + h ⇒ g = G·<F n="M" d="(R + h)²" />
      </Formula>
      <P>
        Οι διαφορές πάνω στη Γη είναι μικρές: στους πόλους περίπου 9,832 m/s², στο Σικάγο 9,803 m/s², στον ισημερινό 9,780 m/s². Στις ασκήσεις παίρνουμε συνήθως
        g₀ = 10 m/s² (ή 9,81).
      </P>

      <p className="mt-5 text-base font-semibold text-[#1c2433]">Βάρος δεν σημαίνει μάζα</p>
      <P>
        Η δύναμη της παγκόσμιας έλξης που δέχεται ένα σώμα από τη Γη είναι αυτό που στην καθημερινή γλώσσα λέμε <b>βάρος</b>: w = m·g, σε Newton. Η φράση «το βάρος
        μου είναι 85 κιλά» είναι λάθος: τα 85 kg είναι η <b>μάζα</b>, η ποσότητα της ύλης. Με g = 10 m/s² το βάρος είναι 850 N. Και από w = m·g = GMm/r² βγαίνει
        ξανά g = GM/r².
      </P>

      <p className="mt-5 text-base font-semibold text-[#1c2433]">Το διάγραμμα g–r (έξω από τη Γη)</p>
      <P>
        Στην επιφάνεια (r = R) το g είναι g₀. Σε r = 2R: g = GM/(2R)² = GM/(4R²), και διαιρώντας με g₀ = GM/R² βρίσκω g = g₀/4. Σε r = 3R: g₀/9. Η καμπύλη πέφτει
        σαν 1/r².
      </P>
      <GraphGr />
      <Note tone="warn" title="Διόρθωση του βίντεο">
        Στο βίντεο ακούγεται «εδώ είναι το μισό» για το r = 2R. Σωστό είναι το <b>ένα τέταρτο</b> (g₀/4), όπως βγαίνει και από τον υπολογισμό που κάνει αμέσως μετά.
      </Note>
      {EX_B.map((ex, i) => (
        <Solved key={i} ex={ex} n={EX_A.length + i + 1} />
      ))}
      <Checks questions={CHECK_B} />

      {/* ---------------- Γ: δυναμικό ---------------- */}
      <H3>Γ · Το βαρυτικό δυναμικό</H3>
      <P>
        Το δυναμικό του πεδίου της Γης σε απόσταση r από το κέντρο της είναι V = −GM/r (για r ≥ R). Στην επιφάνεια V = −GM/R. Τι γίνεται όσο απομακρυνόμαστε; Εδώ
        θέλει λίγη προσοχή: το κλάσμα GM/r <b>μικραίνει</b>, αλλά επειδή έχει <b>μείον</b> μπροστά, το δυναμικό <b>μεγαλώνει</b>. Η απόλυτη τιμή του μικραίνει, η
        αλγεβρική του τιμή μεγαλώνει και πλησιάζει το 0.
      </P>
      <P>
        Αν δεις το GM σαν σταθερά, ο τύπος λέει ότι το δυναμικό είναι <b>αντιστρόφως ανάλογο</b> της απόστασης, άρα περιμένουμε <b>υπερβολή</b>. Το δυναμικό του
        βαρυτικού πεδίου είναι <b>πάντα αρνητικό</b>.
      </P>
      <GraphVr />

      <p className="mt-5 text-base font-semibold text-[#1c2433]">Δυναμικό από πολλές μάζες</p>
      <P>
        Αν το πεδίο το φτιάχνουν δύο μάζες m₁ και m₂, τότε και οι δύο φτιάχνουν δυναμικό στο σημείο Α. Το δυναμικό είναι <b>μονόμετρο</b> μέγεθος, οπότε απλώς
        προσθέτω (χωρίς διανύσματα, χωρίς γωνίες). Οι αποστάσεις r₁, r₂ μετριούνται από το <b>κέντρο</b> κάθε σφαίρας:
      </P>
      <Formula note="με τον ίδιο τρόπο για 3 ή 4 μάζες">
        V<sub>Α</sub> = −G·<F n="m₁" d="r₁" /> − G·<F n="m₂" d="r₂" /> − G·<F n="m₃" d="r₃" />
      </Formula>
      <P>
        «Αγαπημένες ασκήσεις» του κεφαλαίου: τρεις μάζες σε τρίγωνο (ισόπλευρο, ισοσκελές ή ορθογώνιο) ή τέσσερις σε τετράγωνο ή ορθογώνιο. Η δουλειά σου: με{" "}
        <b>γεωμετρία</b> βρίσκεις τις αποστάσεις r₁, r₂, r₃, βρίσκεις το δυναμικό που αφήνει στο Α κάθε μάζα, και προσθέτεις τους αριθμούς. Όλοι είναι αρνητικοί.
      </P>
      <TriangleFigure />

      <p className="mt-5 text-base font-semibold text-[#1c2433]">Διαφορά δυναμικού και έργο</p>
      <P>
        Όπως στο ηλεκτροστατικό πεδίο, ορίζω τη <b>διαφορά δυναμικού</b> ανάμεσα σε δύο σημεία Α και Β: V<sub>Α</sub> − V<sub>Β</sub>. Γιατί ισούται με το έργο από
        το Α στο Β ανά kg; Ξεκινώ από τον ορισμό του δυναμικού (έργο ως το άπειρο, ανά kg):
      </P>
      <ol className="mt-3 space-y-2 text-[15px] leading-7 text-[#3d3530]">
        <li>
          <b>1.</b> V<sub>Α</sub> − V<sub>Β</sub> = <F n={<>W<sub>Α→∞</sub> − W<sub>Β→∞</sub></>} d="m" />
        </li>
        <li>
          <b>2.</b> Αν πάω ανάποδα, από το άπειρο στο Β, το έργο αλλάζει πρόσημο: −W<sub>Β→∞</sub> = +W<sub>∞→Β</sub>. Άρα V<sub>Α</sub> − V<sub>Β</sub> ={" "}
          <F n={<>W<sub>Α→∞</sub> + W<sub>∞→Β</sub></>} d="m" />
        </li>
        <li>
          <b>3.</b> Δηλαδή πάω από το Α στο άπειρο και από εκεί στο Β. Το πεδίο είναι <b>συντηρητικό</b>: το έργο δεν εξαρτάται από τη διαδρομή, μόνο από την
          αρχή και το τέλος. Άρα είναι ίδιο με το έργο από το Α κατευθείαν στο Β.
        </li>
      </ol>
      <Formula note="«αρχή μείον τέλος» · θα το χρειαστείς πάρα πολύ στις ασκήσεις">
        V<sub>Α</sub> − V<sub>Β</sub> = <F n={<>W<sub>Α→Β</sub></>} d="m" /> ⇒ W<sub>Α→Β</sub> = m·(V<sub>Α</sub> − V<sub>Β</sub>)
      </Formula>

      <p className="mt-5 text-base font-semibold text-[#1c2433]">Δυναμική ενέργεια συστήματος μαζών</p>
      <P>
        Τρεις μάζες m₁, m₂, m₃ με αποστάσεις m₁–m₂ = α, m₁–m₃ = β, m₂–m₃ = γ. Πόση είναι η δυναμική ενέργεια του <b>συστήματος</b>; Είναι το έργο που κάνει το
        πεδίο αν τις στείλουμε όλες στο άπειρο, μία μία:
      </P>
      <ol className="mt-3 space-y-2 text-[15px] leading-7 text-[#3d3530]">
        <li>
          <b>1.</b> Κρατάω ακίνητες τις m₂, m₃ και στέλνω την m₁ στο άπειρο: W₁ = m₁·(V<sub>Α</sub> − V<sub>∞</sub>) = m₁·V<sub>Α</sub>, αφού V<sub>∞</sub> = 0. Το
          V<sub>Α</sub> είναι το δυναμικό των m₂ και m₃ στη θέση της m₁: W₁ = −Gm₁m₂/α − Gm₁m₃/β.
        </li>
        <li>
          <b>2.</b> Μετά στέλνω τη m₂ στο άπειρο. Τώρα μένει μόνο η m₃: W₂ = −Gm₂m₃/γ.
        </li>
        <li>
          <b>3.</b> Η m₃ μένει μόνη της, δεν υπάρχει άλλο έργο. Αθροίζω:
        </li>
      </ol>
      <Formula note="ένας όρος για κάθε ζευγάρι μαζών">
        U<sub>συστ</sub> = −G·(<F n="m₁m₂" d="α" /> + <F n="m₁m₃" d="β" /> + <F n="m₂m₃" d="γ" />)
      </Formula>
      <Note tone="info" title="Το βίντεο κόβεται εδώ">
        Η απομαγνητοφώνηση σταματά στο πρώτο βήμα της απόδειξης. Τα βήματα 2–3 και ο τελικός τύπος είναι συμπληρωμένα, όπως τα δίνει το σχολικό βιβλίο.
      </Note>
      {EX_V.map((ex, i) => (
        <Solved key={i} ex={ex} n={EX_A.length + EX_B.length + i + 1} />
      ))}
      <Checks questions={CHECK_V} />

      {/* ---------------- Δ ---------------- */}
      <H3>Δ · Ταχύτητα διαφυγής</H3>
      <P>
        Πετάω ένα σώμα κατακόρυφα προς τα πάνω με ταχύτητα υ₀. Συνήθως ανεβαίνει επιβραδυνόμενο, σταματά σε ένα μέγιστο ύψος και ξαναπέφτει. Ψάχνω την
        <b> ελάχιστη</b> υ₀ με την οποία το σώμα ξεφεύγει από το πεδίο της Γης.
      </P>
      <P>
        Πολύ μακριά (θεωρητικά στο άπειρο) η έλξη μηδενίζεται. Εκεί βάζουμε τη <b>μηδενική δυναμική ενέργεια</b>. Επειδή η Γη είναι σφαίρα και δουλεύουμε σε τρεις
        διαστάσεις, δεν μιλάμε πια για «επίπεδο» μηδενικής δυναμικής ενέργειας αλλά για <b>σφαιρικό φλοιό</b> στο άπειρο.
      </P>
      <P>
        Στο σώμα ασκείται μόνο το βάρος, που είναι συντηρητική δύναμη, άρα ισχύει η <b>ΑΔΜΕ</b> από την επιφάνεια (Α) ως το άπειρο (Γ). «Ελάχιστη» σημαίνει ότι
        φτάνει στο άπειρο με μηδενική ταχύτητα, άρα K<sub>Γ</sub> = 0 και U<sub>Γ</sub> = 0:
      </P>
      <Formula note="η m φεύγει: η υ_δ δεν εξαρτάται από τη μάζα του σώματος">
        ½·m·υ<sub>δ</sub>² − G·<F n="M·m" d="R" /> = 0 ⇒ υ<sub>δ</sub> = √<F n="2GM" d="R" />
      </Formula>
      <P>
        Το «κολπάκι»: στην επιφάνεια g₀ = GM/R², άρα <b>GM = g₀·R²</b>. Τότε υ<sub>δ</sub> = √(2g₀R). Με g₀ = 9,81 m/s² και R = 6.400 km βγαίνει{" "}
        <b>υ<sub>δ</sub> ≈ 11,2 km/s</b>. Όσο μεγαλύτερη είναι η αρχική ταχύτητα από την υ<sub>δ</sub>, τόσο μεγαλύτερη ταχύτητα θα έχει το σώμα όταν βγει από το
        πεδίο.
      </P>

      <p className="mt-5 text-base font-semibold text-[#1c2433]">Το πρόσημο της μηχανικής ενέργειας: τρεις περιπτώσεις</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[520px] border-separate border-spacing-0 text-[15px]">
          <thead>
            <tr className="bg-[#fbf8f3]">
              <th className="border-b border-black/10 px-3 py-2 text-left">Αρχική ταχύτητα</th>
              <th className="border-b border-black/10 px-3 py-2 text-left">Μηχανική ενέργεια</th>
              <th className="border-b border-black/10 px-3 py-2 text-left">Τι κάνει το σώμα</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border-b border-black/5 px-3 py-2">υ₀ = υ<sub>δ</sub></td>
              <td className="border-b border-black/5 px-3 py-2 font-semibold text-[#c9822f]">E = 0</td>
              <td className="border-b border-black/5 px-3 py-2">Φτάνει στο άπειρο με υ = 0 (διαφεύγει οριακά)</td>
            </tr>
            <tr>
              <td className="border-b border-black/5 px-3 py-2">υ₀ &gt; υ<sub>δ</sub></td>
              <td className="border-b border-black/5 px-3 py-2 font-semibold text-[#1f8a70]">E &gt; 0</td>
              <td className="border-b border-black/5 px-3 py-2">Φτάνει στο άπειρο με υ ≠ 0: E = ½mυ<sub>∞</sub>² &gt; 0</td>
            </tr>
            <tr>
              <td className="px-3 py-2">υ₀ &lt; υ<sub>δ</sub></td>
              <td className="px-3 py-2 font-semibold text-[#d9342b]">E &lt; 0</td>
              <td className="px-3 py-2">Σταματά στο r<sub>max</sub>: E = −GMm/r<sub>max</sub> &lt; 0, και ξαναπέφτει</td>
            </tr>
          </tbody>
        </table>
      </div>
      <P>
        Η μηχανική ενέργεια διατηρείται, άρα στο διάγραμμα E–r είναι <b>οριζόντια γραμμή</b> που ξεκινά από το r = R. Στην τρίτη περίπτωση η γραμμή σταματά εκεί
        όπου συναντά την καμπύλη της U: εκεί K = 0, δηλαδή το ψηλότερο σημείο r<sub>max</sub>.
      </P>
      <GraphEr />

      {/* ---------------- Δ ---------------- */}
      <H3>Ε · Δορυφόροι</H3>
      <P>
        Ένας δορυφόρος (τον θεωρούμε σφαίρα) κάνει ομαλή κυκλική κίνηση γύρω από τη Γη. Η <b>μόνη</b> δύναμη πάνω του είναι το βάρος του, δηλαδή η έλξη της Γης, με
        κατεύθυνση προς το κέντρο. Αφού είναι η μόνη, είναι και η συνισταμένη, άρα η κεντρομόλος:
      </P>
      <Formula note="m φεύγει, ένα r φεύγει">
        G·<F n="M·m" d="r²" /> = <F n="m·υ²" d="r" /> ⇒ υ = √<F n="GM" d="r" />
      </Formula>
      <P>
        Γι' αυτό λέγεται δορυφόρος: κινείται γύρω από τη Γη με μόνη δύναμη τη βαρύτητα. Σε <b>χαμηλό ύψος</b> (h ≪ R, άρα r ≈ R) και με GM = g₀R²: υ = √(g₀R) ≈{" "}
        <b>7,9 km/s</b> (≈ 8 km/s). Αυτή είναι η μεγαλύτερη ταχύτητα κυκλικής τροχιάς. Πιο ψηλά, με μεγαλύτερο r, η ταχύτητα που χρειάζεται είναι μικρότερη.
      </P>
      <P>
        Αν κάτι αλλάξει την ταχύτητά του (π.χ. σύγκρουση με ένα μικρό ουράνιο σώμα), η ισότητα «βάρος = m·υ²/r» χαλάει και ο δορυφόρος δεν μένει πια στην ίδια
        κυκλική τροχιά. Αν χάσει ταχύτητα και δεν διορθωθεί, πέφτει προς τη Γη.
      </P>

      <p className="mt-5 text-base font-semibold text-[#1c2433]">Οι ενέργειες του δορυφόρου</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <div className="rounded-2xl border border-black/10 bg-[#fbf8f3] px-4 py-3 text-[15px]">
          <b>Κινητική:</b> K = ½mυ² = <F n="GMm" d="2r" />
        </div>
        <div className="rounded-2xl border border-black/10 bg-[#fbf8f3] px-4 py-3 text-[15px]">
          <b>Δυναμική:</b> U = −<F n="GMm" d="r" />
        </div>
        <div className="rounded-2xl border border-black/10 bg-[#fbf8f3] px-4 py-3 text-[15px]">
          <b>Μηχανική:</b> E = K + U = −<F n="GMm" d="2r" />
        </div>
      </div>
      <P>
        Σύγκρινε K και U: σε απόλυτη τιμή η U είναι <b>διπλάσια</b> από την K. Αν διαιρέσω K/U = −½, άρα <b>U = −2K</b> και <b>E = K − 2K = −K</b>. Η μηχανική
        ενέργεια του δορυφόρου είναι <b>αρνητική</b>: για να τον βάλουμε σε τροχιά ξοδέψαμε ενέργεια, αλλά όχι αρκετή για να ξεφύγει. Είναι «δεμένος» με τη Γη.
      </P>

      <p className="mt-5 text-base font-semibold text-[#1c2433]">Η κεντρομόλος επιτάχυνση είναι το g της τροχιάς</p>
      <P>
        Αφού η κεντρομόλος δύναμη είναι το βάρος, τα δύο διανύσματα είναι ίσα: ίδιο μέτρο, ίδια διεύθυνση, ίδια φορά, <b>προς το κέντρο της Γης</b>. Και αφού
        F<sub>κ</sub> = m·α<sub>κ</sub> και w = m·g:
      </P>
      <Formula note="g στο ύψος της τροχιάς">
        α<sub>κ</sub> = g = G·<F n="M" d="r²" /> = <F n="υ²" d="r" />
      </Formula>
      <P>
        Αυτό να σου μείνει: <b>κάθε δορυφόρος της Γης έχει κεντρομόλο επιτάχυνση ίση με την ένταση του πεδίου στη θέση της τροχιάς του.</b> Από την ίδια ισότητα
        υ²/r = GM/r² βγαίνει πάλι υ = √(GM/r).
      </P>
      {EX_C.map((ex, i) => (
        <Solved key={i} ex={ex} n={EX_A.length + EX_B.length + EX_V.length + i + 1} />
      ))}
      <Checks questions={CHECK_C} />

      <H3>Τελικό κουίζ: όλα τα βίντεο μαζί</H3>
      <div className="mt-4 rounded-2xl border border-black/10 bg-[#fffdf9] p-4 sm:p-5">
        <Quiz questions={FINAL} />
      </div>
    </div>
  );
}
