"use client";

// Πτώση με στάσεις. Όσο κινείται το σώμα φαίνονται μόνο βέλη και μπάρες, χωρίς αριθμούς.
// Σε κάθε στάση γράφεται η ερώτηση, ο τύπος, η αντικατάσταση και το αποτέλεσμα.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Rich } from "../thema2/Thema2Gym";
import type { Fall } from "../stories/data";
import { Arrow, SpaceView } from "../stories/Stories";
import { blend, STAGES, type Col, type P } from "./stages";

const BOX = "rounded-2xl bg-[#fbf8f3] p-3";
const SEG_MS = 3000;

/** Κάθε κίνηση δίνει για t από 0 ως 1 (ανάμεσα σε δύο στάσεις) τη θέση, την K και τη U. */
type Track = (seg: number, t: number) => { r: number; K: number; U: number };

/** Μεγάλο ύψος: r σε R, ενέργειες σε εκατ. J για 1 kg (m·g₀·R = 64 εκατ. J). */
function farTrack(fall: Extract<Fall, { k: "far" }>): Track {
  const Uof = (r: number) => (r >= 50 ? 0 : -64 / r);
  const E = fall.K0 + Uof(fall.stops[0].r);
  const air = fall.air;
  const Kat = (r: number) => {
    const free = Math.max(E - Uof(r), 0);
    if (!air || r >= air.r) return free;
    return air.K + ((E - Uof(air.r) - air.K) * (r - 1)) / (air.r - 1);
  };
  const legs = fall.stops.slice(1).map((to, i) => {
    const a = Math.min(fall.stops[i].r, 12); // το «πολύ μακριά» σχεδιάζεται στην κορυφή, περίπου στα 12R
    const at = (s: number) => a - (a - to.r) * s * s;
    const pts = [{ t: 0, r: a }];
    for (let k = 1; k <= 300; k++) {
      const p = at((k - 1) / 300);
      const q = at(k / 300);
      pts.push({ t: pts[k - 1].t + (p - q) / Math.sqrt(Math.max(Kat((p + q) / 2), 1e-6)), r: q });
    }
    return pts;
  });
  return (seg, t) => {
    const stop = t <= 0 ? fall.stops[seg] : t >= 1 ? fall.stops[seg + 1] : null;
    let r = stop?.r ?? 1;
    if (!stop) {
      const pts = legs[seg];
      const time = t * pts[pts.length - 1].t;
      const j = Math.max(1, pts.findIndex((p) => p.t >= time));
      const [a, b] = [pts[j - 1], pts[j]];
      r = a.r + ((b.r - a.r) * (time - a.t)) / (b.t - a.t);
    }
    return { r, K: Kat(r), U: Uof(r) };
  };
}

/** Μικρό ύψος: r = ύψος σε m, ενέργειες σε J για 1 kg, g = 10 m/s². */
function nearTrack(fall: Extract<Fall, { k: "near" }>): Track {
  const h = fall.stops[0].r;
  const sec = fall.stops.map((s) => Math.sqrt((h - s.r) / 5));
  return (seg, t) => {
    const s = sec[seg] + ((sec[seg + 1] ?? sec[seg]) - sec[seg]) * t;
    const y = Math.max(h - 5 * s * s, 0);
    return { r: y, K: 10 * (h - y), U: 10 * y };
  };
}

function NearView({ y, h, v }: { y: number; h: number; v: number }) {
  const py = 190 - (145 * y) / h;
  return (
    <svg viewBox="0 0 320 250" className="h-auto w-full" role="img" aria-label="Σώμα πέφτει από μικρό ύψος">
      <rect x={0} y={198} width={320} height={52} fill="#7fb36a" />
      <line x1={105} x2={105} y1={45} y2={198} stroke="#c8bfb3" strokeDasharray="4 5" />
      <text x={30} y={50} fontSize="14" fill="#857261">
        {h} m
      </text>
      {v > 0.5 && <Arrow x1={140} y1={py - 9 - v} x2={140} y2={py} color="#1f8a70" />}
      <Arrow x1={180} y1={py - 26} x2={180} y2={py} color="#d9342b" />
      <circle cx={160} cy={py} r={8} fill="#2c2825" />
    </svg>
  );
}

/** Μπάρες ενέργειας. Οι αριθμοί φαίνονται μόνο όταν το σώμα είναι σε στάση. */
function Bars({ cols, max, signed, unit, show }: { cols: Col[]; max: number; signed: boolean; unit: string; show: boolean }) {
  const H = signed ? 62 : 124;
  const text = (v: number) => (Math.abs(v) < 0.05 ? "0" : (Math.abs(v) < 2 ? v.toFixed(2).replace(/0$/, "") : v.toFixed(1)).replace(/\.0$/, "").replace(".", ",").replace("-", "−"));
  return (
    <div>
      <div className="relative flex justify-around" style={{ height: 176 }}>
        <div className="absolute inset-x-0 border-t-2 border-[#2c2825]" style={{ top: 26 + H }} />
        {cols.map((c) => {
          const h = (Math.abs(c.v) / max) * H;
          const up = c.v >= 0;
          return (
            <div key={c.name} className="relative w-14">
              <div className="absolute inset-x-1 rounded" style={{ background: c.color, height: h, top: up ? 26 + H - h : 26 + H }} />
              {show && (
                <span className="absolute -inset-x-3 text-center text-[15px] font-bold" style={{ color: c.color, top: up ? 26 + H - h - 23 : 28 + H + h }}>
                  {text(c.v)}
                </span>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex text-center text-[11px] font-bold leading-4 sm:text-[13px]">
        {cols.map((c) => (
          <span key={c.name} className="flex-1 px-0.5" style={{ color: c.color }}>
            {c.name.slice(0, c.name.lastIndexOf(" "))}
            <br />
            {c.name.slice(c.name.lastIndexOf(" ") + 1)}
          </span>
        ))}
      </div>
      <p className="mt-2 text-center text-[13px] text-[#5c534c]">{show ? `σε ${unit}` : "\u00a0"}</p>
    </div>
  );
}

const BIG = "Δεδομένα: σώμα 1 kg, g₀ = 10 m/s², R_Γ = 6.400 km = 6.400.000 m. Γράφω «εκατ. J» για τα εκατομμύρια Joule.";
const FALLING = "Κοίτα τις μπάρες: η δυναμική μικραίνει, η κινητική μεγαλώνει, η ολική μένει ίδια.";

/** Ό,τι χρειάζεται η σελίδα από μια κίνηση: σχήμα και μπάρες για κάθε στιγμή, μονάδα, υπόμνημα, κείμενα. */
function sceneOf(fall: Fall): { at: (seg: number, t: number) => { figure: ReactNode; cols: Col[] }; unit: string; legend: [string, string, string][]; data?: string; moving: (seg: number) => string } {
  if (fall.k === "stage") {
    const st = STAGES[fall.stage];
    const ps = fall.stops.map((s) => s.p as P);
    return {
      at: (seg, t) => {
        const p = t <= 0 ? ps[seg] : t >= 1 ? ps[seg + 1] : (st.mix ?? blend)(ps[seg], ps[seg + 1], t);
        return { figure: st.draw(p), cols: st.cols?.(p) ?? [] };
      },
      unit: fall.unit ?? "εκατ. J, για σώμα 1 kg",
      legend: st.legend,
      data: fall.data ?? (st.cols && !fall.unit ? BIG : undefined),
      moving: (seg) => fall.moving?.[seg] ?? fall.moving?.[0] ?? "Κοίτα τι αλλάζει στο σχήμα.",
    };
  }
  const track = fall.k === "far" ? farTrack(fall) : nearTrack(fall);
  return {
    at: (seg, t) => {
      const { r, K, U } = track(seg, t);
      return {
        figure: fall.k === "far" ? <SpaceView r={r} K={K / 64} path="down" live earthR air={fall.air?.r} /> : <NearView y={r} h={fall.stops[0].r!} v={Math.sqrt(2 * K)} />,
        cols: STAGES.vertical.cols!({ K, U }),
      };
    },
    unit: fall.k === "far" ? "εκατ. J, για σώμα 1 kg" : "J, για σώμα 1 kg",
    legend: STAGES.vertical.legend,
    data: fall.k === "far" ? BIG : "Δεδομένα: σώμα 1 kg, g = 10 m/s².",
    moving: (seg) => (fall.k === "far" && fall.air && seg === 1 ? "Μέσα στον αέρα τον φρενάρει η τριβή. Κοίτα τη μαύρη μπάρα: η ολική ενέργεια μικραίνει." : FALLING),
  };
}

/** numbers: δείχνει αριθμούς στις μπάρες μόνο όταν δίπλα φαίνονται οι υπολογισμοί τους.
 *  askGuess: όσο υπάρχει, η κίνηση περιμένει την πρόβλεψη του μαθητή. */
export function useFall(fall: Fall, numbers: boolean, askGuess?: () => void) {
  const scene = useMemo(() => sceneOf(fall), [fall]);
  const stops = fall.stops;
  const [at, setAt] = useState(0); // η τελευταία στάση που φτάσαμε
  const [t, setT] = useState(0); // 0 = σε στάση, 0–1 = στον δρόμο για την επόμενη
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState(false); // η λύση στην τελευταία στάση
  const last = at === stops.length - 1;
  const ms = stops[at + 1]?.ms ?? SEG_MS;
  const [ended, setEnded] = useState(false); // έφτασε μία φορά ως το τέλος
  useEffect(() => {
    if (last) setEnded(true);
  }, [last]);

  useEffect(() => {
    if (!playing) return;
    let id = 0;
    let prev = performance.now();
    let x = t; // συνεχίζει από εκεί που σταμάτησε με Pause
    const tick = (now: number) => {
      x += Math.min(now - prev, 100) / ms;
      prev = now;
      if (x >= 1) {
        setPlaying(false);
        setAt((a) => a + 1);
        setT(0);
        return;
      }
      setT(x);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- το t διαβάζεται μόνο όταν πατηθεί Play
  }, [playing, ms]);

  const goTo = (k: number) => {
    setPlaying(false);
    setAt(k);
    setT(0);
    setOpen(false);
  };
  const press = () => {
    if (last) return goTo(0);
    if (!playing && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return goTo(at + 1);
    setPlaying(!playing);
  };
  const now = scene.at(at, t);
  const rest = t === 0 && !playing;
  const stop = stops[at];
  const hide = !!stop.ask && !open;
  const all = stops.flatMap((_, k) => scene.at(k, 0).cols.map((c) => c.v));
  const max = Math.max(...all.map(Math.abs), 1e-9);

  const graph = (
    <div>
      <div className={`grid gap-3 ${now.cols.length ? "grid-cols-2" : ""}`}>
        <figure className={BOX}>
          {now.figure}
          <figcaption className="mt-1 text-[13px] leading-5 text-[#5c534c]">
            {scene.legend.map(([color, word, what]) => (
              <span key={word} className="block">
                <b style={{ color }}>{word}:</b> {what}
              </span>
            ))}
          </figcaption>
        </figure>
        {now.cols.length > 0 && (
          <figure className={BOX}>
            <Bars cols={now.cols} max={max} signed={all.some((v) => v < -1e-9)} unit={scene.unit} show={numbers && rest && !hide} />
          </figure>
        )}
      </div>

      <div className="my-3 flex flex-wrap items-center justify-center gap-3">
        <div className="flex gap-1.5" role="group" aria-label="Στάσεις">
          {stops.map((s, k) => (
            <button key={s.name} type="button" aria-label={`Στάση ${k + 1}`} aria-pressed={k === at && rest} disabled={!!askGuess && k > 0} onClick={() => goTo(k)} className={`disabled:opacity-40 h-10 w-10 rounded-full border-2 font-bold ${k === at && rest ? "border-[#2c2825] bg-[#2c2825] text-white" : "border-[#c8bfb3] bg-white"}`}>
              {k + 1}
            </button>
          ))}
        </div>
        <button type="button" onClick={askGuess ?? press} className="rounded-2xl border-2 border-[#2c2825] bg-white px-6 py-2 font-semibold">
          {askGuess ? "🤔 Πρώτα μάντεψε" : playing ? "❚❚ Pause" : last ? "↺ Από την αρχή" : "▶ Play"}
        </button>
      </div>
    </div>
  );
  const calc = (
      <div aria-live="polite">
        {!rest ? (
          <p className="py-4 text-center text-[16px] leading-7 text-[#5c534c]">
            {scene.moving(at)}
            <br />
            Στην επόμενη στάση θα υπολογίσουμε πόσο.
          </p>
        ) : (
          <>
            <p className="text-[18px] font-bold">
              Στάση {at + 1}: <Rich t={stop.name} />
            </p>
            {at === 0 && scene.data && (
              <p className="mt-1 text-[15px] leading-6 text-[#5c534c]">
                <Rich t={scene.data} />
              </p>
            )}
            {stop.ask && <p className="mt-1 text-[16px] leading-7"><Rich t={stop.ask} /></p>}
            {hide ? (
              <div>
                <button type="button" onClick={() => setOpen(true)} className="mt-3 rounded-2xl bg-[#c9822f] px-5 py-2 font-semibold text-white">
                  Δείξε τη λύση
                </button>
              </div>
            ) : (
              <ol className="mt-2 space-y-2">
                {stop.rows.map((row) => (
                  <li key={row.q} className="border-t border-black/10 pt-1">
                    <p className="text-[15px] font-bold text-[#8a5417]"><Rich t={row.q} /></p>
                    {row.lines.map((line, k) => (
                      <p key={line} className={`text-[16px] leading-7 ${k === row.lines.length - 1 && row.lines.length > 1 ? "font-semibold" : ""}`}>
                        <Rich t={line} />
                      </p>
                    ))}
                  </li>
                ))}
              </ol>
            )}
          </>
        )}
      </div>
  );
  return { graph, calc, ended, name: rest ? `Στάση ${at + 1}` : null };
}
