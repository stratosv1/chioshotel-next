"use client";

import { useState, type ReactNode } from "react";

// Διαδραστικά σχέδια για την Οικιακή Οικονομία του Σιδέρη (Κεφ. 3, Διατροφή).

const O = "#b5562a";
const btn =
  "min-h-[44px] rounded-2xl px-4 py-2 text-base font-bold shadow-sm transition active:scale-95 disabled:opacity-40 disabled:active:scale-100";

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-3xl border-2 border-[#b5562a]/25 bg-[#fdf4ee] p-4 shadow-sm sm:p-6">
      <h3 className="mb-3 text-lg font-bold" style={{ color: O }}>
        🎮 {title}
      </h3>
      <div className="text-[#2c2825]">{children}</div>
    </div>
  );
}

// ───────────────────────────── οι 5 ομάδες τροφίμων ─────────────────────────────
const GROUPS = [
  {
    n: 1,
    name: "Γάλα και γαλακτοκομικά",
    color: "#2f6fb5",
    foods: ["🥛 γάλα", "🧀 τυρί", "🍶 γιαούρτι"],
    gives: "Πολύ ασβέστιο για γερά κόκαλα.",
    trap: "",
  },
  {
    n: 2,
    name: "Φρούτα και χορταρικά",
    color: "#3d8b3a",
    foods: ["🍎 φρούτα", "🥬 λαχανικά (φρέσκα)", "🍑 αποξηραμένα, κατεψυγμένα, κονσέρβες", "🧃 οι χυμοί τους"],
    gives: "Βιταμίνες, μέταλλα, φυτικές ίνες, αντιοξειδωτικά. Καθόλου λιπαρά, λίγες θερμίδες.",
    trap: "ΔΕΝ ανήκουν οι πατάτες και οι ξηροί καρποί!",
  },
  {
    n: 3,
    name: "Δημητριακά – ψωμί",
    color: "#c99a2e",
    foods: ["🍞 ψωμί", "🍝 ζυμαρικά", "🍚 ρύζι", "🥔 πατάτα"],
    gives: "Σύνθετους υδατάνθρακες: ενέργεια με αργό ρυθμό. Οι ολικής άλεσης έχουν και φυτικές ίνες.",
    trap: "Η πατάτα είναι εδώ, όχι στα λαχανικά!",
  },
  {
    n: 4,
    name: "Κρέας – ψάρι – όσπρια",
    color: "#b5402a",
    foods: ["🥩 κόκκινο κρέας", "🍗 πουλερικά", "🥚 αβγά", "🐟 ψάρια και θαλασσινά", "🫘 όσπρια"],
    gives: "Πρωτεΐνες, το «υλικό» που χτίζει το σώμα.",
    trap: "Τα όσπρια (φακές, φασόλια) είναι εδώ, μαζί με το κρέας!",
  },
  {
    n: 5,
    name: "Λίπη – έλαια",
    color: "#8a6d1f",
    foods: ["🫒 όλα τα είδη λαδιού", "🧈 βούτυρο", "μαργαρίνη", "🥜 ξηροί καρποί", "κρέμα γάλακτος (σημείωση στο βιβλίο σου)"],
    gives: "Λιπίδια: τα πιο «δυνατά» σε ενέργεια (9 Kcal/gr).",
    trap: "Οι ξηροί καρποί και το αβοκάντο ανήκουν εδώ!",
  },
];

export function FoodGroups() {
  const [g, setG] = useState(0);
  const x = GROUPS[g];
  return (
    <Card title="Οι 5 ομάδες τροφίμων: πάτα μια ομάδα">
      <div className="mb-4 grid grid-cols-5 gap-2">
        {GROUPS.map((gr, i) => (
          <button
            key={gr.n}
            type="button"
            onClick={() => setG(i)}
            className={`min-h-[64px] rounded-2xl border-2 px-1 py-2 text-center text-sm font-bold leading-tight transition active:scale-95 ${
              g === i ? "text-white shadow-md" : "bg-white"
            }`}
            style={{ borderColor: gr.color, background: g === i ? gr.color : undefined, color: g === i ? undefined : gr.color }}
          >
            <span className="block text-2xl">{gr.n}η</span>
            <span className="block text-[11px] leading-tight sm:text-xs">{gr.name}</span>
          </button>
        ))}
      </div>
      <div key={g} className="sx-pop rounded-2xl bg-white p-5" style={{ borderLeft: `8px solid ${x.color}` }}>
        <p className="text-xl font-black" style={{ color: x.color }}>
          {x.n}η ομάδα: {x.name}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {x.foods.map((f) => (
            <span key={f} className="rounded-full bg-[#f7f4ef] px-3 py-1.5 text-[15px] font-semibold">
              {f}
            </span>
          ))}
        </div>
        <p className="mt-3 text-[16px] leading-7">
          💪 <b>Τι μας δίνει:</b> {x.gives}
        </p>
        {x.trap ? <p className="mt-2 rounded-xl bg-[#fdecec] px-3 py-2 text-[15px] font-semibold text-[#9b2c2c]">⚠️ {x.trap}</p> : null}
      </div>
    </Card>
  );
}

// ───────────────────────────── αναιμία: τα στάδια ─────────────────────────────
const STAGES = [
  { face: "😊", title: "Τρώει αρκετό σίδηρο", text: "Όλα καλά: ενέργεια, καλό χρώμα, συγκέντρωση στο μάθημα.", bar: 100 },
  { face: "😕", title: "Αρχή της αναιμίας", text: "Κουράζεται εύκολα, είναι χλωμός και δυσκολεύεται να συγκεντρωθεί.", bar: 65 },
  { face: "😵‍💫", title: "Η έλλειψη μεγαλώνει", text: "Νιώθει ζάλη και αδυναμία.", bar: 35 },
  { face: "🏥", title: "Προχωρημένο στάδιο", text: "Πρέπει να νοσηλευτεί (να μπει στο νοσοκομείο).", bar: 10 },
];

export function AnemiaStages() {
  const [s, setS] = useState(0);
  const x = STAGES[s];
  return (
    <Card title="Τι γίνεται όταν λείπει ο σίδηρος;">
      <input
        type="range"
        min={0}
        max={3}
        step={1}
        value={s}
        onChange={(e) => setS(Number(e.target.value))}
        aria-label="Πόσος σίδηρος λείπει"
        className="block w-full accent-[#b5562a]"
      />
      <div className="mt-1 flex justify-between text-xs font-semibold text-[#6b625b]">
        <span>καθόλου έλλειψη</span>
        <span>πολύ μεγάλη έλλειψη</span>
      </div>
      <div key={s} className="sx-pop mt-4 flex items-center gap-4 rounded-2xl bg-white p-4">
        <span className="text-6xl">{x.face}</span>
        <div className="flex-1">
          <p className="text-lg font-black" style={{ color: O }}>
            {x.title}
          </p>
          <p className="text-[16px] leading-7">{x.text}</p>
          <p className="mt-2 text-xs font-bold text-[#6b625b]">ενέργεια</p>
          <div className="h-3 overflow-hidden rounded-full bg-[#eee7de]">
            <div className="h-full rounded-full bg-[#3d8b3a] transition-all duration-500" style={{ width: `${x.bar}%` }} />
          </div>
        </div>
      </div>
      <p className="mt-3 text-sm text-[#6b625b]">Σύρε τη μπάρα: όσο λείπει περισσότερος σίδηρος, τόσο χειρότερα νιώθει ο οργανισμός.</p>
    </Card>
  );
}

// ───────────────────────────── η «τράπεζα» ασβεστίου στα κόκαλα ─────────────────────────────
function boneFill(age: number, milk: boolean) {
  const peak = milk ? 100 : 70; // πόσο «γεμίζουν» τα κόκαλα ως τα 25
  if (age <= 25) return Math.round(15 + ((peak - 15) * age) / 25);
  if (age <= 30) return peak;
  return Math.max(10, Math.round(peak - (age - 30) * 0.8));
}

export function BoneBank() {
  const [age, setAge] = useState(13);
  const [milk, setMilk] = useState(true);
  const fill = boneFill(age, milk);
  const phase = age <= 25 ? "Γεμίζει: το σώμα αποθηκεύει ασβέστιο στα κόκαλα." : age <= 30 ? "Γεμάτο: τα κόκαλα έχουν το περισσότερο ασβέστιο." : "Αδειάζει σιγά-σιγά: το ασβέστιο αρχίζει να «φεύγει».";
  return (
    <Card title="Η «τράπεζα» ασβεστίου στα κόκαλά σου">
      <div className="mb-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setMilk(true)} className={`${btn} ${milk ? "bg-[#2f6fb5] text-white" : "bg-white text-[#2f6fb5]"}`}>
          🥛 τρώει γαλακτοκομικά (~2 ποτήρια γάλα τη μέρα)
        </button>
        <button type="button" onClick={() => setMilk(false)} className={`${btn} ${!milk ? "bg-[#6b625b] text-white" : "bg-white text-[#6b625b]"}`}>
          🚫 σχεδόν καθόλου
        </button>
      </div>
      <label className="block text-[16px] font-semibold">
        Ηλικία: <span style={{ color: O }}>{age} χρονών</span>
        <input type="range" min={0} max={70} step={1} value={age} onChange={(e) => setAge(Number(e.target.value))} className="mt-2 block w-full accent-[#b5562a]" />
      </label>
      <div className="mt-4 flex items-end gap-5">
        <div className="relative h-48 w-16 overflow-hidden rounded-full border-4 border-[#d9cbb8] bg-white">
          <div className="absolute bottom-0 w-full bg-gradient-to-t from-[#e8dcc6] to-[#fffaf0] transition-all duration-500" style={{ height: `${fill}%` }} />
          <span className="absolute inset-x-0 top-2 text-center text-2xl">🦴</span>
        </div>
        <div className="flex-1 space-y-2 text-[16px] leading-7">
          <p className="text-3xl font-black" style={{ color: O }}>
            {fill}%
          </p>
          <p>{phase}</p>
          <p className="text-sm text-[#6b625b]">
            Τα κόκαλα «γεμίζουν» ως τα <b>25</b> περίπου. Μετά τα <b>30</b> αρχίζει πολύ αργά η αποδόμηση. Όποιος «γέμισε» καλά τα κόκαλα
            όσο ήταν νέος, έχει μεγάλη <b>οστική πυκνότητα</b> και προστατεύεται από την <b>οστεοπόρωση</b>.
          </p>
        </div>
      </div>
      <p className="mt-3 text-xs text-[#857a70]">Τα ποσοστά είναι ένα παιχνίδι για να φανεί η ιδέα, όχι πραγματικές μετρήσεις.</p>
    </Card>
  );
}
