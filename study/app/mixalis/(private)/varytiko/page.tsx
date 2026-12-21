import type { Metadata } from "next";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { StudyBar } from "@/components/mixalis/study/StudyBar";
import { StudyMark } from "@/components/mixalis/study/StudyMark";
import { Note } from "@/components/mixalis/omali/shared";
import { BackToStory } from "@/components/mixalis/varytiko/BackToStory";
import { VarytikoIntroEmbed } from "@/components/mixalis/varytiko/VarytikoIntroEmbed";
import { BookTheory } from "@/components/mixalis/varytiko/BookTheory";
import { Stories } from "@/components/mixalis/varytiko/stories/Stories";
import { VarytikoAnimationsClient } from "@/components/mixalis/varytiko/VarytikoAnimationsClient";
import { DrillsClient, PagidesClient, ProblemCasesClient, TestsClient, TheoryCasesClient, VideoNotesClient } from "@/components/mixalis/varytiko/VarytikoLessonClient";

export const metadata: Metadata = {
  title: { absolute: "Βαρυτικό πεδίο · Physics Workspace" },
  description:
    "Βαρυτικό πεδίο σε 5 βήματα: θεωρία με κίνηση, εύκολες ασκήσεις, περιπτώσεις ασκήσεων θεωρίας και προβλημάτων με κινούμενο σχέδιο (βιβλίο και Τράπεζα Θεμάτων) και 6 τεστ με χρονόμετρο.",
  robots: { index: false, follow: false },
};

/* ---------- μικρά βοηθητικά για τύπους ---------- */

function Frac({ n, d }: { n: ReactNode; d: ReactNode }) {
  return (
    <span className="mx-0.5 inline-flex flex-col items-center align-middle leading-tight">
      <span className="border-b border-current px-1 pb-0.5">{n}</span>
      <span className="px-1 pt-0.5">{d}</span>
    </span>
  );
}

function Sqrt({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-stretch align-middle">
      <span className="pr-0.5 text-[1.15em] leading-none">√</span>
      <span className="border-t border-current px-1 pt-0.5">{children}</span>
    </span>
  );
}

/* Οι βασικοί τύποι όπως είναι γραμμένοι στη σελίδα του τετραδίου (με τη σειρά της σελίδας). */
type QuickFormula = { label: string; f: ReactNode; note: string; box: number };
const QUICK: QuickFormula[] = [
  { label: "Βαρυτική δύναμη", f: <>F = G·<Frac n="m₁·m₂" d="r²" /></>, note: "νόμος της παγκόσμιας έλξης", box: 1 },
  { label: "Ένταση", f: <>g = <Frac n="F" d="m" /> ⇔ g = G·<Frac n="M" d="r²" /></>, note: "δύναμη ανά μονάδα μάζας", box: 4 },
  { label: "Δυναμικό (ορισμός)", f: <>V<sub>Α</sub> = <Frac n={<>W<sub>Α→∞</sub></>} d="m" /></>, note: "έργο του βάρους από το Α ως το άπειρο, ανά kg", box: 8 },
  { label: "Διαφορά δυναμικού", f: <>V<sub>Α</sub> − V<sub>Β</sub> = <Frac n={<>W<sub>Α→Β</sub></>} d="m" /></>, note: "έργο από το Α στο Β, ανά kg", box: 9 },
  { label: "Δυναμικό", f: <>V<sub>Α</sub> = −G·<Frac n="M" d="r" /></>, note: "πάντα αρνητικό · 0 στο άπειρο", box: 8 },
  { label: "Δυναμική ενέργεια", f: <>U<sub>Α</sub> = −G·<Frac n="m₁·m₂" d="r" /></>, note: "U = m·V", box: 8 },
  { label: "Ένταση στην επιφάνεια της Γης", f: <>g₀ = G·<Frac n={<>M<sub>Γ</sub></>} d={<>R<sub>Γ</sub>²</>} /></>, note: "άρα G·M_Γ = g₀·R_Γ²", box: 4 },
  { label: "Κυκλική (τροχιακή) ταχύτητα", f: <>υ = <Sqrt><Frac n={<>G·M<sub>Γ</sub></>} d={<>R<sub>Γ</sub> + h</>} /></Sqrt></>, note: "δορυφόρος σε ύψος h", box: 14 },
  { label: "Περίοδος", f: <>T = 2π<Sqrt><Frac n={<>(R<sub>Γ</sub> + h)³</>} d={<>G·M<sub>Γ</sub></>} /></Sqrt></>, note: "T = 2πr/υ με r = R_Γ + h", box: 14 },
  { label: "Ταχύτητα διαφυγής", f: <>υ<sub>δ</sub> = <Sqrt><Frac n={<>2G·M<sub>Γ</sub></>} d={<>R<sub>Γ</sub> + h</>} /></Sqrt></>, note: "από ύψος h · από την επιφάνεια h = 0", box: 12 },
];

/** «E_{τρ}» ή «g_Π» → δείκτες (για τις κάρτες των περιπτώσεων). */
function subs(node: string): ReactNode {
  const parts = node.split(/_\{([^}]*)\}|_(\S)/);
  const out: ReactNode[] = [];
  for (let i = 0; i < parts.length; i += 3) {
    if (parts[i]) out.push(parts[i]);
    const sub = parts[i + 1] ?? parts[i + 2];
    if (sub) out.push(<sub key={i}>{sub}</sub>);
  }
  return out;
}

/** «Ποιο εργαλείο πότε»: ό,τι χρησιμοποιούν οι ασκήσεις του κεφαλαίου. Αριθμός = τύπος με κίνηση (1–18), 101+ = Θ, 201+ = Π. */
const TOOL_GROUPS: { title: string; rows: [string, string, number[]][] }[] = [
  {
    title: "Α · Δύναμη και ένταση",
    rows: [
      ["Δύναμη ανάμεσα σε δύο σώματα", "F = GMm/r²", [1, 101]],
      ["«Αν διπλασιαστεί η απόσταση ή η μάζα…»", "Λόγος F′/F (η απόσταση μπαίνει στο τετράγωνο)", [2, 101]],
      ["Πολλές μάζες: συνολική δύναμη ή ένταση σε ένα σημείο", "Διανύσματα: στην ίδια ευθεία προσθέτεις ή αφαιρείς, σε γωνία Πυθαγόρειο ή νόμος συνημιτόνου", [201, 202]],
      ["Σημείο όπου η ολική ένταση είναι 0, «πού ισορροπεί»", "g₁ = g₂ (επαλληλία)", [3, 104]],
      ["Ένταση ή βάρος σε ύψος, «πόσο θα ζυγίζει εκεί»", "Λόγος g/g₀ = (R/r)² με r = R + h", [4, 102]],
      ["Μέσα στη Γη, σε βάθος d", "g = g₀·(R − d)/R", [5]],
      ["Σε άλλο πλανήτη (δίνονται M και R, ή η πυκνότητα)", "Λόγος g_Π/g₀ · με ίδια πυκνότητα: g ∝ R", [6, 103]],
      ["Δεν δίνονται G και M", "GM = g₀R²", [7]],
      ["Μάζα ή πυκνότητα πλανήτη ή άστρου", "Από το g: M = g₀R²/G · από μια τροχιά: M = 4π²r³/(G·T²)", [7]],
      ["Βρίσκω το g από μια βολή σε άλλο πλανήτη", "Κινηματική βολής: y = ½gt²", [214]],
    ],
  },
  {
    title: "Β · Δυναμικό, ενέργεια και έργο",
    rows: [
      ["Δυναμικό ή δυναμική ενέργεια σε ένα σημείο", "V = −GM/r · U = −GMm/r", [8, 105]],
      ["Δυναμικό από πολλές μάζες", "Αριθμοί: απλή πρόσθεση (χωρίς βελάκια)", [201, 203]],
      ["Ενέργεια συστήματος πολλών μαζών", "Άθροισμα για ΚΑΘΕ ζευγάρι μαζών", [203]],
      ["Έργο του βάρους ή του πεδίου από Α σε Β", "W = m·(V_Α − V_Β) = −ΔU", [9, 106]],
      ["Έργο για να φέρω σώμα από το άπειρο ή να το στείλω εκεί", "Στο άπειρο V = 0 και U = 0", [201, 215]],
      ["Επιτρέπεται το m·g·h;", "Μόνο για μικρό ύψος· αλλιώς U = −GMm/r", [113]],
      ["Διαγράμματα g–r, V–r, ενέργειες δορυφόρου", "g ∝ 1/r² · V ∝ −1/r · U = −2K, E = −K", [115]],
    ],
  },
  {
    title: "Γ · Εκτόξευση, πτώση και διαφυγή",
    rows: [
      ["«Πόσο ψηλά θα φτάσει», ταχύτητα σε άλλο ύψος", "ΑΔΜΕ με U = −GMm/r (όχι m·g·h)", [10, 205]],
      ["Πέφτει από μεγάλο ύψος, μετεωρίτης από το άπειρο", "ΑΔΜΕ (στο άπειρο U = 0)", [11, 206]],
      ["«Να διαφύγει», «να φτάσει στο άπειρο»", "ΑΔΜΕ με τελική ενέργεια 0 ⇒ υ_δ = √(2GM/r)", [12, 107]],
      ["Θα διαφύγει ή όχι;", "Ολική ενέργεια E ≥ 0 (ή υ ≥ υ_δ σε εκείνο το σημείο)", [107, 209]],
      ["Φεύγει πιο γρήγορα από την υ_δ: με τι ταχύτητα φτάνει μακριά;", "½υ∞² = ½υ₀² − GM/R", [13]],
      ["Ίδια ταχύτητα διαφυγής για κάθε μάζα, άλλη ενέργεια", "K = m·g₀·R", [12]],
      ["Μηχανή σπρώχνει, πύραυλοι φρενάρουν, τριβή με τον αέρα", "ΘΜΚΕ: W_F + W_βάρους = ΔK", [207, 206]],
      ["Το όχημα ανεβαίνει με σταθερή επιτάχυνση", "Κινηματική: υ = a·t, υ² = 2·a·h", [206]],
    ],
  },
  {
    title: "Δ · Δορυφόροι",
    rows: [
      ["Ταχύτητα ή περίοδος δορυφόρου, ύψος από την ταχύτητα", "Βάρος = κεντρομόλος: GMm/r² = mυ²/r", [14, 209]],
      ["Γιατί δεν πέφτει ο δορυφόρος", "Πέφτει συνέχεια, η Γη καμπυλώνει όσο πέφτει: υ = √(g·r)", [14]],
      ["Δύο δορυφόροι του ίδιου πλανήτη", "Kepler: T₁²/r₁³ = T₂²/r₂³", [15, 109]],
      ["Κινητική, δυναμική, ολική ενέργεια δορυφόρου", "K = GMm/2r · U = −2K · E = −K", [16]],
      ["Ενέργεια για να μπει σε τροχιά ή να αλλάξει τροχιά", "W = E_{τελ} − E_{αρχ} με E = −GMm/2r", [17, 216]],
      ["Χάνει ύψος λόγω τριβής", "W_{τριβής} = ΔE (η E μικραίνει, η K μεγαλώνει)", [210]],
      ["Μεταβολή ορμής σε μισό γύρο", "|Δp| = 2·m·υ", [209]],
      ["Γεωστατικός δορυφόρος", "T = 24 h, μετά Kepler ή βάρος = κεντρομόλος", [18, 112]],
      ["Πότε ξανασυναντιούνται, πότε ξαναπερνά από πάνω", "1/t = 1/T₁ − 1/T₂ (ίδια φορά) · 1/t = 1/T₁ + 1/T₂ (αντίθετη)", [112]],
      ["Ελλειπτική τροχιά: ποιο σημείο είναι πιο γρήγορο", "ΑΔΜΕ ανάμεσα στα δύο σημεία", [110]],
      ["Ελλειπτική τροχιά: πόσες είναι οι ταχύτητες στο περίγειο και στο απόγειο", "2ος νόμος Kepler r_Π·υ_Π = r_Α·υ_Α και ΑΔΜΕ", [230]],
      ["Διπλός αστέρας", "Κοινή περίοδος, m₁r₁ = m₂r₂, στη δύναμη η απόσταση d", [213]],
    ],
  },
  {
    title: "Ε · Ορμή μέσα στο πεδίο",
    rows: [
      ["Δύο σώματα αφήνονται ελεύθερα και πλησιάζουν", "ΑΔΟ (ολική ορμή 0) και ΑΔΜΕ", [208]],
      ["Έκρηξη ή διάσπαση: ένα κομμάτι φεύγει, μένει ή πέφτει", "ΑΔΟ τη στιγμή της έκρηξης, μετά ΑΔΜΕ για κάθε κομμάτι", [211]],
      ["Κρούση δορυφόρων, συσσωμάτωμα", "ΑΔΟ, μετά ενέργεια ή διαφυγή του συσσωματώματος", [212]],
      ["Ρυθμός μεταβολής ορμής dp/dt", "dp/dt = ΣF (εδώ η βαρυτική δύναμη)", [208]],
    ],
  },
  {
    title: "Ζ · Βάρος και αβαρία",
    rows: [
      ["Ζυγαριά στον Ισημερινό, περιστροφή της Γης", "m·g₀ − N = m·ω²·R", [114]],
      ["Γιατί αιωρούνται τα σώματα στον δορυφόρο", "Πέφτουν όλα μαζί: N = 0 (το βάρος υπάρχει)", [215]],
    ],
  },
];

function refLabel(n: number) {
  if (n === 230) return "Π18";
  if (n >= 200) return `Π${n - 200}`;
  if (n >= 100) return `Θ${n - 100}`;
  return String(n);
}

/** «g_Π» → g με δείκτη Π (ένα γράμμα δείκτη). */
function withSubs(node: string): ReactNode {
  if (!node.includes("_")) return node;
  const parts = node.split(/_(\S)/);
  return parts.map((p, i) => (i % 2 ? <sub key={i}>{p}</sub> : p));
}

const PLAN = [
  { day: 1, what: "Η θεωρία με κίνηση, οι σημειώσεις από τα βίντεο και οι 10 βασικοί τύποι", href: "#eisagogi", time: "≈ 75΄" },
  { day: 2, what: "Οι 18 τύποι με κίνηση (ενότητες 1–5), «Ποιο εργαλείο πότε» και οι 18 εύκολες ασκήσεις", href: "#enotita-1", time: "≈ 70΄" },
  { day: 3, what: "Περιπτώσεις θεωρίας Θ1–Θ15 (πρώτα τις ● ασκήσεις)", href: "#k101", time: "≈ 60΄" },
  { day: 4, what: "Προβλήματα Π1–Π12: δύναμη, δυναμικό, εκτόξευση, δορυφόροι, έκρηξη και κρούση", href: "#k201", time: "≈ 70΄" },
  { day: 5, what: "Προβλήματα Π13–Π18: διπλός αστέρας, ενέργεια για τροχιά και η έλλειψη Π18 για διαγωνισμό", href: "#k213", time: "≈ 70΄" },
  { day: 6, what: "Οι 14 παγίδες και τα 2 εύκολα τεστ", href: "#pagides", time: "≈ 60΄" },
  { day: 7, what: "Μέτρια και δύσκολα τεστ, επανάληψη ό,τι σου προτείνουν", href: "#tests", time: "≈ 70΄" },
];

const STEPS = [
  { n: "★", id: "istories", label: "Οι 6 ιστορίες" },
  { n: 1, id: "theoria", label: "Θεωρία" },
  { n: "1α", id: "vivlio", label: "Θεωρία βιβλίου" },
  { n: 2, id: "askiseis", label: "Εύκολες ασκήσεις" },
  { n: 3, id: "periptoseis-theorias", label: "Περιπτώσεις θεωρίας" },
  { n: 4, id: "periptoseis-provlimaton", label: "Περιπτώσεις προβλημάτων" },
  { n: "★", id: "pagides", label: "Οι παγίδες" },
  { n: 5, id: "tests", label: "Τεστ" },
];

/** Μεγάλος τίτλος για κάθε ένα από τα 5 βήματα του μαθήματος. */
function PartTitle({ n, id, title, text }: { n: number | string; id: string; title: string; text: string }) {
  return (
    <div id={id} className="scroll-mt-20 flex items-start gap-4 px-1 pt-6">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#2c2825] text-2xl font-bold text-white">{n}</span>
      <div>
        <h2 className="text-2xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
        <p className="mt-1 max-w-3xl text-[15px] leading-7 text-[#5c534c]">{text}</p>
      </div>
    </div>
  );
}

const th = "border-b border-black/10 px-3 py-2 text-left font-semibold text-[#1c2433]";
const td = "border-b border-black/5 px-3 py-2 align-top";

export default function VarytikoPage() {
  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 py-5 text-[#2c2825] sm:px-8 sm:py-8">
      <BackToStory />
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/mixalis" prefetch={false} className="text-sm font-semibold text-[#857261] hover:text-[#5f5045]">
              ← Τα μαθήματά μου
            </Link>
            <Link href="/mixalis/pedio" prefetch={false} className="text-sm font-semibold text-[#857261] hover:text-[#5f5045]">
              Ηλεκτρικό πεδίο →
            </Link>
            <Link href="/mixalis/varytiko/thema2" prefetch={false} className="text-sm font-semibold text-[#c9822f] hover:text-[#a96a20]">
              Θέμα 2 · Προπόνηση που προσαρμόζεται →
            </Link>
            <Link href="/mixalis/varytiko/quiz" prefetch={false} className="text-sm font-semibold text-[#c9822f] hover:text-[#a96a20]">
              Quiz Θέματος 2 · 40 ερωτήσεις →
            </Link>
          </div>
          <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-[#c9822f]">Φυσική Β΄ Λυκείου</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">Βαρυτικό πεδίο</h1>
          <p className="mt-4 max-w-3xl text-[15px] leading-7 text-[#5c534c] sm:text-base">
            Όλο το κεφάλαιο σε <b>5 βήματα</b>, με τη σειρά: <b>1.</b> Θεωρία με κίνηση. <b>2.</b> Απλές ασκήσεις για να μάθεις τους
            τύπους. <b>3.</b> Οι περιπτώσεις των ασκήσεων θεωρίας. <b>4.</b> Οι περιπτώσεις των προβλημάτων. Οι παγίδες και <b>5.</b> τεστ με χρονόμετρο. Κάθε
            περίπτωση εξηγείται μία φορά με κινούμενο σχέδιο, και από κάτω έχει τις ίδιες ασκήσεις του βιβλίου και της Τράπεζας Θεμάτων για εξάσκηση.
          </p>
        </header>

        <StudyBar lesson="varytiko" />

        <section className="rounded-3xl border border-black/10 bg-white p-4 shadow-sm sm:p-5" aria-label="Πλάνο διαβάσματος">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9822f]">Από πού να ξεκινήσω;</p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">Πλάνο σε 7 μέρες</h2>
            </div>
            <p className="max-w-md text-sm text-[#5c534c]">Η σελίδα είναι μεγάλη επίτηδες. Μην τη διαβάσεις μονορούφι: μία «μέρα» τη φορά, και πάτα «Τελείωσα» σε κάθε κομμάτι για να βλέπεις την πρόοδο.</p>
          </div>
          <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {PLAN.map((p) => (
              <li key={p.day}>
                <a href={p.href} className="flex h-full gap-3 rounded-2xl border border-black/10 bg-[#fbf8f3] p-3 hover:bg-[#f3efe8]">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#2c2825] text-sm font-bold text-white">{p.day}</span>
                  <span>
                    <span className="block text-sm font-semibold leading-5 text-[#2c2825]">{p.what}</span>
                    <span className="mt-0.5 block text-xs text-[#857261]">Μέρα {p.day} · {p.time}</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </section>

        <nav className="sticky top-2 z-10 rounded-2xl border border-black/10 bg-white/90 p-2 shadow-sm backdrop-blur" aria-label="Τα 5 βήματα">
          <div className="flex gap-1.5 overflow-x-auto text-sm font-semibold">
            {STEPS.map((st) => (
              <a key={st.id} href={`#${st.id}`} className="shrink-0 rounded-full px-3 py-1.5 text-[#4d4138] hover:bg-[#f3efe8]">
                {typeof st.n === "number" ? `${st.n}.` : st.n} {st.label}
              </a>
            ))}
          </div>
        </nav>

        <section id="istories" data-study-lesson="varytiko" data-study-id="istories" className="scroll-mt-20 rounded-3xl border border-black/10 bg-white px-4 py-6 shadow-sm sm:px-8 sm:py-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9822f]">Ξεκίνα από εδώ</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-4xl">Οι 6 ιστορίες του βαρυτικού πεδίου</h2>
          <p className="mt-2 max-w-3xl text-[16px] leading-7 text-[#5c534c]">
            Όλο το κεφάλαιο είναι 6 ιστορίες. Σε κάθε ιστορία ένα σώμα κάνει κάτι (απομακρύνεται, εκτοξεύεται, πέφτει, γίνεται δορυφόρος…) και εμείς το
            παρακολουθούμε στιγμή προς στιγμή: πού είναι, πόσο γρήγορα πάει, πόση κινητική (K), δυναμική (U) και ολική (E) ενέργεια έχει, και <b>γιατί</b>. Όλες οι 33
            περιπτώσεις ασκήσεων πιο κάτω είναι κομμάτια από αυτές τις ιστορίες.
          </p>
          <div className="mt-5">
            <Stories />
          </div>
          <StudyMark lesson="varytiko" id="istories" title="Οι 6 ιστορίες" path="/mixalis/varytiko" className="mt-5" />
        </section>

        <PartTitle n={1} id="theoria" title="Θεωρία" text="Πρώτα η θεωρία του βιβλίου ερώτηση προς ερώτηση, μετά οι διαφάνειες με κίνηση και οι 18 τύποι του κεφαλαίου. Κάθε τύπος έχει δικό του κινούμενο σχέδιο με λυμένο παράδειγμα." />

        <BookTheory />

        <section id="eisagogi" data-study-lesson="varytiko" data-study-id="eisagogi" className="scroll-mt-20 rounded-3xl border border-black/10 bg-white p-3 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-end justify-between gap-3 px-2 pb-3 pt-1 sm:px-1">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9822f]">Ξεκίνα από εδώ</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Η θεωρία με κίνηση: πρώτη γνωριμία με το βαρυτικό πεδίο</h2>
              <p className="mt-1 max-w-3xl text-[15px] leading-7 text-[#5c534c]">
                19 διαφάνειες με κινούμενα σχέδια: από το μήλο του Newton μέχρι τον γεωστατικό δορυφόρο. Κάθε ενότητα πιο κάτω έχει κουμπί που σε φέρνει στις
                διαφάνειές της.
              </p>
            </div>
            <a href="/mixalis/varytiko-intro.html" target="_blank" rel="noopener" className="shrink-0 rounded-full border border-black/10 bg-white px-4 py-1.5 text-sm font-semibold hover:bg-[#f3efe8]">
              Σε πλήρη οθόνη ↗
            </a>
          </div>
          <VarytikoIntroEmbed />
          <StudyMark lesson="varytiko" id="eisagogi" title="Εισαγωγή στο βαρυτικό πεδίο" path="/mixalis/varytiko" className="mt-4 px-2 sm:px-1" />
        </section>

        <section id="video" data-study-lesson="varytiko" data-study-id="video" className="scroll-mt-20 rounded-3xl border border-black/10 bg-white p-3 shadow-sm sm:p-6">
          <div className="px-2 pb-2 pt-1 sm:px-1">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9822f]">Σημειώσεις από τα βίντεο</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Η παράδοση του καθηγητή, καθαρογραμμένη</h2>
            <p className="mt-1 max-w-3xl text-[15px] leading-7 text-[#5c534c]">
              Έλξη Ήλιου–Γης, βαρυτικό πεδίο, δυναμικό, ταχύτητα διαφυγής και δορυφόροι: με σχήματα, λυμένα παραδείγματα βήμα βήμα και ερωτήσεις σε κάθε κομμάτι.
            </p>
          </div>
          <VideoNotesClient />
          <StudyMark lesson="varytiko" id="video" title="Σημειώσεις από τα βίντεο" path="/mixalis/varytiko" className="mt-4 px-2 sm:px-1" />
        </section>

        <section id="typoi" className="scroll-mt-20 rounded-3xl border border-black/10 bg-white p-4 shadow-sm sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9822f]">Οι τύποι με μια ματιά</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Οι 10 βασικοί τύποι του βαρυτικού πεδίου</h2>
          <p className="mt-1 max-w-3xl text-[15px] leading-7 text-[#5c534c]">
            Η σελίδα του τετραδίου, καθαρογραμμένη. Μάθε αυτούς πρώτα. Ο σύνδεσμος σε κάθε τύπο σε πάει στο σχέδιο που τον δείχνει με κίνηση.
          </p>
          <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {QUICK.map((q, i) => (
              <li key={q.label} className="flex min-h-[150px] flex-col rounded-2xl border border-black/10 bg-[#fbf8f3] p-3">
                <span className="flex items-center gap-2">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#2c2825] text-sm font-bold text-white">{i + 1}</span>
                  <span className="text-sm font-semibold text-[#1c2433]">{q.label}</span>
                </span>
                <span className="my-3 flex flex-1 items-center justify-center text-center font-serif text-lg text-[#1c2433]">{q.f}</span>
                <span className="text-xs leading-5 text-[#5c534c]">{withSubs(q.note)}</span>
                <a href={`#k${q.box}`} className="mt-1 text-xs font-semibold text-[#1f6fd1] hover:underline">
                  → δες το με κίνηση (τύπος {q.box})
                </a>
              </li>
            ))}
          </ol>
          <div className="mt-5">
            <Note tone="info" title="Σε ύψος h από την επιφάνεια">
              Η απόσταση από το κέντρο της Γης είναι <b>r = R<sub>Γ</sub> + h</b>. Γι' αυτό στους τύπους των δορυφόρων και της διαφυγής βλέπεις R<sub>Γ</sub> + h στη θέση του r.
            </Note>
          </div>
        </section>

        <nav className="rounded-2xl border border-black/10 bg-white p-2 shadow-sm" aria-label="Οι 18 τύποι ανά ενότητα">
          <div className="flex gap-1.5 overflow-x-auto text-sm font-semibold">
            {["Newton", "Ένταση g", "Δυναμικό & ΑΔΜΕ", "Διαφυγή", "Δορυφόροι"].map((name, i) => (
              <a key={name} href={`#enotita-${i + 1}`} className="shrink-0 rounded-full px-3 py-1.5 text-[#4d4138] hover:bg-[#f3efe8]">
                {i + 1}. {name}
              </a>
            ))}
            <a href="#odigos" className="shrink-0 rounded-full px-3 py-1.5 text-[#4d4138] hover:bg-[#f3efe8]">
              Ποιο εργαλείο πότε
            </a>
          </div>
        </nav>

        <section className="rounded-3xl border border-black/10 bg-white p-5 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9822f]">Κινούμενα σχέδια</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Πώς διαβάζεις τα σχέδια</h2>
          <ol className="mt-4 max-w-3xl list-decimal space-y-2 pl-5 text-[15px] leading-7 text-[#3d4452]">
            <li>
              Διάβασε το <b>«Τι βλέπεις»</b> και τα <b>Δεδομένα</b>: είναι σαν την εκφώνηση μιας άσκησης.
            </li>
            <li>
              Το σχέδιο παίζει <b>ένα βήμα τη φορά</b> και σταματά. Διάβασε την εξήγηση και πάτα <b>«Επόμενο βήμα»</b>.
            </li>
            <li>
              Πριν ανοίξεις τη λύση, προσπάθησε να τη γράψεις μόνος σου. Μετά πάτα <b>«Δείξε τη λύση»</b> και σύγκρινε.
            </li>
          </ol>
          <div className="mt-5 grid gap-3 lg:grid-cols-2">
            <div className="rounded-2xl border border-black/10 bg-[#fbf8f3] p-4 text-sm leading-6 text-[#3d4452]">
              <p className="font-semibold text-[#1c2433]">Τα χρώματα</p>
              <p className="mt-1">
                <span className="font-semibold text-[#1f9d55]">Πράσινο</span> = ένταση g ·{" "}
                <span className="font-semibold text-[#d9342b]">κόκκινο</span> = δύναμη (βάρος) ·{" "}
                <span className="font-semibold text-[#1f6fd1]">μπλε</span> = ταχύτητα ·{" "}
                <span className="font-semibold text-[#e08a1e]">πορτοκαλί</span> = δυναμικό ή ενέργεια ·{" "}
                <span className="font-semibold text-[#7a5cc2]">μωβ</span> = Σελήνη.
              </p>
            </div>
            <div className="rounded-2xl border border-black/10 bg-[#fbf8f3] p-4 text-sm leading-6 text-[#3d4452]">
              <p className="font-semibold text-[#1c2433]">Σταθερές</p>
              <p className="mt-1">
                <b>G</b> = 6,67·10⁻¹¹ N·m²/kg² · <b>g₀</b> = 10 m/s² · <b>R</b> = 6.400 km = 6,4·10⁶ m · <b>M</b> ≈ 6·10²⁴ kg · <b>r = R + h</b> (από το κέντρο).
              </p>
            </div>
          </div>
        </section>

        <VarytikoAnimationsClient />

        <section id="odigos" className="scroll-mt-20 rounded-3xl border border-black/10 bg-white p-5 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9822f]">Οδηγός για τις ασκήσεις</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Ποιο εργαλείο πότε</h2>
          <p className="mt-2 text-[15px] leading-7 text-[#3d4452]">
            Πριν γράψεις τύπο, διάβασε τι σου ζητάει η εκφώνηση και βρες τη γραμμή της. Στη στήλη «Δες» πατάς τον αριθμό για τον τύπο με κίνηση ή το Θ/Π για λυμένη
            περίπτωση.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-[15px] text-[#3d4452]">
              <thead>
                <tr>
                  <th className={th}>Η άσκηση ζητάει / λέει…</th>
                  <th className={th}>Εργαλείο</th>
                  <th className={th}>Δες</th>
                </tr>
              </thead>
              <tbody>
                {TOOL_GROUPS.map((g) => (
                  <Fragment key={g.title}>
                    <tr>
                      <td colSpan={3} className="bg-[#f7f1e8] px-3 py-2 text-sm font-bold text-[#8a5a22]">
                        {g.title}
                      </td>
                    </tr>
                    {g.rows.map(([a, b, refs]) => (
                      <tr key={a}>
                        <td className={td}>{a}</td>
                        <td className={td}>{subs(b)}</td>
                        <td className={`${td} whitespace-nowrap`}>
                          {refs.map((n, i) => (
                            <span key={n}>
                              {i ? " · " : ""}
                              <a href={`#k${n}`} className="font-semibold text-[#2f5d8a] hover:underline">
                                {refLabel(n)}
                              </a>
                            </span>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="mt-8 text-xl font-semibold tracking-tight">Βαρυτικό και ηλεκτρικό πεδίο δίπλα δίπλα</h3>
          <p className="mt-2 text-[15px] leading-7 text-[#3d4452]">
            Οι τύποι είναι οι ίδιοι: αλλάζεις <b>G → k</b>, <b>M → Q</b>, <b>m → q</b>. Η μεγάλη διαφορά είναι τα πρόσημα: η βαρύτητα είναι <b>μόνο ελκτική</b>.
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-[15px] text-[#3d4452]">
              <thead>
                <tr>
                  <th className={th}>Μέγεθος</th>
                  <th className={th}>Βαρυτικό</th>
                  <th className={th}>Ηλεκτρικό</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Πηγή", "Μάζα M", "Φορτίο Q"],
                  ["Δύναμη", "F = GMm/r²", "F = k|Qq|/r²"],
                  ["Ένταση", "g = GM/r² (N/kg)", "E = k|Q|/r² (N/C)"],
                  ["Δυναμικό", "V = −GM/r (J/kg)", "V = kQ/r (V)"],
                  ["Δυναμική ενέργεια", "U = −GMm/r", "U = kQq/r"],
                  ["Είδος δύναμης", "Πάντα έλξη", "Έλξη ή άπωση"],
                  ["Σταθερά", "G = 6,67·10⁻¹¹ N·m²/kg²", "k = 9·10⁹ N·m²/C²"],
                ].map(([a, b, c]) => (
                  <tr key={a}>
                    <td className={td}>{a}</td>
                    <td className={td}>{b}</td>
                    <td className={td}>{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6">
            <Note tone="warn" title="Οι πιο συχνές παγίδες">
              <ul className="mt-1 space-y-1">
                <li>• Βάζεις h αντί για r. Το r μετράει από το <b>κέντρο</b>: r = R + h.</li>
                <li>• Ξεχνάς να κάνεις km σε m και ώρες σε s (24 h = 86.400 s).</li>
                <li>• Χρησιμοποιείς mgh σε μεγάλα ύψη. Ισχύει μόνο όταν το h είναι πολύ μικρότερο από το R.</li>
                <li>• Χάνεις το «−» στο V, στο U και στην E του δορυφόρου.</li>
                <li>• Διπλάσιο r: F και g πάνε στο 1/4, ενώ V, U και E στο 1/2.</li>
                <li>• Στην επιφάνεια το σώμα είναι ακίνητο: εκεί E = U, όχι −GMm/2R.</li>
              </ul>
            </Note>
          </div>
        </section>

        <PartTitle
          n={2}
          id="askiseis"
          title="Απλές, εύκολες ασκήσεις"
          text="Μία άσκηση για κάθε τύπο του κεφαλαίου, κάθε φορά με άλλο ζητούμενο. Γράψε το αποτέλεσμα και πάτα «Έλεγχος». Αν κολλήσεις, ο σύνδεσμος σε πάει στον τύπο με κίνηση."
        />
        <section className="rounded-3xl border border-black/10 bg-white p-4 shadow-sm sm:p-6">
          <DrillsClient />
        </section>

        <PartTitle
          n={3}
          id="periptoseis-theorias"
          title="Οι περιπτώσεις των ασκήσεων θεωρίας"
          text="Όλες οι ερωτήσεις θεωρίας του βιβλίου (10.7–10.67) και τα Θέματα Β της Τράπεζας, χωρισμένα σε 15 περιπτώσεις. Κάθε περίπτωση: τι ζητάει, τα δεδομένα, το πρόβλημα με κίνηση και η λύση εξηγημένη. Δίπλα, οι ίδιες ασκήσεις για εξάσκηση."
        />
        <section className="rounded-3xl border border-[#6a4c93]/30 bg-[#f7f3fb] p-4 sm:p-6">
          <TheoryCasesClient />
        </section>

        <PartTitle
          n={4}
          id="periptoseis-provlimaton"
          title="Οι περιπτώσεις των προβλημάτων"
          text="Τα προβλήματα του βιβλίου (10.1–10.6, 10.68–10.98) και τα Θέματα Δ της Τράπεζας, χωρισμένα σε 17 περιπτώσεις. Η Π18 είναι για διαγωνισμό: ελλειπτική τροχιά με τον 2ο νόμο του Kepler και ΑΔΜΕ. Ίδιος τρόπος: εξήγηση με κίνηση μία φορά, και μετά οι ίδιες ασκήσεις, για να δεις πολλά διαφορετικά προβλήματα."
        />
        <section className="rounded-3xl border border-[#1f6fd1]/30 bg-[#f1f6fd] p-4 sm:p-6">
          <ProblemCasesClient />
        </section>

        <PartTitle
          n="★"
          id="pagides"
          title="Οι παγίδες: πριν από τα τεστ"
          text="14 λάθη που φαίνονται απόλυτα λογικά, και γι' αυτό κοστίζουν μονάδες. Απάντησε πρώτα με το ένστικτο, μετά διάβασε τι σου έρχεται στο μυαλό, τι συμβαίνει στ' αλήθεια, τον τύπο και ένα κόλπο για να το θυμάσαι."
        />
        <section className="rounded-3xl border border-[#d9342b]/25 bg-[#fff8f6] p-4 sm:p-6">
          <PagidesClient />
        </section>

        <PartTitle
          n={5}
          id="tests"
          title="Τεστ με χρονόμετρο"
          text="2 εύκολα (15 λεπτά), 2 μέτρια (25 λεπτά) και 2 δύσκολα (40 λεπτά). Κάθε τεστ έχει Θέμα Β και Θέμα Δ, με ασκήσεις που δεν έχεις δει λυμένες πιο πάνω."
        />
        <p className="px-1 text-[15px] leading-7 text-[#5c534c]">
          Για το Θέμα 2 μόνο:{" "}
          <Link href="/mixalis/varytiko/quiz" prefetch={false} className="font-semibold text-[#8a5417] underline underline-offset-4">
            40 quiz σε μορφή Τράπεζας (εύκολα, μέτρια, δύσκολα)
          </Link>
          .
        </p>
        <section className="rounded-3xl border border-black/10 bg-white p-4 shadow-sm sm:p-6">
          <TestsClient />
        </section>

        <p className="pb-6 text-center text-xs text-[#857261]">
          Πηγές: Καρατζίκος (θεωρία, μεθοδολογία, ερωτήσεις και ασκήσεις, σελ. 558–598) και Τράπεζα Θεμάτων Φυσικής Προσανατολισμού Β΄ Λυκείου (64 θέματα).
        </p>
      </div>
    </main>
  );
}
