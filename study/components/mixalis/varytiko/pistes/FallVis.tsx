"use client";

// Κίνηση για τα βήματα πτώσης: σώμα, μπάρες ενέργειας και αριθμοί βγαίνουν όλα από την ίδια στιγμή.
import { useEffect, useMemo, useState } from "react";
import { Rich } from "../thema2/Thema2Gym";
import type { Fall, Snap } from "../stories/data";
import { Arrow, EnergyColumns, frac, num, Readouts, SpaceView, speed, times } from "../stories/Stories";

const HOLD_START = 1000;
const FALL_MS = 5000;
const HOLD_END = 1800;
const TOTAL = HOLD_START + FALL_MS + HOLD_END;
const BOX = "rounded-2xl bg-[#fbf8f3] p-3";

/** Χρόνος 0 → 1 της πτώσης, με μικρή στάση στην αρχή και στο τέλος. */
function usePlayer() {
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
      const dt = Math.min(now - last, 100);
      last = now;
      setMs((m) => (m + dt) % TOTAL);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing]);
  const t = Math.min(Math.max((ms - HOLD_START) / FALL_MS, 0), 1);
  const button = (
    <div className="my-3 flex justify-center">
      <button type="button" onClick={() => setPlaying((p) => !p)} className="rounded-2xl border-2 border-[#2c2825] bg-white px-6 py-2 font-semibold">
        {playing ? "❚❚ Pause" : "▶ Play"}
      </button>
    </div>
  );
  return { t, button };
}

const Uof = (r: number) => (r >= 50 ? 0 : -1 / r);

function FarFall({ from, to, air, say }: { from: Snap; to: Snap; air?: number; say: string }) {
  const { t, button } = usePlayer();
  const r0 = Math.min(from.r, 12); // το «πολύ μακριά» δεν χωράει στο σχήμα: φαίνεται από τα 12R και κάτω
  const { samples, Kat } = useMemo(() => {
    const E = from.K + Uof(from.r);
    const free = (r: number) => E + 1 / r;
    const Kat = (r: number) => (air && r < air ? to.K + ((free(air) - to.K) * (r - 1)) / (air - 1) : Math.max(free(r), 0));
    const N = 400;
    const at = (s: number) => r0 - (r0 - 1) * s * s;
    const samples = [{ t: 0, r: r0 }];
    for (let k = 1; k <= N; k++) {
      const a = at((k - 1) / N);
      const b = at(k / N);
      samples.push({ t: samples[k - 1].t + (a - b) / Math.sqrt(Math.max(Kat((a + b) / 2), 1e-7)), r: b });
    }
    return { samples, Kat };
  }, [from, to, air, r0]);
  const time = t * samples[samples.length - 1].t;
  const j = Math.max(1, samples.findIndex((p) => p.t >= time));
  const a = samples[j - 1];
  const b = samples[j];
  const r = t >= 1 ? 1 : a.r + ((b.r - a.r) * (time - a.t)) / (b.t - a.t);
  const K = Kat(r);
  const scale = Math.max(1, from.K, to.K, air ? Kat(air) : 0);
  const rows = air ? [from, { label: "Μπαίνει στον αέρα", r: air, K: Kat(air) }, to] : [from, to];
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <figure className={BOX}>
          <figcaption className="text-xs font-semibold uppercase tracking-wider text-[#857261]">Τι κάνει το σώμα</figcaption>
          <SpaceView r={r} K={K} path="down" live air={air} />
          <p className="text-[13px] text-[#5c534c]">
            <b className="text-[#1f8a70]">Πράσινο:</b> ταχύτητα · <b className="text-[#d9342b]">κόκκινο:</b> βάρος
          </p>
        </figure>
        <figure className={BOX}>
          <figcaption className="pb-2 text-xs font-semibold uppercase tracking-wider text-[#857261]">Οι ενέργειες τώρα</figcaption>
          <EnergyColumns K={K} U={-1 / r} H={70} scale={scale} showVerdict={false} live />
        </figure>
      </div>
      {button}
      <div className={BOX}>
        <Readouts
          rows={[
            ["απόσταση από κέντρο", `r = ${num(r)}·R`],
            ["ταχύτητα", `υ = ${speed(Math.sqrt(K))}`],
            ["ένταση", `g = ${times(1 / (r * r), "g₀")}`],
            ["ολική ενέργεια", `E = ${frac(Math.abs(K - 1 / r) < 1e-6 ? 0 : K - 1 / r)}`],
          ]}
        />
        <table className="mt-4 w-full text-left text-[15px]">
          <thead className="text-[#857261]">
            <tr>
              <th className="py-1 font-normal">Συγκρίνω</th>
              <th className="font-normal">K</th>
              <th className="font-normal">U</th>
              <th className="font-normal">E</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((n) => (
              <tr key={n.label} className="border-t border-black/10 font-semibold">
                <td className="py-1.5 pr-2">{n.label}</td>
                <td className="whitespace-nowrap pr-3 text-[#1f8a70]">{frac(n.K)}</td>
                <td className="whitespace-nowrap pr-3 text-[#6a4c93]">{frac(Uof(n.r))}</td>
                <td className="whitespace-nowrap">{frac(n.K + Uof(n.r))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-[15px] font-semibold leading-6">{say}</p>
        <p className="mt-2 text-[13px] leading-5 text-[#857261]">
          Ενέργεια «1» εδώ σημαίνει <Rich t="G·M·m/R" />. Το <Rich t="υ_δ" /> είναι η ταχύτητα διαφυγής από την επιφάνεια, περίπου 11,2 km/s.
        </p>
      </div>
    </div>
  );
}

/** Πτώση από μικρό ύψος h (m), από την ηρεμία, για σώμα 1 kg και g = 10 m/s². */
function NearFall({ h }: { h: number }) {
  const { t, button } = usePlayer();
  const sec = t * Math.sqrt(h / 5);
  const v = 10 * sec;
  const y = Math.max(h - 5 * sec * sec, 0);
  const py = 190 - (145 * y) / h;
  return (
    <div>
      <figure className={BOX}>
        <figcaption className="text-xs font-semibold uppercase tracking-wider text-[#857261]">Τι κάνει το σώμα</figcaption>
        <svg viewBox="0 0 320 215" className="mx-auto h-auto w-full max-w-md" role="img" aria-label="Σώμα πέφτει από μικρό ύψος">
          <rect x={0} y={198} width={320} height={17} fill="#7fb36a" />
          <line x1={105} x2={105} y1={45} y2={198} stroke="#c8bfb3" strokeDasharray="4 5" />
          <text x={35} y={50} fontSize="13" fill="#857261">
            h = {h} m
          </text>
          {v > 0.5 && <Arrow x1={136} y1={py - 9 - v} x2={136} y2={py} color="#1f8a70" />}
          <Arrow x1={176} y1={py - 26} x2={176} y2={py} color="#d9342b" />
          <circle cx={156} cy={py} r={8} fill="#2c2825" />
          <text x={205} y={90} fontSize="12" fill="#1f8a70" fontWeight="700">
            πράσινο: ταχύτητα
          </text>
          <text x={205} y={110} fontSize="12" fill="#d9342b" fontWeight="700">
            κόκκινο: βάρος
          </text>
          <text x={205} y={124} fontSize="12" fill="#d9342b">
            (δεν αλλάζει)
          </text>
        </svg>
      </figure>
      {button}
      <div className={BOX}>
        <Readouts
          rows={[
            ["ύψος", `${num(y, 1)} m`],
            ["ταχύτητα", `${num(v, 1)} m/s`],
            ["κινητική K", `${Math.round((v * v) / 2)} J`],
            ["δυναμική U", `${10 * h - Math.round((v * v) / 2)} J`],
          ]}
        />
        <p className="mt-3 text-[15px] font-semibold leading-6">
          Για σώμα 1 kg: σε κάθε στιγμή K + U = {10 * h} J. Όση δυναμική χάνει, τόση κινητική κερδίζει.
        </p>
      </div>
    </div>
  );
}

export function FallVis({ fall }: { fall: Fall }) {
  return fall.k === "near" ? <NearFall h={fall.h} /> : <FarFall from={fall.from} to={fall.to} air={fall.air} say={fall.say} />;
}
