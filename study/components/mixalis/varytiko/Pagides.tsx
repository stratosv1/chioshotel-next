"use client";

import { useEffect, useState } from "react";
import { M } from "./MathText";

/**
 * «Οι παγίδες»: 14 λάθη που φαίνονται σωστά. Κάθε κάρτα ξεκινά με μια
 * ύπουλη ερώτηση· ο Μιχάλης διαλέγει, και μετά ανοίγει η εξήγηση με απλά
 * λόγια, ο τύπος και ένα κόλπο για να το θυμάται.
 */
type Trap = {
  id: string;
  emoji: string;
  title: string;
  color: string;
  question: string;
  options: string[];
  correct: number;
  /** Τι σκέφτεται κανείς αν πέσει στην παγίδα. */
  thought: string;
  /** Η αλήθεια, με απλά λόγια. */
  truth: string;
  formula: string;
  trick: string;
};

const TRAPS: Trap[] = [
  {
    id: "r",
    emoji: "📏",
    title: "Το «ύψος» δεν είναι το «r»",
    color: "#1f6fd1",
    question: "Δορυφόρος κινείται σε ύψος h = 3R_Γ πάνω από τη Γη. Πόση είναι εκεί η ένταση του πεδίου;",
    options: ["g₀/9", "g₀/16", "g₀/3"],
    correct: 1,
    thought: "«Τρεις φορές πιο ψηλά, άρα 3² = 9 φορές μικρότερη.» Λογικό ακούγεται… αλλά μέτρησες από το έδαφος.",
    truth:
      "Η Γη τραβάει σαν να ήταν όλη της η μάζα μαζεμένη σε μια τελεία στο κέντρο της. Οπότε όλοι οι τύποι θέλουν την απόσταση από το ΚΕΝΤΡΟ. Ο δορυφόρος απέχει από το κέντρο R_Γ + 3R_Γ = 4R_Γ, άρα η ένταση είναι 4² = 16 φορές μικρότερη.",
    formula: "r = R_Γ + h   ·   g = g₀·(R_Γ/r)²",
    trick: "Πριν από κάθε τύπο, γράψε πρώτα «r = …». Πάντα.",
  },
  {
    id: "gV",
    emoji: "🎢",
    title: "Ένταση και δυναμικό δεν πέφτουν το ίδιο",
    color: "#6a4c93",
    question: "Στο r = 4R_Γ η ένταση έγινε g₀/16. Τι έγινε το δυναμικό σε σχέση με την επιφάνεια;",
    options: ["V₀/16", "V₀/4", "V₀/2"],
    correct: 1,
    thought: "«Αφού η ένταση έπεσε 16 φορές, θα έπεσε 16 φορές και το δυναμικό.»",
    truth:
      "Η ένταση έχει «r στο τετράγωνο» στον παρονομαστή, οπότε πέφτει πολύ γρήγορα. Το δυναμικό έχει σκέτο r, οπότε πέφτει πιο αργά. Τετραπλάσια απόσταση: η ένταση γίνεται 1/16, το δυναμικό 1/4.",
    formula: "g = G·M_Γ/r²   ·   V = −G·M_Γ/r",
    trick: "Ένταση: «τετράγωνο». Δυναμικό: «σκέτο». Μην αντιγράφεις τον λόγο από το ένα στο άλλο.",
  },
  {
    id: "sum",
    emoji: "➕",
    title: "Βελάκια ή αριθμοί;",
    color: "#1f8a70",
    question: "Δύο ίσες μάζες. Στο μέσο της απόστασής τους, τι ισχύει;",
    options: ["g = 0 και V = 0", "g = 0, αλλά V ≠ 0 (διπλάσιο από της μιας)", "g διπλάσια και V = 0"],
    correct: 1,
    thought: "«Οι δύο μάζες αλληλοεξουδετερώνονται, άρα όλα μηδέν.»",
    truth:
      "Οι εντάσεις είναι βελάκια: στο μέσο δείχνουν αντίθετα και ακυρώνονται. Τα δυναμικά όμως είναι απλοί αρνητικοί αριθμοί, δεν έχουν κατεύθυνση. Δύο αρνητικά δεν κάνουν μηδέν: κάνουν διπλάσιο αρνητικό.",
    formula: "g_{ολ} = g₁ + g₂ (με βελάκια)   ·   V_{ολ} = V₁ + V₂ (με πρόσημα)",
    trick: "Εντάσεις και δυνάμεις: ζωγράφισε βελάκια. Δυναμικά: απλή πρόσθεση.",
  },
  {
    id: "mgh",
    emoji: "🧗",
    title: "Το m·g·h «κλέβει» στα μεγάλα ύψη",
    color: "#c9822f",
    question: "Ανεβάζεις ένα σώμα από την επιφάνεια σε ύψος h = R_Γ. Το m·g₀·h σε σύγκριση με τη σωστή αύξηση της δυναμικής ενέργειας δίνει:",
    options: ["το ίδιο", "τη μισή", "τη διπλάσια"],
    correct: 2,
    thought: "«Το m·g·h το ξέρω από την Α΄ Λυκείου, δουλεύει παντού.»",
    truth:
      "Το m·g·h υποθέτει ότι η g μένει 10 m/s² σε όλη τη διαδρομή. Αλλά όσο ανεβαίνεις, η Γη σε τραβάει όλο και λιγότερο. Άρα το m·g·h βγάζει ΠΑΝΤΑ παραπάνω. Σε ύψος R_Γ βγάζει τα διπλάσια!",
    formula: "m·g₀·h / ΔU = 1 + h/R_Γ   ·   σωστό: U = −G·M_Γ·m/r",
    trick: "Λίγα χιλιόμετρα: m·g·h. Ύψος σαν το R_Γ: μόνο U = −G·M_Γ·m/r.",
  },
  {
    id: "neg",
    emoji: "🌡️",
    title: "Το «μεγαλύτερο» αρνητικό",
    color: "#d9342b",
    question: "Ποια δυναμική ενέργεια είναι μεγαλύτερη: U₁ = −10 J ή U₂ = −50 J;",
    options: ["Η U₂, γιατί 50 > 10", "Η U₁", "Είναι ίσες κατ' απόλυτη τιμή"],
    correct: 1,
    thought: "«Το 50 είναι μεγαλύτερο από το 10.»",
    truth:
      "Σκέψου τη θερμοκρασία: −10 °C είναι ζεστότερα από −50 °C. Το ίδιο εδώ. Όταν ένα σώμα απομακρύνεται, η U πλησιάζει το μηδέν, δηλαδή ΑΥΞΑΝΕΤΑΙ. Στο άπειρο φτάνει το 0, το μέγιστο που μπορεί.",
    formula: "U = −G·M_Γ·m/r   ·   r ↑ ⇒ U ↑ (προς το 0)",
    trick: "Βάλε τους αριθμούς σε θερμόμετρο. Πιο ψηλά = πιο κοντά στο μηδέν.",
  },
  {
    id: "mass",
    emoji: "🐘",
    title: "Ο ελέφαντας και το πουλάκι πάνε το ίδιο γρήγορα",
    color: "#1f6fd1",
    question: "Ένας δορυφόρος 2 τόνων και ένας 200 kg είναι στην ίδια κυκλική τροχιά. Ποιος πηγαίνει πιο γρήγορα;",
    options: ["Ο βαρύς", "Ο ελαφρύς", "Ίδια ταχύτητα"],
    correct: 2,
    thought: "«Ο βαρύς τραβιέται πιο πολύ, άρα πρέπει να τρέχει πιο γρήγορα για να μην πέσει.»",
    truth:
      "Ναι, ο βαρύς τραβιέται πιο πολύ, αλλά είναι και πιο «δύσκολος» να στρίψει. Τα δύο ακριβώς εξισώνονται. Η μάζα του δορυφόρου εμφανίζεται και στις δύο μεριές της εξίσωσης και φεύγει. Γι' αυτό ένα κλειδί που ξεφεύγει από τον αστροναύτη συνεχίζει δίπλα του.",
    formula: "G·M_Γ·m/r² = m·υ²/r   ⇒   υ = √(G·M_Γ/r)",
    trick: "Η ταχύτητα τροχιάς ρωτάει μόνο δύο πράγματα: «ποιος πλανήτης;» και «πόσο μακριά;».",
  },
  {
    id: "weightless",
    emoji: "🧑‍🚀",
    title: "Οι αστροναύτες ΕΧΟΥΝ βάρος",
    color: "#0f7d8c",
    question: "Στον Διαστημικό Σταθμό, στα 400 km, πόση είναι η βαρύτητα σε σύγκριση με το έδαφος;",
    options: ["Μηδέν, γι' αυτό αιωρούνται", "Περίπου 90%", "Περίπου 10%"],
    correct: 1,
    thought: "«Αφού αιωρούνται, δεν υπάρχει βαρύτητα εκεί πάνω.»",
    truth:
      "Τα 400 km είναι ελάχιστα μπροστά στα 6400 km της ακτίνας της Γης. Η βαρύτητα είναι σχεδόν η ίδια! Οι αστροναύτες αιωρούνται επειδή ΠΕΦΤΟΥΝ συνέχεια, μαζί με τον σταθμό, με την ίδια επιτάχυνση. Τίποτα δεν πιέζει τίποτα: η ζυγαριά δείχνει 0, η τριβή είναι 0. Το βάρος υπάρχει, και είναι αυτό που τους κρατάει σε τροχιά.",
    formula: "w = m·g ≠ 0   αλλά   N = 0",
    trick: "«Αβαρία» = πέφτουμε όλοι μαζί. Όχι «δεν υπάρχει βάρος».",
  },
  {
    id: "drag",
    emoji: "🌀",
    title: "Η τριβή που… επιταχύνει",
    color: "#d9342b",
    question: "Η αραιή ατμόσφαιρα φρενάρει έναν δορυφόρο, κι εκείνος κατεβαίνει σε χαμηλότερη τροχιά. Η ταχύτητά του:",
    options: ["Μειώνεται, αφού τον φρενάρει", "Αυξάνεται", "Μένει ίδια"],
    correct: 1,
    thought: "«Η τριβή φρενάρει, άρα η ταχύτητα μικραίνει. Απλό.»",
    truth:
      "Η τριβή του «κλέβει» λίγη ενέργεια και ο δορυφόρος πέφτει λίγο πιο κάτω. Πέφτοντας όμως, το βάρος του δίνει διπλάσια ενέργεια από όση πήρε η τριβή. Αποτέλεσμα: τρέχει πιο γρήγορα, αλλά η συνολική του ενέργεια είναι μικρότερη. Θυμήσου ότι στις χαμηλές τροχιές οι ταχύτητες είναι μεγαλύτερες.",
    formula: "υ = √(G·M_Γ/r) ↑   ·   E = −G·M_Γ·m/2r ↓",
    trick: "Πιο χαμηλά = πιο γρήγορα, αλλά «φτωχότερα» σε ενέργεια.",
  },
  {
    id: "Esurf",
    emoji: "🚀",
    title: "Το E = −G·M_Γ·m/2r δεν ισχύει στην πλατφόρμα",
    color: "#6a4c93",
    question: "Ένας δορυφόρος κάθεται ακίνητος στην πλατφόρμα εκτόξευσης. Η μηχανική του ενέργεια είναι:",
    options: ["−G·M_Γ·m/2R_Γ", "−G·M_Γ·m/R_Γ", "0"],
    correct: 1,
    thought: "«Ο τύπος για την ενέργεια του δορυφόρου είναι −G·M_Γ·m/2r, βάζω r = R_Γ.»",
    truth:
      "Ο τύπος −G·M_Γ·m/2r κρύβει μέσα του την κινητική ενέργεια ενός σώματος που ΓΥΡΙΖΕΙ σε τροχιά. Στην πλατφόρμα ο δορυφόρος δεν κινείται: κινητική 0. Του μένει μόνο η δυναμική.",
    formula: "ακίνητος: E = U = −G·M_Γ·m/R_Γ   ·   σε τροχιά: E = −G·M_Γ·m/2r",
    trick: "Πριν βάλεις το «/2r», ρώτα: «Αυτό το σώμα γυρίζει σε κύκλο;»",
  },
  {
    id: "escape",
    emoji: "🎯",
    title: "Θα ξεφύγει; Ρώτα το πρόσημο",
    color: "#1f8a70",
    question: "Ένα σώμα έχει στην επιφάνεια μηχανική ενέργεια E = −5 J. Αν το πετάξουμε πλάγια αντί για κατακόρυφα:",
    options: ["Θα ξεφύγει", "Δεν θα ξεφύγει, όπως κι αν το πετάξουμε", "Εξαρτάται από τη μάζα του"],
    correct: 1,
    thought: "«Αν το πετάξω με κάποια κλίση, ίσως βρει άλλο δρόμο να φύγει.»",
    truth:
      "Η ενέργεια δεν έχει κατεύθυνση. Αρνητική ενέργεια σημαίνει «χρωστάει» στη Γη και δεν μπορεί να φτάσει στο άπειρο, προς όποια μεριά κι αν το στείλεις. E = 0: φεύγει ίσα ίσα. E > 0: φεύγει και του περισσεύει ταχύτητα.",
    formula: "E = ½mυ² − G·M_Γ·m/r   ·   υ_δ = √(2·G·M_Γ/r)",
    trick: "E < 0 γυρίζει · E = 0 οριακά · E > 0 φεύγει. Η μάζα και η κατεύθυνση δεν μετράνε.",
  },
  {
    id: "dp",
    emoji: "↩️",
    title: "Ίδια ταχύτητα, άλλη ορμή",
    color: "#c9822f",
    question: "Δορυφόρος 1000 kg με ταχύτητα 4000 m/s κάνει μισό γύρο. Πόσο άλλαξε η ορμή του;",
    options: ["0, αφού η ταχύτητα δεν άλλαξε", "4·10⁶ kg·m/s", "8·10⁶ kg·m/s"],
    correct: 2,
    thought: "«Η ταχύτητα είναι σταθερή 4000 m/s, άρα η ορμή δεν άλλαξε.»",
    truth:
      "Η ορμή είναι ΒΕΛΟΣ. Στον μισό γύρο ο δορυφόρος πηγαίνει προς την ακριβώς αντίθετη μεριά. Από «+mυ» έγινε «−mυ»: η αλλαγή είναι 2mυ. Σε ολόκληρο γύρο ξαναγυρίζει στο ίδιο βέλος, άρα αλλαγή μηδέν.",
    formula: "μισός γύρος: |Δp| = 2·m·υ   ·   ολόκληρος: Δp = 0",
    trick: "Μέτρο σταθερό ≠ βέλος σταθερό.",
  },
  {
    id: "meet",
    emoji: "🏃",
    title: "Οι δρομείς στον στίβο",
    color: "#0f7d8c",
    question: "Δορυφόροι με περιόδους 2 h και 6 h, προς την ίδια φορά, ξεκινούν στην ίδια ευθεία. Πότε ξαναβρίσκονται έτσι;",
    options: ["Σε 2 h", "Σε 3 h", "Σε 6 h"],
    correct: 1,
    thought: "«Ο γρήγορος κάνει γύρο σε 2 ώρες, άρα σε 2 ώρες είναι πάλι εκεί.»",
    truth:
      "Σε 2 ώρες ο γρήγορος ξαναγυρίζει στην αφετηρία, αλλά ο αργός έχει προχωρήσει! Είναι σαν δύο δρομείς: ο γρήγορος ξαναπιάνει τον αργό όταν τον «γυρίσει», δηλαδή όταν κάνει έναν γύρο παραπάνω. Σε 3 ώρες ο ένας έχει κάνει 1,5 γύρο, ο άλλος μισό.",
    formula: "ίδια φορά: 1/t = 1/T₁ − 1/T₂   ·   αντίθετες: 1/t = 1/T₁ + 1/T₂",
    trick: "Ο γρήγορος πρέπει να κερδίσει ΕΝΑΝ ολόκληρο γύρο.",
  },
  {
    id: "binary",
    emoji: "💫",
    title: "Διπλός αστέρας: δύο διαφορετικά r",
    color: "#6a4c93",
    question: "Δύο αστέρια με ίσες μάζες απέχουν d και γυρίζουν γύρω από το κοινό τους κέντρο. Ποια είναι η ακτίνα του κύκλου του καθενός;",
    options: ["d", "d/2", "2d"],
    correct: 1,
    thought: "«Η ακτίνα είναι η απόσταση ανάμεσά τους.»",
    truth:
      "Τα δύο αστέρια γυρίζουν γύρω από ένα σημείο ΑΝΑΜΕΣΑ τους. Με ίσες μάζες το σημείο αυτό είναι ακριβώς στη μέση. Στη δύναμη βάζεις όλη την απόσταση d (πόσο απέχουν), στην κεντρομόλο βάζεις την ακτίνα του δικού του κύκλου.",
    formula: "G·m₁m₂/d² = m₁·ω²·r₁   ·   m₁·r₁ = m₂·r₂   ·   d = r₁ + r₂",
    trick: "Δύναμη: «πόσο απέχουν». Κύκλος: «πόσο απέχει από το κέντρο του κύκλου του».",
  },
  {
    id: "years",
    emoji: "📅",
    title: "Χρόνια ή δευτερόλεπτα;",
    color: "#7a3fb0",
    question: "Η Γη κάνει έναν γύρο γύρω από τον Ήλιο σε 1 έτος. Πόσο κάνει ένας πλανήτης σε διπλάσια ακτίνα τροχιάς;",
    options: ["2,83 έτη", "8,9·10⁷ s, άρα πρέπει πρώτα να μετατρέψω", "2 έτη"],
    correct: 0,
    thought: "«Στη Φυσική όλα σε S.I., άρα πρώτα κάνω το έτος δευτερόλεπτα, μετά τα ξαναγυρίζω σε έτη.» Ή: «διπλάσια ακτίνα, διπλάσιος χρόνος».",
    truth:
      "Όταν συγκρίνεις δύο τροχιές γύρω από το ΙΔΙΟ σώμα, κάνεις λόγο: T₂/T₁ = (r₂/r₁)^{3/2}. Σε έναν λόγο οι μονάδες φεύγουν, οπότε το T βγαίνει στη μονάδα που σου έδωσαν. Και δεν είναι διπλάσιος: 2^{3/2} = 2√2 ≈ 2,83. Τα δευτερόλεπτα χρειάζονται μόνο όταν βάζεις αριθμούς μαζί με το G (π.χ. για να βρεις τη μάζα του Ήλιου).",
    formula: "T² ∝ r³   ·   T₂ = T₁·(r₂/r₁)^{3/2}",
    trick: "Λόγος ⇒ μένεις στις μονάδες της άσκησης. G στον τύπο ⇒ όλα σε S.I.",
  },
];

const KEY = "mixalis-varytiko-pagides-v1";

export function Pagides() {
  const [picked, setPicked] = useState<Record<string, number>>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setPicked(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  const pick = (id: string, i: number) => {
    setPicked((prev) => {
      if (prev[id] !== undefined) return prev;
      const next = { ...prev, [id]: i };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const answered = TRAPS.filter((t) => picked[t.id] !== undefined);
  const avoided = answered.filter((t) => picked[t.id] === t.correct).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#2c2825] px-5 py-4 text-white">
        <div>
          <p className="text-lg font-semibold">Πέφτεις στις παγίδες; 🪤</p>
          <p className="text-sm text-white/75">Απάντησε πρώτα με το ένστικτο. Μετά διάβασε γιατί.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-center">
            <p className="text-3xl font-bold text-[#7ee2a8]">{avoided}</p>
            <p className="text-xs text-white/70">τις απέφυγες</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-[#ff9b8f]">{answered.length - avoided}</p>
            <p className="text-xs text-white/70">σε «έπιασαν»</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-white/60">{TRAPS.length - answered.length}</p>
            <p className="text-xs text-white/70">σε περιμένουν</p>
          </div>
          {answered.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                setPicked({});
                try {
                  localStorage.removeItem(KEY);
                } catch {
                  /* ignore */
                }
              }}
              className="rounded-full border border-white/30 px-3 py-1 text-xs font-semibold hover:bg-white/10"
            >
              Από την αρχή
            </button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {TRAPS.map((t, n) => {
          const p = picked[t.id];
          const done = p !== undefined;
          const ok = p === t.correct;
          return (
            <article key={t.id} id={`pagida-${t.id}`} className="scroll-mt-20 overflow-hidden rounded-3xl border bg-white shadow-sm" style={{ borderColor: `${t.color}55` }}>
              <header className="flex items-center gap-3 px-5 py-3 text-white" style={{ background: t.color }}>
                <span className="text-3xl" aria-hidden>
                  {t.emoji}
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/80">Παγίδα {n + 1}</p>
                  <h3 className="text-lg font-semibold leading-tight"><M t={t.title} /></h3>
                </div>
              </header>

              <div className="space-y-4 p-5">
                <p className="text-[15px] font-semibold leading-7 text-[#2c2825]"><M t={t.question} /></p>
                <div className="grid gap-2">
                  {t.options.map((o, i) => {
                    const isPick = p === i;
                    const isRight = i === t.correct;
                    let cls = "border-black/15 bg-white hover:bg-[#f6f2ec]";
                    if (done && isRight) cls = "border-[#1f9d55] bg-[#e9f8ef]";
                    else if (done && isPick) cls = "border-[#d9342b] bg-[#fdecea]";
                    else if (done) cls = "border-black/10 bg-white opacity-60";
                    return (
                      <button
                        key={i}
                        type="button"
                        disabled={done}
                        onClick={() => pick(t.id, i)}
                        className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-left text-[15px] transition ${cls}`}
                      >
                        <span><M t={o} /></span>
                        {done && isRight ? <span aria-hidden>✅</span> : done && isPick ? <span aria-hidden>❌</span> : null}
                      </button>
                    );
                  })}
                </div>

                {done ? (
                  <div className="space-y-3">
                    <p className={`rounded-xl px-4 py-2 text-sm font-semibold ${ok ? "bg-[#e9f8ef] text-[#17693b]" : "bg-[#fdecea] text-[#a3241b]"}`}>
                      {ok ? "Μπράβο, δεν σε έπιασε! 🎉 Διάβασε όμως γιατί οι περισσότεροι πέφτουν μέσα." : "Σε έπιασε, όπως πιάνει τους περισσότερους. Δες γιατί 👇"}
                    </p>
                    <div className="rounded-xl bg-[#faf6ef] px-4 py-3">
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#b0753a]">🤔 Τι σου έρχεται στο μυαλό</p>
                      <p className="mt-1 text-[15px] italic leading-7 text-[#5c534c]"><M t={t.thought} /></p>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: t.color }}>
                        💡 Τι συμβαίνει στ' αλήθεια
                      </p>
                      <p className="mt-1 text-[15px] leading-7 text-[#2c2825]"><M t={t.truth} /></p>
                    </div>
                    <p className="rounded-xl border-2 border-dashed px-4 py-2.5 text-center font-mono text-[15px] font-semibold" style={{ borderColor: `${t.color}88`, color: t.color }}>
                      <M t={t.formula} />
                    </p>
                    <p className="flex gap-2 rounded-xl bg-[#fff4cc] px-4 py-2.5 text-[15px] font-semibold text-[#6b4e00]">
                      <span aria-hidden>🧠</span>
                      <span><M t={t.trick} /></span>
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-[#857261]">Διάλεξε απάντηση για να ανοίξει η εξήγηση.</p>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {answered.length === TRAPS.length ? (
        <p className="rounded-2xl bg-[#e9f8ef] px-5 py-4 text-center text-[15px] font-semibold text-[#17693b]">
          Τις πέρασες όλες! Απέφυγες {avoided} από τις {TRAPS.length}.{" "}
          {avoided === TRAPS.length ? "Τέλειο: είσαι έτοιμος για τα τεστ. 🏆" : "Ξαναδιάβασε τις κόκκινες πριν πας στα τεστ, και πάτα «Από την αρχή» σε λίγες μέρες."}
        </p>
      ) : null}
    </div>
  );
}
