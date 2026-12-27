"use client";

import { AnimCard } from "@/components/mixalis/pedio/AnimCard";
import type { ECase } from "@/components/mixalis/pedio/kitE";
import { QuickCheck } from "@/components/mixalis/pedio/PedioExtras";
import { EKFONISEIS } from "./ekfoniseis";
import { M } from "./MathText";
import { section1, section2, section3 } from "./scenes-1";
import { section4, section5 } from "./scenes-2";

type Quiz = { q: string; options: string[]; correct: number; why: string };

const TF = ["Σωστό", "Λάθος"];

/** First slide (scene name in varytiko-intro.html) and slide numbers of each section's theory. */
export const SECTIONS: { title: string; color: string; bg: string; intro: string; theory: { id: string; slides: string }; cases: ECase[]; quiz: Quiz[] }[] = [
  {
    title: "Νόμος της παγκόσμιας έλξης",
    color: "#1f8a70",
    bg: "#e9f6f1",
    intro: "Κάθε δύο μάζες έλκονται με F = G·m₁·m₂/r². Το r είναι από κέντρο σε κέντρο και μπαίνει στο τετράγωνο. Όταν υπάρχουν πολλά σώματα, οι δυνάμεις (και οι εντάσεις) προστίθενται σαν διανύσματα.",
    theory: { id: "newton", slides: "2–4" },
    cases: section1,
    quiz: [
      { q: "Τριπλασιάζουμε την απόσταση δύο σωμάτων. Η δύναμη έλξης γίνεται:", options: ["F/3", "F/9", "3F"], correct: 1, why: "F = G·m₁·m₂/r²: με 3r στον παρονομαστή μπαίνει 9r², άρα F/9." },
      { q: "«Η Γη έλκει τη Σελήνη με μεγαλύτερη δύναμη από αυτή με την οποία η Σελήνη έλκει τη Γη.»", options: TF, correct: 1, why: "Δράση–αντίδραση: οι δύο δυνάμεις έχουν πάντα ίσα μέτρα, όσο διαφορετικές κι αν είναι οι μάζες." },
      { q: "Το σημείο ανάμεσα σε Γη και Σελήνη όπου η ολική ένταση είναι 0 βρίσκεται:", options: ["στη μέση της απόστασης", "πιο κοντά στη Γη", "πιο κοντά στη Σελήνη"], correct: 2, why: "Πρέπει να είσαι κοντά στο ελαφρύτερο σώμα για να «αντέξει» την έλξη του βαρύτερου. Βγαίνει στο 0,9d από τη Γη." },
    ],
  },
  {
    title: "Ένταση του βαρυτικού πεδίου",
    color: "#1f6fd1",
    bg: "#eaf2fd",
    intro: "Η ένταση είναι η δύναμη ανά κιλό: g = F/m = G·M_Γ/r². Δείχνει προς το κέντρο. Είναι μέγιστη στην επιφάνεια: πάνω μικραίνει σαν 1/r², μέσα στη Γη μικραίνει γραμμικά ως το 0.",
    theory: { id: "ratio", slides: "5–10" },
    cases: section2,
    quiz: [
      { q: "Σε ύψος h = R_Γ πάνω από την επιφάνεια, το g είναι:", options: ["g₀/2", "g₀/4", "g₀/9"], correct: 1, why: "r = 2R_Γ, άρα g = g₀·(R_Γ/2R_Γ)² = g₀/4." },
      { q: "Πού είναι μέγιστη η ένταση του βαρυτικού πεδίου της Γης;", options: ["στο κέντρο της", "στην επιφάνειά της", "στο άπειρο"], correct: 1, why: "Μέσα στη Γη μικραίνει ως το 0 στο κέντρο, έξω μικραίνει σαν 1/r². Η μέγιστη τιμή είναι στην επιφάνεια." },
      { q: "«Ένας αστροναύτης σε τροχιά έχει μικρότερη μάζα από ό,τι στη Γη.»", options: TF, correct: 1, why: "Η μάζα δεν αλλάζει ποτέ. Μικρότερο είναι το βάρος w = m·g, γιατί το g είναι μικρότερο εκεί." },
      { q: "Ποια σχέση σου επιτρέπει να γράψεις το G·M_Γ χωρίς να ξέρεις G και M_Γ;", options: ["G·M_Γ = g₀·R_Γ", "G·M_Γ = g₀·R_Γ²", "G·M_Γ = g₀/R_Γ²"], correct: 1, why: "Από g₀ = G·M_Γ/R_Γ² πολλαπλασιάζεις με R_Γ²." },
    ],
  },
  {
    title: "Δυναμικό, δυναμική ενέργεια, ΑΔΜΕ",
    color: "#6a4c93",
    bg: "#f3edfa",
    intro: "V = −G·M_Γ/r (ενέργεια ανά κιλό) και U = −G·M_Γ·m/r. Είναι αρνητικά και μηδενίζονται στο άπειρο. Το έργο του βάρους είναι W = U_Α − U_Β. Για μεγάλα ύψη η ΑΔΜΕ γράφεται με U = −G·M_Γ·m/r, όχι με mgh.",
    theory: { id: "potential", slides: "11–13" },
    cases: section3,
    quiz: [
      { q: "Αν διπλασιαστεί η απόσταση από το κέντρο, το βαρυτικό δυναμικό (σε μέτρο):", options: ["γίνεται μισό", "γίνεται 1/4", "δεν αλλάζει"], correct: 0, why: "V = −G·M_Γ/r έχει r (όχι r²) στον παρονομαστή." },
      { q: "«Η βαρυτική δυναμική ενέργεια ενός δορυφόρου μπορεί να είναι θετική.»", options: TF, correct: 1, why: "U = −G·M_Γ·m/r: όλα τα μεγέθη είναι θετικά, άρα η U είναι πάντα αρνητική (0 μόνο στο άπειρο)." },
      { q: "Σώμα ανεβαίνει από την επιφάνεια σε ύψος R_Γ. Το έργο του βάρους είναι:", options: ["+m·g₀·R_Γ", "−m·g₀·R_Γ/2", "−m·g₀·R_Γ"], correct: 1, why: "W = U_Α − U_Β = −m·g₀·R_Γ − (−m·g₀·R_Γ/2) = −m·g₀·R_Γ/2. Το mgh θα έδινε λάθος −m·g₀·R_Γ." },
    ],
  },
  {
    title: "Ταχύτητα διαφυγής",
    color: "#c9822f",
    bg: "#fdf3e6",
    intro: "Η μικρότερη ταχύτητα για να φτάσει ένα σώμα στο άπειρο: ΑΔΜΕ με τελική ενέργεια 0: υ_δ = √(2·G·M_Γ/R_Γ) = √(2·g₀·R_Γ). Για τη Γη βγαίνει ≈ 11,2 km/s (με τις στρογγυλές τιμές g₀ = 10 m/s² και R_Γ = 6.400 km των ασκήσεων βγαίνει ≈ 11,3 km/s).",
    theory: { id: "escape", slides: "14" },
    cases: section4,
    quiz: [
      { q: "Η ταχύτητα διαφυγής από έναν πλανήτη εξαρτάται από:", options: ["τη μάζα του σώματος", "τη μάζα και την ακτίνα του πλανήτη", "τη διεύθυνση εκτόξευσης"], correct: 1, why: "υ_δ = √(2·G·M/R): μόνο M και R του πλανήτη (και από πού ξεκινάς)." },
      { q: "Σώμα εκτοξεύεται με υ_{αρχ} = υ_δ. Πολύ μακριά από τη Γη η ταχύτητά του:", options: ["τείνει στο 0", "είναι υ_δ", "είναι υ_δ/2"], correct: 0, why: "Η ολική ενέργεια είναι 0, άρα στο άπειρο (U = 0) η K τείνει στο 0." },
    ],
  },
  {
    title: "Δορυφόροι",
    color: "#d9342b",
    bg: "#fcecea",
    intro: "Βάρος = κεντρομόλος: υ = √(G·M_Γ/r), T = 2π√(r³/(G·M_Γ)). Για τους δορυφόρους του ίδιου πλανήτη T²/r³ = σταθερό (Kepler). Ενέργειες: K = G·M_Γ·m/2r, U = −2K, E = −K.",
    theory: { id: "cannon", slides: "15–18" },
    cases: section5,
    quiz: [
      { q: "Ένας δορυφόρος μεταφέρεται σε ψηλότερη κυκλική τροχιά. Η ταχύτητά του:", options: ["αυξάνεται", "μειώνεται", "μένει ίδια"], correct: 1, why: "υ = √(G·M_Γ/r): μεγαλύτερο r, μικρότερη υ." },
      { q: "Στην ψηλότερη τροχιά η ολική ενέργεια E του δορυφόρου:", options: ["αυξάνεται (γίνεται λιγότερο αρνητική)", "μειώνεται", "μένει ίδια"], correct: 0, why: "E = −G·M_Γ·m/2r: όσο μεγαλώνει το r, η E πλησιάζει το 0, άρα μεγαλώνει. Γι' αυτό πρέπει να δώσουμε ενέργεια." },
      { q: "«Δύο δορυφόροι στην ίδια τροχιά με διαφορετικές μάζες έχουν διαφορετική περίοδο.»", options: TF, correct: 1, why: "T = 2π√(r³/(G·M_Γ)): η μάζα του δορυφόρου δεν εμφανίζεται." },
      { q: "Αν r₂ = 4r₁, τότε T₂/T₁ είναι:", options: ["4", "8", "16"], correct: 1, why: "(T₂/T₁)² = (r₂/r₁)³ = 64 ⇒ T₂/T₁ = 8." },
    ],
  },
];

function TheoryLink({ id, slides, color }: { id: string; slides: string; color: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        window.dispatchEvent(new CustomEvent("varytiko-intro-go", { detail: id }));
        document.getElementById("eisagogi")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
      className="mt-4 inline-flex items-center gap-2 rounded-full border-2 bg-white px-4 py-1.5 text-sm font-semibold hover:bg-[#f3efe8]"
      style={{ borderColor: color, color }}
    >
      📘 Η θεωρία της ενότητας με κίνηση: διαφάνειες {slides} ↑
    </button>
  );
}

export function VarytikoAnimations() {
  return (
    <div className="space-y-6">
      {SECTIONS.map((s, i) => {
        const first = s.cases[0].n;
        const last = s.cases[s.cases.length - 1].n;
        return (
          <section key={s.title} id={`enotita-${i + 1}`} className="scroll-mt-20 rounded-3xl border p-4 sm:p-6" style={{ borderColor: s.color, backgroundColor: s.bg }}>
            <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: s.color }}>
              Ενότητα {i + 1} · τύποι {first === last ? first : `${first}–${last}`}
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#1c2433] sm:text-3xl">{s.title}</h2>
            <p className="mt-2 max-w-3xl text-[15px] leading-7 text-[#3d4452]"><M t={s.intro} />
            </p>
            <TheoryLink id={s.theory.id} slides={s.theory.slides} color={s.color} />
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              {s.cases.map((c) => (
                <AnimCard key={c.n} data={c} statement={EKFONISEIS[c.n]} accent={s.color} study={{ lesson: "varytiko", path: "/mixalis/varytiko" }} />
              ))}
            </div>
            <QuickCheck items={s.quiz} color={s.color} />
          </section>
        );
      })}
    </div>
  );
}
