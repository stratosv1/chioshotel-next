import type { ReactNode } from "react";
import { FINAL_K3, MINI_K3 } from "@/lib/sideris/physics-k3-quiz";
import { FinalTest, MiniQuiz } from "../interactive";
import { Flashcards, PlanTracker, Predict, SectionDone, Stepper } from "../visuals";
import { BalanceScale, PlanetWeight, SpringLab } from "../visuals-k3";

// Φυσική Α΄ Γυμνασίου — Κεφάλαιο 3: Μετρήσεις μάζας – Μάζα και βάρος.
// «Η Φυσική με Πειράματα», Φύλλο εργασίας 3 (σελ. 9–14). Ίδια δομή με το Κεφάλαιο 2.
// Τα δομικά κομμάτια (PSection, Keep, Means, Trap, Ask, Solve, L) είναι αντίγραφα του Kefalaio2.tsx.

// ───────────────────────────── μικρά δομικά κομμάτια ─────────────────────────────
function PSection({ id, code, title, minutes, children }: { id: string; code: string; title: string; minutes?: number; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid h-12 min-w-[3rem] shrink-0 place-items-center rounded-2xl bg-[#6b3fa0] px-3 text-lg font-black text-white shadow-md">
          {code}
        </span>
        <div>
          <h2 className="text-2xl font-bold leading-tight tracking-tight">{title}</h2>
          {minutes ? <p className="text-sm text-[#857a70]">περίπου {minutes} λεπτά</p> : null}
        </div>
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

/** «Τι κρατάμε»: ο κανόνας όπως τον λέει η φωτοτυπία / το βιβλίο. */
function Keep({ children }: { children: ReactNode }) {
  return (
    <div className="sx-key rounded-3xl p-[3px] shadow-md">
      <div className="rounded-[calc(1.5rem-3px)] bg-white p-5 sm:p-6">
        <p className="mb-2 text-sm font-black uppercase tracking-[0.16em] text-[#6b3fa0]">
          <span className="sx-float">📌</span> Τι κρατάμε
        </p>
        <div className="space-y-2 text-[17px] leading-8">{children}</div>
      </div>
    </div>
  );
}

/** «📖 Τι σημαίνει»: εξήγηση νέας λέξης. */
function Means({ word, children }: { word: string; children: ReactNode }) {
  return (
    <p className="rounded-2xl border border-[#1d5a8c]/15 bg-[#eef5fb] px-4 py-3 text-[16px] leading-7">
      <span className="font-bold text-[#1d5a8c]">📖 Τι σημαίνει «{word}»;</span> {children}
    </p>
  );
}

function Trap({ wrong, right, why }: { wrong: ReactNode; right: ReactNode; why: ReactNode }) {
  return (
    <div className="rounded-3xl border-2 border-[#d64545]/35 bg-[repeating-linear-gradient(135deg,#fff8f6_0_14px,#fff1ee_14px_28px)] p-5">
      <p className="mb-2 text-sm font-black uppercase tracking-[0.12em] text-[#b33a3a]">
        <span className="sx-float">⚠️</span> Παγίδα!
      </p>
      <p className="text-[16px] leading-8">
        <span className="mr-2 rounded-md bg-[#fdecec] px-2 py-0.5 text-sm font-bold text-[#b33a3a]">✗</span>
        <span className="text-[#9b2c2c] [text-decoration-line:line-through]">{wrong}</span>
      </p>
      <p className="text-[16px] leading-8">
        <span className="mr-2 rounded-md bg-[#e7f3e4] px-2 py-0.5 text-sm font-bold text-[#24522a]">✓</span>
        <b className="text-[#24522a]">{right}</b>
      </p>
      <p className="mt-1 text-[15px] leading-7 text-[#4d4138]">👉 {why}</p>
    </div>
  );
}

/** Άσκηση με κρυφή λύση. teacher = άσκηση του καθηγητή (μπλε κύκλος, όπως στα Μαθηματικά). */
function Ask({ n, q, teacher, children }: { n: string; q: ReactNode; teacher?: boolean; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-black/10 bg-white p-4">
      <div className="flex items-start gap-3">
        <span
          className={`grid h-10 min-w-[2.5rem] shrink-0 place-items-center rounded-full px-2 text-sm font-bold ${
            teacher ? "border-[3px] border-[#2f4f9a] text-[#2f4f9a]" : "bg-[#f1eafa] text-[#6b3fa0]"
          }`}
        >
          {n}
        </span>
        <div className="min-w-0 flex-1 pt-1.5">
          {teacher ? (
            <span className="mb-1 mr-2 inline-block rounded-full bg-[#e8edf9] px-2 py-0.5 text-xs font-semibold text-[#2f4f9a]">
              Της φωτοτυπίας του καθηγητή
            </span>
          ) : null}
          <div className="text-[16px] leading-7">{q}</div>
        </div>
      </div>
      <details className="group mt-3">
        <summary className="inline-flex min-h-[44px] cursor-pointer list-none items-center gap-1 rounded-xl border border-black/10 bg-[#f7f4ef] px-4 text-sm font-semibold text-[#4d4138] transition hover:bg-[#ece4da]">
          <span className="group-open:hidden">Δείξε τη λύση ▾</span>
          <span className="hidden group-open:inline">Κρύψε τη λύση ▴</span>
        </summary>
        <div className="mt-3 space-y-2 border-l-4 border-[#b79ad6] pl-4 text-[16px] leading-7">{children}</div>
      </details>
    </div>
  );
}

/** Λύση προβλήματος σε 4 βήματα: Τι μου δίνουν → Τι ψάχνω → Ποιος τύπος → Λύνω. */
function Solve({ given, find, rule, work }: { given: ReactNode; find: ReactNode; rule: ReactNode; work: ReactNode }) {
  const rows: [string, string, ReactNode][] = [
    ["🎁", "Τι μου δίνουν", given],
    ["🔎", "Τι ψάχνω", find],
    ["🧰", "Ποιος κανόνας", rule],
    ["✍️", "Λύνω", work],
  ];
  return (
    <div className="space-y-1.5">
      {rows.map(([e, l, v]) => (
        <p key={l}>
          <span className="mr-1">{e}</span>
          <b className="text-[#6b3fa0]">{l}:</b> {v}
        </p>
      ))}
    </div>
  );
}

function L({ items }: { items: ReactNode[] }) {
  const letters = ["α", "β", "γ", "δ", "ε", "στ", "ζ", "η"];
  return (
    <ul className="space-y-1">
      {items.map((x, i) => (
        <li key={i}>
          <span className="mr-1 text-[#857261]">{letters[i]})</span> {x}
        </li>
      ))}
    </ul>
  );
}

const PLAN = [
  { id: "k3-1", title: "1 · Τι είναι η μάζα", minutes: 6, important: true },
  { id: "k3-2", title: "2 · Μονάδες μάζας", minutes: 8, important: true },
  { id: "k3-3", title: "3 · Ο ζυγός", minutes: 6, important: true },
  { id: "k3-4", title: "4 · Τι είναι το βάρος", minutes: 10, important: true },
  { id: "k3-5", title: "5 · Μάζα ή βάρος; Η διαφορά", minutes: 8, important: true },
  { id: "k3-6", title: "6 · Το πείραμα και το διάγραμμα", minutes: 10 },
  { id: "k3-askiseis", title: "Ασκήσεις του φύλλου εργασίας", minutes: 15 },
  { id: "k3-kartes", title: "Κάρτες αποστήθισης", minutes: 5 },
  { id: "k3-test", title: "Τελικό διαγώνισμα", minutes: 15 },
];

const m = "font-bold text-[#c96a2b]";
const w = "font-bold text-[#1d5a8c]";

export function Kefalaio3Fysiki() {
  return (
    <div className="space-y-14">
      {/* ───────────────────────────── ΠΛΑΝΟ ───────────────────────────── */}
      <PSection id="k3-plano" code="📋" title="Το πλάνο σου">
        <div className="rounded-3xl bg-gradient-to-br from-[#6b3fa0] to-[#3a2a6b] p-6 text-white shadow-lg">
          <p className="text-2xl font-black">
            Γεια σου Σιδέρη! <span className="sx-float">⚖️</span>
          </p>
          <p className="mt-2 text-[17px] leading-8">
            Ανεβαίνεις στη ζυγαριά του μπάνιου και γράφει <b>45 kg</b>. Αυτό είναι το <b>βάρος</b> σου; Όλοι έτσι το λέμε… αλλά στη Φυσική{" "}
            <b>όχι ακριβώς</b>! Σήμερα μαθαίνεις δύο καινούριες έννοιες που μοιάζουν, αλλά είναι εντελώς διαφορετικές: τη{" "}
            <b className="text-[#ffc58f]">μάζα</b> και το <b className="text-[#a9cdf5]">βάρος</b>.
          </p>
          <p className="mt-3 text-[15px] leading-7 text-white/85">
            Φύλλο εργασίας 3, σελίδες 9–14. Κάθε ενότητα είναι μικρή: πρώτα <b>μαντεύεις</b>, μετά <b>παίζεις</b> με το σχέδιο, κρατάς τον
            κανόνα και κάνεις ένα τεστάκι. Όταν τελειώσεις μια ενότητα, πάτα «✓ Το έμαθα».
          </p>
        </div>
        <PlanTracker items={PLAN} />
      </PSection>

      {/* ───────────────────────────── 1. ΜΑΖΑ ───────────────────────────── */}
      <PSection id="k3-1" code="1" title="Τι είναι η μάζα;" minutes={6}>
        <Predict
          q="Σπρώχνεις στο σούπερ μάρκετ ένα άδειο καρότσι και ένα γεμάτο με νερά. Ποιο ξεκινάει πιο δύσκολα;"
          choices={["το άδειο", "το γεμάτο", "το ίδιο"]}
          answer={1}
          reveal={
            <>
              Το <b>γεμάτο</b>! Έχει περισσότερη <b>ύλη</b> μέσα του, δηλαδή περισσότερη <b className="text-[#c96a2b]">μάζα</b>. Και όσο
              πιο πολλή μάζα έχει κάτι, τόσο πιο δύσκολα ξεκινάει να κινείται, και τόσο πιο δύσκολα σταματάει στη στροφή.
            </>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl bg-[#fff7ef] p-5">
            <p className="text-4xl">🛒</p>
            <p className="mt-2 font-bold">Άδειο καρότσι → μικρή μάζα</p>
            <p className="text-[15px] leading-7 text-[#4d4138]">Το σπρώχνεις με ένα δάχτυλο.</p>
          </div>
          <div className="rounded-3xl bg-[#fde3cc] p-5">
            <p className="text-4xl">🛒💧💧💧</p>
            <p className="mt-2 font-bold">Γεμάτο καρότσι → μεγάλη μάζα</p>
            <p className="text-[15px] leading-7 text-[#4d4138]">Θέλει δύναμη για να ξεκινήσει και για να σταματήσει.</p>
          </div>
        </div>
        <Keep>
          <p>
            <b className="text-[#c96a2b]">Μάζα</b> είναι η <b>ποσότητα της ύλης</b> που έχει ένα σώμα.
          </p>
          <p>
            Σύμβολο: <span className={m}>m</span> · Μονάδα: το <span className={m}>χιλιόγραμμο (kg)</span>, το γνωστό «κιλό».
          </p>
          <p>
            Ένα σώμα με μεγαλύτερη μάζα <b>αντιστέκεται</b> περισσότερο όταν προσπαθούμε να το κινήσουμε.
          </p>
          <p>
            Η μάζα είναι <b>ίδια παντού</b>: στη Γη, στη Σελήνη, στο διάστημα.
          </p>
        </Keep>
        <Means word="ύλη">
          Αυτό από το οποίο είναι φτιαγμένα τα πράγματα: ξύλο, νερό, μέταλλο, αέρας, εσύ ο ίδιος. Η μάζα μάς λέει <b>πόση</b> ύλη έχει
          ένα σώμα.
        </Means>
        <Trap
          wrong="Ό,τι είναι μεγαλύτερο, έχει και μεγαλύτερη μάζα."
          right="Το μέγεθος δεν είναι μάζα."
          why="Ένα φουσκωμένο μπαλόνι είναι μεγάλο αλλά έχει ελάχιστη ύλη. Μια μπάλα μπόουλινγκ έχει το μέγεθος μιας μπάλας ποδοσφαίρου, αλλά πολύ μεγαλύτερη μάζα. Δοκίμασε να την κλοτσήσεις… καλύτερα όχι! 😄"
        />
        <MiniQuiz id="k3-1" data={MINI_K3} />
        <SectionDone id="k3-1" />
      </PSection>

      {/* ───────────────────────────── 2. ΜΟΝΑΔΕΣ ───────────────────────────── */}
      <PSection id="k3-2" code="2" title="Γραμμάριο, κιλό, τόνος" minutes={8}>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ["📎", "1 g", "γραμμάριο", "ένας συνδετήρας"],
            ["💧", "1 kg = 1000 g", "χιλιόγραμμο (κιλό)", "ένα μπουκάλι νερό 1 λίτρου"],
            ["🚗", "1 t = 1000 kg", "τόνος", "ένα μικρό αυτοκίνητο"],
          ].map(([e, u, name, ex]) => (
            <div key={u} className="rounded-3xl border border-black/10 bg-white p-5 text-center shadow-sm">
              <p className="text-4xl">{e}</p>
              <p className="mt-2 text-xl font-black text-[#c96a2b]">{u}</p>
              <p className="font-semibold">{name}</p>
              <p className="text-sm text-[#6b625b]">περίπου όσο {ex}</p>
            </div>
          ))}
        </div>
        <Keep>
          <p className="text-center text-xl font-black">
            <span className="text-[#c96a2b]">kg → g: × 1000</span> &nbsp;·&nbsp; <span className="text-[#1d5a8c]">g → kg: : 1000</span>
          </p>
          <p>
            Πολλαπλασιάζω με 1000 = η υποδιαστολή πάει <b>3 θέσεις δεξιά</b> (2,5 kg → 2500 g). Διαιρώ με 1000 = πάει <b>3 θέσεις
            αριστερά</b> (600 g → 0,6 kg).
          </p>
        </Keep>
        <Stepper
          title="Ποιο είναι μεγαλύτερο: 2,5 kg ή 3000 g;"
          steps={[
            { label: "Τι μου δίνουν", body: "δύο μάζες σε διαφορετικές μονάδες" },
            { label: "Τι κάνω πρώτα", body: "τις φέρνω στην ίδια μονάδα, π.χ. σε g" },
            { label: "Ποιος κανόνας", body: "kg → g: × 1000" },
            { label: "Λύνω", body: <>2,5 · 1000 = 2500 g. Και 2500 g &lt; 3000 g, άρα <b>μεγαλύτερο είναι τα 3000 g</b> 🎉</> },
          ]}
        />
        <Trap
          wrong="2,5 kg είναι περισσότερο από 3000 g, γιατί το 2,5 φαίνεται… μικρό αλλά είναι κιλά."
          right="Συγκρίνουμε ΜΟΝΟ στην ίδια μονάδα: 2,5 kg = 2500 g < 3000 g."
          why="Μην κοιτάς μόνο τον αριθμό. Πρώτα μετατροπή, μετά σύγκριση."
        />
        <MiniQuiz id="k3-2" data={MINI_K3} />
        <SectionDone id="k3-2" />
      </PSection>

      {/* ───────────────────────────── 3. ΖΥΓΟΣ ───────────────────────────── */}
      <PSection id="k3-3" code="3" title="Πώς μετράμε τη μάζα: ο ζυγός" minutes={6}>
        <p className="text-[16px] leading-7 text-[#4d4138]">
          Ο ζυγός <b>συγκρίνει</b>: στο ένα πιάτο βάζουμε το σώμα, στο άλλο <b>σταθμά</b> (κομματάκια με γνωστή μάζα). Δοκίμασε να βρεις
          τη μάζα κάθε αντικειμένου 👇
        </p>
        <BalanceScale />
        <Keep>
          <p>
            Τη μάζα τη μετράμε με τον <b className="text-[#c96a2b]">ζυγό</b>.
          </p>
          <p>
            Όταν ο ζυγός <b>ισορροπεί</b> (η δοκός είναι ίσια), οι δύο πλευρές έχουν <b>ίσες μάζες</b>.
          </p>
          <p>Ο ζυγός γέρνει προς την πλευρά με τη μεγαλύτερη μάζα.</p>
        </Keep>
        <Means word="σταθμά">
          Μικρά μεταλλικά κομμάτια που έχουν γραμμένη πάνω τους τη μάζα τους, π.χ. 100 g, 50 g, 10 g. Είναι οι «γνωστές» μάζες με τις
          οποίες συγκρίνουμε.
        </Means>
        <MiniQuiz id="k3-3" data={MINI_K3} />
        <SectionDone id="k3-3" />
      </PSection>

      {/* ───────────────────────────── 4. ΒΑΡΟΣ ───────────────────────────── */}
      <PSection id="k3-4" code="4" title="Τι είναι το βάρος;" minutes={10}>
        <Predict
          q="Αφήνεις το κινητό από το χέρι σου. Γιατί πέφτει προς τα κάτω και όχι προς τα πάνω;"
          choices={["γιατί είναι βαρύ", "γιατί η Γη το τραβάει", "γιατί το σπρώχνει ο αέρας"]}
          answer={1}
          reveal={
            <>
              Η <b>Γη</b> τραβάει όλα τα σώματα προς το κέντρο της. Αυτή η δύναμη έχει όνομα: είναι το{" "}
              <b className="text-[#1d5a8c]">βάρος</b>.
            </>
          }
        />
        <Keep>
          <p>
            <b className="text-[#1d5a8c]">Βάρος</b> είναι η <b>δύναμη</b> με την οποία η Γη τραβάει ένα σώμα.
          </p>
          <p>
            Σύμβολο: <span className={w}>B</span> · Μονάδα: το <span className={w}>Νιούτον (N)</span> · Όργανο: το{" "}
            <span className={w}>δυναμόμετρο</span>.
          </p>
          <p className="text-center text-xl font-black text-[#3d6b3a]">Στη Γη: βάρος (N) ≈ μάζα (kg) × 10</p>
          <p className="text-sm text-[#6b625b]">(Πιο ακριβώς × 9,8. Στις ασκήσεις κάνε ό,τι σου πει ο καθηγητής: × 10 ή × 9,8.)</p>
        </Keep>
        <Means word="δυναμόμετρο">
          Ένα ελατήριο με κλίμακα. Κρεμάς το σώμα, το βάρος του τεντώνει το ελατήριο, και όσο πιο πολύ τεντώνει, τόσο μεγαλύτερη η δύναμη.
        </Means>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ["🍎", "μήλο", "100 g", "≈ 1 N"],
            ["💧", "μπουκάλι νερό", "1 kg", "≈ 10 N"],
            ["🧒", "παιδί", "45 kg", "≈ 450 N"],
          ].map(([e, name, mass, weight]) => (
            <div key={name} className="rounded-3xl border border-black/10 bg-white p-5 shadow-sm">
              <p className="text-4xl">{e}</p>
              <p className="mt-1 font-bold">{name}</p>
              <p className="text-[15px]">
                μάζα <span className={m}>{mass}</span>
              </p>
              <p className="text-[15px]">
                βάρος <span className={w}>{weight}</span>
              </p>
            </div>
          ))}
        </div>
        <Stepper
          title="Ένα σώμα έχει μάζα 170 g. Πόσο είναι το βάρος του στη Γη;"
          steps={[
            { label: "Τι μου δίνουν", body: "m = 170 g" },
            { label: "Προσοχή", body: "ο κανόνας θέλει τη μάζα σε kg: 170 g = 0,17 kg" },
            { label: "Ποιος κανόνας", body: "B ≈ m × 10" },
            { label: "Λύνω", body: <><b>B ≈ 0,17 · 10 = 1,7 N</b> 🎉 (με το 9,8: 0,17 · 9,8 ≈ 1,67 N)</> },
          ]}
        />
        <Trap
          wrong="Το βάρος μου είναι 45 kg."
          right="Η μάζα μου είναι 45 kg. Το βάρος μου είναι περίπου 450 N."
          why="Το βάρος είναι δύναμη, άρα μετριέται σε Νιούτον (N), ποτέ σε κιλά."
        />
        <MiniQuiz id="k3-4" data={MINI_K3} />
        <SectionDone id="k3-4" />
      </PSection>

      {/* ───────────────────────────── 5. Η ΔΙΑΦΟΡΑ ───────────────────────────── */}
      <PSection id="k3-5" code="5" title="Μάζα ή βάρος; Η μεγάλη διαφορά" minutes={8}>
        <Predict
          q="Ο Σιδέρης ταξιδεύει στη Σελήνη. Έχασε κιλά (μάζα) στο ταξίδι;"
          choices={["ναι, έγινε πιο ελαφρύς", "όχι, η μάζα του είναι ίδια", "εξαφανίστηκε 😄"]}
          answer={1}
          reveal={
            <>
              Η <b className="text-[#c96a2b]">μάζα</b> του μένει ίδια: η ύλη του δεν άλλαξε. Αυτό που άλλαξε είναι το{" "}
              <b className="text-[#1d5a8c]">βάρος</b>, γιατί η Σελήνη τον τραβάει πολύ πιο λίγο από τη Γη. Δοκίμασέ το 👇
            </>
          }
        />
        <PlanetWeight />
        <div className="overflow-x-auto rounded-3xl border border-black/10 bg-white shadow-sm">
          <table className="w-full min-w-[520px] text-left text-[16px]">
            <thead>
              <tr className="bg-[#2c2825] text-white">
                <th className="p-3"></th>
                <th className="p-3 text-[#ffc58f]">Μάζα</th>
                <th className="p-3 text-[#a9cdf5]">Βάρος</th>
              </tr>
            </thead>
            <tbody className="[&_td]:border-t [&_td]:border-black/10 [&_td]:p-3">
              <tr>
                <td className="font-bold">Τι είναι;</td>
                <td>η ποσότητα ύλης ενός σώματος</td>
                <td>η δύναμη με την οποία το τραβάει η Γη</td>
              </tr>
              <tr>
                <td className="font-bold">Σύμβολο</td>
                <td className={m}>m</td>
                <td className={w}>B</td>
              </tr>
              <tr>
                <td className="font-bold">Μονάδα</td>
                <td className={m}>kg (χιλιόγραμμο)</td>
                <td className={w}>N (Νιούτον)</td>
              </tr>
              <tr>
                <td className="font-bold">Όργανο</td>
                <td>ζυγός</td>
                <td>δυναμόμετρο</td>
              </tr>
              <tr>
                <td className="font-bold">Αλλάζει από τόπο σε τόπο;</td>
                <td>Όχι, ίδια παντού</td>
                <td>Ναι (στη Σελήνη 6 φορές μικρότερο)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <Keep>
          <p>
            Η <b className="text-[#c96a2b]">μάζα</b> μένει ίδια παντού. Το <b className="text-[#1d5a8c]">βάρος</b> αλλάζει, ανάλογα με το
            πόσο δυνατά σε τραβάει ο πλανήτης.
          </p>
          <p>
            Στον ίδιο τόπο συνδέονται: <b>μεγαλύτερη μάζα → μεγαλύτερο βάρος</b>. Αν δύο σώματα έχουν ίσα βάρη, έχουν και ίσες μάζες.
          </p>
        </Keep>
        <Trap
          wrong="Η ζυγαριά του μπάνιου θα έδειχνε 45 kg και στη Σελήνη."
          right="Θα έδειχνε μόνο περίπου 7,5 kg!"
          why="Η ζυγαριά του μπάνιου στην ουσία νιώθει πόσο τη ΠΙΕΖΕΙΣ (το βάρος σου) και το μετατρέπει σε κιλά, φτιαγμένη για τη Γη. Στη Σελήνη το βάρος είναι 6 φορές μικρότερο, άρα δείχνει 45 : 6 = 7,5. Ο ζυγός με τα δύο πιάτα θα έδειχνε σωστά, γιατί συγκρίνει μάζες."
        />
        <MiniQuiz id="k3-5" data={MINI_K3} />
        <SectionDone id="k3-5" />
      </PSection>

      {/* ───────────────────────────── 6. ΠΕΙΡΑΜΑ ───────────────────────────── */}
      <PSection id="k3-6" code="6" title="Το πείραμα: σπιτικό δυναμόμετρο και διάγραμμα" minutes={10}>
        <p className="text-[16px] leading-7 text-[#4d4138]">
          Στο βιβλίο φτιάχνετε ένα δυναμόμετρο με ένα <b>ελατήριο</b> (ή λαστιχάκι), ένα <b>ποτηράκι</b> και έναν <b>χάρακα</b>. Βάζουμε
          βαρίδια ένα-ένα και γράφουμε κάθε φορά πόσο <b>επιμηκύνεται</b> το ελατήριο. Κάνε το πείραμα εδώ 👇
        </p>
        <SpringLab />
        <Means word="επιμήκυνση">
          Πόσο «μάκρυνε» το ελατήριο σε σχέση με πριν. Αν ήταν 10 cm και έγινε 13 cm, η επιμήκυνση είναι 3 cm.
        </Means>
        <Keep>
          <p>
            Διπλάσια μάζα → διπλάσια επιμήκυνση. Τριπλάσια μάζα → τριπλάσια. Τα δύο ποσά είναι <b>ανάλογα</b>.
          </p>
          <p>
            Στο διάγραμμα, τα σημεία πέφτουν σε <b>ευθεία που περνάει από το 0</b> (χωρίς βαρίδια, καμία επιμήκυνση).
          </p>
          <p>
            Με την ευθεία μπορούμε να βρούμε μάζες που <b>δεν</b> μετρήσαμε. Έτσι <b>βαθμονομούμε</b> το δυναμόμετρο.
          </p>
        </Keep>
        <Means word="βαθμονομώ">
          Βάζω αριθμούς (κλίμακα) σε ένα όργανο, ώστε από την ένδειξή του να ξέρω πόσο είναι αυτό που μετράω.
        </Means>
        <Stepper
          title="Με 5 g το ελατήριο τεντώνει 1 cm. Πόσα cm με 40 g;"
          steps={[
            { label: "Τι μου δίνουν", body: "5 g → 1 cm, και 40 g" },
            { label: "Τι ψάχνω", body: "την επιμήκυνση για 40 g" },
            { label: "Ποιος κανόνας", body: "τα ποσά είναι ανάλογα: πόσες φορές χωράει το 5 στο 40;" },
            { label: "Λύνω", body: <>40 : 5 = 8, άρα <b>8 cm</b> 🎉</> },
          ]}
        />
        <MiniQuiz id="k3-6" data={MINI_K3} />
        <SectionDone id="k3-6" />
      </PSection>

      {/* ───────────────────────────── ΑΣΚΗΣΕΙΣ ───────────────────────────── */}
      <PSection id="k3-askiseis" code="✏️" title="Ασκήσεις του φύλλου εργασίας" minutes={15}>
        <p className="text-[16px] leading-7 text-[#4d4138]">
          Λύσε τες πρώτα στο τετράδιο. Μετά πάτα «Δείξε τη λύση» και έλεγξε τον εαυτό σου.
        </p>
        <Ask
          n="1"
          q={
            <>
              Συμπλήρωσε: α) 2 kg = ; g &nbsp; β) 5,5 kg = ; g &nbsp; γ) 50.000 g = ; kg &nbsp; δ) 600 g = ; kg. Γράψε και την πράξη.
            </>
          }
        >
          <L items={["2 · 1000 = 2000 g", "5,5 · 1000 = 5500 g", "50.000 : 1000 = 50 kg", "600 : 1000 = 0,6 kg"]} />
          <p className="text-[15px] text-[#6b625b]">Από kg σε g: × 1000. Από g σε kg: : 1000.</p>
        </Ask>
        <Ask n="2" q={<>Κύκλωσε το μεγαλύτερο και εξήγησε: α) 4 kg ή 800 g; &nbsp; β) 2,5 kg ή 3000 g;</>}>
          <L items={[<>4 kg = 4000 g &gt; 800 g, άρα <b>4 kg</b></>, <>2,5 kg = 2500 g &lt; 3000 g, άρα <b>3000 g</b></>]} />
        </Ask>
        <Ask
          n="3"
          q={
            <>
              Ο ζυγός ισορροπεί. Στο αριστερό πιάτο είναι ένα βιβλίο. Στο δεξί υπάρχουν σταθμά <b>200 g, 100 g, 100 g και 50 g</b>. Πόση
              είναι η μάζα του βιβλίου σε g και σε kg;
            </>
          }
        >
          <Solve
            given="ζυγός σε ισορροπία · σταθμά 200 + 100 + 100 + 50 g"
            find="τη μάζα του βιβλίου"
            rule="ισορροπία = ίσες μάζες"
            work={
              <>
                200 + 100 + 100 + 50 = <b>450 g</b> = 450 : 1000 = <b>0,45 kg</b>.
              </>
            }
          />
        </Ask>
        <Ask n="4" q={<>Ένα σώμα έχει μάζα <b>170 g</b>. Υπολόγισε το βάρος του στη Γη.</>}>
          <Solve
            given="m = 170 g = 0,17 kg"
            find="το βάρος B"
            rule="B ≈ m × 10 (ή × 9,8)"
            work={
              <>
                B ≈ 0,17 · 10 = <b>1,7 N</b>. Με το 9,8: 0,17 · 9,8 ≈ <b>1,67 N</b>.
              </>
            }
          />
        </Ask>
        <Ask
          n="5"
          q={
            <>
              Σε ένα σπιτικό δυναμόμετρο μετρήσαμε: 5 g → 1 cm, 10 g → 2 cm, 15 g → 3 cm, 20 g → 4 cm, 25 g → 5 cm. α) Βρες τον λόγο μάζα :
              επιμήκυνση σε κάθε μέτρηση. Τι παρατηρείς; β) Πόσο θα τεντώσει με 40 g; γ) Τέντωσε 45 cm. Πόση η μάζα; δ) Ποιο είναι το
              βάρος του σώματος που το τέντωσε 8 cm;
            </>
          }
        >
          <L
            items={[
              <>5 : 1 = 10 : 2 = 15 : 3 = … = <b>5 g ανά cm</b>. Ο λόγος είναι <b>σταθερός</b>, άρα τα ποσά είναι ανάλογα.</>,
              <>40 : 5 = <b>8 cm</b></>,
              <>45 · 5 = <b>225 g</b></>,
              <>8 cm → 8 · 5 = 40 g = 0,04 kg. Βάρος ≈ 0,04 · 10 = <b>0,4 N</b> (με το 9,8: 0,392 N).</>,
            ]}
          />
        </Ask>
        <Ask n="6" q="Ένας αστροναύτης έχει στη Γη μάζα 72 kg. Πόση είναι η μάζα του και πόσο περίπου το βάρος του: α) στη Γη, β) στη Σελήνη;">
          <L
            items={[
              <>Μάζα <b>72 kg</b>, βάρος ≈ 72 · 10 = <b>720 N</b></>,
              <>Μάζα πάλι <b>72 kg</b> (δεν αλλάζει!), βάρος 6 φορές μικρότερο: 720 : 6 = <b>120 N</b></>,
            ]}
          />
        </Ask>
        <SectionDone id="k3-askiseis" />
      </PSection>

      {/* ───────────────────────────── ΚΑΡΤΕΣ ───────────────────────────── */}
      <PSection id="k3-kartes" code="🃏" title="Κάρτες για αποστήθιση" minutes={5}>
        <p className="text-[16px] leading-7 text-[#4d4138]">
          Διάβασε την ερώτηση, πες την απάντηση δυνατά και μετά γύρνα την κάρτα. Αν τα πεις όλα σωστά, είσαι έτοιμος!
        </p>
        <Flashcards
          cards={[
            { front: "Τι είναι μάζα;", back: <>Η <b>ποσότητα της ύλης</b> ενός σώματος</> },
            { front: "Σύμβολο και μονάδα μάζας;", back: <><b>m</b> · <b>kg</b> (χιλιόγραμμο)</> },
            { front: "Με τι μετράμε τη μάζα;", back: <>Με τον <b>ζυγό</b></> },
            { front: "1 kg = ;", back: <b>1000 g</b> },
            { front: "1 t = ;", back: <b>1000 kg</b> },
            { front: "Τι είναι βάρος;", back: <>Η <b>δύναμη</b> με την οποία η Γη τραβάει ένα σώμα</> },
            { front: "Σύμβολο και μονάδα βάρους;", back: <><b>B</b> · <b>N</b> (Νιούτον)</> },
            { front: "Με τι μετράμε το βάρος;", back: <>Με το <b>δυναμόμετρο</b></> },
            { front: "Βάρος στη Γη από τη μάζα;", back: <>B ≈ m (kg) × <b>10</b> (ακριβέστερα × 9,8)</> },
            { front: "Τι αλλάζει στη Σελήνη;", back: <>Μόνο το <b>βάρος</b> (6 φορές μικρότερο). Η μάζα μένει ίδια.</> },
            { front: "Μάζα και επιμήκυνση ελατηρίου;", back: <>Ανάλογα ποσά: <b>ευθεία από το 0</b> στο διάγραμμα</> },
          ]}
        />
        <SectionDone id="k3-kartes" />
      </PSection>

      {/* ───────────────────────────── ΤΕΣΤ ───────────────────────────── */}
      <PSection id="k3-test" code="🏁" title="Τελικό διαγώνισμα (στα 20)" minutes={15}>
        <p className="text-[16px] leading-7 text-[#4d4138]">
          16 ερωτήσεις. Απάντησε σε όλες και πάτα «Παράδοση». Στους αριθμούς γράψε μόνο τον αριθμό, π.χ. 3000 ή 0,6. Για το βάρος στη Γη
          χρησιμοποίησε το × 10. Αν χάσεις κάποιες, πάτα «Ξαναρώτα μόνο όσα έχασα». Καλή επιτυχία, Σιδέρη! 🍀
        </p>
        <FinalTest groups={FINAL_K3} />
        <SectionDone id="k3-test" />
      </PSection>
    </div>
  );
}
