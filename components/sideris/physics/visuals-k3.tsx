"use client";

import { useState, type ReactNode } from "react";

// Κινούμενα σχέδια για τη Φυσική του Σιδέρη, Κεφ. 3 (μάζα και βάρος).
// Μόνο CSS transitions στο transform, που σβήνουν με prefers-reduced-motion (motion-reduce:).

const fmt = (n: number, d = 2) => n.toLocaleString("el-GR", { maximumFractionDigits: d });

function Card({ title, children, tone = "orange" }: { title: string; children: ReactNode; tone?: "orange" | "blue" | "violet" }) {
  const c = {
    orange: "border-[#c96a2b]/30 bg-[#fff7ef] text-[#a2531f]",
    blue: "border-[#1d5a8c]/25 bg-[#eef5fb] text-[#1d5a8c]",
    violet: "border-[#6b3fa0]/25 bg-[#f7f2fd] text-[#55307f]",
  }[tone];
  return (
    <div className={`rounded-3xl border-2 p-4 shadow-sm sm:p-6 ${c}`}>
      <h3 className="mb-3 text-lg font-bold">🎮 {title}</h3>
      <div className="text-[#2c2825]">{children}</div>
    </div>
  );
}

const btn =
  "min-h-[44px] rounded-2xl px-4 py-2 text-base font-bold shadow-sm transition active:scale-95 disabled:opacity-40 disabled:active:scale-100";
const move = "transition-transform duration-700 ease-out motion-reduce:transition-none";

// ───────────────────────────── ο ζυγός ─────────────────────────────
const THINGS = [
  { emoji: "🍎", name: "μήλο", g: 100 },
  { emoji: "🍊", name: "πορτοκάλι", g: 170 },
  { emoji: "📱", name: "κινητό", g: 200 },
  { emoji: "🧃", name: "χυμός", g: 250 },
];
const WEIGHTS = [100, 50, 20, 10];

export function BalanceScale() {
  const [thing, setThing] = useState(0);
  const [right, setRight] = useState<number[]>([]);
  const left = THINGS[thing].g;
  const sum = right.reduce((a, b) => a + b, 0);
  const diff = sum - left;
  const angle = Math.max(-14, Math.min(14, diff * 0.12)); // θετική γωνία = κατεβαίνει το δεξί πιάτο
  const rad = (angle * Math.PI) / 180;
  const L = 130; // μισό μήκος δοκού
  const lx = 200 - L * Math.cos(rad);
  const ly = 90 - L * Math.sin(rad);
  const rx = 200 + L * Math.cos(rad);
  const ry = 90 + L * Math.sin(rad);
  const status =
    diff === 0 ? (
      <span className="font-bold text-[#24522a]">⚖️ Ισορροπία! Η μάζα του αντικειμένου είναι {left} g.</span>
    ) : diff < 0 ? (
      <span className="font-bold text-[#a2531f]">⬅️ Γέρνει αριστερά: χρειάζεσαι κι άλλα σταθμά ({sum} g δεξιά).</span>
    ) : (
      <span className="font-bold text-[#1d5a8c]">➡️ Γέρνει δεξιά: έβαλες πολλά ({sum} g). Βγάλε κάποιο.</span>
    );
  // Τα πιάτα σχεδιάζονται στην οριζόντια θέση (x0, 90) και μετακινούνται με transform, για να κινούνται ομαλά μαζί με τη δοκό.
  const pan = (x0: number, x: number, y: number, content: ReactNode) => (
    <g className={move} style={{ transform: `translate(${x - x0}px, ${y - 90}px)` }}>
      <line x1={x0} y1="90" x2={x0 - 40} y2="160" stroke="#2c2825" strokeWidth="2" />
      <line x1={x0} y1="90" x2={x0 + 40} y2="160" stroke="#2c2825" strokeWidth="2" />
      <path d={`M${x0 - 52} 160 Q${x0} 190 ${x0 + 52} 160 Z`} fill="#e2d6c2" stroke="#2c2825" strokeWidth="3" />
      {content}
    </g>
  );
  const LX = 200 - L;
  const RX = 200 + L;
  return (
    <Card title="Ο ζυγός: βρες τη μάζα συγκρίνοντας">
      <div className="mb-3 flex flex-wrap gap-2">
        {THINGS.map((t, i) => (
          <button
            key={t.name}
            type="button"
            onClick={() => (setThing(i), setRight([]))}
            className={`${btn} ${thing === i ? "bg-[#c96a2b] text-white" : "bg-white text-[#a2531f]"}`}
          >
            {t.emoji} {t.name}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 400 290" className="mx-auto block w-full max-w-lg" aria-label={`Ζυγός. Αριστερά ${THINGS[thing].name}, δεξιά σταθμά ${sum} γραμμάρια.`}>
        <rect x="160" y="262" width="80" height="16" rx="6" fill="#2c2825" />
        <rect x="193" y="90" width="14" height="175" fill="#2c2825" />
        <g className={move} style={{ transform: `rotate(${angle}deg)`, transformOrigin: "200px 90px", transformBox: "view-box" }}>
          <line x1="200" y1="88" x2="200" y2="34" stroke="#d32f2f" strokeWidth="3" />
          <line x1={200 - L} y1="90" x2={200 + L} y2="90" stroke="#2c2825" strokeWidth="10" strokeLinecap="round" />
        </g>
        <polygon points="200,72 188,94 212,94" fill="#c96a2b" />
        {pan(
          LX,
          lx,
          ly,
          <text x={LX} y={166} textAnchor="middle" fontSize="40">
            {THINGS[thing].emoji}
          </text>,
        )}
        {pan(
          RX,
          rx,
          ry,
          <g>
            {right.map((w, i) => (
              <g key={i}>
                <rect x={RX - 46 + (i % 4) * 23} y={148 - Math.floor(i / 4) * 18} width="21" height="16" rx="3" fill="#4a5568" />
                <text x={RX - 35.5 + (i % 4) * 23} y={160 - Math.floor(i / 4) * 18} textAnchor="middle" fontSize="8" fontWeight="700" fill="white">
                  {w}
                </text>
              </g>
            ))}
          </g>,
        )}
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-[#6b625b]">Βάλε σταθμά δεξιά:</span>
        {WEIGHTS.map((w) => (
          <button key={w} type="button" disabled={right.length >= 12} onClick={() => setRight((r) => [...r, w])} className={`${btn} bg-white text-[#2c2825]`}>
            + {w} g
          </button>
        ))}
        <button type="button" disabled={!right.length} onClick={() => setRight((r) => r.slice(0, -1))} className={`${btn} bg-white text-[#2c2825]`}>
          ↶ βγάλε
        </button>
      </div>
      <p className="mt-3 text-[16px] leading-7">{status}</p>
      <p className="mt-1 text-sm text-[#6b625b]">Ο ζυγός γέρνει πάντα προς το πιάτο με τη μεγαλύτερη μάζα. Όταν είναι ίσιος, οι μάζες είναι ίσες.</p>
    </Card>
  );
}

// ───────────────────────────── ταξίδι στη Σελήνη ─────────────────────────────
const PLACES = [
  { key: "gi", emoji: "🌍", name: "Γη", factor: 10, note: "Η Γη σε τραβάει δυνατά: βάρος ≈ μάζα × 10." },
  { key: "selini", emoji: "🌙", name: "Σελήνη", factor: 10 / 6, note: "Η Σελήνη είναι μικρή και τραβάει 6 φορές πιο λίγο. Γι' αυτό οι αστροναύτες χοροπηδάνε!" },
  { key: "diastima", emoji: "🛰️", name: "Μακριά στο διάστημα", factor: 0, note: "Μακριά από πλανήτες σχεδόν τίποτα δεν σε τραβάει: αιωρείσαι." },
];

export function PlanetWeight() {
  const [mass, setMass] = useState(45);
  const [p, setP] = useState(0);
  const place = PLACES[p];
  const weight = Math.round(mass * place.factor);
  const max = 80 * 10;
  const lift = p === 2 ? -28 : p === 1 ? -10 : 0;
  return (
    <Card title="Ταξίδεψε και δες τι αλλάζει" tone="blue">
      <div className="mb-4 flex flex-wrap gap-2">
        {PLACES.map((x, i) => (
          <button key={x.key} type="button" onClick={() => setP(i)} className={`${btn} ${p === i ? "bg-[#1d5a8c] text-white" : "bg-white text-[#1d5a8c]"}`}>
            {x.emoji} {x.name}
          </button>
        ))}
      </div>
      <label className="mb-4 block text-[16px] font-semibold">
        Μάζα του παιδιού: <span className="text-[#c96a2b]">{mass} kg</span>
        <input type="range" min={20} max={80} step={1} value={mass} onChange={(e) => setMass(Number(e.target.value))} className="mt-2 block w-full accent-[#c96a2b]" />
      </label>
      <div className="flex items-end gap-5">
        <div className={`text-6xl ${move}`} style={{ transform: `translateY(${lift}px)` }} aria-hidden>
          🧒
        </div>
        <div className="flex-1 space-y-3">
          <div>
            <p className="text-sm font-bold text-[#a2531f]">Μάζα (m) · kg</p>
            <div className="h-7 overflow-hidden rounded-full bg-white">
              <div className="flex h-full items-center justify-end rounded-full bg-[#c96a2b] px-3 text-sm font-bold text-white transition-all duration-500" style={{ width: `${(mass / 80) * 100}%` }}>
                {mass} kg
              </div>
            </div>
          </div>
          <div>
            <p className="text-sm font-bold text-[#1d5a8c]">Βάρος (B) · N</p>
            <div className="h-7 overflow-hidden rounded-full bg-white">
              <div
                className="flex h-full items-center justify-end rounded-full bg-[#1d5a8c] px-3 text-sm font-bold text-white transition-all duration-500"
                style={{ width: `${Math.max(weight ? 12 : 0, (weight / max) * 100)}%` }}
              >
                {weight ? `≈ ${weight} N` : ""}
              </div>
            </div>
            {!weight ? <p className="mt-1 text-sm font-bold text-[#1d5a8c]">σχεδόν 0 N</p> : null}
          </div>
        </div>
      </div>
      <p className="mt-4 text-[16px] leading-7">
        {place.emoji} <b>{place.name}:</b> {place.note}
      </p>
      <p className="mt-1 text-sm text-[#6b625b]">Πρόσεξε: η πορτοκαλί μπάρα (μάζα) δεν αλλάζει ποτέ όταν ταξιδεύεις. Αλλάζει μόνο η μπλε (βάρος).</p>
    </Card>
  );
}

// ───────────────────────────── το σπιτικό δυναμόμετρο ─────────────────────────────
const COIN_G = 5; // κάθε βαρίδι 5 g
const CM_PER_COIN = 1; // και τεντώνει 1 cm
const PX_PER_CM = 18;

export function SpringLab() {
  const [n, setN] = useState(0);
  const stretch = n * CM_PER_COIN;
  const springTop = 20;
  const springLen = 90 + stretch * PX_PER_CM;
  const zig = Array.from({ length: 11 }, (_, i) => {
    const y = springTop + 12 + (i * (springLen - 24)) / 10;
    const x = i === 0 || i === 10 ? 70 : i % 2 ? 48 : 92;
    return `${x},${y}`;
  });
  const cupY = springTop + springLen;
  // διάγραμμα: x = μάζα 0..30 g, y = επιμήκυνση 0..6 cm
  const gx = (g: number) => 40 + g * 8;
  const gy = (cm: number) => 200 - cm * 30;
  const pts = Array.from({ length: n }, (_, i) => ({ g: (i + 1) * COIN_G, cm: (i + 1) * CM_PER_COIN }));
  return (
    <Card title="Το σπιτικό δυναμόμετρο του βιβλίου" tone="violet">
      <div className="grid gap-5 md:grid-cols-[200px_1fr]">
        <svg viewBox="0 0 140 330" className="mx-auto h-80 w-auto" aria-label={`Ελατήριο με ${n} βαρίδια, επιμήκυνση ${stretch} εκατοστά.`}>
          <rect x="10" y="8" width="120" height="12" rx="4" fill="#2c2825" />
          <line x1="70" y1={springTop} x2="70" y2={springTop + 12} stroke="#6b3fa0" strokeWidth="4" />
          <polyline points={zig.join(" ")} fill="none" stroke="#6b3fa0" strokeWidth="4" strokeLinejoin="round" className="transition-all duration-500" />
          <line x1="70" y1={cupY - 12} x2="70" y2={cupY} stroke="#6b3fa0" strokeWidth="4" />
          <path d={`M44 ${cupY} L96 ${cupY} L90 ${cupY + 34} L50 ${cupY + 34} Z`} fill="#e2d6c2" stroke="#2c2825" strokeWidth="3" className="transition-all duration-500" />
          {pts.map((_, i) => (
            <ellipse key={i} cx="70" cy={cupY + 28 - i * 5} rx="15" ry="4" fill="#e2a400" stroke="#a27500" strokeWidth="1.5" />
          ))}
          {/* χάρακας */}
          <line x1="122" y1={springTop + 90} x2="122" y2={springTop + 90 + 6 * PX_PER_CM} stroke="#857a70" strokeWidth="2" />
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i}>
              <line x1="116" y1={springTop + 90 + i * PX_PER_CM} x2="128" y2={springTop + 90 + i * PX_PER_CM} stroke="#857a70" strokeWidth="2" />
              <text x="104" y={springTop + 94 + i * PX_PER_CM} fontSize="10" textAnchor="end" fill="#857a70">
                {i}
              </text>
            </g>
          ))}
          <line x1="98" y1={cupY} x2="122" y2={cupY} stroke="#d32f2f" strokeWidth="2" strokeDasharray="3 2" className="transition-all duration-500" />
        </svg>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={n >= 6} onClick={() => setN((x) => x + 1)} className={`${btn} bg-[#6b3fa0] text-white`}>
              + βαρίδι 5 g
            </button>
            <button type="button" disabled={!n} onClick={() => setN((x) => x - 1)} className={`${btn} bg-white text-[#6b3fa0]`}>
              − βγάλε
            </button>
            <button type="button" disabled={!n} onClick={() => setN(0)} className={`${btn} bg-white text-[#2c2825]`}>
              ↻ από την αρχή
            </button>
          </div>
          <p className="text-[16px] leading-7">
            Μάζα στο ποτηράκι: <b className="text-[#c96a2b]">{n * COIN_G} g</b> · Επιμήκυνση: <b className="text-[#6b3fa0]">{stretch} cm</b> · Βάρος:{" "}
            <b className="text-[#1d5a8c]">≈ {fmt(n * COIN_G * 0.01)} N</b>
          </p>
          <svg viewBox="0 0 300 235" className="w-full max-w-md" aria-label="Διάγραμμα επιμήκυνσης ως προς τη μάζα">
            {[1, 2, 3, 4, 5, 6].map((c) => (
              <line key={c} x1="40" y1={gy(c)} x2={gx(30)} y2={gy(c)} stroke="#eee7de" />
            ))}
            <line x1="40" y1="200" x2="290" y2="200" stroke="#2c2825" strokeWidth="2" />
            <line x1="40" y1="200" x2="40" y2="10" stroke="#2c2825" strokeWidth="2" />
            {[0, 5, 10, 15, 20, 25, 30].map((g) => (
              <text key={g} x={gx(g)} y="214" fontSize="10" textAnchor="middle" fill="#6b625b">
                {g}
              </text>
            ))}
            {[1, 2, 3, 4, 5, 6].map((c) => (
              <text key={c} x="32" y={gy(c) + 4} fontSize="10" textAnchor="end" fill="#6b625b">
                {c}
              </text>
            ))}
            <text x="165" y="230" fontSize="11" fontWeight="700" textAnchor="middle" fill="#2c2825">
              μάζα (g)
            </text>
            <text x="46" y="12" fontSize="11" fontWeight="700" fill="#2c2825">
              επιμήκυνση (cm)
            </text>
            {n >= 2 ? <line x1={gx(0)} y1={gy(0)} x2={gx(n * COIN_G)} y2={gy(n * CM_PER_COIN)} stroke="#1d5a8c" strokeWidth="3" /> : null}
            {pts.map((p) => (
              <circle key={p.g} cx={gx(p.g)} cy={gy(p.cm)} r="5" fill="#c96a2b" className="sx-pop" />
            ))}
          </svg>
          <p className="text-sm text-[#6b625b]">
            {n < 2
              ? "Βάλε τουλάχιστον 2 βαρίδια για να δεις τη γραμμή."
              : "Τα σημεία πέφτουν πάνω σε ευθεία που ξεκινά από το 0: η μάζα και η επιμήκυνση είναι ανάλογα ποσά."}
          </p>
        </div>
      </div>
    </Card>
  );
}
