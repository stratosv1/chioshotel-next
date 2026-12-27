"use client";

import { useEffect, useState } from "react";
import { StudyMark } from "@/components/mixalis/study/StudyMark";
import { M, MBlock } from "./MathText";

// Η θεωρία του βοηθήματος (Ενότητα 10, σελ. 553–566) σε κάρτες:
// 5 χρωματιστές ενότητες, κάθε ερώτηση θεωρίας = κάρτα με σχέδιο, βασικό τύπο,
// «με μια ματιά», «όλη η εξήγηση» και μικρό έλεγχο «Το κατάλαβες;».
// Τα πλαίσια = κάρτες που γυρίζουν. Οι μεθοδολογίες = λύσεις βήμα βήμα.
// Οι άγκυρες vivlio-1 … vivlio-14, vivlio-plaisia, vivlio-meth1 … 5 τις χρησιμοποιούν τα quiz.

/* ------------------------------------------------------------ σχέδια */

type Art = "two" | "field" | "arrow" | "potential" | "work" | "trio" | "earth" | "g0" | "orbit" | "period" | "rocket" | "hole" | "compare" | "point";

function ArtSvg({ art, color }: { art: Art; color: string }) {
  const c = color;
  const common = "h-24 w-24 shrink-0 sm:h-28 sm:w-28";
  switch (art) {
    case "two":
      return (
        <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
          <g className="bt-pull-l">
            <circle cx="22" cy="50" r="11" fill={c} />
            <path d="M36 50 H48 M44 45 L49 50 L44 55" stroke="#d9342b" strokeWidth="3" fill="none" />
          </g>
          <g className="bt-pull-r">
            <circle cx="78" cy="50" r="15" fill={c} opacity="0.7" />
            <path d="M60 50 H50 M54 45 L49 50 L54 55" stroke="#d9342b" strokeWidth="3" fill="none" />
          </g>
          <text x="50" y="85" textAnchor="middle" fontSize="11" fill="#5c534c">r</text>
          <line x1="22" y1="75" x2="78" y2="75" stroke="#857261" strokeDasharray="3 3" />
        </svg>
      );
    case "field":
      return (
        <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
          <circle cx="50" cy="50" r="16" fill={c} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <g key={a} transform={`rotate(${a} 50 50)`} className="bt-in">
              <path d="M50 8 V26 M45 21 L50 27 L55 21" stroke="#d9342b" strokeWidth="2.5" fill="none" />
            </g>
          ))}
        </svg>
      );
    case "arrow":
    case "point":
      return (
        <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
          <circle cx="50" cy="78" r="16" fill={c} />
          <circle cx="50" cy="22" r="6" fill="#2c2825" />
          <g className="bt-pulse">
            <path d="M50 30 V52 M44 46 L50 53 L56 46" stroke="#d9342b" strokeWidth="3" fill="none" />
          </g>
          <text x="60" y="44" fontSize="13" fontWeight="700" fill="#d9342b">g</text>
        </svg>
      );
    case "potential":
      return (
        <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
          <line x1="10" y1="22" x2="95" y2="22" stroke="#2c2825" />
          <text x="3" y="25" fontSize="9" fill="#2c2825">0</text>
          <path d="M18 88 C 28 40, 50 28, 92 24" stroke={c} strokeWidth="3.5" fill="none" />
          <circle r="6" fill="#2c2825" className="bt-climb" />
        </svg>
      );
    case "work":
      return (
        <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
          <circle cx="50" cy="90" r="22" fill={c} opacity="0.85" />
          <text x="18" y="60" fontSize="12" fontWeight="700" fill="#2c2825">Α</text>
          <text x="18" y="20" fontSize="12" fontWeight="700" fill="#2c2825">Β</text>
          <line x1="50" y1="62" x2="50" y2="14" stroke="#857261" strokeDasharray="3 3" />
          <circle cx="50" r="6" fill="#2c2825" className="bt-rise" />
        </svg>
      );
    case "trio":
      return (
        <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
          <polygon points="50,15 15,80 85,80" fill="none" stroke="#857261" strokeDasharray="4 4" />
          {[
            [50, 15],
            [15, 80],
            [85, 80],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="9" fill={c} className="bt-pulse" style={{ animationDelay: `${i * 0.3}s` }} />
          ))}
        </svg>
      );
    case "earth":
      return (
        <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
          <circle cx="50" cy="105" r="45" fill={c} />
          <line x1="50" y1="105" x2="50" y2="20" stroke="#2c2825" strokeDasharray="3 3" />
          <text x="54" y="88" fontSize="11" fill="#fff" fontWeight="700">R<tspan dy="3" fontSize="8">Γ</tspan></text>
          <text x="54" y="45" fontSize="11" fill="#2c2825" fontWeight="700">h</text>
          <circle cx="50" cy="20" r="6" fill="#2c2825" className="bt-pulse" />
        </svg>
      );
    case "g0":
      return (
        <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
          <circle cx="50" cy="100" r="42" fill={c} />
          <g className="bt-drop">
            <circle cx="50" cy="20" r="7" fill="#c9822f" />
          </g>
          <text x="62" y="40" fontSize="13" fontWeight="700" fill="#2c2825">g₀</text>
        </svg>
      );
    case "orbit":
    case "period":
      return (
        <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
          <circle cx="50" cy="50" r="15" fill={c} />
          <circle cx="50" cy="50" r="38" fill="none" stroke="#857261" strokeDasharray="4 4" />
          <g className="bt-orbit" style={{ transformOrigin: "50px 50px" }}>
            <circle cx="88" cy="50" r="6" fill="#2c2825" />
          </g>
          {art === "period" && (
            <text x="50" y="54" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">
              T
            </text>
          )}
        </svg>
      );
    case "rocket":
      return (
        <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
          <circle cx="50" cy="110" r="40" fill={c} />
          <g className="bt-launch">
            <path d="M50 52 L57 66 L43 66 Z" fill="#2c2825" />
            <path d="M46 68 L50 78 L54 68" fill="#c9822f" />
          </g>
          <text x="50" y="14" textAnchor="middle" fontSize="14" fontWeight="700" fill="#857261">∞</text>
        </svg>
      );
    case "hole":
      return (
        <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
          <g className="bt-orbit" style={{ transformOrigin: "50px 50px" }}>
            <ellipse cx="50" cy="50" rx="40" ry="14" fill="none" stroke="#c9822f" strokeWidth="3" opacity="0.8" />
          </g>
          <circle cx="50" cy="50" r="16" fill="#111" />
        </svg>
      );
    case "compare":
      return (
        <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
          <circle cx="28" cy="35" r="11" fill={c} />
          <circle cx="72" cy="35" r="11" fill={c} />
          <path d="M42 35 H58" stroke="#d9342b" strokeWidth="3" />
          <circle cx="28" cy="75" r="10" fill="#d9342b" />
          <text x="28" y="79" textAnchor="middle" fontSize="12" fill="#fff" fontWeight="700">+</text>
          <circle cx="72" cy="75" r="10" fill="#1f6fd1" />
          <text x="72" y="79" textAnchor="middle" fontSize="12" fill="#fff" fontWeight="700">−</text>
        </svg>
      );
  }
}

/** Τα δύο διαγράμματα του βιβλίου για το πεδίο της Γης. */
function Graphs() {
  const gPts = Array.from({ length: 60 }, (_, i) => {
    const r = 1 + (i / 59) * 4;
    return `${50 + (r - 1) * 55},${150 - 120 / (r * r)}`;
  }).join(" ");
  const vPts = Array.from({ length: 60 }, (_, i) => {
    const r = 1 + (i / 59) * 4;
    return `${50 + (r - 1) * 55},${20 + 120 / r}`;
  }).join(" ");
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <figure>
        <svg viewBox="0 0 290 170" className="h-auto w-full" role="img" aria-label="Η ένταση g μειώνεται με την απόσταση r σαν 1/r²">
          <line x1="30" y1="150" x2="285" y2="150" stroke="#2c2825" />
          <line x1="30" y1="150" x2="30" y2="10" stroke="#2c2825" />
          <text x="14" y="18" fontSize="13" fontWeight="700" fill="#1f6fd1">g</text>
          <text x="275" y="166" fontSize="12">r</text>
          <text x="46" y="166" fontSize="11">R<tspan dy="3" fontSize="8">Γ</tspan></text>
          <line x1="50" y1="30" x2="50" y2="150" stroke="#857261" strokeDasharray="3 3" />
          <polyline points={gPts} fill="none" stroke="#1f6fd1" strokeWidth="3" />
          <circle cx="50" cy="30" r="4" fill="#1f6fd1" />
        </svg>
        <figcaption className="text-sm leading-6 text-[#4d4138]">
          <b>g–r:</b> μέγιστη στην επιφάνεια, μετά πέφτει σαν <M t="1/r²" />.
        </figcaption>
      </figure>
      <figure>
        <svg viewBox="0 0 290 170" className="h-auto w-full" role="img" aria-label="Το δυναμικό V ανεβαίνει προς το 0 όσο μεγαλώνει το r">
          <line x1="30" y1="20" x2="285" y2="20" stroke="#2c2825" />
          <line x1="30" y1="160" x2="30" y2="10" stroke="#2c2825" />
          <text x="14" y="16" fontSize="13" fontWeight="700" fill="#6a4c93">V</text>
          <text x="20" y="24" fontSize="10">0</text>
          <text x="275" y="14" fontSize="12">r</text>
          <line x1="50" y1="20" x2="50" y2="140" stroke="#857261" strokeDasharray="3 3" />
          <polyline points={vPts} fill="none" stroke="#6a4c93" strokeWidth="3" />
          <circle cx="50" cy="140" r="4" fill="#6a4c93" />
        </svg>
        <figcaption className="text-sm leading-6 text-[#4d4138]">
          <b>V–r:</b> από <M t="−G·M_{Γ}/R_{Γ}" /> ανεβαίνει προς το 0, χωρίς να το φτάνει ποτέ.
        </figcaption>
      </figure>
    </div>
  );
}

/* ------------------------------------------------------------ δεδομένα */

type Check = { q: string; opts: string[]; ok: number; why: string };
type Card = {
  id: string;
  n: number;
  title: string;
  art: Art;
  big: string;
  tag?: string;
  gist: string;
  bullets: string[];
  more: (string | { f: string; tag?: string } | "graphs")[];
  trap?: string;
  check: Check;
};
type Chapter = { key: string; title: string; color: string; soft: string; cards: Card[] };

const CHAPTERS: Chapter[] = [
  {
    key: "A",
    title: "Α · Η έλξη και η ένταση",
    color: "#1f8a70",
    soft: "#e9f6f1",
    cards: [
      {
        id: "vivlio-1",
        n: 1,
        title: "Ο νόμος του Newton: η δύναμη ανάμεσα σε δύο μάζες",
        art: "two",
        big: "F = G·m₁·m₂/r²",
        tag: "(10.1)",
        gist: "Κάθε δύο μάζες τραβιούνται. Η δύναμη μεγαλώνει με τις μάζες και μικραίνει γρήγορα όσο απομακρύνονται.",
        bullets: [
          "Πάντα **ελκτική**, πάνω στην ευθεία που ενώνει τις μάζες.",
          "Για δύο σφαίρες, το r είναι η απόσταση των **κέντρων** τους.",
          "**Δράση–αντίδραση:** ίσα μέτρα, αντίθετες φορές, ακόμα κι αν οι μάζες διαφέρουν πολύ.",
          "Είναι **διατηρητική** και **κεντρική**, όπως η δύναμη Coulomb.",
        ],
        more: [
          "Το G είναι η σταθερά της παγκόσμιας έλξης: G = 6,673·10^{−11} N·m²/kg². Εξαρτάται μόνο από το σύστημα μονάδων. Στις λυμένες εφαρμογές του βιβλίου παίρνουμε G = (20/3)·10^{−11} N·m²/kg².",
          "Για το σύστημα των δύο μαζών, οι δύο δυνάμεις είναι εσωτερικές.",
        ],
        trap: "Η απόσταση είναι στο τετράγωνο: διπλάσια απόσταση ⇒ F/4, τριπλάσια ⇒ F/9.",
        check: { q: "Διπλασιάζω την απόσταση δύο μαζών. Η δύναμη γίνεται:", opts: ["F/2", "F/4", "2F"], ok: 1, why: "Το r είναι στο τετράγωνο στον παρονομαστή: 2² = 4, άρα F/4." },
      },
      {
        id: "vivlio-2",
        n: 2,
        title: "Τι είναι το βαρυτικό πεδίο",
        art: "field",
        big: "Ο χώρος όπου κάθε μάζα δέχεται δύναμη",
        gist: "Κάθε μάζα M «αλλάζει» τον χώρο γύρω της. Αν βάλουμε εκεί μια άλλη μάζα m, θα δεχτεί δύναμη.",
        bullets: ["Κάθε μάζα δημιουργεί γύρω της βαρυτικό πεδίο.", "Το πεδίο το περιγράφουμε με δύο μεγέθη: την **ένταση** g και το **δυναμικό** V."],
        more: [],
        check: { q: "Ποιος δημιουργεί βαρυτικό πεδίο;", opts: ["Κάθε μάζα", "Μόνο οι πλανήτες και τα άστρα", "Μόνο τα φορτισμένα σώματα"], ok: 0, why: "Κάθε μάζα, μεγάλη ή μικρή, δημιουργεί βαρυτικό πεδίο. Των μικρών σωμάτων είναι απλώς πολύ αδύναμο." },
      },
      {
        id: "vivlio-3",
        n: 3,
        title: "Η ένταση του πεδίου σε ένα σημείο",
        art: "arrow",
        big: "g = F/m",
        tag: "(10.2)",
        gist: "Η ένταση λέει πόση δύναμη δέχεται κάθε 1 kg σε εκείνο το σημείο.",
        bullets: [
          "Είναι **διάνυσμα**, με την κατεύθυνση της δύναμης F.",
          "Μονάδα: **1 N/kg = 1 m/s²**.",
          "Σώμα που αφήνεται ελεύθερο αποκτά επιτάχυνση **α = g**.",
          "Χαρακτηρίζει το **σημείο**, όχι το σώμα που βάζουμε.",
        ],
        more: ["Το πηλίκο F/m είναι σταθερό: αν βάλουμε διπλάσια μάζα, διπλασιάζεται και η δύναμη, οπότε η ένταση μένει ίδια."],
        check: { q: "Στο ίδιο σημείο βάζω διπλάσια μάζα. Η ένταση εκεί:", opts: ["μένει ίδια", "διπλασιάζεται", "υποδιπλασιάζεται"], ok: 0, why: "Η F διπλασιάζεται, όμως διαιρείται με διπλάσια m: το g = F/m μένει ίδιο." },
      },
      {
        id: "vivlio-6",
        n: 6,
        title: "Ένταση και δυναμικό γύρω από μια σημειακή μάζα M",
        art: "point",
        big: "g = G·M/r²",
        tag: "(10.7)",
        gist: "Βάζουμε τον νόμο του Newton στο g = F/m: η μάζα m φεύγει και μένει ένας τύπος που εξαρτάται μόνο από τη M και το r.",
        bullets: [
          "Η ένταση δείχνει πάντα **προς τη μάζα M**.",
          "Μια **ομογενής σφαίρα** συμπεριφέρεται σαν όλη της η μάζα να ήταν στο κέντρο, **μόνο για r ≥ R**.",
        ],
        more: [{ f: "F = G·M·m/r²", tag: "(10.5)" }, { f: "g = F/m", tag: "(10.6)" }, { f: "V_{Α} = −G·M/r", tag: "(10.8)" }],
        trap: "Στην ένταση το r είναι στο τετράγωνο, στο δυναμικό όχι.",
        check: { q: "Σε τριπλάσια απόσταση από τη μάζα M, η ένταση γίνεται:", opts: ["g/3", "g/9", "3g"], ok: 1, why: "g = G·M/r²: 3² = 9, άρα g/9." },
      },
    ],
  },
  {
    key: "B",
    title: "Β · Δυναμικό και ενέργεια",
    color: "#6a4c93",
    soft: "#f3edfa",
    cards: [
      {
        id: "vivlio-4",
        n: 4,
        title: "Το δυναμικό σε ένα σημείο",
        art: "potential",
        big: "V_{Α} = W_{Α→∞}/m",
        tag: "(10.3)",
        gist: "Το δυναμικό λέει πόσο έργο θα έκανε το πεδίο σε κάθε 1 kg, αν πήγαινε από το σημείο Α μέχρι το άπειρο.",
        bullets: [
          "Είναι **μονόμετρο** (αριθμός, χωρίς κατεύθυνση). Μονάδα: **1 J/kg**.",
          "Από σημειακή μάζα: **V = −G·M/r**: πάντα αρνητικό, 0 στο άπειρο.",
        ],
        more: [
          "Γιατί αρνητικό; Η μάζα M τραβάει προς τα μέσα, ενώ το σώμα πάει προς τα έξω (στο άπειρο). Δύναμη και μετακίνηση είναι αντίθετες, άρα το έργο του πεδίου είναι αρνητικό, και άρα V < 0.",
        ],
        check: { q: "Το δυναμικό σε ένα σημείο του πεδίου της Γης είναι:", opts: ["θετικό", "αρνητικό", "μηδέν"], ok: 1, why: "V = −G·M/r < 0. Μηδέν γίνεται μόνο στο άπειρο." },
      },
      {
        id: "vivlio-5",
        n: 5,
        title: "Η διαφορά δυναμικού και το έργο",
        art: "work",
        big: "V_{Α} − V_{Β} = W_{Α→Β}/m",
        tag: "(10.4)",
        gist: "Η διαφορά δυναμικού είναι το έργο του πεδίου ανά 1 kg, όταν μια μάζα πηγαίνει από το Α στο Β.",
        bullets: [
          "Ο πιο χρήσιμος τύπος για το έργο: **W_{Α→Β} = m·(V_{Α} − V_{Β})**.",
          "**W > 0:** η μάζα πηγαίνει μόνη της (το πεδίο την τραβάει εκεί).",
          "**W < 0:** από ηρεμία δεν πηγαίνει μόνη της: χρειάζεται εξωτερική δύναμη ή να έχει ήδη κινητική ενέργεια (π.χ. αν την πετάξουμε).",
        ],
        more: ["Επειδή η βαρυτική δύναμη είναι διατηρητική, το έργο δεν εξαρτάται από τη διαδρομή, μόνο από την αρχή και το τέλος."],
        check: {
          q: "m = 2 kg πηγαίνει από V_{Α} = −40 J/kg σε V_{Β} = −10 J/kg. Το έργο του πεδίου είναι:",
          opts: ["+60 J", "−60 J", "−100 J"],
          ok: 1,
          why: "W = m·(V_{Α} − V_{Β}) = 2·(−40 + 10) = −60 J: το σώμα απομακρύνεται, άρα το έργο είναι αρνητικό.",
        },
      },
      {
        id: "vivlio-7",
        n: 7,
        title: "Η δυναμική ενέργεια ενός συστήματος μαζών",
        art: "trio",
        big: "U = −G·m₁·m₂/r",
        tag: "(10.9)",
        gist: "Η U ισούται με το έργο μιας εξωτερικής δύναμης που φέρνει αργά τις μάζες από πολύ μακριά στις θέσεις τους. Βγαίνει αρνητικό, γιατί οι μάζες έλκονται και εμείς απλώς τις «συγκρατούμε».",
        bullets: [
          "Το **αρνητικό πρόσημο** σημαίνει: για να τις χωρίσουμε ως το άπειρο, πρέπει **να δώσουμε ενέργεια**: +G·m₁·m₂/r.",
          "Με **τρεις ή περισσότερες** μάζες: άθροισμα για **κάθε ζευγάρι**, μία φορά το καθένα.",
        ],
        more: [{ f: "U = −G·m₁·m₂/γ − G·m₁·m₃/β − G·m₂·m₃/α" }, "Τρεις μάζες έχουν 3 ζευγάρια, τέσσερις μάζες έχουν 6."],
        check: { q: "Τρεις μάζες σε τρίγωνο: πόσους όρους έχει η U του συστήματος;", opts: ["2", "3", "6"], ok: 1, why: "Ζευγάρια: (1,2), (1,3), (2,3). Ένας όρος για το καθένα." },
      },
    ],
  },
  {
    key: "C",
    title: "Γ · Το πεδίο της Γης",
    color: "#1f6fd1",
    soft: "#eaf2fd",
    cards: [
      {
        id: "vivlio-8",
        n: 8,
        title: "Ένταση και δυναμικό σε ύψος h από τη Γη",
        art: "earth",
        big: "g = G·M_{Γ}/(R_{Γ} + h)²",
        tag: "(10.10)",
        gist: "Οι ίδιοι τύποι με τη σημειακή μάζα, με απόσταση από το κέντρο r = R_{Γ} + h.",
        bullets: [
          "Γη: **R_{Γ} = 6,38·10⁶ m** (στις ασκήσεις 6400 km), **M_{Γ} = 5,98·10²⁴ kg**.",
          "Πάντα **r = R_{Γ} + h**: από το κέντρο, όχι από το έδαφος.",
          "Για **h ≤ 3000 m** το πεδίο θεωρείται **ομογενές** (g ≈ g₀).",
        ],
        more: [{ f: "V_{Α} = −G·M_{Γ}/(R_{Γ} + h)", tag: "(10.11)" }, "graphs"],
        trap: "Ύψος h = R_{Γ} σημαίνει r = 2R_{Γ}: g = g₀/4 και V = V₀/2.",
        check: { q: "Σε ύψος h = R_{Γ} από την επιφάνεια, η ένταση είναι:", opts: ["g₀/2", "g₀/4", "g₀"], ok: 1, why: "r = R_{Γ} + R_{Γ} = 2R_{Γ}, άρα (1/2)² = 1/4." },
      },
      {
        id: "vivlio-9",
        n: 9,
        title: "Η ένταση στην επιφάνεια της Γης",
        art: "g0",
        big: "g₀ = G·M_{Γ}/R_{Γ}²",
        tag: "(10.12)",
        gist: "Βάζουμε h = 0. Βγαίνει g₀ = 9,8 m/s² (στις ασκήσεις 10 m/s²).",
        bullets: ["Το πιο χρήσιμο κόλπο του κεφαλαίου: όταν δεν δίνονται G και M_{Γ}, γράφουμε **G·M_{Γ} = g₀·R_{Γ}²**."],
        more: [],
        check: {
          q: "Η άσκηση δίνει g₀ και R_{Γ}, όχι G και M_{Γ}. Τι γράφω αντί για G·M_{Γ};",
          opts: ["g₀·R_{Γ}²", "g₀·R_{Γ}", "g₀/R_{Γ}²"],
          ok: 0,
          why: "Από g₀ = G·M_{Γ}/R_{Γ}² ⇒ G·M_{Γ} = g₀·R_{Γ}².",
        },
      },
    ],
  },
  {
    key: "D",
    title: "Δ · Δορυφόροι και διαφυγή",
    color: "#c9822f",
    soft: "#fdf3e6",
    cards: [
      {
        id: "vivlio-10",
        n: 10,
        title: "Η ταχύτητα του δορυφόρου",
        art: "orbit",
        big: "υ = √(G·M_{Γ}/(R_{Γ} + h))",
        tag: "(10.13)",
        gist: "Η βαρυτική δύναμη κάνει τη δουλειά της κεντρομόλου: F = F_{κ}.",
        bullets: [
          "Η **μάζα του δορυφόρου φεύγει**: ίδια τροχιά ⇒ ίδια ταχύτητα.",
          "**Πιο ψηλά ⇒ πιο αργά.**",
          "Ενέργειες: **K = G·M_{Γ}·m/(2r)**, **U = −2K**, **E = −K** (E < 0: «δεμένος»).",
        ],
        more: [{ f: "G·M_{Γ}·m/(R_{Γ} + h)² = m·υ²/(R_{Γ} + h)" }],
        check: {
          q: "Δύο δορυφόροι, m και 2m, στην ίδια κυκλική τροχιά. Οι ταχύτητές τους:",
          opts: ["υ₁ = υ₂", "υ₁ = 2υ₂", "υ₂ = 2υ₁"],
          ok: 0,
          why: "Στο υ = √(G·M_{Γ}/r) δεν υπάρχει η μάζα του δορυφόρου.",
        },
      },
      {
        id: "vivlio-11",
        n: 11,
        title: "Η περίοδος του δορυφόρου",
        art: "period",
        big: "T = 2π·√((R_{Γ} + h)³/(G·M_{Γ}))",
        tag: "(10.14)",
        gist: "Από υ = 2π·(R_{Γ} + h)/T και την ταχύτητα της κάρτας 10.",
        bullets: [
          "**Πιο ψηλά ⇒ μεγαλύτερη περίοδος.**",
          "**Γεωστατικός:** T = 24 h, πάνω από τον ισημερινό, φαίνεται ακίνητος από τη Γη.",
        ],
        more: [],
        check: { q: "Η ακτίνα της τροχιάς τετραπλασιάζεται. Η περίοδος γίνεται:", opts: ["4 φορές", "8 φορές", "16 φορές"], ok: 1, why: "T ∝ √(r³): √(4³) = √64 = 8." },
      },
      {
        id: "vivlio-12",
        n: 12,
        title: "Η ταχύτητα διαφυγής",
        art: "rocket",
        big: "υ_{δ} = √(2·G·M_{Γ}/R_{Γ})",
        tag: "(10.16)",
        gist: "Η ελάχιστη ταχύτητα εκτόξευσης για να φτάσει το σώμα στο άπειρο, όπου η ταχύτητά του γίνεται ακριβώς μηδέν.",
        bullets: [
          "Γη: **υ_{δ} = 11,2 km/s = 40.320 km/h**.",
          "**Δεν εξαρτάται από τη μάζα** του σώματος.",
          "**υ < υ_{δ}:** γυρίζει (πλάγια: τμήμα έλλειψης) · **υ = υ_{δ}:** παραβολή · **υ > υ_{δ}:** υπερβολή.",
          "Άλλες ταχύτητες διαφυγής: Σελήνη 2,37 km/s · Άρης 4,97 km/s · Δίας 59,1 km/s · Ήλιος 618 km/s.",
        ],
        more: [
          "Αγνοούμε τον αέρα και τις έλξεις άλλων σωμάτων, και θεωρούμε τη Γη ακίνητη. Τότε ισχύει ΑΔΜΕ:",
          { f: "K₁ + U₁ = K₂ + U₂", tag: "(10.15)" },
          "Στο άπειρο U₂ = 0, και για την ελάχιστη ταχύτητα K₂ = 0:",
          { f: "½·m·υ_{δ}² − G·M_{Γ}·m/R_{Γ} = 0" },
          "Από ύψος h:",
          { f: "υ_{δ} = √(2·G·M_{Γ}/(R_{Γ} + h))", tag: "(10.17)" },
        ],
        check: { q: "Σώμα 4 φορές βαρύτερο χρειάζεται ταχύτητα διαφυγής:", opts: ["ίδια", "τη μισή", "διπλάσια"], ok: 0, why: "Η m διαγράφεται στην ΑΔΜΕ: η υ_{δ} δεν εξαρτάται από τη μάζα." },
      },
    ],
  },
  {
    key: "E",
    title: "Ε · Βαρυτικό και ηλεκτρικό πεδίο",
    color: "#d9342b",
    soft: "#fcecea",
    cards: [
      {
        id: "vivlio-14",
        n: 13,
        title: "Ομοιότητες και διαφορές",
        art: "compare",
        big: "F = G·m₁·m₂/r² · F = k·q₁·q₂/r²",
        gist: "Ίδια «μορφή» τύπου, αλλά δύο πολύ διαφορετικές δυνάμεις.",
        bullets: [
          "**Ίδια:** μέτρο ανάλογο του γινομένου (μαζών ή φορτίων) και αντιστρόφως ανάλογο του r². Και οι δύο είναι **διατηρητικές** και **κεντρικές**.",
          "**Διαφορά 1:** ηλεκτρική ελκτική **ή απωστική**· βαρυτική **μόνο ελκτική**.",
          "**Διαφορά 2:** ηλεκτρική **εξαρτάται από το μέσο**· βαρυτική **όχι**.",
          "**Διαφορά 3:** δύο είδη φορτίου (+, −), **ένα** είδος μάζας.",
        ],
        more: [],
        check: {
          q: "Ποιο ισχύει ΜΟΝΟ για την ηλεκτρική δύναμη;",
          opts: ["Εξαρτάται από το υλικό μέσο", "Είναι αντιστρόφως ανάλογη του r²", "Είναι διατηρητική"],
          ok: 0,
          why: "Το 1/r² και το «διατηρητική» ισχύουν και για τις δύο. Μόνο η ηλεκτρική εξαρτάται από το μέσο.",
        },
      },
    ],
  },
];

const FLASH: { term: string; def: string }[] = [
  { term: "Συντηρητικές (διατηρητικές) δυνάμεις", def: "Διατηρούν τη μηχανική ενέργεια. Το έργο τους σε κλειστή διαδρομή είναι 0 και δεν εξαρτάται από τη διαδρομή, μόνο από την αρχή και το τέλος." },
  { term: "Κεντρικές δυνάμεις", def: "Ο φορέας τους είναι η ευθεία που ενώνει τα κέντρα μάζας των δύο σωμάτων." },
  { term: "Πεδίο δυνάμεων · υπόθεμα", def: "Πεδίο δυνάμεων: χώρος όπου ένα «υπόθεμα» δέχεται δύναμη σε κάθε σημείο. Υπόθεμα: η ποσότητα στην οποία ασκείται η δύναμη (μάζα ή φορτίο)." },
  { term: "Ομογενές · στατικό · συντηρητικό πεδίο", def: "Ομογενές: ίδια ένταση (μέτρο και κατεύθυνση) παντού. Στατικό: ένταση και δυναμικό δεν αλλάζουν με τον χρόνο. Συντηρητικό: ασκεί συντηρητικές δυνάμεις." },
  { term: "Πότε το πεδίο της Γης είναι ομογενές;", def: "Κοντά στην επιφάνεια, για h ≤ 3000 m (g₀ ≈ 10 m/s²). Για h ≫ 3000 m, αποστάσεις συγκρίσιμες με το R_{Γ}, ή μέσα στη Γη είναι μη ομογενές." },
  { term: "Σύνθετο πεδίο", def: "Οι εντάσεις προστίθενται διανυσματικά (g_{ολ} = g₁ + g₂ + …). Τα δυναμικά προστίθενται αλγεβρικά, σαν αριθμοί (V_{ολ} = V₁ + V₂ + …)." },
  { term: "Σημειακές μάζες", def: "Μάζες που τις θεωρούμε συγκεντρωμένες σε ένα σημείο. Οι ομογενείς σφαίρες και οι σφαιρικοί φλοιοί λογίζονται σημειακές στο κέντρο τους, για σημεία έξω από αυτούς." },
  { term: "Η σταθερά G", def: "Μονόμετρη. Δεν εξαρτάται από τις μάζες ούτε από το μέσο. Εξαρτάται μόνο από το σύστημα μονάδων." },
  { term: "Δυναμική ενέργεια μάζας σε σημείο", def: "U_{Α} = m·V_{Α} (αρνητική). Η ενέργεια που πρέπει να δοθεί σε ακίνητη μάζα m για να πάει από το Α στο άπειρο και να φτάσει εκεί χωρίς ταχύτητα είναι −U_{Α} = |U_{Α}|." },
  { term: "Έργο σε μη ομογενές πεδίο", def: "W_{Α→Β} = m·(V_{Α} − V_{Β}). Αν W > 0, η μάζα πηγαίνει μόνη της. Αν W < 0, από ηρεμία δεν πηγαίνει μόνη της: χρειάζεται εξωτερική δύναμη ή αρχική κινητική ενέργεια." },
  { term: "Σχηματισμός και διάλυση συστήματος", def: "Το έργο για να φέρουμε τις μάζες από το άπειρο ισούται με U. Για να τις χωρίσουμε ξανά (διάλυση) χρειάζεται −U = +G·m₁·m₂/r." },
  { term: "Δορυφόροι (α): γεωστατικός", def: "Κανένας δορυφόρος δεν κινείται ακριβώς στην επιφάνεια (ο αέρας τον φρενάρει). Ο γεωστατικός έχει T = 24 h, πάνω από τον ισημερινό, πάντα πάνω από το ίδιο σημείο." },
  { term: "Δορυφόροι (β): οι ενέργειες", def: "K = G·M_{Γ}·m/(2r), U = −G·M_{Γ}·m/r, E = −G·M_{Γ}·m/(2r). Άρα E = −K, U = −2K, U = 2E. E < 0: ο δορυφόρος είναι «δεμένος» με τη Γη." },
];

type Step = { t: string; f?: string };
const METHODS: { id: string; n: number; title: string; when: string; task: string; steps: Step[] }[] = [
  {
    id: "vivlio-meth1",
    n: 1,
    title: "Δυνάμεις, εντάσεις και έργα",
    when: "Χρησιμοποιούμε τις σχέσεις (10.1)–(10.12). Η δύναμη είναι πάντα ελκτική, η ένταση δείχνει προς τη μάζα.",
    task: "m₁ = 0,6 kg και m₂ = 1,2 kg απέχουν d = 0,4 m. Πόση είναι η ένταση στο μέσο Μ; (Επίσης: δύναμη για 0,1 kg και 0,12 kg σε 0,2 m, και δυναμικό–έργο γύρω από M = 2,4 kg.)",
    steps: [
      { t: "Ένταση από κάθε μάζα στο μέσο (απόσταση d/2):", f: "g₁ = G·m₁/(d/2)² = 1·10^{−9} N/kg · g₂ = G·m₂/(d/2)² = 2·10^{−9} N/kg" },
      { t: "Είναι αντίρροπες (η καθεμία δείχνει προς τη μάζα της), άρα αφαιρούνται:", f: "g_{M} = g₂ − g₁ = 1·10^{−9} N/kg" },
      { t: "Εφαρμογή 1, η δύναμη:", f: "F = G·m₁·m₂/d² = (20/3)·10^{−11}·(0,1·0,12)/0,2² = 2·10^{−11} N" },
      { t: "Εφαρμογή 3, δυναμικό στο Σ (r = 0,1 m) και έργο ως το άπειρο για m = 0,5 kg:", f: "V_{Σ} = −G·M/r = −16·10^{−10} J/kg · W_{Σ→∞} = m·(V_{Σ} − 0) = −8·10^{−10} J" },
    ],
  },
  {
    id: "vivlio-meth2",
    n: 2,
    title: "Δυναμική ενέργεια συστήματος μαζών",
    when: "Για δύο μάζες η (10.9). Για περισσότερες: άθροισμα για κάθε ζευγάρι.",
    task: "Τρεις ίσες μάζες m = 0,3 kg στις κορυφές ισόπλευρου τριγώνου πλευράς α = 0,3 m. Πόση είναι η U;",
    steps: [
      { t: "Τρία ζευγάρια, όλα σε απόσταση α:", f: "U = U_{1,2} + U_{1,3} + U_{2,3} = −3·G·m²/α" },
      { t: "Αντικατάσταση:", f: "U = −(20/3)·10^{−11}·(3·0,3²)/0,3 = −6·10^{−11} J" },
    ],
  },
  {
    id: "vivlio-meth3",
    n: 3,
    title: "Σώμα που κινείται στο πεδίο της Γης",
    when: "ΘΜΚΕ, ή ΑΔΜΕ όταν δεν υπάρχουν τριβές. Για διαφυγή η (10.16) ή, από ύψος, η (10.17).",
    task: "Σώμα εκτοξεύεται κατακόρυφα με υ_{αρχ} = (√2/2)·υ_{δ}, χωρίς αέρα. Πόσο ψηλά φτάνει;",
    steps: [
      { t: "Ξέρουμε:", f: "G·M_{Γ} = g₀·R_{Γ}² · υ_{δ} = √(2·g₀·R_{Γ}) ⇒ υ_{αρχ}² = g₀·R_{Γ}" },
      { t: "ΑΔΜΕ από την επιφάνεια ως το μέγιστο ύψος (εκεί υ = 0):", f: "½·m·υ_{αρχ}² − G·M_{Γ}·m/R_{Γ} = 0 − G·M_{Γ}·m/(R_{Γ} + h_{max})" },
      { t: "Διαγράφουμε τη m και αντικαθιστούμε:", f: "−1/2 = −R_{Γ}/(R_{Γ} + h_{max}) ⇒ h_{max} = R_{Γ} = 6400 km" },
    ],
  },
  {
    id: "vivlio-meth4",
    n: 4,
    title: "Δύο μάζες που πλησιάζουν μόνες τους",
    when: "ΑΔΟ (εσωτερικές δυνάμεις) και ΑΔΜΕ (διατηρητικές δυνάμεις), μαζί.",
    task: "m₁ = 9 kg και m₂ = 3 kg ξεκινούν ακίνητες από άπειρη απόσταση. Με τι ταχύτητες κινούνται όταν απέχουν d = 1 m;",
    steps: [
      { t: "ΑΔΟ (αρχική ορμή 0):", f: "0 = m₁·υ₁ − m₂·υ₂ ⇒ υ₂ = υ₁·m₁/m₂" },
      { t: "ΑΔΜΕ (αρχικά K = 0 και U = 0):", f: "0 = ½·m₁·υ₁² + ½·m₂·υ₂² − G·m₁·m₂/d" },
      { t: "Λύνουμε:", f: "υ₁ = m₂·√(2G/((m₁ + m₂)·d)) = 10^{−5} m/s · υ₂ = 3·10^{−5} m/s" },
      { t: "Η μικρότερη μάζα αποκτά τη μεγαλύτερη ταχύτητα (ίσες ορμές)." },
    ],
  },
  {
    id: "vivlio-meth5",
    n: 5,
    title: "Δορυφόρος σε κυκλική τροχιά",
    when: "F = F_{κ}: για την ταχύτητα η (10.13), για την περίοδο η (10.14).",
    task: "Δορυφόρος m = 3000 kg σε ύψος h = R_{Γ}. Δίνονται g₀ = 10 N/kg και R_{Γ} = 6400 km. Ταχύτητα και περίοδος;",
    steps: [
      { t: "Ταχύτητα:", f: "υ = √(G·M_{Γ}/(2R_{Γ})) = √(g₀·R_{Γ}/2) = √(10·64·10⁵/2) = 4√2·10³ m/s" },
      { t: "Περίοδος:", f: "T = 2π·√((2R_{Γ})³/(G·M_{Γ})) = 2π·√(8R_{Γ}/g₀) = 3200·π·√2 s" },
    ],
  },
];

/* ------------------------------------------------------------ μικρά κομμάτια */

/** «**έντονο**» μέσα σε κείμενο με τύπους. */
function Txt({ t }: { t: string }) {
  const parts = t.split(/\*\*(.+?)\*\*/g);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <b key={i} className="text-[#1c2433]">
            <M t={p} />
          </b>
        ) : (
          <M key={i} t={p} />
        ),
      )}
    </>
  );
}

function Formula({ t, tag, color, big }: { t: string; tag?: string; color: string; big?: boolean }) {
  return (
    <div className={`overflow-x-auto rounded-2xl px-4 text-center font-semibold text-[#1c2433] ${big ? "py-4 text-[21px] sm:text-[24px]" : "py-2.5 text-[17px]"}`} style={{ background: `${color}14` }}>
      <MBlock t={t} />
      {tag && (
        <span className="ml-2 align-middle text-sm font-semibold" style={{ color }}>
          {tag}
        </span>
      )}
    </div>
  );
}

const KEY = "mixalis-varytiko-vivlio-checks-v1";

function CheckBox({ c, id, color, onDone }: { c: Check; id: string; color: string; onDone: (id: string, ok: boolean) => void }) {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <div className="border-t border-black/5 pt-4">
      <p className="text-sm font-bold uppercase tracking-wider" style={{ color }}>
        Το κατάλαβες;
      </p>
      <p className="mt-1 text-[16px] font-semibold leading-7 text-[#1c2433]">
        <M t={c.q} />
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {c.opts.map((o, i) => {
          const done = pick !== null;
          const right = i === c.ok;
          let cls = "border-black/10 bg-white hover:border-current";
          if (done && right) cls = "border-[#1f8a70] bg-[#e9f6f1] text-[#14523f]";
          else if (done && i === pick) cls = "border-[#d9342b] bg-[#fcecea] text-[#7c1d17]";
          else if (done) cls = "border-black/5 bg-white opacity-50";
          return (
            <button
              key={i}
              type="button"
              disabled={done}
              onClick={() => {
                setPick(i);
                onDone(id, i === c.ok);
              }}
              className={`rounded-xl border-2 px-4 py-2 text-[16px] font-semibold transition ${cls}`}
              style={!done ? { color } : undefined}
            >
              <M t={o} />
            </button>
          );
        })}
      </div>
      {pick !== null && (
        <p className={`mt-2 text-[15px] leading-6 ${pick === c.ok ? "text-[#14523f]" : "text-[#7c1d17]"}`}>
          <b>{pick === c.ok ? "Σωστά! " : "Όχι ακριβώς. "}</b>
          <M t={c.why} />{" "}
          {pick !== c.ok && (
            <button type="button" className="font-semibold underline underline-offset-2" onClick={() => setPick(null)}>
              Ξαναδοκίμασε
            </button>
          )}
        </p>
      )}
    </div>
  );
}

function TheoryCard({ card, ch, onDone, ok }: { card: Card; ch: Chapter; onDone: (id: string, ok: boolean) => void; ok: boolean }) {
  const [open, setOpen] = useState(false);
  const isText = !/[=/√]/.test(card.big);
  return (
    <article id={card.id} className="scroll-mt-24 overflow-hidden rounded-3xl border border-black/10 bg-white shadow-sm">
      <div className="flex items-center gap-4 px-5 py-4 sm:px-6" style={{ background: ch.soft }}>
        <ArtSvg art={card.art} color={ch.color} />
        <div className="min-w-0">
          <p className="text-sm font-bold" style={{ color: ch.color }}>
            Ερώτηση {card.n} {ok && <span className="ml-1 rounded-full bg-[#1f8a70] px-2 py-0.5 text-xs text-white">✓ το κατάλαβα</span>}
          </p>
          <h3 className="mt-0.5 text-[19px] font-semibold leading-snug tracking-tight text-[#1c2433] sm:text-[22px]">{card.title}</h3>
        </div>
      </div>
      <div className="space-y-4 px-5 py-5 sm:px-6">
        {isText ? (
          <p className="rounded-2xl px-4 py-4 text-center text-[19px] font-semibold text-[#1c2433]" style={{ background: `${ch.color}14` }}>
            {card.big}
          </p>
        ) : (
          <Formula t={card.big} tag={card.tag} color={ch.color} big />
        )}
        <p className="text-[17px] leading-8 text-[#2c2825]">
          <Txt t={card.gist} />
        </p>
        <ul className="space-y-2">
          {card.bullets.map((b, i) => (
            <li key={i} className="flex gap-3 text-[16px] leading-7 text-[#2c2825]">
              <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full" style={{ background: ch.color }} />
              <span>
                <Txt t={b} />
              </span>
            </li>
          ))}
        </ul>
        {card.trap && (
          <p className="rounded-2xl bg-[#fff4f2] px-4 py-3 text-[15px] leading-7 text-[#7c1d17]">
            <b>⚠ Παγίδα: </b>
            <Txt t={card.trap} />
          </p>
        )}
        {card.more.length > 0 && (
          <div>
            <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="text-[15px] font-semibold underline underline-offset-4" style={{ color: ch.color }}>
              {open ? "Κρύψε την εξήγηση ▲" : "Όλη η εξήγηση και οι τύποι ▼"}
            </button>
            {open && (
              <div className="mt-3 space-y-3 text-[16px] leading-7 text-[#2c2825]">
                {card.more.map((m, i) =>
                  m === "graphs" ? (
                    <Graphs key={i} />
                  ) : typeof m === "string" ? (
                    <p key={i}>
                      <Txt t={m} />
                    </p>
                  ) : (
                    <Formula key={i} t={m.f} tag={m.tag} color={ch.color} />
                  ),
                )}
              </div>
            )}
          </div>
        )}
        <CheckBox c={card.check} id={card.id} color={ch.color} onDone={onDone} />
      </div>
    </article>
  );
}

const FLASH_COLORS = ["#6a4c93", "#1f8a70", "#c9822f", "#1f6fd1", "#d9342b"];

function Flash({ term, def, color }: { term: string; def: string; color: string }) {
  const [back, setBack] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setBack((v) => !v)}
      aria-pressed={back}
      className={`flex min-h-[112px] flex-col justify-center rounded-2xl border-2 p-3 text-left transition sm:p-4 ${back ? "col-span-2 bg-white sm:col-span-1" : "border-transparent text-white"}`}
      style={back ? { borderColor: color } : { background: color }}
    >
      {back ? (
        <span className="text-[15px] leading-6 text-[#2c2825]">
          <M t={def} />
        </span>
      ) : (
        <>
          <span className="text-[15px] font-semibold leading-5 sm:text-[17px] sm:leading-6">{term}</span>
          <span className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-white/75">πάτα ↻</span>
        </>
      )}
    </button>
  );
}

function Method({ m }: { m: (typeof METHODS)[number] }) {
  const [shown, setShown] = useState(0);
  return (
    <article id={m.id} className="scroll-mt-24 rounded-3xl border border-black/10 bg-white p-5 shadow-sm sm:p-6">
      <p className="text-sm font-bold text-[#c9822f]">Μεθοδολογία {m.n}</p>
      <h3 className="mt-0.5 text-[19px] font-semibold leading-snug text-[#1c2433] sm:text-[21px]">{m.title}</h3>
      <p className="mt-2 text-[15px] leading-7 text-[#5c534c]">
        <M t={m.when} />
      </p>
      <p className="mt-3 rounded-2xl bg-[#fdf3e6] px-4 py-3 text-[16px] leading-7 text-[#1c2433]">
        <b>Εφαρμογή: </b>
        <M t={m.task} />
      </p>
      <ol className="mt-3 space-y-3">
        {m.steps.slice(0, shown).map((s, i) => (
          <li key={i} className="flex gap-3">
            <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#c9822f] text-sm font-bold text-white">{i + 1}</span>
            <div className="min-w-0 flex-1 space-y-2 text-[16px] leading-7">
              <p>
                <M t={s.t} />
              </p>
              {s.f && <Formula t={s.f} color="#c9822f" />}
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap gap-2">
        {shown < m.steps.length ? (
          <>
            <button type="button" onClick={() => setShown((v) => v + 1)} className="rounded-2xl bg-[#c9822f] px-5 py-2.5 font-semibold text-white hover:bg-[#a96a20]">
              {shown === 0 ? "Δείξε το 1ο βήμα" : "Επόμενο βήμα →"}
            </button>
            <button type="button" onClick={() => setShown(m.steps.length)} className="rounded-2xl border-2 border-[#c9822f] px-5 py-2 font-semibold text-[#8a5417]">
              Όλη η λύση
            </button>
          </>
        ) : (
          <button type="button" onClick={() => setShown(0)} className="text-[15px] font-semibold text-[#8a5417] underline underline-offset-4">
            Κρύψε τη λύση
          </button>
        )}
      </div>
    </article>
  );
}

/* ------------------------------------------------------------ η ενότητα */

/** Οι κάρτες θεωρίας με τα id που ζητάει μια πίστα. */
export function BookCards({ ids }: { ids: string[] }) {
  const [done, setDone] = useState<Record<string, boolean>>({});
  useEffect(() => {
    try {
      setDone(JSON.parse(window.localStorage.getItem(KEY) || "{}"));
    } catch {
      // τίποτα
    }
  }, []);
  const onDone = (id: string, ok: boolean) => {
    setDone((d) => {
      const next = { ...d, [id]: ok || d[id] || false };
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // ιδιωτική περιήγηση
      }
      return next;
    });
  };
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {ids.map((id) => {
        const ch = CHAPTERS.find((c) => c.cards.some((k) => k.id === id));
        const card = ch?.cards.find((k) => k.id === id);
        return ch && card ? <TheoryCard key={id} card={card} ch={ch} onDone={onDone} ok={!!done[id]} /> : null;
      })}
    </div>
  );
}

export function BookTheory() {
  const [done, setDone] = useState<Record<string, boolean>>({});
  useEffect(() => {
    try {
      setDone(JSON.parse(window.localStorage.getItem(KEY) || "{}"));
    } catch {
      // τίποτα
    }
  }, []);
  const onDone = (id: string, ok: boolean) => {
    setDone((d) => {
      const next = { ...d, [id]: ok || d[id] || false };
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // ιδιωτική περιήγηση
      }
      return next;
    });
  };
  const total = CHAPTERS.reduce((s, c) => s + c.cards.length, 0);
  const okCount = Object.values(done).filter(Boolean).length;

  return (
    <section id="vivlio" data-study-lesson="varytiko" data-study-id="vivlio" className="scroll-mt-20 space-y-6">
      <style>{`
        .bt-pull-l{animation:bt-l 1.6s ease-in-out infinite}
        .bt-pull-r{animation:bt-r 1.6s ease-in-out infinite}
        @keyframes bt-l{50%{transform:translateX(4px)}}
        @keyframes bt-r{50%{transform:translateX(-4px)}}
        .bt-in{animation:bt-in 1.8s ease-in-out infinite}
        @keyframes bt-in{50%{opacity:.35}}
        .bt-pulse{animation:bt-p 1.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
        @keyframes bt-p{50%{transform:scale(1.15)}}
        .bt-climb{animation:bt-c 3s ease-in-out infinite alternate;offset-path:path('M18 88 C 28 40, 50 28, 92 24')}
        @keyframes bt-c{from{offset-distance:0%}to{offset-distance:100%}}
        .bt-rise{animation:bt-rise 2.4s ease-in-out infinite}
        @keyframes bt-rise{0%,100%{transform:translateY(62px)}50%{transform:translateY(14px)}}
        .bt-drop{animation:bt-drop 1.6s ease-in infinite}
        @keyframes bt-drop{from{transform:translateY(0)}to{transform:translateY(32px)}}
        .bt-orbit{animation:bt-o 5s linear infinite}
        @keyframes bt-o{to{transform:rotate(-360deg)}}
        .bt-launch{animation:bt-launch 2.6s ease-in infinite}
        @keyframes bt-launch{from{transform:translateY(0)}to{transform:translateY(-46px);opacity:.2}}
        @media (prefers-reduced-motion: reduce){[class^="bt-"],[class*=" bt-"]{animation:none!important}}
      `}</style>

      <header className="rounded-3xl border border-black/10 bg-white px-5 py-6 shadow-sm sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9822f]">Η θεωρία του βιβλίου · σελ. 553–566</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Η θεωρία σε 14 κάρτες</h2>
        <p className="mt-2 max-w-3xl text-[16px] leading-7 text-[#5c534c]">
          Κάθε κάρτα έχει τον βασικό τύπο, τα σημαντικά σε λίγες γραμμές και μια μικρή ερώτηση για να δεις αν το κατάλαβες. Αν θέλεις περισσότερα, άνοιξε «Όλη η εξήγηση».
        </p>
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm font-semibold text-[#4d4138]">
            <span>Τα κατάλαβα</span>
            <span>
              {okCount}/{total}
            </span>
          </div>
          <div className="mt-1 h-3 overflow-hidden rounded-full bg-[#f3efe8]">
            <div className="h-full rounded-full bg-[#1f8a70] transition-all" style={{ width: `${(okCount / total) * 100}%` }} />
          </div>
        </div>
        <nav className="mt-4 flex flex-wrap gap-1.5 text-sm font-semibold" aria-label="Ενότητες θεωρίας">
          {CHAPTERS.map((c) => (
            <a key={c.key} href={`#${c.cards[0].id}`} className="rounded-full px-3 py-1.5 text-white" style={{ background: c.color }}>
              {c.title}
            </a>
          ))}
          <a href="#vivlio-plaisia" className="rounded-full bg-[#6a4c93] px-3 py-1.5 text-white">
            Ορισμοί (κάρτες)
          </a>
          <a href="#vivlio-meth1" className="rounded-full bg-[#2c2825] px-3 py-1.5 text-white">
            Μεθοδολογίες
          </a>
        </nav>
      </header>

      {CHAPTERS.map((ch) => (
        <div key={ch.key} className="space-y-4">
          <h3 className="flex items-center gap-3 px-1 text-xl font-semibold tracking-tight sm:text-2xl" style={{ color: ch.color }}>
            <span className="h-3 w-3 rounded-full" style={{ background: ch.color }} />
            {ch.title}
          </h3>
          <div className="grid gap-4 lg:grid-cols-2">
            {ch.cards.map((card) => (
              <TheoryCard key={card.id} card={card} ch={ch} onDone={onDone} ok={!!done[card.id]} />
            ))}
          </div>
        </div>
      ))}

      <div id="vivlio-plaisia" className="scroll-mt-24 space-y-3">
        <h3 className="flex items-center gap-3 px-1 text-xl font-semibold tracking-tight text-[#6a4c93] sm:text-2xl">
          <span className="h-3 w-3 rounded-full bg-[#6a4c93]" />
          Ορισμοί για το Θέμα 2 (τα πλαίσια του βιβλίου)
        </h3>
        <p className="px-1 text-[15px] text-[#5c534c]">Διάβασε τον όρο, πες τον ορισμό από μέσα σου, και πάτα την κάρτα για να δεις αν τον θυμήθηκες.</p>
        <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
          {FLASH.map((f, i) => (
            <Flash key={f.term} term={f.term} def={f.def} color={FLASH_COLORS[i % FLASH_COLORS.length]} />
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="flex items-center gap-3 px-1 text-xl font-semibold tracking-tight text-[#2c2825] sm:text-2xl">
          <span className="h-3 w-3 rounded-full bg-[#2c2825]" />
          Οι 5 μεθοδολογίες, λυμένες βήμα βήμα
        </h3>
        <p className="px-1 text-[15px] text-[#5c534c]">Προσπάθησε πρώτα μόνος σου. Μετά άνοιξε τη λύση ένα βήμα τη φορά.</p>
        <div className="grid gap-4 lg:grid-cols-2">
          {METHODS.map((m) => (
            <Method key={m.id} m={m} />
          ))}
        </div>
      </div>

      <StudyMark lesson="varytiko" id="vivlio" title="Η θεωρία του βιβλίου (σελ. 553–566)" path="/mixalis/varytiko" className="px-1" />
    </section>
  );
}
