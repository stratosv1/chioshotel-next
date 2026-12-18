"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { StudyMark } from "@/components/mixalis/study/StudyMark";
import imgIsorropia from "./gavriil/isorropia.jpg";
import imgKatheti from "./gavriil/katheti.jpg";
import imgParallili from "./gavriil/parallili.jpg";

/**
 * Συγκεντρωτικές καρτέλες (Κ. Γαβριήλ, S.T.E.A.M. Education) για την κίνηση
 * φορτίου σε ομογενές πεδίο: ισορροπία, παράλληλη και κάθετη είσοδος.
 * Κάθε καρτέλα: η εικόνα, ένα ζωντανό σχέδιο, «Τι να προσέξεις» και quiz.
 */

const INK = "#1c2433";
const MUTED = "#5b6577";
const GREEN = "#1f9d55";
const RED = "#d9342b";
const DARKRED = "#9b1c1c";
const BLUE = "#1f6fd1";
const ORANGE = "#e08a1e";

const fmt = (v: number, d = 2) => (Number.isFinite(v) ? v.toLocaleString("el-GR", { maximumFractionDigits: d }) : "—");

/* ---------------- animation clock ---------------- */

/** Seconds since the last reset; ticks only while playing and on screen. */
function useSimClock(playing: boolean, resetKey: string) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useRef(true);
  const [t, setT] = useState(0);

  useEffect(() => setT(0), [resetKey]);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (visible.current) setT((x) => x + dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  return { ref, t, restart: () => setT(0) };
}

function Arrow({ x1, y1, x2, y2, color, width = 3.5, label, lx = 8, ly = 0 }: { x1: number; y1: number; x2: number; y2: number; color: string; width?: number; label?: string; lx?: number; ly?: number }) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 3) return null;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const hx = x2 - ux * 10;
  const hy = y2 - uy * 10;
  return (
    <g>
      <line x1={x1} y1={y1} x2={hx} y2={hy} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${hx - uy * 6},${hy + ux * 6} ${hx + uy * 6},${hy - ux * 6}`} fill={color} />
      {label ? (
        <text x={x2 + lx} y={y2 + ly} fontSize={14} fontStyle="italic" fontWeight={700} fill={color}>
          {label}
        </text>
      ) : null}
    </g>
  );
}

function Plate({ y, sign, x1 = 20, x2 = 340, vertical = false }: { y: number; sign: "+" | "−"; x1?: number; x2?: number; vertical?: boolean }) {
  const fill = sign === "+" ? "#fde2e0" : "#dde9fb";
  const stroke = sign === "+" ? RED : BLUE;
  if (vertical) {
    return (
      <g>
        <rect x={y - 7} y={x1} width={14} height={x2 - x1} rx={4} fill={fill} stroke={stroke} strokeWidth={1.5} />
        {Array.from({ length: 5 }, (_, i) => (
          <text key={i} x={y} y={x1 + 22 + i * ((x2 - x1 - 30) / 4)} fontSize={14} fontWeight={800} fill={stroke} textAnchor="middle" dominantBaseline="middle">
            {sign}
          </text>
        ))}
      </g>
    );
  }
  return (
    <g>
      <rect x={x1} y={y - 7} width={x2 - x1} height={14} rx={4} fill={fill} stroke={stroke} strokeWidth={1.5} />
      {Array.from({ length: 7 }, (_, i) => (
        <text key={i} x={x1 + 22 + i * ((x2 - x1 - 44) / 6)} y={y + 1} fontSize={14} fontWeight={800} fill={stroke} textAnchor="middle" dominantBaseline="middle">
          {sign}
        </text>
      ))}
    </g>
  );
}

function Charge({ x, y, sign }: { x: number; y: number; sign: 1 | -1 }) {
  return (
    <g>
      <circle cx={x} cy={y} r={12} fill={sign > 0 ? "#f26b5e" : "#5b9bea"} stroke={sign > 0 ? DARKRED : "#1d4f99"} strokeWidth={1.5} />
      <text x={x} y={y + 1} fontSize={16} fontWeight={800} fill="#fff" textAnchor="middle" dominantBaseline="middle">
        {sign > 0 ? "+" : "−"}
      </text>
    </g>
  );
}

function Btn({ on, onClick, children }: { on?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-sm font-semibold transition ${on ? "border-[#2c2825] bg-[#2c2825] text-white" : "border-black/15 bg-white text-[#2c2825] hover:bg-[#f3efe8]"}`}
    >
      {children}
    </button>
  );
}

function Readout({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-black/10 bg-white px-3 py-2 text-sm leading-6 text-[#3d4452]">{children}</div>;
}

/* ---------------- 1. Ισορροπία ---------------- */

function SimIsorropia() {
  const [k, setK] = useState(1); // k = |q|E / (mg)
  const [moving, setMoving] = useState(false);
  const [playing, setPlaying] = useState(true);
  const { ref, t, restart } = useSimClock(playing, `${k}-${moving}`);

  const A = 45; // px/s² for a = g
  const v0 = moving ? 28 : 0; // px/s upward
  const a = (k - 1) * A; // upward positive
  const y0 = 140;
  let y = y0 - (v0 * t + 0.5 * a * t * t);
  const hit = y < 38 || y > 222;
  useEffect(() => {
    if (hit || t > 7) restart();
  }, [hit, t, restart]);
  y = Math.min(222, Math.max(38, y));

  const state =
    Math.abs(k - 1) < 0.001
      ? moving
        ? "ΣF = 0 και είχε ταχύτητα: συνεχίζει με σταθερή ταχύτητα (ευθύγραμμη ομαλή). Ισορροπεί, αλλά δεν είναι ακίνητο!"
        : "ΣF = 0 και ήταν ακίνητο: μένει ακίνητο."
      : k > 1
        ? `|q|E > mg: η συνισταμένη είναι προς τα πάνω, a = ${fmt(k - 1)}·g προς τα πάνω.`
        : `|q|E < mg: η συνισταμένη είναι προς τα κάτω, a = ${fmt(1 - k)}·g προς τα κάτω.`;

  return (
    <div ref={ref} className="space-y-3">
      <svg viewBox="0 0 360 260" className="w-full rounded-2xl border border-black/10 bg-[#fbfaf7]" role="img" aria-label="Φορτίο ανάμεσα σε οπλισμούς: ηλεκτρική δύναμη και βάρος">
        <Plate y={22} sign="−" />
        <Plate y={238} sign="+" />
        {[50, 95, 265, 310].map((x) => (
          <Arrow key={x} x1={x} y1={228} x2={x} y2={34} color={GREEN} width={1.4} />
        ))}
        <text x={318} y={130} fontSize={15} fontStyle="italic" fontWeight={700} fill={GREEN}>
          E
        </text>
        <Arrow x1={180} y1={y - 12} x2={180} y2={y - 12 - 55 * k} color={RED} label="Fηλ = qE" lx={10} ly={10} />
        <Arrow x1={180} y1={y + 12} x2={180} y2={y + 12 + 55} color={DARKRED} label="w = mg" lx={10} ly={-6} />
        {moving || Math.abs(k - 1) > 0.001 ? <Arrow x1={130} y1={y} x2={130} y2={y - (v0 + a * t) * 0.9} color={BLUE} width={2.5} label="υ" lx={-22} ly={4} /> : null}
        <Charge x={180} y={y} sign={1} />
      </svg>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label className="flex items-center gap-2 font-semibold text-[#2c2825]">
          qE / mg = {fmt(k)}
          <input type="range" min={0} max={2} step={0.25} value={k} onChange={(e) => setK(Number(e.target.value))} className="w-36 accent-[#c9822f]" />
        </label>
        <Btn on={moving} onClick={() => setMoving((m) => !m)}>
          {moving ? "Με αρχική ταχύτητα ↑" : "Αρχικά ακίνητο"}
        </Btn>
        <Btn onClick={() => setPlaying((p) => !p)}>{playing ? "Παύση" : "Συνέχεια"}</Btn>
        <Btn onClick={restart}>Από την αρχή</Btn>
      </div>
      <Readout>{state}</Readout>
    </div>
  );
}

/* ---------------- 2. Κάθετη είσοδος ---------------- */

function SimKatheti() {
  const [sign, setSign] = useState<1 | -1>(1);
  const [strength, setStrength] = useState(2); // 1..4
  const [playing, setPlaying] = useState(true);
  const { ref, t, restart } = useSimClock(playing, `${sign}-${strength}`);

  const X0 = 20;
  const Y0 = 130;
  const L = 240; // plate length (x from 60 to 300)
  const PX0 = 60;
  const v0 = 70; // px/s
  const a = 9 * strength; // px/s²
  const dir = sign; // +q goes down (field down) → +y in svg
  const tIn = (PX0 - X0) / v0;
  const tOut = (PX0 + L - X0) / v0;

  const pos = (tt: number) => {
    const x = X0 + v0 * tt;
    let y = Y0;
    let vy = 0;
    if (tt > tIn) {
      const ti = Math.min(tt, tOut) - tIn;
      y = Y0 + dir * 0.5 * a * ti * ti;
      vy = dir * a * ti;
      if (tt > tOut) y += vy * (tt - tOut);
    }
    return { x, y, vy };
  };

  const cur = pos(t);
  const hitPlate = cur.x >= PX0 && cur.x <= PX0 + L && (cur.y < 48 || cur.y > 212);
  const done = cur.x > 350 || cur.y < 8 || cur.y > 252 || hitPlate;
  useEffect(() => {
    if (done) {
      const id = setTimeout(restart, 900);
      return () => clearTimeout(id);
    }
  }, [done, restart]);

  const trail: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const p = pos((t * i) / 60);
    trail.push(`${p.x.toFixed(1)},${Math.min(252, Math.max(8, p.y)).toFixed(1)}`);
  }
  const inField = cur.x > PX0 && cur.x < PX0 + L;
  const tanTheta = Math.abs(cur.vy) / v0;
  const k = 0.55; // arrow scale

  return (
    <div ref={ref} className="space-y-3">
      <svg viewBox="0 0 360 260" className="w-full rounded-2xl border border-black/10 bg-[#fbfaf7]" role="img" aria-label="Φορτίο που μπαίνει κάθετα στις δυναμικές γραμμές και κάνει παραβολή">
        <Plate y={40} sign="+" x1={PX0} x2={PX0 + L} />
        <Plate y={220} sign="−" x1={PX0} x2={PX0 + L} />
        {[90, 150, 210, 270].map((x) => (
          <Arrow key={x} x1={x} y1={50} x2={x} y2={210} color={GREEN} width={1.4} />
        ))}
        <text x={276} y={118} fontSize={15} fontStyle="italic" fontWeight={700} fill={GREEN}>
          E
        </text>
        <line x1={PX0 + L} y1={20} x2={PX0 + L} y2={240} stroke={MUTED} strokeDasharray="3 4" strokeWidth={1} />
        <text x={PX0 + L / 2} y={256} fontSize={11} fill={MUTED} textAnchor="middle">
          μήκος οπλισμών L · έξω από τους οπλισμούς δεν υπάρχει πεδίο
        </text>
        <polyline points={trail.join(" ")} fill="none" stroke={ORANGE} strokeWidth={2.2} strokeDasharray="6 5" />
        {!done ? (
          <g>
            <Arrow x1={cur.x} y1={cur.y} x2={cur.x + v0 * k} y2={cur.y} color={BLUE} width={2.5} label="υx" lx={4} ly={-4} />
            {Math.abs(cur.vy) > 2 ? <Arrow x1={cur.x} y1={cur.y} x2={cur.x} y2={cur.y + cur.vy * k} color={BLUE} width={2.5} label="υy" lx={-30} ly={dir > 0 ? 4 : 12} /> : null}
            {Math.abs(cur.vy) > 2 ? <Arrow x1={cur.x} y1={cur.y} x2={cur.x + v0 * k} y2={cur.y + cur.vy * k} color="#123d7a" width={1.6} label="υ" lx={4} ly={4} /> : null}
            {inField ? <Arrow x1={cur.x} y1={cur.y + dir * 14} x2={cur.x} y2={cur.y + dir * 44} color={RED} width={2.5} label="F" lx={-18} ly={0} /> : null}
            <Charge x={cur.x} y={cur.y} sign={sign} />
          </g>
        ) : null}
      </svg>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Btn on={sign > 0} onClick={() => setSign(1)}>
          q &gt; 0
        </Btn>
        <Btn on={sign < 0} onClick={() => setSign(-1)}>
          q &lt; 0
        </Btn>
        <label className="flex items-center gap-2 font-semibold text-[#2c2825]">
          Ένταση E
          <input type="range" min={1} max={4} step={1} value={strength} onChange={(e) => setStrength(Number(e.target.value))} className="w-28 accent-[#c9822f]" />
        </label>
        <Btn onClick={() => setPlaying((p) => !p)}>{playing ? "Παύση" : "Συνέχεια"}</Btn>
        <Btn onClick={restart}>Από την αρχή</Btn>
      </div>
      <Readout>
        {hitPlate ? (
          <>Με τόσο μεγάλη E το σωματίδιο <b>χτυπά τον οπλισμό</b> πριν βγει. Χαμήλωσε την ένταση.</>
        ) : cur.x < PX0 ? (
          <>Πριν τους οπλισμούς: καμία δύναμη, ευθύγραμμη ομαλή με υ₀.</>
        ) : inField ? (
          <>
            Μέσα στο πεδίο: υx = υ₀ <b>σταθερή</b>, υy = a·t <b>μεγαλώνει</b>. Γι' αυτό η τροχιά λυγίζει σε παραβολή. Τώρα εφθ = υy/υx ≈ {fmt(tanTheta)}.
          </>
        ) : (
          <>
            Βγήκε: εφθ = υy/υx ≈ {fmt(tanTheta)} (= aL/υ₀²). Από εδώ και πέρα δεν υπάρχει πεδίο, άρα πάει <b>ευθεία</b> με σταθερή ταχύτητα.
          </>
        )}
      </Readout>
    </div>
  );
}

/* ---------------- 3. Παράλληλη κίνηση ---------------- */

function SimParallili() {
  const [sign, setSign] = useState<1 | -1>(1);
  const [playing, setPlaying] = useState(true);
  const { ref, t, restart } = useSimClock(playing, `${sign}`);

  const X0 = 52;
  const v0 = 75;
  const a = sign * 30;
  const x = X0 + v0 * t + 0.5 * a * t * t;
  const v = v0 + a * t;
  const xStop = X0 + (v0 * v0) / (2 * 30);
  const done = x > 330 || x < 40;
  useEffect(() => {
    if (done) {
      const id = setTimeout(restart, 700);
      return () => clearTimeout(id);
    }
  }, [done, restart]);
  const cx = Math.min(330, Math.max(40, x));

  let msg: ReactNode;
  if (sign > 0) msg = <>Η δύναμη έχει την ίδια φορά με την ταχύτητα: <b>επιταχύνεται</b>. υ = υ₀ + a·t ≈ {fmt(v / 10, 1)} (μονάδες σχεδίου).</>;
  else if (v > 3) msg = <>Ηλεκτρόνιο (q &lt; 0): η δύναμη είναι <b>αντίθετη</b> στην E, άρα αντίθετη στην κίνηση. <b>Επιβραδύνεται</b>.</>;
  else if (v > -3) msg = <>Εδώ <b>σταματά στιγμιαία</b> (υ = 0). Η δύναμη όμως είναι ακόμα εκεί…</>;
  else msg = <>…και το σπρώχνει <b>πίσω</b>: τώρα επιταχύνεται προς τα αριστερά. Γυρίζει από εκεί που ήρθε.</>;

  return (
    <div ref={ref} className="space-y-3">
      <svg viewBox="0 0 360 220" className="w-full rounded-2xl border border-black/10 bg-[#fbfaf7]" role="img" aria-label="Φορτίο που κινείται παράλληλα στις δυναμικές γραμμές">
        <Plate y={18} sign="+" x1={20} x2={200} vertical />
        <Plate y={342} sign="−" x1={20} x2={200} vertical />
        {[45, 80, 140, 175].map((yy) => (
          <Arrow key={yy} x1={28} y1={yy} x2={332} y2={yy} color={GREEN} width={1.4} />
        ))}
        <text x={300} y={70} fontSize={15} fontStyle="italic" fontWeight={700} fill={GREEN}>
          E
        </text>
        {sign < 0 ? (
          <g>
            <line x1={xStop} y1={92} x2={xStop} y2={130} stroke={ORANGE} strokeDasharray="4 4" strokeWidth={1.5} />
            <text x={xStop} y={208} fontSize={11} fill={ORANGE} textAnchor="middle" fontWeight={700}>
              υ = 0 εδώ
            </text>
            <line x1={xStop} y1={150} x2={xStop} y2={196} stroke={ORANGE} strokeDasharray="4 4" strokeWidth={1.5} />
          </g>
        ) : null}
        {!done ? (
          <g>
            {Math.abs(v) > 3 ? <Arrow x1={cx} y1={110} x2={cx + v * 0.7} y2={110} color={BLUE} width={2.5} label="υ" lx={v > 0 ? 4 : -16} ly={-6} /> : null}
            <Arrow x1={cx + sign * 14} y1={140} x2={cx + sign * 52} y2={140} color={RED} width={2.5} label="F = qE" lx={sign > 0 ? 4 : -52} ly={18} />
            <Charge x={cx} y={125} sign={sign} />
          </g>
        ) : null}
      </svg>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Btn on={sign > 0} onClick={() => setSign(1)}>
          q &gt; 0 (π.χ. πρωτόνιο)
        </Btn>
        <Btn on={sign < 0} onClick={() => setSign(-1)}>
          q &lt; 0 (π.χ. ηλεκτρόνιο)
        </Btn>
        <Btn onClick={() => setPlaying((p) => !p)}>{playing ? "Παύση" : "Συνέχεια"}</Btn>
        <Btn onClick={restart}>Από την αρχή</Btn>
      </div>
      <Readout>{msg}</Readout>
    </div>
  );
}

/* ---------------- quiz ---------------- */

type Q = { q: string; options: string[]; correct: number; why: string };

function Quiz({ items }: { items: Q[] }) {
  const [picked, setPicked] = useState<(number | null)[]>(() => items.map(() => null));
  const score = picked.filter((p, i) => p === items[i].correct).length;
  const answered = picked.filter((p) => p !== null).length;
  return (
    <div className="space-y-4">
      {items.map((it, i) => (
        <div key={i} className="rounded-2xl border border-black/10 bg-white p-4">
          <p className="font-semibold text-[#1c2433]">
            {i + 1}. {it.q}
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {it.options.map((o, j) => {
              const chosen = picked[i] === j;
              const show = picked[i] !== null;
              const good = j === it.correct;
              const cls = !show
                ? "border-black/15 bg-white hover:bg-[#f3efe8]"
                : good
                  ? "border-[#1f9d55] bg-[#e7f6ed]"
                  : chosen
                    ? "border-[#d9342b] bg-[#fdeceb]"
                    : "border-black/10 bg-white opacity-60";
              return (
                <button
                  key={j}
                  type="button"
                  disabled={show}
                  onClick={() => setPicked((p) => p.map((x, k) => (k === i ? j : x)))}
                  className={`rounded-xl border px-3 py-2 text-left text-sm leading-6 ${cls}`}
                >
                  {o}
                </button>
              );
            })}
          </div>
          {picked[i] !== null ? (
            <p className={`mt-3 text-sm leading-6 ${picked[i] === it.correct ? "text-[#17693a]" : "text-[#9b1c1c]"}`}>
              <b>{picked[i] === it.correct ? "Σωστά! " : "Όχι ακριβώς. "}</b>
              <span className="text-[#3d4452]">{it.why}</span>
            </p>
          ) : null}
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-[#5c534c]">
        <span>
          Σκορ: {score}/{items.length}
          {answered === items.length ? (score === items.length ? " · Τέλεια!" : " · Ξαναδιάβασε το «Τι να προσέξεις» και ξαναδοκίμασε.") : ""}
        </span>
        {answered > 0 ? <Btn onClick={() => setPicked(items.map(() => null))}>Ξανά από την αρχή</Btn> : null}
      </div>
    </div>
  );
}

/* ---------------- data ---------------- */

type Card = {
  id: string;
  num: string;
  title: string;
  idea: string;
  img: StaticImageData;
  imgAlt: string;
  sim: ReactNode;
  watch: ReactNode[];
  formulas: string[];
  quiz: Q[];
};

const CARDS: Card[] = [
  {
    id: "gavriil-isorropia",
    num: "1",
    title: "Ισορροπία φορτισμένου σωματιδίου",
    idea: "Το σωματίδιο δέχεται δύο δυνάμεις: το βάρος του προς τα κάτω και την ηλεκτρική δύναμη. Αν η ηλεκτρική δύναμη είναι προς τα πάνω και έχει ίδιο μέτρο με το βάρος, αλληλοαναιρούνται: ΣF = 0.",
    img: imgIsorropia,
    imgAlt: "Καρτέλα: ισορροπία φορτισμένου σωματιδίου σε ομογενές πεδίο, qE = mg",
    sim: <SimIsorropia />,
    formulas: ["ΣF = 0 ⇒ |q|E = mg", "E = mg / |q|", "Σε πυκνωτή: E = V/ℓ ⇒ V = mgℓ / |q|"],
    watch: [
      <>
        <b>ΣF = 0 δεν σημαίνει πάντα «ακίνητο».</b> Η καρτέλα γράφει υ = 0, αλλά αυτό ισχύει μόνο αν το σωματίδιο ήταν αρχικά ακίνητο. Αν είχε ταχύτητα, συνεχίζει με
        σταθερή ταχύτητα (ευθύγραμμη ομαλή). Δοκίμασέ το στο σχέδιο με το κουμπί «Με αρχική ταχύτητα».
      </>,
      <>
        Γράφε <b>E = mg/|q|</b>, με απόλυτη τιμή: το μέτρο της έντασης δεν βγαίνει ποτέ αρνητικό.
      </>,
      <>
        <b>Το πρόσημο αλλάζει τη φορά της E.</b> Για θετικό φορτίο η E πρέπει να δείχνει προς τα πάνω (όπως στην καρτέλα: από τον + κάτω προς τον − πάνω). Για αρνητικό
        φορτίο η E πρέπει να δείχνει προς τα κάτω, ώστε η δύναμη να βγει πάλι προς τα πάνω.
      </>,
      <>
        Αν η qE δεν είναι ίση με mg, δεν ισορροπεί: κινείται με a = (|q|E − mg)/m. Κούνησε τον «δείκτη» qE/mg στο σχέδιο να το δεις.
      </>,
    ],
    quiz: [
      {
        q: "Ένα φορτίο ισορροπεί ακίνητο με qE = mg. Του δίνουμε μια μικρή ταχύτητα προς τα πάνω. Τι θα κάνει;",
        options: ["Θα σταματήσει αμέσως", "Θα ανεβαίνει με σταθερή ταχύτητα", "Θα επιταχύνεται προς τα πάνω", "Θα πέσει προς τα κάτω"],
        correct: 1,
        why: "Οι δυνάμεις εξακολουθούν να αλληλοαναιρούνται (ΣF = 0), άρα δεν αλλάζει η ταχύτητα: ευθύγραμμη ομαλή κίνηση προς τα πάνω.",
      },
      {
        q: "Θέλουμε ένα αρνητικό φορτίο να ισορροπεί μέσα σε ομογενές πεδίο. Πού πρέπει να δείχνει η ένταση E;",
        options: ["Προς τα πάνω", "Προς τα κάτω", "Οριζόντια", "Δεν παίζει ρόλο"],
        correct: 1,
        why: "Το αρνητικό φορτίο δέχεται δύναμη αντίθετη από την E. Για να είναι η δύναμη προς τα πάνω (αντίθετα από το βάρος), η E πρέπει να δείχνει προς τα κάτω.",
      },
      {
        q: "Ένα φορτίο ισορροπεί. Διπλασιάζουμε την ένταση E. Τι επιτάχυνση αποκτά;",
        options: ["a = g προς τα πάνω", "a = 2g προς τα πάνω", "a = g προς τα κάτω", "Μένει σε ισορροπία"],
        correct: 0,
        why: "Τώρα |q|E = 2mg. Συνισταμένη: 2mg − mg = mg προς τα πάνω. Άρα a = mg/m = g προς τα πάνω.",
      },
    ],
  },
  {
    id: "gavriil-parallili",
    num: "2",
    title: "Κίνηση παράλληλα στις δυναμικές γραμμές",
    idea: "Το σωματίδιο κινείται πάνω σε μια δυναμική γραμμή. Η δύναμη F = qE είναι στην ίδια ευθεία με την ταχύτητα, άρα η κίνηση μένει ευθύγραμμη. Επειδή η F είναι σταθερή, η κίνηση είναι ομαλά μεταβαλλόμενη.",
    img: imgParallili,
    imgAlt: "Καρτέλα: κίνηση φορτισμένου σωματιδίου παράλληλα στις δυναμικές γραμμές ομογενούς πεδίου",
    sim: <SimParallili />,
    formulas: ["a = |q|E / m (σταθερή)", "υ = υ₀ ± a·t,  x = υ₀t ± ½at²", "ΘΜΚΕ: ½mυ² − ½mυ₀² = qV"],
    watch: [
      <>
        <b>Το βάρος θεωρείται αμελητέο.</b> Μόνο τότε ισχύει a = |q|E/m. Η εκφώνηση το λέει (π.χ. «ηλεκτρόνιο», «το βάρος θεωρείται αμελητέο»). Η καρτέλα το παραλείπει.
      </>,
      <>
        <b>Αρνητικό φορτίο που κινείται κατά τη φορά της E:</b> η δύναμη είναι αντίθετη στην κίνηση, άρα επιβραδύνεται, <b>σταματά στιγμιαία</b> και <b>γυρίζει πίσω</b>.
        Σταματά σε απόσταση x = υ₀²/(2a). Η καρτέλα γράφει μόνο «επιβραδυνόμενη». Δες το στο σχέδιο με το κουμπί «q &lt; 0».
      </>,
      <>
        <b>Το πιο γρήγορο εργαλείο είναι το ΘΜΚΕ</b>, όχι οι εξισώσεις κίνησης: το έργο της ηλεκτρικής δύναμης είναι W = qV, άρα ½mυ² − ½mυ₀² = qV. Δεν χρειάζεσαι ούτε
        χρόνο ούτε επιτάχυνση. Τις εξισώσεις κίνησης τις θέλεις μόνο όταν ζητάει χρόνο.
      </>,
      <>
        Ακριβέστερα: οι δυναμικές γραμμές <b>ξεκινούν</b> από θετικά φορτία και <b>καταλήγουν</b> σε αρνητικά. Σε ομογενές πεδίο είναι ευθείες, παράλληλες και ισαπέχουσες.
      </>,
    ],
    quiz: [
      {
        q: "Ένα ηλεκτρόνιο μπαίνει σε ομογενές πεδίο με ταχύτητα ίδιας φοράς με την E. Τι κάνει;",
        options: ["Επιταχύνεται", "Κινείται με σταθερή ταχύτητα", "Επιβραδύνεται, σταματά στιγμιαία και γυρίζει πίσω", "Κάνει παραβολή"],
        correct: 2,
        why: "Το ηλεκτρόνιο είναι αρνητικό, άρα η δύναμη είναι αντίθετη στην E και αντίθετη στην ταχύτητα. Επιβραδύνεται, και επειδή η δύναμη δεν σταματά να ασκείται, μετά τη στάση το γυρίζει πίσω.",
      },
      {
        q: "Ένα φορτίο περνά από τάση V. Ποιος είναι ο πιο γρήγορος τρόπος να βρεις την τελική του ταχύτητα;",
        options: ["Βρίσκω a, μετά t, μετά υ", "ΘΜΚΕ: ½mυ² − ½mυ₀² = qV", "υ = qE·t", "Από E = V/ℓ μόνο"],
        correct: 1,
        why: "Με το ΘΜΚΕ πας κατευθείαν από την τάση στην κινητική ενέργεια, χωρίς χρόνο και επιτάχυνση. W = qV είναι το έργο της δύναμης του πεδίου.",
      },
      {
        q: "Ένα πρωτόνιο ξεκινά από ηρεμία και επιταχύνεται από τάση 100 V. Πόση κινητική ενέργεια αποκτά;",
        options: ["100 J", "1,6·10⁻¹⁹ J", "100 eV = 1,6·10⁻¹⁷ J", "Χρειάζεται τη μάζα για να βρεθεί"],
        correct: 2,
        why: "K = qV = e·100 V = 100 eV. Σε joule: 100·1,6·10⁻¹⁹ = 1,6·10⁻¹⁷ J. Η μάζα δεν χρειάζεται για την ενέργεια (μόνο για την ταχύτητα).",
      },
    ],
  },
  {
    id: "gavriil-katheti",
    num: "3",
    title: "Κάθετη είσοδος στο πεδίο (παραβολή)",
    idea: "Το σωματίδιο μπαίνει κάθετα στις δυναμικές γραμμές. Χώρισε την κίνηση σε δύο άξονες: στον άξονα της αρχικής ταχύτητας δεν υπάρχει δύναμη (ευθύγραμμη ομαλή). Στον άξονα της E υπάρχει σταθερή δύναμη (ομαλά επιταχυνόμενη από ηρεμία). Ακριβώς όπως η οριζόντια βολή, μόνο που στη θέση του g βάζεις a = |q|E/m.",
    img: imgKatheti,
    imgAlt: "Καρτέλα: κάθετη είσοδος φορτισμένου σωματιδίου σε ομογενές ηλεκτρικό πεδίο, παραβολική τροχιά",
    sim: <SimKatheti />,
    formulas: [
      "Άξονας x: x = υ₀t, υx = υ₀",
      "Άξονας y: y = ½at², υy = at, a = |q|E/m",
      "Τροχιά: y = a·x² / (2υ₀²)",
      "Χρόνος μέσα: t = L/υ₀ · εκτροπή εφθ = υy/υx = aL/υ₀²",
    ],
    watch: [
      <>
        <b>Το βάρος θεωρείται αμελητέο.</b> Γι' αυτό το βάρος δεν εμφανίζεται πουθενά. Αν η άσκηση δεν το αγνοεί, η επιτάχυνση στον y αλλάζει.
      </>,
      <>
        <b>Είναι η οριζόντια βολή σε άλλα ρούχα.</b> Όσα ξέρεις από τη βολή ισχύουν εδώ: δύο ανεξάρτητες κινήσεις, κοινός χρόνος t. Το g γίνεται a = |q|E/m.
      </>,
      <>
        <b>Γωνία εκτροπής</b> στην έξοδο από τους οπλισμούς: εφθ = υy/υx = (a·L/υ₀)/υ₀ = aL/υ₀². Η καρτέλα τη γράφει γενικά (a·t/υ₀). Στην έξοδο βάζεις t = L/υ₀.
      </>,
      <>
        <b>Βγαίνει ή χτυπά;</b> Βγαίνει μόνο αν η απόκλιση στο τέλος, y = aL²/(2υ₀²), είναι μικρότερη από την απόσταση ως τον οπλισμό. Δοκίμασε μεγάλη E στο σχέδιο.
      </>,
      <>
        <b>Μετά την έξοδο</b> δεν υπάρχει πεδίο: κινείται ευθύγραμμα ομαλά, με την ταχύτητα και τη γωνία που είχε στην έξοδο (έτσι λειτουργεί ο καθοδικός σωλήνας).
      </>,
    ],
    quiz: [
      {
        q: "Μέσα στους οπλισμούς, ποια συνιστώσα της ταχύτητας μένει σταθερή;",
        options: ["Η υy (κατά τη φορά της E)", "Η υx (κάθετα στην E)", "Και οι δύο", "Καμία"],
        correct: 1,
        why: "Κάθετα στην E δεν ασκείται καμία δύναμη, άρα υx = υ₀ σταθερή. Στον άξονα της E η δύναμη αυξάνει την υy = a·t.",
      },
      {
        q: "Διπλασιάζουμε την ταχύτητα εισόδου υ₀ (όλα τα άλλα ίδια). Η απόκλιση y στην έξοδο γίνεται:",
        options: ["Διπλάσια", "Ίδια", "Η μισή", "Το 1/4"],
        correct: 3,
        why: "y = aL²/(2υ₀²). Το υ₀ είναι στο τετράγωνο στον παρονομαστή: διπλάσιο υ₀ ⇒ 4 φορές μικρότερη απόκλιση. Περνά πιο γρήγορα, άρα το πεδίο έχει λιγότερο χρόνο να το σπρώξει.",
      },
      {
        q: "Πώς κινείται το σωματίδιο αφού βγει από τους οπλισμούς;",
        options: ["Συνεχίζει την παραβολή", "Ευθύγραμμα ομαλά", "Σταματά", "Επιστρέφει στους οπλισμούς"],
        correct: 1,
        why: "Έξω από τους οπλισμούς δεν υπάρχει πεδίο (και το βάρος το αγνοούμε), άρα ΣF = 0: ευθεία με σταθερή ταχύτητα, στη διεύθυνση της γωνίας θ.",
      },
    ],
  },
];

/* ---------------- section ---------------- */

export function PedioGavriil() {
  const [zoom, setZoom] = useState<Card | null>(null);
  return (
    <section id="kartes" className="scroll-mt-20 rounded-3xl border border-black/10 bg-white p-5 shadow-sm sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9822f]">Συγκεντρωτικές καρτέλες</p>
      <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Κίνηση φορτίου σε ομογενές πεδίο: οι 3 περιπτώσεις</h2>
      <p className="mt-2 max-w-3xl text-[15px] leading-7 text-[#5c534c]">
        Τρεις καρτέλες επανάληψης (Κ. Γαβριήλ, S.T.E.A.M. Education). Σε κάθε μία: η καρτέλα, ένα ζωντανό σχέδιο για να δεις τι γίνεται, <b>τι να προσέξεις</b> (εκεί που η
        καρτέλα λέει κάτι λίγο ελλιπές) και ένα μικρό quiz. Η πρώτη ερώτηση σε κάθε άσκηση: <b>πού είναι η ταχύτητα σε σχέση με την E;</b> Καμία ταχύτητα με qE = mg → ισορροπία ·
        στην ίδια ευθεία → ευθύγραμμη κίνηση · κάθετα → παραβολή.
      </p>

      <div className="mt-8 space-y-12">
        {CARDS.map((c) => (
          <article key={c.id} id={c.id} data-study-lesson="pedio" data-study-id={c.id} className="scroll-mt-20 border-t border-black/10 pt-8 first:border-t-0 first:pt-0">
            <p className="text-sm font-semibold text-[#857261]">Καρτέλα {c.num}</p>
            <h3 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">{c.title}</h3>
            <p className="mt-2 max-w-4xl text-[15px] leading-7 text-[#3d4452]">{c.idea}</p>

            <div className="mt-5 grid gap-6 lg:grid-cols-2">
              <button type="button" onClick={() => setZoom(c)} className="group block text-left" aria-label={`Μεγέθυνση: ${c.title}`}>
                <Image src={c.img} alt={c.imgAlt} sizes="(min-width: 1024px) 560px, 100vw" className="h-auto w-full rounded-2xl border border-black/10 shadow-sm" placeholder="blur" />
                <span className="mt-1 block text-xs font-semibold text-[#857261] group-hover:text-[#5f5045]">Πάτα για μεγέθυνση</span>
              </button>
              <div>
                <p className="mb-2 text-sm font-semibold text-[#1c2433]">Δες το να συμβαίνει</p>
                {c.sim}
              </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
              <div className="rounded-2xl border border-black/10 bg-[#fbf8f3] p-4">
                <p className="font-semibold text-[#1c2433]">Οι τύποι που κρατάς</p>
                <ul className="mt-2 space-y-1.5 font-mono text-[15px] text-[#2c2825]">
                  {c.formulas.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-[#e8c48f] bg-[#fff8ec] p-4">
                <p className="font-semibold text-[#8a5a12]">Τι να προσέξεις</p>
                <ul className="mt-2 space-y-2 text-sm leading-6 text-[#3d4452]">
                  {c.watch.map((w, i) => (
                    <li key={i}>• {w}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6">
              <p className="mb-3 font-semibold text-[#1c2433]">Γρήγορο quiz: το κατάλαβες;</p>
              <Quiz items={c.quiz} />
            </div>

            <StudyMark lesson="pedio" id={c.id} title={`Καρτέλα: ${c.title}`} path="/mixalis/pedio" className="mt-5" />
          </article>
        ))}
      </div>

      {zoom ? (
        <div role="dialog" aria-modal="true" aria-label={zoom.title} className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3" onClick={() => setZoom(null)}>
          <Image src={zoom.img} alt={zoom.imgAlt} sizes="100vw" className="max-h-[95vh] w-auto max-w-full rounded-xl object-contain" />
          <button type="button" className="absolute right-4 top-4 rounded-full bg-white px-3 py-1 text-sm font-semibold" onClick={() => setZoom(null)}>
            Κλείσιμο ✕
          </button>
        </div>
      ) : null}
    </section>
  );
}
