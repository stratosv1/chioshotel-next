"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { onStudyChange, readStudy, setLessonTotal, setStudyMark, type StudyMarkEntry, type StudyState } from "@/components/mixalis/study/store";

const LESSON = "kardamyla";
const PATH = "/mixalis/pedio/kardamyla";

/* ---------- μικρά βοηθητικά για τους τύπους ---------- */

function M({ children }: { children: ReactNode }) {
  return <span className="whitespace-nowrap font-serif italic">{children}</span>;
}

/** Μία γραμμή λύσης: βήμα με αριθμό. */
function Step({ n, children }: { n: number; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#2c2825] text-xs font-bold text-white">{n}</span>
      <div className="leading-7">{children}</div>
    </li>
  );
}

function Steps({ children }: { children: ReactNode }) {
  return <ol className="space-y-3">{children}</ol>;
}

function Answer({ children }: { children: ReactNode }) {
  return <p className="mt-4 rounded-xl bg-[#ecf7f0] px-4 py-2.5 font-semibold text-[#1f5c3a]">Απάντηση: {children}</p>;
}

function Part({ l, children }: { l: string; children: ReactNode }) {
  return (
    <p className="flex gap-2 leading-7">
      <span className="w-6 shrink-0 font-bold text-[#c9822f]">{l}.</span>
      <span>{children}</span>
    </p>
  );
}

function SolPart({ l, children }: { l: string; children: ReactNode }) {
  return (
    <div className="border-l-4 border-[#c9822f]/50 pl-4">
      <p className="mb-2 font-bold text-[#8a5a22]">Ερώτημα {l}</p>
      {children}
    </div>
  );
}

/* ---------- σχήματα ---------- */

const ink = "#2c2825";

function FigUniform() {
  return (
    <svg viewBox="0 0 520 170" className="w-full max-w-xl" role="img" aria-label="Ομογενές πεδίο με τρεις δυναμικές γραμμές προς τα δεξιά, σημεία Γ αριστερά και Δ δεξιά">
      <defs>
        <marker id="kar-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" fill={ink} />
        </marker>
      </defs>
      {[35, 85, 135].map((y) => (
        <line key={y} x1="30" y1={y} x2="490" y2={y} stroke={ink} strokeWidth="2.5" markerEnd="url(#kar-ar)" />
      ))}
      <circle cx="140" cy="85" r="6" fill="#c9822f" />
      <text x="132" y="72" fontSize="22" fontWeight="700" fill={ink}>Γ</text>
      <circle cx="400" cy="85" r="6" fill="#c9822f" />
      <text x="392" y="72" fontSize="22" fontWeight="700" fill={ink}>Δ</text>
    </svg>
  );
}

function FigPointCharge() {
  return (
    <svg viewBox="0 0 520 220" className="w-full max-w-xl" role="img" aria-label="Θετικό φορτίο Q, σημείο Α κοντά του και σημείο Β πιο μακριά">
      <circle cx="120" cy="140" r="16" fill="#c0392b" />
      <text x="111" y="147" fontSize="22" fontWeight="700" fill="#fff">+</text>
      <text x="100" y="185" fontSize="20" fontWeight="700" fill={ink}>+Q</text>
      <circle cx="250" cy="70" r="6" fill={ink} />
      <text x="262" y="66" fontSize="22" fontWeight="700" fill={ink}>Α</text>
      <circle cx="440" cy="120" r="6" fill={ink} />
      <text x="452" y="116" fontSize="22" fontWeight="700" fill={ink}>Β</text>
      <text x="150" y="212" fontSize="15" fill="#857261">Ζωγράφισε στο τετράδιο τις δυναμικές γραμμές</text>
    </svg>
  );
}

function FigLineABG() {
  return (
    <svg viewBox="0 0 520 90" className="w-full max-w-xl" role="img" aria-label="Δυναμική γραμμή προς τα δεξιά με σημεία Α, Β, Γ">
      <defs>
        <marker id="kar-ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" fill={ink} />
        </marker>
      </defs>
      <line x1="20" y1="55" x2="500" y2="55" stroke={ink} strokeWidth="2.5" markerEnd="url(#kar-ar2)" />
      {[
        ["Α", 70],
        ["Β", 170],
        ["Γ", 420],
      ].map(([t, x]) => (
        <g key={t as string}>
          <circle cx={x as number} cy="55" r="6" fill="#c9822f" />
          <text x={(x as number) - 8} y="38" fontSize="22" fontWeight="700" fill={ink}>
            {t}
          </text>
        </g>
      ))}
    </svg>
  );
}

function FigSquare() {
  return (
    <svg viewBox="0 0 360 330" className="w-full max-w-sm" role="img" aria-label="Τετράγωνο ΟΑΡΓ: Ο πάνω, Α αριστερά, Γ δεξιά, Ρ κάτω, νήματα ΟΑ και ΟΓ με ορθή γωνία">
      <line x1="180" y1="40" x2="70" y2="150" stroke={ink} strokeWidth="2.5" />
      <line x1="180" y1="40" x2="290" y2="150" stroke={ink} strokeWidth="2.5" />
      <line x1="70" y1="150" x2="180" y2="260" stroke={ink} strokeWidth="1.5" strokeDasharray="6 6" />
      <line x1="290" y1="150" x2="180" y2="260" stroke={ink} strokeWidth="1.5" strokeDasharray="6 6" />
      <path d="M166 54 L180 68 L194 54" fill="none" stroke={ink} strokeWidth="1.5" />
      <circle cx="180" cy="40" r="5" fill={ink} />
      <text x="173" y="26" fontSize="20" fontWeight="700" fill={ink}>Ο</text>
      <circle cx="70" cy="150" r="11" fill="#2c2825" />
      <text x="36" y="157" fontSize="20" fontWeight="700" fill={ink}>Α</text>
      <circle cx="290" cy="150" r="11" fill="#2c2825" />
      <text x="308" y="157" fontSize="20" fontWeight="700" fill={ink}>Γ</text>
      <circle cx="180" cy="260" r="5" fill="#c9822f" />
      <text x="173" y="290" fontSize="20" fontWeight="700" fill={ink}>Ρ</text>
      <text x="90" y="320" fontSize="14" fill="#857261">ΟΑ = ΟΓ = 0,30 m, γωνία 90°</text>
    </svg>
  );
}

function FigPAB() {
  return (
    <svg viewBox="0 0 520 200" className="w-full max-w-xl" role="img" aria-label="Φορτίο Q στο Π, σημείο Α δεξιά σε απόσταση rA, σημείο Β κάτω δεξιά σε απόσταση rB">
      <circle cx="50" cy="50" r="12" fill="#c0392b" />
      <text x="28" y="28" fontSize="18" fontWeight="700" fill={ink}>Q</text>
      <text x="30" y="80" fontSize="18" fontWeight="700" fill={ink}>Π</text>
      <line x1="62" y1="50" x2="380" y2="50" stroke={ink} strokeWidth="2" strokeDasharray="7 6" />
      <circle cx="380" cy="50" r="6" fill="#c9822f" />
      <text x="372" y="34" fontSize="20" fontWeight="700" fill={ink}>Α</text>
      <text x="200" y="40" fontSize="17" fontStyle="italic" fill={ink}>r<tspan fontSize="12" dy="4">A</tspan></text>
      <line x1="62" y1="56" x2="470" y2="170" stroke={ink} strokeWidth="2" strokeDasharray="7 6" />
      <circle cx="470" cy="170" r="6" fill="#c9822f" />
      <text x="480" y="186" fontSize="20" fontWeight="700" fill={ink}>Β</text>
      <text x="250" y="135" fontSize="17" fontStyle="italic" fill={ink}>r<tspan fontSize="12" dy="4">B</tspan></text>
    </svg>
  );
}

/* ---------- οι ασκήσεις ---------- */

type Option = { k: string; t: ReactNode };
type Ex = {
  id: string;
  label: string; // π.χ. «1Α», «14»
  title: string; // σύντομος τίτλος για τη λίστα επανάληψης
  group: "mc" | "prob";
  body: ReactNode;
  figure?: ReactNode;
  options?: Option[];
  correct?: string;
  solution: ReactNode;
};

const EXERCISES: Ex[] = [
  /* ----- 1. Πολλαπλής επιλογής ----- */
  {
    id: "a1A",
    label: "1Α",
    title: "Διαφορά δυναμικού V_AB",
    group: "mc",
    body: (
      <>
        Το δυναμικό ενός ηλεκτροστατικού πεδίου σ' ένα σημείο Α είναι 5 V και σ' ένα άλλο σημείο Β είναι 20 V. Η διαφορά δυναμικού <M>V<sub>AB</sub></M> είναι ίση με:
      </>
    ),
    options: [
      { k: "α", t: "−15 V" },
      { k: "β", t: "15 V" },
      { k: "γ", t: "−25 V" },
      { k: "δ", t: "25 V" },
    ],
    correct: "α",
    solution: (
      <Steps>
        <Step n={1}>
          Το <M>V<sub>AB</sub></M> σημαίνει «δυναμικό του Α <b>μείον</b> δυναμικό του Β», με αυτή τη σειρά: <M>V<sub>AB</sub> = V<sub>A</sub> − V<sub>B</sub></M>.
        </Step>
        <Step n={2}>
          <M>V<sub>AB</sub> = 5 − 20 = −15 V</M>. Το πρόσημο μένει, δεν το πετάμε.
        </Step>
      </Steps>
    ),
  },
  {
    id: "a1B",
    label: "1Β",
    title: "Ομογενές πεδίο: πρόσημο V_Γ − V_Δ",
    group: "mc",
    body: <>Για το ομογενές ηλεκτροστατικό πεδίο του σχήματος:</>,
    figure: <FigUniform />,
    options: [
      { k: "α", t: <M>V<sub>Γ</sub> − V<sub>Δ</sub> = 0</M> },
      { k: "β", t: <M>V<sub>Γ</sub> − V<sub>Δ</sub> &lt; 0</M> },
      { k: "γ", t: <M>V<sub>Γ</sub> − V<sub>Δ</sub> &gt; 0</M> },
      { k: "δ", t: "Το πρόσημο της διαφοράς V_Γ − V_Δ εξαρτάται από το πρόσημο του φορτίου που μετακινείται από το Γ στο Δ." },
    ],
    correct: "γ",
    solution: (
      <Steps>
        <Step n={1}>Οι δυναμικές γραμμές πάνε από το Γ προς το Δ (προς τα δεξιά).</Step>
        <Step n={2}>
          Κανόνας: <b>κατά τη φορά των δυναμικών γραμμών το δυναμικό μικραίνει</b>. Άρα <M>V<sub>Γ</sub> &gt; V<sub>Δ</sub></M>, δηλαδή <M>V<sub>Γ</sub> − V<sub>Δ</sub> &gt; 0</M>.
        </Step>
        <Step n={3}>Το δ είναι παγίδα: το δυναμικό είναι ιδιότητα του πεδίου, δεν εξαρτάται από το φορτίο που θα βάλουμε εκεί.</Step>
      </Steps>
    ),
  },
  {
    id: "a1G",
    label: "1Γ",
    title: "Πρόσημο δυναμικής ενέργειας U = qV",
    group: "mc",
    body: <>Το πρόσημο της ηλεκτρικής δυναμικής ενέργειας ενός σημειακού φορτίου q, σ' ένα σημείο Α ηλεκτροστατικού πεδίου,</>,
    options: [
      { k: "α", t: "εξαρτάται μόνο από το πρόσημο του φορτίου q." },
      { k: "β", t: "εξαρτάται μόνο από το πρόσημο του δυναμικού στο σημείο Α." },
      { k: "γ", t: "εξαρτάται από το πρόσημο του φορτίου q και από το πρόσημο του δυναμικού στο σημείο Α." },
      { k: "δ", t: "είναι πάντα θετικό." },
    ],
    correct: "γ",
    solution: (
      <Steps>
        <Step n={1}>
          Η δυναμική ενέργεια είναι γινόμενο: <M>U = q·V<sub>A</sub></M>.
        </Step>
        <Step n={2}>Το πρόσημο ενός γινομένου βγαίνει από τα πρόσημα <b>και των δύο</b> παραγόντων (+·+ = +, +·− = −, −·− = +).</Step>
      </Steps>
    ),
  },
  {
    id: "a1D",
    label: "1Δ",
    title: "Τι εκφράζει το δυναμικό",
    group: "mc",
    body: <>Το δυναμικό σ' ένα σημείο Α ηλεκτροστατικού πεδίου:</>,
    options: [
      { k: "α", t: "εκφράζει την ανά μονάδα φορτίου δύναμη." },
      { k: "β", t: "εκφράζει την ανά μονάδα φορτίου δυναμική ενέργεια." },
      { k: "γ", t: "αναφέρεται στο φορτισμένο σώμα που τοποθετείται στο σημείο Α." },
      { k: "δ", t: "έχει πάντοτε θετική τιμή." },
    ],
    correct: "β",
    solution: (
      <Steps>
        <Step n={1}>
          Ορισμός: <M>V<sub>A</sub> = U<sub>A</sub>/q</M>, δηλαδή δυναμική ενέργεια <b>ανά μονάδα φορτίου</b> (J/C = V).
        </Step>
        <Step n={2}>Το α περιγράφει την ένταση (E = F/q), όχι το δυναμικό. Το δ είναι λάθος: κοντά σε αρνητικό φορτίο το δυναμικό είναι αρνητικό.</Step>
      </Steps>
    ),
  },
  {
    id: "a1E",
    label: "1Ε",
    title: "Δυναμικό κατά τη φορά της δυναμικής γραμμής",
    group: "mc",
    body: <>Κατά τη φορά μιας δυναμικής γραμμής ηλεκτροστατικού πεδίου το δυναμικό</>,
    options: [
      { k: "α", t: "μένει σταθερό." },
      { k: "β", t: "αυξάνεται." },
      { k: "γ", t: "ελαττώνεται." },
      { k: "δ", t: "ελαττώνεται μόνο στην περίπτωση που το πεδίο είναι ομογενές." },
    ],
    correct: "γ",
    solution: (
      <Steps>
        <Step n={1}>Ισχύει σε κάθε ηλεκτροστατικό πεδίο (ομογενές ή όχι): προχωρώντας με τη φορά των γραμμών, το δυναμικό πέφτει. Η απόδειξη είναι η άσκηση 3.</Step>
      </Steps>
    ),
  },
  {
    id: "a1Z",
    label: "1Ζ",
    title: "Πού γίνεται το δυναμικό 5V₀",
    group: "mc",
    body: (
      <>
        Το δυναμικό σε απόσταση r από ακίνητο σημειακό ηλεκτρικό φορτίο είναι <M>V<sub>0</sub></M>. Το δυναμικό παίρνει την τιμή <M>5V<sub>0</sub></M> σε απόσταση:
      </>
    ),
    options: [
      { k: "α", t: "r/25" },
      { k: "β", t: "25r" },
      { k: "γ", t: "r/5" },
      { k: "δ", t: "5r" },
    ],
    correct: "γ",
    solution: (
      <Steps>
        <Step n={1}>
          <M>V = kQ/r</M>: το δυναμικό είναι <b>αντιστρόφως ανάλογο</b> της απόστασης (όχι του τετραγώνου της, αυτό είναι η ένταση).
        </Step>
        <Step n={2}>
          Για να γίνει 5 φορές μεγαλύτερο, η απόσταση γίνεται 5 φορές μικρότερη: <M>kQ/r′ = 5·kQ/r ⇒ r′ = r/5</M>.
        </Step>
      </Steps>
    ),
  },
  /* ----- 2–13 ----- */
  {
    id: "a2",
    label: "2",
    title: "Δυναμικές γραμμές θετικού φορτίου και σύγκριση V_A, V_B",
    group: "prob",
    body: (
      <>
        Έστω το ακίνητο σημειακό θετικό φορτίο Q του σχήματος.
        <span className="mt-2 block space-y-1">
          <Part l="α">Να σχεδιάσετε τις δυναμικές γραμμές του ηλεκτρικού πεδίου που παράγει το φορτίο.</Part>
          <Part l="β">Σε ποιο από τα σημεία Α ή Β το δυναμικό του πεδίου είναι μεγαλύτερο;</Part>
        </span>
      </>
    ),
    figure: <FigPointCharge />,
    solution: (
      <div className="space-y-5">
        <SolPart l="α">
          <p className="leading-7">Ευθείες γραμμές που ξεκινούν από το +Q και φεύγουν ακτινικά προς τα έξω (σαν ακτίνες ήλιου), με βελάκια <b>προς τα έξω</b>. Πιο πυκνές κοντά στο φορτίο.</p>
        </SolPart>
        <SolPart l="β">
          <Steps>
            <Step n={1}>
              <M>V = kQ/r</M> με Q &gt; 0: όσο πιο κοντά, τόσο μεγαλύτερο δυναμικό.
            </Step>
            <Step n={2}>
              Το Α είναι πιο κοντά στο Q από το Β (<M>r<sub>A</sub> &lt; r<sub>B</sub></M>), άρα <M>V<sub>A</sub> &gt; V<sub>B</sub></M>.
            </Step>
          </Steps>
        </SolPart>
      </div>
    ),
  },
  {
    id: "a3",
    label: "3",
    title: "Απόδειξη: κατά τη φορά των γραμμών το δυναμικό μειώνεται",
    group: "prob",
    body: <>Να αποδείξετε την πρόταση: Κατά τη φορά των δυναμικών γραμμών τα δυναμικά ελαττώνονται.</>,
    solution: (
      <Steps>
        <Step n={1}>Παίρνουμε ένα θετικό δοκιμαστικό φορτίο +q και το αφήνουμε να κινηθεί λίγο από ένα σημείο Α σε ένα σημείο Β, κατά τη φορά μιας δυναμικής γραμμής.</Step>
        <Step n={2}>
          Η δύναμη του πεδίου σε θετικό φορτίο έχει τη φορά της έντασης, δηλαδή τη φορά της κίνησης. Άρα το έργο της είναι θετικό: <M>W<sub>A→B</sub> &gt; 0</M>.
        </Step>
        <Step n={3}>
          Όμως <M>W<sub>A→B</sub> = q(V<sub>A</sub> − V<sub>B</sub>)</M>. Αφού q &gt; 0 και W &gt; 0, πρέπει <M>V<sub>A</sub> − V<sub>B</sub> &gt; 0</M>.
        </Step>
        <Step n={4}>
          Άρα <M>V<sub>A</sub> &gt; V<sub>B</sub></M>: προχωρώντας κατά τη φορά της γραμμής, το δυναμικό μικραίνει. ∎
        </Step>
      </Steps>
    ),
  },
  {
    id: "a4",
    label: "4",
    title: "Μέσο δύο αντίθετων φορτίων: E και V",
    group: "mc",
    body: (
      <>
        Στα σημεία Κ και Λ μιας ευθείας βρίσκονται ακίνητα δυο φορτία <M>Q<sub>K</sub></M> και <M>Q<sub>Λ</sub></M> με <M>Q<sub>K</sub> = −Q<sub>Λ</sub></M>. Το σημείο Ν είναι το μέσο του ΚΛ. Αν <M>E⃗</M> και V η ένταση και το δυναμικό του πεδίου που δημιουργούν τα δυο φορτία στο Ν, ισχύει:
      </>
    ),
    options: [
      { k: "α", t: <M>E⃗ = 0, V = 0</M> },
      { k: "β", t: <M>E⃗ = 0, V ≠ 0</M> },
      { k: "γ", t: <M>E⃗ ≠ 0, V = 0</M> },
    ],
    correct: "γ",
    solution: (
      <Steps>
        <Step n={1}>
          <b>Δυναμικό</b> (αριθμοί με πρόσημο, απλή πρόσθεση): ίδιες αποστάσεις r, αντίθετα φορτία ⇒ <M>V = kQ/r + k(−Q)/r = 0</M>.
        </Step>
        <Step n={2}>
          <b>Ένταση</b> (διανύσματα): η ένταση του θετικού φεύγει από αυτό, του αρνητικού πάει προς αυτό. Στο μέσο δείχνουν και οι δύο προς το αρνητικό, <b>προστίθενται</b>. Άρα E ≠ 0.
        </Step>
      </Steps>
    ),
  },
  {
    id: "a5",
    label: "5",
    title: "Ομογενές πεδίο: δυναμικό στο μέσο Μ",
    group: "mc",
    body: (
      <>
        Κατά μήκος δυναμικής γραμμής ομογενούς ηλεκτροστατικού πεδίου βρίσκονται τα σημεία Α και Β με δυναμικά <M>V<sub>A</sub></M> και <M>V<sub>B</sub></M>. Το σημείο Μ είναι το μέσο του ΑΒ. Για το δυναμικό του Μ ισχύει:
      </>
    ),
    options: [
      { k: "α", t: <M>V<sub>M</sub> = (V<sub>A</sub> + V<sub>B</sub>)/2</M> },
      { k: "β", t: <M>V<sub>M</sub> = (V<sub>A</sub> − V<sub>B</sub>)/2</M> },
      { k: "γ", t: <M>V<sub>M</sub> = |V<sub>B</sub> − V<sub>A</sub>|</M> },
    ],
    correct: "α",
    solution: (
      <Steps>
        <Step n={1}>
          Στο ομογενές πεδίο <M>V = E·ℓ</M>: το δυναμικό πέφτει <b>γραμμικά</b>, ίσα κομμάτια σε ίσες αποστάσεις.
        </Step>
        <Step n={2}>
          Άρα <M>V<sub>A</sub> − V<sub>M</sub> = V<sub>M</sub> − V<sub>B</sub> ⇒ 2V<sub>M</sub> = V<sub>A</sub> + V<sub>B</sub></M>, δηλαδή ο μέσος όρος.
        </Step>
      </Steps>
    ),
  },
  {
    id: "a6",
    label: "6",
    title: "W_AM = 3W_AB: σχέση V_M, V_A, V_B",
    group: "mc",
    body: (
      <>
        Κατά τη μετακίνηση σημειακού φορτίου q από σημείο Α σε σημείο Β ηλεκτροστατικού πεδίου, το έργο της δύναμης του πεδίου είναι <M>W<sub>AB</sub></M>. Αν κατά τη μετακίνηση του ίδιου φορτίου από το Α σε ένα άλλο σημείο Μ το έργο είναι <M>W<sub>AM</sub> = 3W<sub>AB</sub></M>, για τα δυναμικά ισχύει:
      </>
    ),
    options: [
      { k: "α", t: <M>V<sub>M</sub> = 3V<sub>B</sub> − 3V<sub>A</sub></M> },
      { k: "β", t: <M>V<sub>M</sub> = 3V<sub>B</sub> − 2V<sub>A</sub></M> },
      { k: "γ", t: <M>V<sub>M</sub> = V<sub>B</sub> + 2V<sub>A</sub></M> },
    ],
    correct: "β",
    solution: (
      <Steps>
        <Step n={1}>
          Γράφουμε κάθε έργο με δυναμικά: <M>W<sub>AM</sub> = q(V<sub>A</sub> − V<sub>M</sub>)</M>, <M>W<sub>AB</sub> = q(V<sub>A</sub> − V<sub>B</sub>)</M>.
        </Step>
        <Step n={2}>
          Βάζουμε στη σχέση και σβήνουμε το q: <M>V<sub>A</sub> − V<sub>M</sub> = 3V<sub>A</sub> − 3V<sub>B</sub></M>.
        </Step>
        <Step n={3}>
          Λύνουμε ως προς <M>V<sub>M</sub></M>: <M>V<sub>M</sub> = V<sub>A</sub> − 3V<sub>A</sub> + 3V<sub>B</sub> = 3V<sub>B</sub> − 2V<sub>A</sub></M>.
        </Step>
      </Steps>
    ),
  },
  {
    id: "a7",
    label: "7",
    title: "V = 0 στο μέσο ⇒ τι ισχύει για την E",
    group: "mc",
    body: (
      <>
        Στο μέσο της απόστασης μεταξύ δυο φορτίων <M>Q<sub>1</sub></M> και <M>Q<sub>2</sub></M>, το δυναμικό του πεδίου που δημιουργούν είναι μηδέν. Η ένταση του πεδίου στο ίδιο σημείο:
      </>
    ),
    options: [
      { k: "α", t: "είναι μηδέν." },
      { k: "β", t: "είναι διάφορη του μηδενός." },
      { k: "γ", t: "δεν αρκούν τα δεδομένα για να γνωρίζουμε αν είναι μηδέν ή όχι." },
    ],
    correct: "β",
    solution: (
      <Steps>
        <Step n={1}>
          Στο μέσο οι αποστάσεις είναι ίσες: <M>kQ<sub>1</sub>/r + kQ<sub>2</sub>/r = 0 ⇒ Q<sub>2</sub> = −Q<sub>1</sub></M>. Τα φορτία είναι αντίθετα.
        </Step>
        <Step n={2}>Για αντίθετα φορτία, στο μέσο οι δυο εντάσεις έχουν την ίδια φορά (προς το αρνητικό) και προστίθενται, άρα E ≠ 0 (όπως στην άσκηση 4).</Step>
      </Steps>
    ),
  },
  {
    id: "a8",
    label: "8",
    title: "E_A = 9E_B ⇒ λόγος δυναμικών",
    group: "mc",
    body: (
      <>
        Ακίνητο θετικό σημειακό φορτίο +Q δημιουργεί ηλεκτρικό πεδίο. Σε δυο σημεία Α και Β η ένταση έχει μέτρα <M>E<sub>A</sub></M> και <M>E<sub>B</sub></M> με <M>E<sub>A</sub> = 9E<sub>B</sub></M>. Για τα δυναμικά <M>V<sub>A</sub></M>, <M>V<sub>B</sub></M> ισχύει:
      </>
    ),
    options: [
      { k: "α", t: <M>V<sub>A</sub>/V<sub>B</sub> = 3</M> },
      { k: "β", t: <M>V<sub>A</sub>/V<sub>B</sub> = 1/3</M> },
      { k: "γ", t: <M>V<sub>A</sub>/V<sub>B</sub> = 9</M> },
    ],
    correct: "α",
    solution: (
      <Steps>
        <Step n={1}>
          Από τις εντάσεις βρίσκουμε τις αποστάσεις: <M>kQ/r<sub>A</sub>² = 9·kQ/r<sub>B</sub>² ⇒ r<sub>B</sub>² = 9r<sub>A</sub>² ⇒ r<sub>B</sub> = 3r<sub>A</sub></M>.
        </Step>
        <Step n={2}>
          Τα δυναμικά πάνε με 1/r: <M>V<sub>A</sub>/V<sub>B</sub> = r<sub>B</sub>/r<sub>A</sub> = 3</M>.
        </Step>
        <Step n={3}>Παγίδα: δεν είναι 9. Η ένταση έχει r², το δυναμικό μόνο r.</Step>
      </Steps>
    ),
  },
  {
    id: "a9",
    label: "9",
    title: "Αρνητικό φορτίο: λόγος E/V",
    group: "mc",
    body: (
      <>
        Σημείο Α βρίσκεται σε πεδίο που δημιουργείται από αρνητικό, ακίνητο σημειακό φορτίο, σε απόσταση r από αυτό. Αν το μέτρο της έντασης στο Α είναι E και το δυναμικό V, ισχύει:
      </>
    ),
    options: [
      { k: "α", t: <M>E/V = −r</M> },
      { k: "β", t: <M>E/V = −1/r</M> },
      { k: "γ", t: <M>E/V = r²</M> },
    ],
    correct: "β",
    solution: (
      <Steps>
        <Step n={1}>
          Μέτρο έντασης (πάντα θετικό): <M>E = k|Q|/r²</M>. Δυναμικό (με πρόσημο, Q &lt; 0): <M>V = −k|Q|/r</M>.
        </Step>
        <Step n={2}>
          Διαιρούμε: <M>E/V = (k|Q|/r²) / (−k|Q|/r) = −1/r</M>.
        </Step>
      </Steps>
    ),
  },
  {
    id: "a10",
    label: "10",
    title: "Λόγος έργων W_AB / W_ΓB (r, 2r, 3r)",
    group: "mc",
    body: (
      <>
        Ακίνητο σημειακό φορτίο Q δημιουργεί πεδίο. Τρία σημεία Α, Β, Γ απέχουν r, 2r και 3r από το Q. Φορτίο q μετακινείται από το Α στο Β και η δύναμη του πεδίου παράγει έργο <M>W<sub>AB</sub></M>. Ένα τρίτο φορτίο −2q μετακινείται από το Γ στο Β και η δύναμη παράγει έργο <M>W<sub>ΓB</sub></M>. Για τα έργα ισχύει:
      </>
    ),
    options: [
      { k: "α", t: <M>W<sub>AB</sub>/W<sub>ΓB</sub> = 3/2</M> },
      { k: "β", t: <M>W<sub>AB</sub>/W<sub>ΓB</sub> = −1</M> },
      { k: "γ", t: <M>W<sub>AB</sub>/W<sub>ΓB</sub> = 1/3</M> },
    ],
    correct: "α",
    solution: (
      <Steps>
        <Step n={1}>
          <M>W<sub>AB</sub> = q(V<sub>A</sub> − V<sub>B</sub>) = q·kQ(1/r − 1/2r) = qkQ/(2r)</M>.
        </Step>
        <Step n={2}>
          <M>W<sub>ΓB</sub> = (−2q)(V<sub>Γ</sub> − V<sub>B</sub>) = −2q·kQ(1/3r − 1/2r) = −2q·kQ·(−1/6r) = qkQ/(3r)</M>.
        </Step>
        <Step n={3}>
          Λόγος: <M>(1/2)/(1/3) = 3/2</M>. Προσοχή να κρατήσεις το μείον του −2q: δύο μείον κάνουν συν.
        </Step>
      </Steps>
    ),
  },
  {
    id: "a11",
    label: "11",
    title: "Έργο πάνω στη μεσοκάθετο αντίθετων φορτίων",
    group: "mc",
    body: (
      <>
        Δυο ετερώνυμα, ίσα κατ' απόλυτη τιμή φορτία βρίσκονται στα σημεία Α και Β μιας ευθείας. Δυο σημεία Γ και Δ βρίσκονται στη μεσοκάθετο του ΑΒ. Φορτίο q μετακινείται από το Γ στο Δ. Το έργο της δύναμης που δέχεται το q από το πεδίο των δυο φορτίων είναι:
      </>
    ),
    options: [
      { k: "α", t: "0" },
      { k: "β", t: "θετικό" },
      { k: "γ", t: "αρνητικό" },
    ],
    correct: "α",
    solution: (
      <Steps>
        <Step n={1}>Κάθε σημείο της μεσοκαθέτου απέχει ίσα από τα δύο φορτία. Αφού είναι +Q και −Q, εκεί V = kQ/r − kQ/r = 0.</Step>
        <Step n={2}>
          Άρα <M>V<sub>Γ</sub> = V<sub>Δ</sub> = 0</M> και <M>W = q(V<sub>Γ</sub> − V<sub>Δ</sub>) = 0</M>.
        </Step>
      </Steps>
    ),
  },
  {
    id: "a12a",
    label: "12α",
    title: "−Q και 2Q: λόγος r₁/r₂ στο σημείο E = 0",
    group: "mc",
    body: (
      <>
        Δυο ετερώνυμα σημειακά φορτία −Q και 2Q (Q &gt; 0) βρίσκονται ακίνητα στα σημεία Α και Β μιας ευθείας. Αν <M>r<sub>1</sub></M> και <M>r<sub>2</sub></M> οι αποστάσεις του σημείου μηδενισμού της έντασης από τα Α και Β, ισχύει:
      </>
    ),
    options: [
      { k: "α", t: <M>r<sub>1</sub>/r<sub>2</sub> = 1/2</M> },
      { k: "β", t: <M>r<sub>1</sub>/r<sub>2</sub> = 2</M> },
      { k: "γ", t: <M>r<sub>1</sub>/r<sub>2</sub> = √2/2</M> },
    ],
    correct: "γ",
    solution: (
      <Steps>
        <Step n={1}>Ετερόσημα φορτία ⇒ η ένταση μηδενίζεται έξω από το ΑΒ, από τη μεριά του μικρότερου φορτίου (του −Q, στο Α).</Step>
        <Step n={2}>
          Ίσα μέτρα: <M>kQ/r<sub>1</sub>² = k·2Q/r<sub>2</sub>² ⇒ r<sub>2</sub>² = 2r<sub>1</sub>²</M>.
        </Step>
        <Step n={3}>
          <M>r<sub>1</sub>/r<sub>2</sub> = 1/√2 = √2/2</M>.
        </Step>
      </Steps>
    ),
  },
  {
    id: "a12b",
    label: "12β",
    title: "−Q και 2Q: πρόσημο του V στο σημείο E = 0",
    group: "mc",
    body: <>(Συνέχεια της 12) Στο σημείο μηδενισμού της έντασης του πεδίου το δυναμικό είναι:</>,
    options: [
      { k: "α", t: "μηδέν" },
      { k: "β", t: "θετικό" },
      { k: "γ", t: "αρνητικό" },
    ],
    correct: "β",
    solution: (
      <Steps>
        <Step n={1}>
          <M>V = −kQ/r<sub>1</sub> + 2kQ/r<sub>2</sub></M>, με <M>r<sub>2</sub> = √2·r<sub>1</sub></M>.
        </Step>
        <Step n={2}>
          <M>V = (kQ/r<sub>1</sub>)(−1 + 2/√2) = (kQ/r<sub>1</sub>)(√2 − 1) &gt; 0</M>, αφού √2 ≈ 1,41 &gt; 1.
        </Step>
        <Step n={3}>Δηλαδή: E = 0 δεν σημαίνει V = 0. Είναι διαφορετικές συνθήκες.</Step>
      </Steps>
    ),
  },
  {
    id: "a13",
    label: "13",
    title: "Ομογενές πεδίο: σχέση E, V_AB, L",
    group: "mc",
    body: (
      <>
        Δυο σημεία Α και Β βρίσκονται στην ίδια δυναμική γραμμή ομογενούς πεδίου έντασης <M>E⃗</M>, σε απόσταση L, και η φορά της γραμμής είναι από το Α προς το Β. Αν <M>V<sub>AB</sub></M> η διαφορά δυναμικού, ισχύει:
      </>
    ),
    options: [
      { k: "α", t: <M>E = V<sub>AB</sub>/L</M> },
      { k: "β", t: <M>E = V<sub>AB</sub>/L²</M> },
      { k: "γ", t: <M>E = V<sub>AB</sub>·L</M> },
    ],
    correct: "α",
    solution: (
      <Steps>
        <Step n={1}>
          Έργο για φορτίο q από Α σε Β: με δύναμη <M>W = F·L = qE·L</M>, με δυναμικά <M>W = q·V<sub>AB</sub></M>.
        </Step>
        <Step n={2}>
          Τα εξισώνουμε: <M>qEL = qV<sub>AB</sub> ⇒ E = V<sub>AB</sub>/L</M> (μονάδα V/m = N/C).
        </Step>
      </Steps>
    ),
  },
  /* ----- 14–22: προβλήματα ----- */
  {
    id: "a14",
    label: "14",
    title: "Ομογενές πεδίο: F, W_AB και V_Γ από W_AΓ = 4W_AB",
    group: "prob",
    body: (
      <>
        Το σχήμα δείχνει τη διεύθυνση μιας δυναμικής γραμμής ομογενούς πεδίου. Το μέτρο της έντασης είναι E = 10 N/C. Τα δυναμικά των Α και Β είναι 10 V και 8 V. Στο Α αφήνεται θετικό φορτίο <M>q = 10<sup>−3</sup> C</M>. Να υπολογιστεί:
        <span className="mt-2 block space-y-1">
          <Part l="α">το μέτρο της δύναμης που ασκεί το πεδίο στο q.</Part>
          <Part l="β">το έργο της δύναμης του πεδίου για τη μετακίνηση του q από το Α μέχρι το Β.</Part>
          <Part l="γ">το δυναμικό του Γ, αν το έργο από το Α μέχρι το Γ είναι τετραπλάσιο από το έργο από το Α μέχρι το Β.</Part>
        </span>
      </>
    ),
    figure: <FigLineABG />,
    solution: (
      <div className="space-y-5">
        <SolPart l="α">
          <p className="leading-7">
            <M>F = qE = 10<sup>−3</sup>·10 = 10<sup>−2</sup> N</M>.
          </p>
        </SolPart>
        <SolPart l="β">
          <p className="leading-7">
            <M>W<sub>AB</sub> = q(V<sub>A</sub> − V<sub>B</sub>) = 10<sup>−3</sup>·(10 − 8) = 2·10<sup>−3</sup> J</M>.
          </p>
        </SolPart>
        <SolPart l="γ">
          <Steps>
            <Step n={1}>
              <M>W<sub>AΓ</sub> = 4W<sub>AB</sub> = 8·10<sup>−3</sup> J</M>.
            </Step>
            <Step n={2}>
              <M>W<sub>AΓ</sub> = q(V<sub>A</sub> − V<sub>Γ</sub>) ⇒ 8·10<sup>−3</sup> = 10<sup>−3</sup>(10 − V<sub>Γ</sub>) ⇒ 10 − V<sub>Γ</sub> = 8</M>.
            </Step>
            <Step n={3}>
              <M>V<sub>Γ</sub> = 2 V</M>. Λογικό: το Γ είναι πιο «κάτω» στη γραμμή, άρα μικρότερο δυναμικό.
            </Step>
          </Steps>
        </SolPart>
      </div>
    ),
  },
  {
    id: "a15",
    label: "15",
    title: "Ισόπλευρο τρίγωνο: F, E στο μέσο, V στην κορυφή, έργο A→M",
    group: "prob",
    body: (
      <>
        Στις κορυφές Β και Γ ισόπλευρου τριγώνου ΑΒΓ, πλευράς α = 0,2 m, συγκρατούνται ακίνητα τα φορτία <M>Q<sub>B</sub> = 4·10<sup>−6</sup> C</M> και <M>Q<sub>Γ</sub> = −10<sup>−6</sup> C</M>. Να υπολογίσετε:
        <span className="mt-2 block space-y-1">
          <Part l="α">το μέτρο της δύναμης που ασκείται από το ένα φορτίο στο άλλο.</Part>
          <Part l="β">το μέτρο της έντασης στο μέσο Μ της πλευράς ΒΓ.</Part>
          <Part l="γ">το δυναμικό στην κορυφή Α.</Part>
          <Part l="δ">
            αν φορτίο <M>q = −3·10<sup>−6</sup> C</M> μετακινηθεί από την κορυφή Α στο μέσο Μ της ΒΓ, το έργο της δύναμης του πεδίου.
          </Part>
        </span>
      </>
    ),
    solution: (
      <div className="space-y-5">
        <SolPart l="α">
          <p className="leading-7">
            <M>F = k|Q<sub>B</sub>Q<sub>Γ</sub>|/α² = 9·10<sup>9</sup>·4·10<sup>−6</sup>·10<sup>−6</sup>/0,04 = 0,9 N</M> (έλξη, ετερόσημα).
          </p>
        </SolPart>
        <SolPart l="β">
          <Steps>
            <Step n={1}>Το Μ απέχει 0,1 m από κάθε φορτίο.</Step>
            <Step n={2}>
              <M>E<sub>B</sub> = 9·10<sup>9</sup>·4·10<sup>−6</sup>/0,01 = 3,6·10<sup>6</sup> N/C</M>, φεύγει από το Β (θετικό) ⇒ προς το Γ.
            </Step>
            <Step n={3}>
              <M>E<sub>Γ</sub> = 9·10<sup>9</sup>·10<sup>−6</sup>/0,01 = 9·10<sup>5</sup> N/C</M>, πάει προς το Γ (αρνητικό) ⇒ πάλι προς το Γ.
            </Step>
            <Step n={4}>
              Ίδια φορά, προστίθενται: <M>E<sub>M</sub> = 4,5·10<sup>6</sup> N/C</M>, προς το Γ.
            </Step>
          </Steps>
        </SolPart>
        <SolPart l="γ">
          <p className="leading-7">
            Το Α απέχει α = 0,2 m και από τα δύο: <M>V<sub>A</sub> = k(Q<sub>B</sub> + Q<sub>Γ</sub>)/α = 9·10<sup>9</sup>·3·10<sup>−6</sup>/0,2 = 1,35·10<sup>5</sup> V</M>.
          </p>
        </SolPart>
        <SolPart l="δ">
          <Steps>
            <Step n={1}>
              <M>V<sub>M</sub> = k(Q<sub>B</sub> + Q<sub>Γ</sub>)/0,1 = 2,7·10<sup>5</sup> V</M>.
            </Step>
            <Step n={2}>
              <M>W<sub>A→M</sub> = q(V<sub>A</sub> − V<sub>M</sub>) = (−3·10<sup>−6</sup>)(1,35·10<sup>5</sup> − 2,7·10<sup>5</sup>) = (−3·10<sup>−6</sup>)(−1,35·10<sup>5</sup>)</M>.
            </Step>
            <Step n={3}>
              <M>W = +0,405 J</M>. Μην ξεχάσεις το πρόσημο του q.
            </Step>
          </Steps>
        </SolPart>
      </div>
    ),
  },
  {
    id: "a16",
    label: "16",
    title: "Σφαιρίδια με νήματα σε ορθή γωνία: F, V και E στο Ο, έργο Ο→Ρ",
    group: "prob",
    body: (
      <>
        Δυο όμοια μεταλλικά σφαιρίδια Α και Γ είναι δεμένα στις άκρες δυο μονωτικών νημάτων ίδιου μήκους 0,30 m, που κρέμονται από το σταθερό σημείο Ο. Τα σφαιρίδια έχουν φορτίο −4 μC το καθένα και ισορροπούν όπως στο σχήμα. Τα νήματα σχηματίζουν γωνία 90°.
        <span className="mt-2 block space-y-1">
          <Part l="α">Να υπολογίσετε το μέτρο της δύναμης Coulomb που ασκεί το ένα φορτίο στο άλλο.</Part>
          <Part l="β">Να υπολογίσετε το δυναμικό του συνολικού πεδίου στο σημείο Ο.</Part>
          <Part l="γ">Να υπολογίσετε το μέτρο της έντασης του συνολικού πεδίου στο σημείο Ο.</Part>
          <Part l="δ">
            Αν Ρ η τέταρτη κορυφή του τετραγώνου ΟΑΡΓ, να υπολογίσετε το έργο της δύναμης του συνολικού πεδίου όταν φορτίο +1 μC μετακινηθεί από το Ο στο Ρ. (Τα σφαιρίδια μένουν σταθερά στις θέσεις τους.)
          </Part>
        </span>
      </>
    ),
    figure: <FigSquare />,
    solution: (
      <div className="space-y-5">
        <SolPart l="α">
          <Steps>
            <Step n={1}>
              Η απόσταση ΑΓ είναι η διαγώνιος του τετραγώνου: <M>ΑΓ = 0,3√2 m</M>, άρα <M>ΑΓ² = 0,18 m²</M>.
            </Step>
            <Step n={2}>
              <M>F = kq²/ΑΓ² = 9·10<sup>9</sup>·16·10<sup>−12</sup>/0,18 = 0,8 N</M> (άπωση).
            </Step>
          </Steps>
        </SolPart>
        <SolPart l="β">
          <p className="leading-7">
            Κάθε φορτίο απέχει 0,3 m από το Ο: <M>V<sub>O</sub> = 2·k(−4·10<sup>−6</sup>)/0,3 = 2·(−1,2·10<sup>5</sup>) = −2,4·10<sup>5</sup> V</M>.
          </p>
        </SolPart>
        <SolPart l="γ">
          <Steps>
            <Step n={1}>
              Κάθε ένταση: <M>E<sub>1</sub> = 9·10<sup>9</sup>·4·10<sup>−6</sup>/0,09 = 4·10<sup>5</sup> N/C</M>, με φορά προς το σφαιρίδιο (αρνητικά φορτία).
            </Step>
            <Step n={2}>Οι δύο εντάσεις είναι κάθετες (κατά μήκος των νημάτων, γωνία 90°), άρα Πυθαγόρειο.</Step>
            <Step n={3}>
              <M>E<sub>O</sub> = E<sub>1</sub>√2 = 4√2·10<sup>5</sup> ≈ 5,66·10<sup>5</sup> N/C</M>.
            </Step>
          </Steps>
        </SolPart>
        <SolPart l="δ">
          <Steps>
            <Step n={1}>Σε τετράγωνο ΟΑΡΓ: ΡΑ = ΡΓ = 0,3 m, όσο και ΟΑ = ΟΓ. Το Ρ «βλέπει» τα φορτία από τις ίδιες αποστάσεις με το Ο.</Step>
            <Step n={2}>
              Άρα <M>V<sub>P</sub> = V<sub>O</sub></M> και <M>W = q(V<sub>O</sub> − V<sub>P</sub>) = 0</M>.
            </Step>
          </Steps>
        </SolPart>
      </div>
    ),
  },
  {
    id: "a17",
    label: "17",
    title: "Από το έργο στο r_B: V_A, V_AB, r_B",
    group: "prob",
    body: (
      <>
        Ακίνητο σημειακό φορτίο <M>Q = 8·10<sup>−6</sup> C</M> βρίσκεται στο σημείο Π. Ένα άλλο φορτίο <M>q = 2·10<sup>−8</sup> C</M> μετακινείται από το σημείο Α σε άλλο Β του πεδίου. Το Α απέχει από το Π απόσταση <M>ΠΑ = 3·10<sup>−2</sup> m</M>. Το έργο της δύναμης του πεδίου κατά τη μετακίνηση είναι <M>W = 12·10<sup>−3</sup> J</M>.
        <span className="mt-2 block space-y-1">
          <Part l="α">
            Να υπολογίσετε το δυναμικό <M>V<sub>A</sub></M> στο σημείο Α.
          </Part>
          <Part l="β">
            Να υπολογίσετε τη διαφορά δυναμικού <M>V<sub>AB</sub></M>.
          </Part>
          <Part l="γ">
            Να υπολογίσετε την απόσταση <M>r<sub>B</sub></M> του Β από το Π.
          </Part>
        </span>
      </>
    ),
    figure: <FigPAB />,
    solution: (
      <div className="space-y-5">
        <SolPart l="α">
          <p className="leading-7">
            <M>V<sub>A</sub> = kQ/r<sub>A</sub> = 9·10<sup>9</sup>·8·10<sup>−6</sup>/(3·10<sup>−2</sup>) = 2,4·10<sup>6</sup> V</M>.
          </p>
        </SolPart>
        <SolPart l="β">
          <p className="leading-7">
            <M>V<sub>AB</sub> = W/q = 12·10<sup>−3</sup>/(2·10<sup>−8</sup>) = 6·10<sup>5</sup> V</M>.
          </p>
        </SolPart>
        <SolPart l="γ">
          <Steps>
            <Step n={1}>
              <M>V<sub>B</sub> = V<sub>A</sub> − V<sub>AB</sub> = 2,4·10<sup>6</sup> − 0,6·10<sup>6</sup> = 1,8·10<sup>6</sup> V</M>.
            </Step>
            <Step n={2}>
              <M>r<sub>B</sub> = kQ/V<sub>B</sub> = 72·10<sup>3</sup>/(1,8·10<sup>6</sup>) = 0,04 m = 4 cm</M>.
            </Step>
          </Steps>
        </SolPart>
      </div>
    ),
  },
  {
    id: "a18",
    label: "18",
    title: "+4μC και −1μC: V εκεί που E = 0, δύναμη, U, έργο ως το άπειρο",
    group: "prob",
    body: (
      <>
        Δυο φορτία <M>Q<sub>A</sub> = +4 μC</M> και <M>Q<sub>B</sub> = −1 μC</M> απέχουν απόσταση L = 3 cm μεταξύ τους.
        <span className="mt-2 block space-y-1">
          <Part l="α">Υπολογίστε το δυναμικό που δημιουργούν τα δυο φορτία στο σημείο Σ του πεδίου όπου η ένταση είναι μηδέν.</Part>
          <Part l="β">Αν στο Σ τοποθετηθεί δοκιμαστικό φορτίο q = −1 μC, βρείτε το μέτρο της δύναμης που θα δεχθεί καθώς και την ηλεκτρική δυναμική ενέργεια που θα αποκτήσει.</Part>
          <Part l="γ">Πόσο είναι το έργο της δύναμης του πεδίου κατά τη μεταφορά του q από το Σ στο άπειρο;</Part>
        </span>
      </>
    ),
    solution: (
      <div className="space-y-5">
        <SolPart l="α">
          <Steps>
            <Step n={1}>Ετερόσημα ⇒ το Σ είναι έξω από το ΑΒ, από τη μεριά του μικρότερου (του Β). Έστω x η απόσταση του Σ από το Β.</Step>
            <Step n={2}>
              <M>k·4/(3 + x)² = k·1/x² ⇒ 2x = 3 + x ⇒ x = 3 cm</M> (βγάζουμε ρίζα). Άρα <M>r<sub>A</sub> = 6 cm</M>, <M>r<sub>B</sub> = 3 cm</M>.
            </Step>
            <Step n={3}>
              <M>V<sub>Σ</sub> = 9·10<sup>9</sup>(4·10<sup>−6</sup>/0,06 − 10<sup>−6</sup>/0,03) = 9·10<sup>9</sup>·3,33·10<sup>−5</sup> = 3·10<sup>5</sup> V</M>.
            </Step>
          </Steps>
        </SolPart>
        <SolPart l="β">
          <p className="leading-7">
            Στο Σ η ένταση είναι μηδέν ⇒ <M>F = |q|E = 0</M>. Η δυναμική ενέργεια όμως δεν είναι μηδέν: <M>U = qV<sub>Σ</sub> = (−10<sup>−6</sup>)(3·10<sup>5</sup>) = −0,3 J</M>.
          </p>
        </SolPart>
        <SolPart l="γ">
          <p className="leading-7">
            Στο άπειρο V = 0: <M>W<sub>Σ→∞</sub> = q(V<sub>Σ</sub> − 0) = U<sub>Σ</sub> = −0,3 J</M>.
          </p>
        </SolPart>
      </div>
    ),
  },
  {
    id: "a19",
    label: "19",
    title: "−2μC και +4μC σε 4 cm: F, E και V στο Σ, δύναμη στο q, έργο ως το άπειρο",
    group: "prob",
    body: (
      <>
        Στα σημεία Α και Β μιας ευθείας, που απέχουν 4 cm, βρίσκονται ακίνητα τα φορτία <M>Q<sub>1</sub> = −2 μC</M> και <M>Q<sub>2</sub> = +4 μC</M>. Σημείο Σ βρίσκεται μεταξύ Α και Β, σε απόσταση 1 cm από το Α. Να υπολογίσετε:
        <span className="mt-2 block space-y-1">
          <Part l="α">Την ηλεκτρική δύναμη μεταξύ των δυο φορτίων.</Part>
          <Part l="β">Την ένταση του ηλεκτρικού πεδίου στο σημείο Σ.</Part>
          <Part l="γ">Το δυναμικό του ηλεκτρικού πεδίου στο σημείο Σ.</Part>
        </span>
        <span className="mt-2 block">
          Στο Σ τοποθετείται σημειακό φορτίο <M>q = −10<sup>−8</sup> C</M>. Να υπολογίσετε:
        </span>
        <span className="mt-1 block space-y-1">
          <Part l="δ">Την ηλεκτρική δύναμη που θα δεχθεί το φορτίο q.</Part>
          <Part l="ε">Το έργο της δύναμης του πεδίου κατά τη μεταφορά του q από το Σ σε ένα σημείο εκτός του πεδίου.</Part>
        </span>
      </>
    ),
    solution: (
      <div className="space-y-5">
        <SolPart l="α">
          <p className="leading-7">
            <M>F = k|Q<sub>1</sub>Q<sub>2</sub>|/d² = 9·10<sup>9</sup>·8·10<sup>−12</sup>/(16·10<sup>−4</sup>) = 45 N</M>, ελκτική.
          </p>
        </SolPart>
        <SolPart l="β">
          <Steps>
            <Step n={1}>Το Σ απέχει 1 cm από το Α και 3 cm από το Β.</Step>
            <Step n={2}>
              <M>E<sub>1</sub> = 9·10<sup>9</sup>·2·10<sup>−6</sup>/10<sup>−4</sup> = 1,8·10<sup>8</sup> N/C</M>, προς το Α (αρνητικό φορτίο, «τραβάει»).
            </Step>
            <Step n={3}>
              <M>E<sub>2</sub> = 9·10<sup>9</sup>·4·10<sup>−6</sup>/(9·10<sup>−4</sup>) = 4·10<sup>7</sup> N/C</M>, φεύγει από το Β ⇒ πάλι προς το Α.
            </Step>
            <Step n={4}>
              Ίδια φορά, προστίθενται: <M>E<sub>Σ</sub> = 2,2·10<sup>8</sup> N/C</M>, προς το Α.
            </Step>
          </Steps>
        </SolPart>
        <SolPart l="γ">
          <p className="leading-7">
            <M>V<sub>Σ</sub> = 9·10<sup>9</sup>(−2·10<sup>−6</sup>/0,01 + 4·10<sup>−6</sup>/0,03) = 9·10<sup>9</sup>(−2·10<sup>−4</sup> + 1,33·10<sup>−4</sup>) = −6·10<sup>5</sup> V</M>.
          </p>
        </SolPart>
        <SolPart l="δ">
          <p className="leading-7">
            <M>F = |q|E<sub>Σ</sub> = 10<sup>−8</sup>·2,2·10<sup>8</sup> = 2,2 N</M>. Το q είναι αρνητικό, άρα η δύναμη είναι <b>αντίθετη</b> στην ένταση: προς το Β.
          </p>
        </SolPart>
        <SolPart l="ε">
          <p className="leading-7">
            <M>W<sub>Σ→∞</sub> = qV<sub>Σ</sub> = (−10<sup>−8</sup>)(−6·10<sup>5</sup>) = 6·10<sup>−3</sup> J</M>.
          </p>
        </SolPart>
      </div>
    ),
  },
  {
    id: "a20",
    label: "20",
    title: "Από E και V βρίσκω Q και r, μετά U και έργο",
    group: "prob",
    body: (
      <>
        Σημειακό φορτίο Q δημιουργεί ηλεκτροστατικό πεδίο. Σε σημείο Α, σε απόσταση r από το Q, το μέτρο της έντασης είναι <M>E = 10<sup>3</sup> N/C</M> και το δυναμικό <M>V = −300 V</M>.
        <span className="mt-2 block space-y-1">
          <Part l="α">Να υπολογίσετε το φορτίο Q και την απόσταση r.</Part>
        </span>
        <span className="mt-2 block">Δεύτερο σημειακό φορτίο q = −1 nC τοποθετείται στο Α. Να υπολογίσετε:</span>
        <span className="mt-1 block space-y-1">
          <Part l="β">Τη δυναμική ενέργεια του q λόγω της αλληλεπίδρασής του με το Q.</Part>
          <Part l="γ">Το έργο της δύναμης που δέχεται το q από το πεδίο του Q, κατά τη μετακίνηση του q από το Α σε σημείο εκτός του πεδίου.</Part>
        </span>
      </>
    ),
    solution: (
      <div className="space-y-5">
        <SolPart l="α">
          <Steps>
            <Step n={1}>
              Κόλπο: διαιρούμε τα μέτρα. <M>|V|/E = (k|Q|/r)/(k|Q|/r²) = r</M>.
            </Step>
            <Step n={2}>
              <M>r = 300/1000 = 0,3 m</M>.
            </Step>
            <Step n={3}>
              <M>Q = V·r/k = (−300)(0,3)/(9·10<sup>9</sup>) = −10<sup>−8</sup> C</M>. Αρνητικό, γιατί το δυναμικό βγήκε αρνητικό.
            </Step>
          </Steps>
        </SolPart>
        <SolPart l="β">
          <p className="leading-7">
            <M>U = qV = (−10<sup>−9</sup>)(−300) = 3·10<sup>−7</sup> J</M>.
          </p>
        </SolPart>
        <SolPart l="γ">
          <p className="leading-7">
            «Εκτός πεδίου» = άπειρο, όπου U = 0: <M>W<sub>A→∞</sub> = U<sub>A</sub> − 0 = 3·10<sup>−7</sup> J</M>.
          </p>
        </SolPart>
      </div>
    ),
  },
  {
    id: "a21",
    label: "21",
    title: "−4μC και +1μC σε 30 cm: V όπου E = 0, E όπου V = 0, σημείο V = 0 έξω",
    group: "prob",
    body: (
      <>
        Σε δυο σημεία Α και Β μιας ευθείας (ε), που απέχουν d = 30 cm, βρίσκονται ακίνητα τα φορτία <M>Q<sub>1</sub> = −4 μC</M> και <M>Q<sub>2</sub> = +1 μC</M>. Να υπολογίσετε:
        <span className="mt-2 block space-y-1">
          <Part l="α">Το δυναμικό του πεδίου στο σημείο όπου μηδενίζεται η ένταση.</Part>
          <Part l="β">Την ένταση του πεδίου στο σημείο ανάμεσα στα δυο φορτία όπου μηδενίζεται το δυναμικό.</Part>
          <Part l="γ">Το σημείο της ευθείας (ε) εκτός του τμήματος ΑΒ, στο οποίο μηδενίζεται το δυναμικό.</Part>
        </span>
      </>
    ),
    solution: (
      <div className="space-y-5">
        <SolPart l="α">
          <Steps>
            <Step n={1}>Ετερόσημα ⇒ E = 0 έξω από το ΑΒ, πέρα από το Β (μικρότερο φορτίο). Έστω x από το Β.</Step>
            <Step n={2}>
              <M>4/(0,3 + x)² = 1/x² ⇒ 2x = 0,3 + x ⇒ x = 0,3 m</M>. Άρα <M>r<sub>A</sub> = 0,6 m</M>, <M>r<sub>B</sub> = 0,3 m</M>.
            </Step>
            <Step n={3}>
              <M>V = 9·10<sup>9</sup>(−4·10<sup>−6</sup>/0,6 + 10<sup>−6</sup>/0,3) = 9·10<sup>9</sup>(−3,33·10<sup>−6</sup>) = −3·10<sup>4</sup> V</M>.
            </Step>
          </Steps>
        </SolPart>
        <SolPart l="β">
          <Steps>
            <Step n={1}>
              Έστω x από το Α (ανάμεσα): <M>−4/x + 1/(0,3 − x) = 0 ⇒ 4(0,3 − x) = x ⇒ x = 0,24 m</M>. Δηλαδή 24 cm από το Α, 6 cm από το Β.
            </Step>
            <Step n={2}>
              <M>E<sub>1</sub> = 9·10<sup>9</sup>·4·10<sup>−6</sup>/0,0576 = 6,25·10<sup>5</sup> N/C</M>, προς το Α.
            </Step>
            <Step n={3}>
              <M>E<sub>2</sub> = 9·10<sup>9</sup>·10<sup>−6</sup>/0,0036 = 2,5·10<sup>6</sup> N/C</M>, φεύγει από το Β ⇒ προς το Α.
            </Step>
            <Step n={4}>
              <M>E = 3,125·10<sup>6</sup> N/C</M>, προς το Α. (Πάλι: V = 0 δεν σημαίνει E = 0.)
            </Step>
          </Steps>
        </SolPart>
        <SolPart l="γ">
          <Steps>
            <Step n={1}>Έξω από το ΑΒ, το V = 0 βρίσκεται κοντά στο μικρότερο φορτίο, δηλαδή πέρα από το Β. Έστω y από το Β.</Step>
            <Step n={2}>
              <M>−4/(0,3 + y) + 1/y = 0 ⇒ 4y = 0,3 + y ⇒ y = 0,1 m</M>.
            </Step>
            <Step n={3}>Το σημείο είναι 10 cm πέρα από το Β (40 cm από το Α). Από τη μεριά του Α δεν βγαίνει λύση (βγαίνει αρνητική απόσταση).</Step>
          </Steps>
        </SolPart>
      </div>
    ),
  },
  {
    id: "a22",
    label: "22",
    title: "Ομογενές κατακόρυφο πεδίο + σημειακό φορτίο: r, E στο Δ, έργο Γ→Δ",
    group: "prob",
    body: (
      <>
        Κατακόρυφο ομογενές ηλεκτρικό πεδίο έχει ένταση μέτρου <M>E = 2·10<sup>5</sup> N/C</M>. Σε ένα σημείο Α του πεδίου τοποθετείται ακίνητο σημειακό φορτίο <M>Q = 2·10<sup>−6</sup> C</M>. Η ένταση του συνολικού πεδίου (ομογενές + πεδίο του Q) σε σημείο Γ, που απέχει απόσταση r πάνω από το Q, είναι μηδέν. Να υπολογίσετε:
        <span className="mt-2 block space-y-1">
          <Part l="α">Την απόσταση r.</Part>
          <Part l="β">Την ένταση του συνολικού πεδίου σε σημείο Δ που βρίσκεται 15 cm πάνω από το φορτίο Q.</Part>
          <Part l="γ">Άλλο σημειακό φορτίο q = −1 nC μετακινείται κατακόρυφα από το Γ στο Δ. Πόσο είναι το έργο της δύναμης που δέχεται από το συνολικό πεδίο;</Part>
        </span>
      </>
    ),
    solution: (
      <div className="space-y-5">
        <SolPart l="α">
          <Steps>
            <Step n={1}>Πάνω από το θετικό Q, η ένταση του Q δείχνει προς τα πάνω. Για να μηδενιστεί, το ομογενές πεδίο δείχνει προς τα κάτω.</Step>
            <Step n={2}>
              <M>kQ/r² = E ⇒ r² = 9·10<sup>9</sup>·2·10<sup>−6</sup>/(2·10<sup>5</sup>) = 0,09 ⇒ r = 0,3 m</M>.
            </Step>
          </Steps>
        </SolPart>
        <SolPart l="β">
          <Steps>
            <Step n={1}>
              Στα 0,15 m: <M>E<sub>Q</sub> = 9·10<sup>9</sup>·2·10<sup>−6</sup>/0,0225 = 8·10<sup>5</sup> N/C</M>, προς τα πάνω.
            </Step>
            <Step n={2}>
              Ομογενές: <M>2·10<sup>5</sup> N/C</M> προς τα κάτω. Αντίθετες φορές, αφαιρούνται.
            </Step>
            <Step n={3}>
              <M>E<sub>Δ</sub> = 6·10<sup>5</sup> N/C</M>, προς τα πάνω.
            </Step>
          </Steps>
        </SolPart>
        <SolPart l="γ">
          <Steps>
            <Step n={1}>Χωρίζουμε το έργο σε δύο κομμάτια: από το Q και από το ομογενές.</Step>
            <Step n={2}>
              Από το Q: <M>V<sub>Γ</sub> = kQ/0,3 = 6·10<sup>4</sup> V</M>, <M>V<sub>Δ</sub> = kQ/0,15 = 1,2·10<sup>5</sup> V</M>.{" "}
              <M>W<sub>1</sub> = q(V<sub>Γ</sub> − V<sub>Δ</sub>) = (−10<sup>−9</sup>)(−6·10<sup>4</sup>) = 6·10<sup>−5</sup> J</M>.
            </Step>
            <Step n={3}>
              Από το ομογενές: δύναμη στο αρνητικό q, αντίθετη στην E (κάτω) ⇒ προς τα πάνω, <M>F = 10<sup>−9</sup>·2·10<sup>5</sup> = 2·10<sup>−4</sup> N</M>. Η μετατόπιση είναι 0,15 m προς τα κάτω, αντίθετα στη δύναμη:{" "}
              <M>W<sub>2</sub> = −2·10<sup>−4</sup>·0,15 = −3·10<sup>−5</sup> J</M>.
            </Step>
            <Step n={4}>
              <M>W = W<sub>1</sub> + W<sub>2</sub> = 6·10<sup>−5</sup> − 3·10<sup>−5</sup> = 3·10<sup>−5</sup> J</M>.
            </Step>
          </Steps>
        </SolPart>
      </div>
    ),
  },
];

/* ---------- μία άσκηση ---------- */

function MarkButtons({ ex, state }: { ex: Ex; state: StudyState | null }) {
  const set = (next: StudyState) => {
    const value = state === next ? null : next;
    setStudyMark(LESSON, ex.id, value, `${ex.label}. ${ex.title}`, `${PATH}#${ex.id}`);
  };
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => set("done")}
        aria-pressed={state === "done"}
        className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
          state === "done" ? "bg-[#2e8b57] text-white" : "border border-[#2e8b57]/40 bg-white text-[#2e6b47] hover:bg-[#ecf7f0]"
        }`}
      >
        ✓ Το κατάλαβα
      </button>
      <button
        type="button"
        onClick={() => set("again")}
        aria-pressed={state === "again"}
        className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
          state === "again" ? "bg-[#c0392b] text-white" : "border border-[#c0392b]/40 bg-white text-[#9b2c20] hover:bg-[#fbecea]"
        }`}
      >
        ✗ Δεν το κατάλαβα
      </button>
    </div>
  );
}

function Exercise({ ex, state }: { ex: Ex; state: StudyState | null }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const tone = state === "done" ? "bg-[#2e8b57]" : state === "again" ? "bg-[#c0392b]" : "bg-[#d9cfc3]";

  return (
    <article id={ex.id} data-study-lesson={LESSON} data-study-id={ex.id} className="scroll-mt-28 border-t border-black/10 py-9 first:border-t-0">
      <div className="flex gap-4 sm:gap-6">
        <div className="flex flex-col items-center">
          <span className="grid h-12 min-w-12 place-items-center rounded-2xl bg-[#2c2825] px-2 text-lg font-bold text-white">{ex.label}</span>
          <span className={`mt-2 w-1.5 flex-1 rounded-full ${tone}`} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c9822f]">{ex.group === "mc" ? "Πολλαπλή επιλογή" : "Άσκηση"}</p>
          <h3 className="mt-1 text-lg font-semibold leading-snug sm:text-xl">{ex.title}</h3>
          <div className="mt-3 text-[16px] leading-8 text-[#3a332e] sm:text-[17px]">{ex.body}</div>

          {ex.figure ? <div className="mt-5">{ex.figure}</div> : null}

          {ex.options ? (
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {ex.options.map((o) => {
                const chosen = picked === o.k;
                const right = o.k === ex.correct;
                const cls = !picked
                  ? "border-black/10 bg-white hover:border-[#c9822f] hover:bg-[#fdf6ec]"
                  : right
                    ? "border-[#2e8b57] bg-[#ecf7f0]"
                    : chosen
                      ? "border-[#c0392b] bg-[#fbecea]"
                      : "border-black/10 bg-white opacity-60";
                return (
                  <button
                    key={o.k}
                    type="button"
                    disabled={!!picked}
                    onClick={() => setPicked(o.k)}
                    className={`flex items-start gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[15px] leading-7 transition ${cls}`}
                  >
                    <span className="font-bold text-[#8a5a22]">{o.k}.</span>
                    <span className="flex-1">{o.t}</span>
                    {picked && right ? <span className="font-bold text-[#2e8b57]">✓</span> : null}
                    {picked && chosen && !right ? <span className="font-bold text-[#c0392b]">✗</span> : null}
                  </button>
                );
              })}
            </div>
          ) : null}
          {ex.options && picked ? (
            <p className={`mt-3 text-sm font-semibold ${picked === ex.correct ? "text-[#2e6b47]" : "text-[#9b2c20]"}`}>
              {picked === ex.correct ? "Σωστά! Δες και τη λύση για να είσαι σίγουρος γιατί." : `Όχι. Η σωστή είναι η ${ex.correct}. Δες τη λύση.`}{" "}
              <button type="button" onClick={() => setPicked(null)} className="ml-1 text-[#857261] underline underline-offset-4">
                ξανά
              </button>
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              className="rounded-full bg-[#2c2825] px-4 py-2 text-sm font-semibold text-white hover:bg-black"
            >
              {open ? "Κρύψε τη λύση" : "Δείξε τη λύση"}
            </button>
            <MarkButtons ex={ex} state={state} />
          </div>

          {open ? (
            <div className="mt-5 rounded-2xl bg-[#fbf8f3] p-5 text-[15px] text-[#3a332e] sm:p-6">
              {ex.solution}
              {ex.options && ex.correct ? <Answer>{ex.correct}</Answer> : null}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}

/* ---------- η σελίδα ---------- */

type Filter = "all" | "again" | "todo";

export function KardamylaSheet() {
  const [marks, setMarks] = useState<Record<string, StudyMarkEntry>>({});
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    setLessonTotal(LESSON, EXERCISES.length);
    const sync = () => setMarks(readStudy()[LESSON] ?? {});
    sync();
    return onStudyChange(sync);
  }, []);

  const done = EXERCISES.filter((e) => marks[e.id]?.s === "done").length;
  const again = useMemo(() => EXERCISES.filter((e) => marks[e.id]?.s === "again"), [marks]);
  const todo = EXERCISES.length - done - again.length;
  const pct = Math.round((done / EXERCISES.length) * 100);

  const shown = EXERCISES.filter((e) => {
    const s = marks[e.id]?.s;
    if (filter === "again") return s === "again";
    if (filter === "todo") return !s;
    return true;
  });

  const go = (id: string) => {
    setFilter("all");
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#2c2825]">
      {/* Κεφαλίδα */}
      <header className="px-5 pb-8 pt-6 sm:px-10 sm:pt-8">
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold text-[#857261]">
          <Link href="/mixalis" prefetch={false} className="hover:text-[#5f5045]">
            ← Τα μαθήματά μου
          </Link>
          <Link href="/mixalis/pedio" prefetch={false} className="hover:text-[#5f5045]">
            Ηλεκτρικό πεδίο: τυπολόγιο →
          </Link>
        </div>
        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-[#c9822f]">Ηλεκτρικό πεδίο · 1.3 Δυναμικό</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-6xl">Φυλλάδιο Καρδάμυλα</h1>
        <p className="mt-4 max-w-3xl text-[16px] leading-8 text-[#5c534c]">
          Οι 22 ασκήσεις του φυλλαδίου, για να τις λύσεις ξανά από την αρχή. Λύσε την καθεμία στο τετράδιο πρώτα και μετά άνοιξε τη λύση. Στο τέλος κάθε άσκησης πάτα{" "}
          <b className="text-[#2e6b47]">✓ Το κατάλαβα</b> ή <b className="text-[#9b2c20]">✗ Δεν το κατάλαβα</b>. Όσες δεν κατάλαβες μαζεύονται στην «Επανάληψη» για να τις ξαναδείς.
        </p>
      </header>

      {/* Πρόοδος + φίλτρα, κολλημένα πάνω */}
      <div className="sticky top-0 z-20 border-y border-black/10 bg-[#f7f4ee]/95 px-5 py-3 backdrop-blur sm:px-10">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="flex min-w-[220px] flex-1 items-center gap-3">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#e6ddd1]">
              <div className="h-full rounded-full bg-[#2e8b57] transition-all" style={{ width: `${pct}%` }} />
            </div>
            <span className="whitespace-nowrap text-sm text-[#5c534c]">
              <b className="text-[#2e6b47]">✓ {done}</b> · <b className="text-[#9b2c20]">✗ {again.length}</b> · {todo} για λύση
            </span>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Τι να δείχνει η σελίδα">
            {(
              [
                ["all", `Όλες (${EXERCISES.length})`],
                ["again", `✗ Επανάληψη (${again.length})`],
                ["todo", `Δεν τις έχω λύσει (${todo})`],
              ] as [Filter, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                aria-pressed={filter === k}
                className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                  filter === k ? (k === "again" ? "bg-[#c0392b] text-white" : "bg-[#2c2825] text-white") : "border border-black/10 bg-white text-[#4d4138] hover:bg-[#efe9e1]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Επανάληψη */}
      <section id="epanalipsi" className="px-5 pt-8 sm:px-10">
        <h2 className="text-2xl font-semibold tracking-tight">Για επανάληψη</h2>
        {again.length === 0 ? (
          <p className="mt-2 text-[15px] leading-7 text-[#857261]">Κενό ακόμα. Όταν πατάς «✗ Δεν το κατάλαβα» σε μια άσκηση, θα εμφανίζεται εδώ.</p>
        ) : (
          <ul className="mt-3 flex flex-wrap gap-2">
            {again.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => go(e.id)}
                  className="rounded-full border border-[#c0392b]/30 bg-[#fbecea] px-4 py-2 text-left text-sm font-semibold text-[#7d2319] hover:bg-[#f6d9d5]"
                >
                  {e.label} · {e.title}
                </button>
              </li>
            ))}
          </ul>
        )}
        {/* Γρήγορος χάρτης όλων */}
        <div className="mt-6 flex flex-wrap gap-1.5" aria-label="Όλες οι ασκήσεις">
          {EXERCISES.map((e) => {
            const s = marks[e.id]?.s;
            const c = s === "done" ? "bg-[#2e8b57] text-white" : s === "again" ? "bg-[#c0392b] text-white" : "bg-white text-[#4d4138] border border-black/10";
            return (
              <button key={e.id} type="button" onClick={() => go(e.id)} title={e.title} className={`h-9 min-w-9 rounded-lg px-2 text-sm font-bold ${c}`}>
                {e.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Οι ασκήσεις */}
      <section className="px-5 pb-24 pt-4 sm:px-10">
        <p className="mt-4 text-sm text-[#857261]">
          Δίνεται <M>k = 9·10<sup>9</sup> N·m²/C²</M>. Θυμήσου: 1 μC = 10<sup>−6</sup> C, 1 nC = 10<sup>−9</sup> C, 1 cm = 10<sup>−2</sup> m.
        </p>
        {shown.length === 0 ? (
          <p className="py-16 text-center text-[#857261]">
            {filter === "again" ? "Δεν έχεις ασκήσεις για επανάληψη. Μπράβο!" : "Τις έχεις λύσει όλες."}{" "}
            <button type="button" onClick={() => setFilter("all")} className="font-semibold text-[#2c2825] underline underline-offset-4">
              Δείξε όλες
            </button>
          </p>
        ) : (
          shown.map((e) => <Exercise key={e.id} ex={e} state={marks[e.id]?.s ?? null} />)
        )}
      </section>
    </main>
  );
}
