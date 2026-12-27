"use client";

import { useEffect, useState } from "react";
import { parseAnswer } from "@/components/mixalis/omali/Exercises";
import { EX_HELP } from "./help";
import { M } from "./MathText";
import { OneAtATime } from "./OneAtATime";
import { Reveal, WrongThought } from "./Reveal";

/**
 * Ενότητα 2 · Απλές, εύκολες ασκήσεις. Μία για κάθε τύπο του κεφαλαίου,
 * κάθε φορά με διαφορετικό ζητούμενο. Ο έλεγχος γίνεται αμέσως.
 */
export type Drill = {
  id: string;
  /** Ποιον τύπο εξασκεί. */
  tag: string;
  /** Ο αριθμός (1–18) του τύπου με κίνηση. */
  box: number;
  text: string;
  value: number;
  unit: string;
  steps: string[];
};

const DRILLS: Drill[] = [
  {
    id: "d1",
    tag: "F = G·m₁·m₂/r²",
    box: 1,
    text: "Δύο μικρές σφαίρες με μάζες 2 kg και 3 kg απέχουν 0,5 m. Πόση είναι η δύναμη έλξης ανάμεσά τους; (G = (20/3)·10⁻¹¹ N·m²/kg²)",
    value: 1.6e-9,
    unit: "N",
    steps: ["F = G·m₁·m₂/r² = (20/3)·10⁻¹¹·2·3/0,5²", "= (20/3)·10⁻¹¹·6/0,25 = (20/3)·24·10⁻¹¹ = 160·10⁻¹¹", "F = 1,6·10⁻⁹ N"],
  },
  {
    id: "d2",
    tag: "Λύνω τον νόμο ως προς r",
    box: 1,
    text: "Δύο σώματα 4 kg και 6 kg έλκονται με δύναμη 4·10⁻¹⁰ N. Πόσο απέχουν τα κέντρα τους; (G = (20/3)·10⁻¹¹ N·m²/kg²)",
    value: 2,
    unit: "m",
    steps: ["r² = G·m₁·m₂/F = (20/3)·10⁻¹¹·24/(4·10⁻¹⁰)", "r² = 160·10⁻¹¹/(4·10⁻¹⁰) = 4 m²", "r = 2 m"],
  },
  {
    id: "d3",
    tag: "g = G·M/r² (σημειακή μάζα)",
    box: 4,
    text: "Πόση είναι η ένταση του βαρυτικού πεδίου μιας σημειακής μάζας 6 kg σε απόσταση 0,2 m από αυτήν; (G = (20/3)·10⁻¹¹)",
    value: 1e-8,
    unit: "N/kg",
    steps: ["g = G·M/r² = (20/3)·10⁻¹¹·6/0,2²", "= (20/3)·10⁻¹¹·150 = 1000·10⁻¹¹", "g = 10⁻⁸ N/kg"],
  },
  {
    id: "d4",
    tag: "g σε ύψος h",
    box: 4,
    text: "Πόση είναι η ένταση του πεδίου της Γης σε ύψος h = R_Γ από την επιφάνεια; (g₀ = 10 m/s²)",
    value: 2.5,
    unit: "N/kg",
    steps: ["r = R_Γ + h = 2R_Γ", "g = g₀·(R_Γ/r)² = 10·(1/2)²", "g = 2,5 N/kg"],
  },
  {
    id: "d5",
    tag: "Από το g βρίσκω το ύψος",
    box: 4,
    text: "Σε ποιο ύψος h από την επιφάνεια η ένταση του πεδίου της Γης είναι g₀/9; Δώσε το h σε km. (R_Γ = 6400 km)",
    value: 12800,
    unit: "km",
    steps: ["g₀/9 = g₀·R_Γ²/r² ⇒ r² = 9R_Γ² ⇒ r = 3R_Γ", "h = r − R_Γ = 2R_Γ", "h = 12800 km"],
  },
  {
    id: "d6",
    tag: "g σε άλλο πλανήτη",
    box: 6,
    text: "Πλανήτης έχει διπλάσια μάζα και διπλάσια ακτίνα από τη Γη. Πόσο ζυγίζει εκεί ένας αστροναύτης 60 kg; (g₀ = 10 m/s²)",
    value: 300,
    unit: "N",
    steps: ["g_Π/g₀ = (M_Π/M_Γ)·(R_Γ/R_Π)² = 2·(1/2)² = 1/2", "g_Π = 5 m/s²", "w = m·g_Π = 60·5 = 300 N"],
  },
  {
    id: "d7",
    tag: "G·M_Γ = g₀·R_Γ²",
    box: 7,
    text: "Πόσο είναι το γινόμενο G·M_Γ για τη Γη; (g₀ = 10 m/s², R_Γ = 6,4·10⁶ m) Γράψε π.χ. 4,1e14.",
    value: 4.096e14,
    unit: "N·m²/kg",
    steps: ["g₀ = G·M_Γ/R_Γ² ⇒ G·M_Γ = g₀·R_Γ²", "= 10·(6,4·10⁶)² = 10·40,96·10¹²", "G·M_Γ ≈ 4,1·10¹⁴ N·m²/kg"],
  },
  {
    id: "d8",
    tag: "M_Γ = g₀·R_Γ²/G",
    box: 7,
    text: "Από την προηγούμενη άσκηση, πόση είναι η μάζα της Γης; (G = 6,67·10⁻¹¹ N·m²/kg²)",
    value: 6.14e24,
    unit: "kg",
    steps: ["M_Γ = g₀·R_Γ²/G = 4,096·10¹⁴/(6,67·10⁻¹¹)", "M_Γ ≈ 6,1·10²⁴ kg"],
  },
  {
    id: "d9",
    tag: "V = −G·M_Γ/r",
    box: 8,
    text: "Πόσο είναι το δυναμικό του πεδίου της Γης στην επιφάνειά της; (g₀ = 10 m/s², R_Γ = 6,4·10⁶ m)",
    value: -6.4e7,
    unit: "J/kg",
    steps: ["V = −G·M_Γ/R_Γ = −g₀·R_Γ²/R_Γ = −g₀·R_Γ", "= −10·6,4·10⁶", "V = −6,4·10⁷ J/kg (αρνητικό!)"],
  },
  {
    id: "d10",
    tag: "U = −G·M_Γ·m/r",
    box: 8,
    text: "Πόση είναι η δυναμική ενέργεια του συστήματος Γη–σώμα, για σώμα 100 kg σε ύψος h = R_Γ; (g₀ = 10 m/s², R_Γ = 6,4·10⁶ m)",
    value: -3.2e9,
    unit: "J",
    steps: ["r = 2R_Γ", "U = −G·M_Γ·m/r = −g₀·R_Γ²·m/2R_Γ = −m·g₀·R_Γ/2", "U = −100·6,4·10⁷/2 = −3,2·10⁹ J"],
  },
  {
    id: "d11",
    tag: "W = U_A − U_B",
    box: 9,
    text: "Το σώμα της προηγούμενης άσκησης (100 kg) ανεβαίνει από την επιφάνεια της Γης σε ύψος R_Γ. Πόσο είναι το έργο του βάρους του; (g₀ = 10 m/s², R_Γ = 6,4·10⁶ m)",
    value: -3.2e9,
    unit: "J",
    steps: ["U_A (επιφάνεια) = −m·g₀·R_Γ = −6,4·10⁹ J", "U_B (ύψος R_Γ) = −3,2·10⁹ J", "W = U_A − U_B = −6,4·10⁹ + 3,2·10⁹ = −3,2·10⁹ J (αρνητικό: το σώμα ανεβαίνει)"],
  },
  {
    id: "d12",
    tag: "υ_δ = √(2g₀·R_Γ)",
    box: 12,
    text: "Πόση είναι η ταχύτητα διαφυγής από την επιφάνεια της Γης; (g₀ = 10 m/s², R_Γ = 6,4·10⁶ m)",
    value: 11314,
    unit: "m/s",
    steps: ["υ_δ = √(2·G·M_Γ/R_Γ) = √(2g₀·R_Γ)", "= √(2·10·6,4·10⁶) = √(1,28·10⁸)", "υ_δ ≈ 1,13·10⁴ m/s ≈ 11,3 km/s"],
  },
  {
    id: "d13",
    tag: "υ_δ από ύψος h",
    box: 12,
    text: "Πόση είναι η ταχύτητα διαφυγής από ύψος h = 3R_Γ; (g₀ = 10 m/s², R_Γ = 6,4·10⁶ m)",
    value: 5657,
    unit: "m/s",
    steps: ["r = 4R_Γ", "υ_δ = √(2·G·M_Γ/r) = √(2g₀·R_Γ²/4R_Γ) = √(g₀·R_Γ/2)", "= √(3,2·10⁷) ≈ 5,66·10³ m/s"],
  },
  {
    id: "d14",
    tag: "υ = √(G·M_Γ/r) δορυφόρου",
    box: 14,
    text: "Δορυφόρος κινείται σε κυκλική τροχιά σε ύψος h = 8R_Γ. Πόση είναι η ταχύτητά του; (g₀ = 10 m/s², R_Γ = 6,4·10⁶ m)",
    value: 8000 / 3,
    unit: "m/s",
    steps: ["Βάρος = κεντρομόλος ⇒ υ = √(G·M_Γ/r)", "r = R_Γ + 8R_Γ = 9R_Γ ⇒ υ = √(g₀·R_Γ²/9R_Γ) = √(g₀·R_Γ)/3", "υ = 8·10³/3 ≈ 2,67·10³ m/s"],
  },
  {
    id: "d15",
    tag: "T = 2πr/υ",
    box: 14,
    text: "Πόση είναι η περίοδος του δορυφόρου της προηγούμενης άσκησης; (h = 8R_Γ, R_Γ = 6,4·10⁶ m) Γράψε την απάντηση π.χ. 43200π ή σε δευτερόλεπτα.",
    value: 43200 * Math.PI,
    unit: "s",
    steps: ["T = 2π·r/υ = 2π·9R_Γ/υ", "= 2π·57,6·10⁶/(8·10³/3) = 2π·21600", "T = 43200π s ≈ 1,36·10⁵ s (περίπου 38 ώρες)"],
  },
  {
    id: "d16",
    tag: "Kepler T²/r³",
    box: 15,
    text: "Δορυφόρος 1 έχει περίοδο 2 h. Δορυφόρος 2 της ίδιας Γης κινείται σε τετραπλάσια ακτίνα τροχιάς. Πόση είναι η περίοδός του σε ώρες;",
    value: 16,
    unit: "h",
    steps: ["(T₂/T₁)² = (r₂/r₁)³ = 4³ = 64", "T₂/T₁ = 8", "T₂ = 16 h"],
  },
  {
    id: "d17",
    tag: "E = −G·M_Γ·m/2r",
    box: 16,
    text: "Δορυφόρος 200 kg κινείται σε τροχιά σε ύψος h = R_Γ. Πόση είναι η μηχανική του ενέργεια; (g₀ = 10 m/s², R_Γ = 6,4·10⁶ m)",
    value: -3.2e9,
    unit: "J",
    steps: ["r = 2R_Γ, E = −G·M_Γ·m/2r = −g₀·R_Γ²·m/4R_Γ = −m·g₀·R_Γ/4", "E = −200·6,4·10⁷/4", "E = −3,2·10⁹ J (και K = +3,2·10⁹ J, U = −6,4·10⁹ J)"],
  },
  {
    id: "d18",
    tag: "υ_δ = √2 · υ_{τροχιάς}",
    box: 12,
    text: "Δορυφόρος σε κυκλική τροχιά σε ύψος h = R_Γ κινείται με 4√2·10³ m/s. Ποια ταχύτητα πρέπει να αποκτήσει στο ίδιο σημείο για να διαφύγει; (g₀ = 10 m/s², R_Γ = 6,4·10⁶ m)",
    value: 8000,
    unit: "m/s",
    steps: ["Στην ίδια ακτίνα: υ_{τρ} = √(G·M_Γ/r) και υ_δ = √(2·G·M_Γ/r)", "Άρα υ_δ = √2 · υ_{τρ} = √2 · 4√2·10³", "υ_δ = 8·10³ m/s (= √(g₀·R_Γ), αφού r = 2R_Γ)"],
  },
];

const STORAGE_KEY = "mixalis-varytiko-drills-v1";
const TOL = 0.03;

function close(got: number, want: number) {
  return Math.abs(got - want) <= Math.abs(want) * TOL;
}

function DrillCard({ d, n, done, onDone }: { d: Drill; n: number; done: boolean; onDone: () => void }) {
  const [value, setValue] = useState("");
  const [state, setState] = useState<"idle" | "ok" | "wrong" | "bad">("idle");
  const [steps, setSteps] = useState(false);
  const [hint, setHint] = useState(false);
  const help = EX_HELP[d.id];
  const check = () => {
    const got = parseAnswer(value);
    if (got === null) return setState("bad");
    if (close(got, d.value)) {
      setState("ok");
      onDone();
    } else setState("wrong");
  };
  return (
    <div className={`mx-auto max-w-3xl rounded-2xl border bg-white p-4 ${done ? "border-[#2e8b57]/50" : "border-black/10"}`}>
      <div className="flex items-start gap-3">
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold text-white ${done ? "bg-[#2e8b57]" : "bg-[#2c2825]"}`}>
          {done ? "✓" : n}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
            <span className="rounded-full bg-[#eef1f6] px-2 py-0.5 text-[#3d4452]">Απλή άσκηση</span>
            <span className="rounded-full bg-[#e9f8ef] px-2 py-0.5 text-[#1f9d55]">● εύκολη</span>
            <span className=" text-[#c9822f]">Τύπος: <M t={d.tag} /></span>
          </div>
          <p className="mt-1 text-xs text-[#5b6577]">
            <b>Πηγή:</b> δική μας άσκηση εξάσκησης · <b>Αριθμός:</b> {d.id.replace("d", "Α")} {d.box ? (
              <>
                ·{" "}
            <b>Παρόμοιες:</b>{" "}
            <a href={`#k${d.box}`} className="underline underline-offset-2">
              τύπος {d.box} με κίνηση
            </a>
            {(() => {
              const same = DRILLS.filter((x) => x.box === d.box && x.id !== d.id).map((x) => x.id.replace("d", "Α"));
              return same.length ? ` · ασκήσεις ${same.join(", ")} αυτής της ενότητας` : "";
            })()}
              </>
            ) : null}
          </p>
          <p className="mt-1 text-[15px] leading-6 text-[#2c2825]"><M t={d.text} /></p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setState("idle");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") check();
              }}
              inputMode="decimal"
              placeholder="π.χ. 2,5 ή 6,4e7"
              aria-label={`Απάντηση στην άσκηση ${n}`}
              className={`w-44 rounded-lg border px-2.5 py-1.5 font-mono text-sm outline-none focus:ring-2 focus:ring-[#c9822f]/40 ${
                state === "ok" ? "border-[#2e8b57] bg-[#ecf7f0]" : state === "wrong" ? "border-[#c0392b] bg-[#fdeeec]" : "border-black/15"
              }`}
            />
            <span className="text-sm text-[#857261]">{d.unit}</span>
            <button type="button" onClick={check} className="rounded-lg bg-[#2c2825] px-3 py-1.5 text-xs font-semibold text-white">
              Έλεγχος
            </button>
            {help ? (
              <button type="button" aria-expanded={hint} onClick={() => setHint(!hint)} className="rounded-lg border border-[#c9822f] px-3 py-1.5 text-xs font-semibold text-[#8a5417]">
                {hint ? "Κρύψε την υπόδειξη" : "💡 Υπόδειξη"}
              </button>
            ) : null}
            <button type="button" onClick={() => setSteps(!steps)} className="text-xs font-semibold text-[#857261] underline underline-offset-2">
              {steps ? "Κρύψε τη λύση" : "Δείξε τη λύση"}
            </button>
          </div>
          {help && hint ? <p className="mt-2 rounded-xl bg-[#fdf3e6] px-3 py-2 text-[15px] leading-6"><M t={help.hint} /></p> : null}
          {state === "ok" ? <p className="mt-1.5 text-sm font-semibold text-[#2e8b57]">Σωστά! ✓</p> : null}
          {state === "wrong" ? <p className="mt-1.5 text-sm text-[#c0392b]">{help?.check ? <M t={help.check} /> : "Όχι ακόμα. Έλεγξε το r (από το κέντρο!), τις μονάδες και το πρόσημο."}{help?.read ? <> <a href={help.read.href} className="font-semibold underline underline-offset-2">📖 {help.read.label}</a></> : null}</p> : null}
          {state === "bad" ? <p className="mt-1.5 text-sm text-[#c0392b]">Γράψε έναν αριθμό, π.χ. 2,5 ή −6,4e7 ή 12800π.</p> : null}
          {steps && help?.road ? <p className="mt-2 text-[15px] leading-6"><b>Γιατί αυτόν τον δρόμο:</b> <M t={help.road} /></p> : null}
          {steps && help?.notThis ? <div className="mt-2"><WrongThought w={help.notThis} /></div> : null}
          {steps ? (
            <div className="mt-2 rounded-2xl bg-[#fbf8f3] px-4 py-3">
              <Reveal items={d.steps.map((s) => <M key={s} t={s} />)} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function Drills({ only, extra = [] }: { only?: number[]; extra?: Drill[] } = {}) {
  const list = [...(only ? DRILLS.filter((d) => only.includes(d.box)) : DRILLS), ...extra];
  const [done, setDone] = useState<Record<string, boolean>>({});
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setDone(JSON.parse(raw));
    } catch {
      /* no storage */
    }
  }, []);
  const mark = (id: string) =>
    setDone((prev) => {
      const next = { ...prev, [id]: true };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* no storage */
      }
      return next;
    });
  const count = list.filter((d) => done[d.id]).length;
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-black/10 bg-[#fbf8f3] p-4">
        <div className="flex items-baseline justify-between text-sm">
          <span className="font-semibold text-[#4d4138]">Πρόοδος</span>
          <span className="font-mono font-semibold text-[#2e8b57]">
            {count} / {list.length}
          </span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#e9e0d5]">
          <div className="h-full rounded-full bg-[#2e8b57] transition-all" style={{ width: `${(count / list.length) * 100}%` }} />
        </div>
        <p className="mt-2 text-xs leading-5 text-[#857261]">
          Μονάδες S.I. εκτός αν λέει αλλιώς. Δέχεται κόμμα, π, √ και δυνάμεις (π.χ. <span className="font-mono">6,4e7</span>,{" "}
          <span className="font-mono">−3,2e9</span>, <span className="font-mono">12800π</span>). Η πρόοδος κρατιέται σε αυτή τη συσκευή.
        </p>
      </div>
      <OneAtATime
        color="#2c2825"
        items={list.map((d, i) => ({
          id: d.id,
          label: `${d.id.replace("d", "Α")}${done[d.id] ? " ✓" : ""}`,
          node: <DrillCard d={d} n={i + 1} done={!!done[d.id]} onDone={() => mark(d.id)} />,
        }))}
      />
    </div>
  );
}
