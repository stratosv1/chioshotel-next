import type { ReactNode } from "react";
import { PRACTICE_FILL, PRACTICE_MATCH, PRACTICE_TF, TEST_A, TEST_B } from "@/lib/sideris/biology-k1-quiz";
import { CellExplorer, PlantCellNumbered } from "./cells";
import { Exam, Flashcards, MiniQuiz, PlanList, QuizBlock } from "./interactive";

// Βιολογία Α΄ Γυμνασίου — Κεφάλαιο 1: 1.1 Τα χαρακτηριστικά των οργανισμών, 1.2 Κύτταρο: η μονάδα της ζωής.
// Κορμός: σχολικό βιβλίο σελ. 18–25 + οι σημειώσεις του καθηγητή γραμμένες στο βιβλίο του Σιδέρη.

const G = "#2f7d4f";

function BSection({ id, code, title, minutes, children }: { id: string; code: string; title: string; minutes?: number; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid h-12 min-w-[3rem] shrink-0 place-items-center rounded-2xl px-3 text-lg font-black text-white shadow-md" style={{ background: G }}>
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

function Text({ children }: { children: ReactNode }) {
  return <div className="space-y-3 text-[17px] leading-8">{children}</div>;
}

function Keep({ children }: { children: ReactNode }) {
  return (
    <div className="sx-key rounded-3xl p-[3px] shadow-md">
      <div className="rounded-[calc(1.5rem-3px)] bg-white p-5 sm:p-6">
        <p className="mb-2 text-sm font-black uppercase tracking-[0.16em]" style={{ color: G }}>
          <span className="sx-float">📌</span> Τι κρατάμε
        </p>
        <div className="space-y-2 text-[17px] leading-8">{children}</div>
      </div>
    </div>
  );
}

function Teacher({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-3xl border-2 border-[#2f4f9a]/30 bg-[#eef2fb] p-5">
      <p className="mb-2 text-sm font-black uppercase tracking-[0.14em] text-[#2f4f9a]">✍️ Το είπε ο καθηγητής (σημειώσεις στο βιβλίο σου)</p>
      <div className="space-y-2 text-[17px] leading-8">{children}</div>
    </div>
  );
}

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

function Ask({ n, q, children }: { n: string; q: ReactNode; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-black/10 bg-white p-4">
      <div className="flex items-start gap-3">
        <span className="grid h-10 min-w-[2.5rem] shrink-0 place-items-center rounded-full border-[3px] border-[#2f4f9a] px-2 text-sm font-bold text-[#2f4f9a]">{n}</span>
        <div className="min-w-0 flex-1 pt-1.5 text-[16px] leading-7">{q}</div>
      </div>
      <details className="group mt-3">
        <summary className="inline-flex min-h-[44px] cursor-pointer list-none items-center gap-1 rounded-xl border border-black/10 bg-[#f7f4ef] px-4 text-sm font-semibold text-[#4d4138] transition hover:bg-[#ece4da]">
          <span className="group-open:hidden">Δείξε τη λύση ▾</span>
          <span className="hidden group-open:inline">Κρύψε τη λύση ▴</span>
        </summary>
        <div className="mt-3 space-y-2 border-l-4 border-[#8cc79c] pl-4 text-[16px] leading-7">{children}</div>
      </details>
    </div>
  );
}

const TRAITS: { n: number; icon: string; name: string; short: string; text: ReactNode; ex: string }[] = [
  {
    n: 1,
    icon: "🍎",
    name: "Τρέφονται",
    short: "παίρνουν ή φτιάχνουν τροφή",
    text: (
      <>
        Η τροφή δίνει <b>ενέργεια</b> και <b>χρήσιμα υλικά</b>. Τα ζώα παίρνουν την τροφή τους από άλλους οργανισμούς (η αγελάδα τρώει χόρτα, η
        φώκια ψάρια). Τα <b>φυτά φωτοσυνθέτουν</b>: με νερό, διοξείδιο του άνθρακα και <b>ηλιακή ενέργεια</b> φτιάχνουν μόνα τους την τροφή τους.
      </>
    ),
    ex: "Κανένας οργανισμός δεν ζει πολύ χωρίς τροφή.",
  },
  {
    n: 2,
    icon: "🫁",
    name: "Αναπνέουν",
    short: "οξυγόνο + τροφή → ενέργεια",
    text: (
      <>
        Η τροφή (π.χ. ένα μήλο) είναι σαν «αποθήκη ενέργειας». Με τη βοήθεια του <b>οξυγόνου</b> η ενέργεια αυτή απελευθερώνεται. Όλοι οι
        οργανισμοί αναπνέουν, γιατί <b>όλοι χρειάζονται ενέργεια</b>, και τα φυτά και τα ζώα.
      </>
    ),
    ex: "Ένα μήλο 100 g έχει 58 kcal ενέργεια.",
  },
  {
    n: 3,
    icon: "🍂",
    name: "Απεκκρίνουν",
    short: "πετούν τις άχρηστες ουσίες",
    text: (
      <>
        Όταν επεξεργάζονται την τροφή, φτιάχνονται και <b>άχρηστες ουσίες</b>. Αυτές φεύγουν με την <b>απέκκριση</b>. Τα <b>φυτά</b> τις βάζουν
        στα <b>φύλλα</b>, που κάποτε ξεραίνονται και πέφτουν. Τα <b>ζώα</b> τις βγάζουν με τον <b>ιδρώτα</b> και τα <b>ούρα</b>.
      </>
    ),
    ex: "Ο ιδρώτας μετά το τρέξιμο.",
  },
  {
    n: 4,
    icon: "🐣",
    name: "Αναπαράγονται",
    short: "κάνουν απογόνους",
    text: (
      <>
        Δημιουργούν <b>απογόνους</b> που μοιάζουν πολύ με τους γονείς τους (γάτα → γατάκια, κότα → αυγά → κοτοπουλάκια, σπόροι → νέα φυτά). Οι
        απόγονοι ζουν και μετά τον θάνατο των γονιών, έτσι εξασφαλίζεται η <b>συνέχιση και η διατήρηση της ζωής στη Γη</b>.
      </>
    ),
    ex: "Από έναν σπόρο φασολιού φυτρώνει νέο φασόλι.",
  },
  {
    n: 5,
    icon: "📏",
    name: "Αναπτύσσονται",
    short: "μεγαλώνουν: μάζα και όγκος",
    text: (
      <>
        Χρησιμοποιούν ουσίες της τροφής και φτιάχνουν δικές τους. Έτσι αυξάνεται η <b>μάζα</b> και ο <b>όγκος</b> τους. Τα <b>ζώα</b> σταματούν να
        αναπτύσσονται σε κάποια ηλικία (τελικό μέγεθος). Τα <b>φυτά</b> αυξάνουν ύψος και πάχος βλαστού και βγάζουν νέα φύλλα.
      </>
    ),
    ex: "Οι φωτογραφίες σου από μωρό μέχρι σήμερα.",
  },
  {
    n: 6,
    icon: "⚡",
    name: "Έχουν ερεθιστικότητα",
    short: "αντιδρούν στα ερεθίσματα",
    text: (
      <>
        <b>Ερέθισμα</b> είναι μια αλλαγή στο περιβάλλον που προκαλεί αντίδραση στον οργανισμό. Όλοι οι οργανισμοί αντιδρούν για να εξασφαλίσουν τις
        καλύτερες συνθήκες για επιβίωση και αναπαραγωγή. Η σαύρα πάει στη σκιά όταν κάνει ζέστη, τα σαλιγκάρια τρυπώνουν στο χώμα στην ξηρασία και
        βγαίνουν όταν βρέχει, τα φυτά στρέφουν τα φύλλα προς το φως.
      </>
    ),
    ex: "Ένα αυτοκίνητο πλησιάζει → το βλέπεις → κάνεις πίσω.",
  },
  {
    n: 7,
    icon: "🌳",
    name: "Έχουν κοινή καταγωγή",
    short: "η ζωή εξελίσσεται",
    text: (
      <>
        Η Γη είναι περίπου <b>5 δισεκατομμυρίων χρόνων</b>. Οι πρώτες μορφές ζωής εμφανίστηκαν πριν από περίπου <b>3,5 δισεκατομμύρια χρόνια</b>.
        Από τότε η ζωή <b>εξελίσσεται</b>: νέοι οργανισμοί διαδέχονται παλαιότερους. Η εξέλιξη είναι χαρακτηριστικό της ζωής.
      </>
    ),
    ex: "Όλοι κατάγονται από ένα πρωτόγονο κύτταρο.",
  },
];

function TraitCards() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {TRAITS.map((t) => (
        <details key={t.n} className="group rounded-2xl border border-black/10 bg-white p-4 shadow-sm open:ring-2 open:ring-[#2f7d4f]/30">
          <summary className="flex cursor-pointer list-none items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#e5f3e8] text-2xl">{t.icon}</span>
            <span className="flex-1">
              <span className="block text-lg font-bold">
                {t.n}. {t.name}
              </span>
              <span className="block text-sm text-[#6b625b]">{t.short}</span>
            </span>
            <span className="text-[#857a70] group-open:rotate-180">▾</span>
          </summary>
          <div className="mt-3 space-y-2 text-[16px] leading-7">
            <p>{t.text}</p>
            <p className="rounded-xl bg-[#fbfaf7] px-3 py-2 text-[15px] text-[#4d4138]">👀 Παράδειγμα: {t.ex}</p>
          </div>
        </details>
      ))}
    </div>
  );
}

function CompareTable() {
  const rows: [string, boolean, boolean][] = [
    ["Πυρήνας", true, true],
    ["Κυτταρόπλασμα", true, true],
    ["Πλασματική μεμβράνη", true, true],
    ["Μιτοχόνδρια", true, true],
    ["Κυτταρικό τοίχωμα", true, false],
    ["Χλωροπλάστες", true, false],
    ["Χυμοτόπια", true, false],
  ];
  return (
    <div className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
      <table className="w-full text-left text-[16px]">
        <thead>
          <tr className="bg-[#e5f3e8] text-[#1f5a37]">
            <th className="p-3"></th>
            <th className="p-3 text-center">🌿 Φυτικό</th>
            <th className="p-3 text-center">🐾 Ζωικό</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([n, p, a], i) => (
            <tr key={n} className={`border-t border-black/5 ${i >= 4 ? "bg-[#f6fbf4]" : ""}`}>
              <td className="p-3 font-semibold">{n}</td>
              <td className="p-3 text-center text-xl">{p ? "✅" : "—"}</td>
              <td className="p-3 text-center text-xl">{a ? "✅" : "❌"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Kefalaio1Viologia() {
  return (
    <div className="space-y-14">
      {/* ───────── Πλάνο ───────── */}
      <BSection id="plano" code="📋" title="Πλάνο για το τεστ">
        <Text>
          <p>
            Το τεστ είναι στις ενότητες <b>1.1 Τα χαρακτηριστικά των οργανισμών</b> και <b>1.2 Κύτταρο: η μονάδα της ζωής</b> (σελ. 18–25). Κάνε
            τα με τη σειρά και τσέκαρε ό,τι τελειώνεις:
          </p>
        </Text>
        <PlanList />
      </BSection>

      {/* ───────── 1 ───────── */}
      <BSection id="1" code="1" title="Ζωντανό, νεκρό ή άβιο;" minutes={5}>
        <Text>
          <p>
            Πώς καταλαβαίνουμε ότι κάτι είναι ζωντανό; Θα έλεγες «κινείται», όπως ο γλάρος που πετάει. Όμως τα <b>φυτά δεν μετακινούνται</b> και
            είναι ζωντανά! Άρα η κίνηση δεν φτάνει. Πρέπει να κοιτάξουμε <b>άλλα χαρακτηριστικά</b>, αυτά που έχουν <b>όλοι</b> οι οργανισμοί.
          </p>
          <p>Όλα τα πράγματα γύρω μας χωρίζονται σε τρεις ομάδες:</p>
        </Text>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-[#e5f3e8] p-4">
            <p className="text-lg font-bold text-[#1f5a37]">🐜 Ζωντανοί οργανισμοί</p>
            <p className="mt-1 text-[15px] leading-7">Έχουν όλα τα χαρακτηριστικά της ζωής. Π.χ. άνθρωπος, γλάρος, μυρμήγκι, θάμνος, κοράλλια.</p>
          </div>
          <div className="rounded-2xl bg-[#f6ece0] p-4">
            <p className="text-lg font-bold text-[#7a4a1d]">🍂 Νεκροί / νεκρά τμήματα</p>
            <p className="mt-1 text-[15px] leading-7">Ήταν κάποτε ζωντανά ή κομμάτια ζωντανών. Π.χ. πεσμένα φύλλα, τρίχες που χάνουμε, μαλλί πουλόβερ, κανό από ξύλο.</p>
          </div>
          <div className="rounded-2xl bg-[#eceff3] p-4">
            <p className="text-lg font-bold text-[#3c4a5c]">🪨 Άβια</p>
            <p className="mt-1 text-[15px] leading-7">Δεν υπήρξαν ποτέ ζωντανά. Π.χ. σύννεφα, μηχανή, πέτρα, νερό.</p>
          </div>
        </div>
        <Means word="άβιο">«α» = χωρίς + «βίος» = ζωή. Κάτι που δεν είχε ποτέ ζωή.</Means>
        <Trap
          wrong="Το ξύλινο κανό είναι άβιο."
          right="Το ξύλινο κανό είναι νεκρό τμήμα οργανισμού."
          why="Το ξύλο ήταν κάποτε κομμάτι ζωντανού δέντρου. Άβιο είναι μόνο ό,τι δεν έζησε ποτέ (π.χ. η μηχανή)."
        />
        <MiniQuiz id="1" />
      </BSection>

      {/* ───────── 2 ───────── */}
      <BSection id="2" code="2" title="Τα 7 χαρακτηριστικά της ζωής" minutes={15}>
        <Text>
          <p>Πάτησε κάθε κάρτα για να ανοίξει. Μάθε τα 7 με τη σειρά, μαζί με τη μικρή φράση δίπλα:</p>
        </Text>
        <TraitCards />
        <Keep>
          <p>
            Όλοι οι οργανισμοί: <b>1)</b> τρέφονται, <b>2)</b> αναπνέουν, <b>3)</b> απεκκρίνουν, <b>4)</b> αναπαράγονται, <b>5)</b>{" "}
            αναπτύσσονται, <b>6)</b> έχουν ερεθιστικότητα, <b>7)</b> έχουν κοινή καταγωγή.
          </p>
          <p>
            🧠 Κόλπο μνήμης: <b>«Τ-Α-Α-Α-Α-Ε-Κ»</b>: <b>Τ</b>ρώμε, <b>Α</b>ναπνέουμε, <b>Α</b>πεκκρίνουμε, <b>Α</b>ναπαραγόμαστε, <b>Α</b>ναπτυσσόμαστε,{" "}
            <b>Ε</b>ρεθιζόμαστε, <b>Κ</b>οινή καταγωγή.
          </p>
          <p>Τα νεκρά τμήματα (πεσμένα φύλλα, τρίχες, μαλλί) δεν έχουν κανένα από αυτά τα χαρακτηριστικά.</p>
        </Keep>
        <Teacher>
          <p>
            <b>Ερέθισμα</b> είναι μια αλλαγή στο περιβάλλον που προκαλεί αντίδραση στον οργανισμό. Π.χ. έντονο φως → κλείνουμε τα μάτια μας.
          </p>
          <p>
            <b>Οξυγόνο + τροφή → ενέργεια</b> (αυτό είναι η αναπνοή).
          </p>
          <p>Αναπτύσσονται = μεγαλώνουν. Απεκκρίνουν = αποβάλλουν τις άχρηστες ουσίες. Ερεθιστικότητα = αντιδρούν σε ερεθίσματα.</p>
        </Teacher>
        <Trap
          wrong="Τα φυτά δεν αναπνέουν, μόνο φωτοσυνθέτουν."
          right="Τα φυτά και φωτοσυνθέτουν και αναπνέουν."
          why="Με τη φωτοσύνθεση φτιάχνουν τροφή. Με την αναπνοή παίρνουν την ενέργεια από την τροφή. Όλοι οι οργανισμοί αναπνέουν."
        />
        <MiniQuiz id="2" />
      </BSection>

      {/* ───────── 3 ───────── */}
      <BSection id="3" code="3" title="Το κύτταρο: η μονάδα της ζωής" minutes={10}>
        <Text>
          <p>
            Πόσο μικρός μπορεί να είναι ένας οργανισμός; Πριν βρεθεί το <b>μικροσκόπιο</b> δεν το ήξερε κανείς. Σήμερα ξέρουμε ότι το <b>κύτταρο</b>{" "}
            είναι η <b>μικρότερη μονάδα</b> που μπορεί να τρέφεται, να αναπνέει, να αναπαράγεται κ.λπ., δηλαδή να έχει τα χαρακτηριστικά της ζωής. Γι'
            αυτό λέγεται <b>βασική μονάδα της ζωής</b>.
          </p>
          <p>
            🧱 Όπως ένα κτίριο αποτελείται από πολλά τούβλα, έτσι κι ένα φυτό ή ζώο αποτελείται από πολλά μικροσκοπικά κύτταρα.
          </p>
        </Text>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-black/10 bg-white p-4">
            <p className="text-lg font-bold" style={{ color: G }}>
              🦠 Μονοκύτταροι
            </p>
            <p className="mt-1 text-[15px] leading-7">
              Ένα μόνο κύτταρο. Φαίνονται μόνο με <b>μικροσκόπιο</b>. Παράδειγμα: η <b>αμοιβάδα</b>.
            </p>
          </div>
          <div className="rounded-2xl border border-black/10 bg-white p-4">
            <p className="text-lg font-bold" style={{ color: G }}>
              🌲 Πολυκύτταροι
            </p>
            <p className="mt-1 text-[15px] leading-7">
              Πολλά κύτταρα. Τα <b>φυτά</b> και τα <b>ζώα</b>, π.χ. ο άνθρωπος, το πεύκο.
            </p>
          </div>
        </div>
        <Text>
          <p>
            🏘️ Πώς δεν «μπερδεύονται» τα δισεκατομμύρια κύτταρα ενός ανθρώπου; Σκέψου τα σπίτια μιας πόλης: κάθε σπίτι είναι ξεχωριστό, αλλά όλα
            επικοινωνούν (τηλέφωνο, ρεύμα, νερό). Έτσι και τα κύτταρα: το καθένα εξασφαλίζει την ενέργειά του και την οργάνωσή του, αλλά ταυτόχρονα
            <b> επικοινωνεί</b> με το περιβάλλον του και <b>«συνεργάζεται»</b> με τα άλλα.
          </p>
        </Text>
        <div className="rounded-3xl border border-black/10 bg-white p-5">
          <p className="mb-2 text-lg font-bold" style={{ color: G }}>
            🔬 Η κυτταρική θεωρία (σελ. 24)
          </p>
          <ul className="space-y-2 text-[16px] leading-7">
            <li>
              👨‍🔬 <b>Σλάιντεν και Σβαν</b> (Γερμανοί, μέσα 19ου αιώνα): «Όλοι οι οργανισμοί αποτελούνται από ένα ή περισσότερα κύτταρα».
            </li>
            <li>
              👨‍🔬 <b>Βίρχοφ</b> (τη συμπλήρωσε): «Κάθε κύτταρο μπορεί να προέλθει μόνο από άλλο κύτταρο».
            </li>
            <li>🌍 Επειδή όλοι οι οργανισμοί έχουν κύτταρα με πολλές ομοιότητες, πιστεύουμε ότι κατάγονται από έναν κοινό πρόγονο: ένα πρωτόγονο κύτταρο.</li>
          </ul>
        </div>
        <Keep>
          <p>Το κύτταρο είναι η βασική μονάδα της ζωής, γιατί είναι η μικρότερη μονάδα που εμφανίζει τα χαρακτηριστικά της ζωής.</p>
          <p>Μονοκύτταροι = 1 κύτταρο (αμοιβάδα). Πολυκύτταροι = πολλά κύτταρα (φυτά, ζώα).</p>
        </Keep>
        <MiniQuiz id="3" />
      </BSection>

      {/* ───────── 4 ───────── */}
      <BSection id="4" code="4" title="Ζωικό και φυτικό κύτταρο" minutes={20}>
        <Text>
          <p>
            Τα κύτταρα δεν είναι όλα ίδια: διαφέρουν στο <b>σχήμα</b>, στο <b>μέγεθος</b> και σε κάποιες <b>λειτουργίες</b>. Μέσα τους όμως μοιάζουν
            πολύ. Τα φυτικά και τα ζωικά κύτταρα έχουν <b>πυρήνα</b> και λέγονται <b>ευκαρυωτικά</b>.
          </p>
        </Text>
        <Means word="οργανίδιο">Μικρό «όργανο» μέσα στο κύτταρο που κάνει μια συγκεκριμένη δουλειά, όπως τα μιτοχόνδρια ή οι χλωροπλάστες.</Means>
        <Means word="ευκαρυωτικό">«Ευ» = καλά + «κάρυο» = πυρήνας. Κύτταρο που έχει πραγματικό πυρήνα.</Means>
        <CellExplorer />
        <CompareTable />
        <Keep>
          <p>
            <b>Και τα δύο</b> κύτταρα έχουν: πλασματική μεμβράνη, πυρήνα (με DNA), κυτταρόπλασμα, μιτοχόνδρια.
          </p>
          <p>
            <b>Μόνο το φυτικό</b> έχει επιπλέον: <b>Χ</b>λωροπλάστες, <b>Τ</b>οίχωμα (κυτταρίνη), <b>Χ</b>υμοτόπια. 🧠 Θυμήσου <b>«Χ-Τ-Χ»</b>.
          </p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Πλασματική μεμβράνη → περιβάλλει, αφήνει να μπαίνουν/βγαίνουν μόνο ορισμένες ουσίες</li>
            <li>Πυρήνας → περιέχει το DNA (γενετικό υλικό)</li>
            <li>Κυτταρόπλασμα → ζελατινώδης μάζα ανάμεσα σε μεμβράνη και πυρήνα, με τα οργανίδια</li>
            <li>Μιτοχόνδρια → αναπνοή, ενέργεια</li>
            <li>Κυτταρικό τοίχωμα → κυτταρίνη, στήριξη</li>
            <li>Χλωροπλάστες → χλωροφύλλη, φωτοσύνθεση (μόνο στα πράσινα μέρη)</li>
            <li>Χυμοτόπια → αποθήκη νερού και άλλων ουσιών</li>
          </ul>
        </Keep>
        <Trap
          wrong="Ο πυρήνας ελέγχει ποιες ουσίες μπαίνουν και βγαίνουν."
          right="Η πλασματική μεμβράνη ελέγχει ποιες ουσίες μπαίνουν και βγαίνουν."
          why="Αυτή η παγίδα πέφτει συχνά σε τεστ. Ο πυρήνας έχει το DNA."
        />
        <Trap
          wrong="Το φυτικό κύτταρο δεν έχει μιτοχόνδρια, αφού έχει χλωροπλάστες."
          right="Το φυτικό κύτταρο έχει ΚΑΙ μιτοχόνδρια ΚΑΙ χλωροπλάστες."
          why="Ο χλωροπλάστης φτιάχνει την τροφή. Το μιτοχόνδριο βγάζει την ενέργεια από την τροφή."
        />
        <MiniQuiz id="4" />
      </BSection>

      {/* ───────── ασκήσεις βιβλίου ───────── */}
      <BSection id="vivlio" code="📗" title="Οι ασκήσεις του βιβλίου">
        <Text>
          <p>Προσπάθησε πρώτα μόνος σου στο βιβλίο και μετά άνοιξε τη λύση.</p>
        </Text>
        <Ask n="1" q="Σελ. 20, άσκ. 1: Αντιστοίχισε τα χαρακτηριστικά (Ερεθιστικότητα, Αναπνοή, Απέκκριση, Ανάπτυξη, Αναπαραγωγή) με τις φράσεις της στήλης ΙΙ.">
          <p>• Ερεθιστικότητα → Αντίδραση στα ερεθίσματα του περιβάλλοντος</p>
          <p>• Αναπνοή → Εξασφάλιση ενέργειας</p>
          <p>• Απέκκριση → Αποβολή άχρηστων ουσιών</p>
          <p>• Αναπαραγωγή → Δημιουργία απογόνων</p>
          <p>
            • <b>Ανάπτυξη → περισσεύει</b> (η στήλη ΙΙ έχει μόνο 4 φράσεις). Μην τραβήξεις γραμμή από την Ανάπτυξη!
          </p>
        </Ask>
        <Ask n="2" q="Σελ. 20, άσκ. 2: Σωστό ή Λάθος; α) Για την αναπνοή φυτών και ζώων είναι απαραίτητο το οξυγόνο. β) Όλοι οι οργανισμοί τρέφονται με άλλους οργανισμούς. γ) Όλοι οι οργανισμοί μετακινούνται. δ) Όλοι οι οργανισμοί αναπτύσσονται αυξάνοντας τη μάζα και τον όγκο τους.">
          <p>α) Σ</p>
          <p>β) Λ: τα φυτά φτιάχνουν μόνα τους την τροφή τους (φωτοσύνθεση).</p>
          <p>γ) Λ: τα φυτά δεν μετακινούνται.</p>
          <p>δ) Σ</p>
        </Ask>
        <Ask n="3" q="Σελ. 20, άσκ. 3: Στην εικόνα 1.4 (δάσος με κομμένους κορμούς) ποιος οργανισμός είναι ζωντανός και ποιος νεκρός; Αιτιολόγησε.">
          <p>
            <b>Ζωντανά</b> είναι τα δέντρα του δάσους: τρέφονται (φωτοσυνθέτουν), αναπνέουν, αναπτύσσονται, βγάζουν φύλλα, αντιδρούν στο φως.
          </p>
          <p>
            <b>Νεκροί</b> είναι οι κομμένοι κορμοί μπροστά: δεν τρέφονται, δεν αναπνέουν, δεν αναπτύσσονται, δεν έχουν κανένα χαρακτηριστικό της
            ζωής, αν και κάποτε ήταν κομμάτια ζωντανών δέντρων.
          </p>
        </Ask>
        <Ask n="4" q="Σελ. 20–21, άσκ. 4 (Παπαλάνγκι): Ταξινόμησε τις υπογραμμισμένες λέξεις σε ζωντανούς οργανισμούς, νεκρούς οργανισμούς/νεκρά τμήματα και άβια.">
          <p>
            <b>Ζωντανοί:</b> θάμνος (ιβίσκου), φοινικόδεντρο, κοράλλια, αράχνη, μυρμήγκι, γλάρος, άνθρωπος, ψάρι, πουλί, άλογο, σκουλήκι.
          </p>
          <p>
            <b>Νεκροί / νεκρά τμήματα:</b> καλύβες (ξύλα, φύλλα), κανό, ρόπαλο (ξύλο), πανί (από φυτικές ίνες).
          </p>
          <p>
            <b>Άβια:</b> μηχανή, σύννεφα.
          </p>
        </Ask>
        <Ask n="5" q="Σελ. 24, άσκ. 1: Συμπλήρωσε με τον σωστό όρο (μιτοχόνδριο, πλασματική μεμβράνη, χυμοτόπιο, χλωροπλάστης, κυτταρικό τοίχωμα).">
          <p>• Εκεί γίνεται η φωτοσύνθεση → χλωροπλάστης</p>
          <p>• Αποτελείται από κυτταρίνη και περιβάλλει το φυτικό κύτταρο → κυτταρικό τοίχωμα</p>
          <p>• Με τις λειτουργίες του απελευθερώνεται ενέργεια → μιτοχόνδριο</p>
          <p>• Αποθηκεύει νερό και άλλες ουσίες του φυτικού κυττάρου → χυμοτόπιο</p>
        </Ask>
        <Ask n="6" q="Σελ. 24, άσκ. 2: Α. Η βασική δομική και λειτουργική μονάδα της ζωής είναι… Β. Η πλασματική μεμβράνη…">
          <p>Α. → β) το κύτταρο</p>
          <p>Β. → γ) περιβάλλει το κύτταρο</p>
        </Ask>
        <Ask
          n="7"
          q={
            <div className="space-y-3">
              <p>Σελ. 24, άσκ. 3: Ονόμασε τα μέρη 1–7 του κυττάρου. Είναι ζωικό ή φυτικό; Αιτιολόγησε. (Το σχέδιο εδώ είναι σαν του βιβλίου.)</p>
              <PlantCellNumbered />
            </div>
          }
        >
          <p>1 κυτταρικό τοίχωμα · 2 κυτταρόπλασμα · 3 χυμοτόπιο · 4 χλωροπλάστης · 5 πλασματική μεμβράνη · 6 πυρήνας · 7 μιτοχόνδριο</p>
          <p>
            Είναι <b>φυτικό</b>, γιατί έχει κυτταρικό τοίχωμα, χλωροπλάστες και μεγάλο χυμοτόπιο, που υπάρχουν μόνο στα φυτικά κύτταρα.
          </p>
        </Ask>
        <Ask n="8" q="Σελ. 25, άσκ. 4: Βάλε (+) στον πίνακα: πυρήνας, κυτταρόπλασμα, πλασματική μεμβράνη, μιτοχόνδρια, κυτταρικό τοίχωμα, χλωροπλάστες, χυμοτόπια.">
          <p>Φυτικό: + σε όλα.</p>
          <p>Ζωικό: + μόνο σε πυρήνα, κυτταρόπλασμα, πλασματική μεμβράνη, μιτοχόνδρια.</p>
        </Ask>
      </BSection>

      {/* ───────── εξάσκηση ───────── */}
      <BSection id="exaskisi" code="✏️" title="Εξάσκηση: όλα τα είδη ασκήσεων">
        <QuizBlock title="🔗 Αντιστοιχίσεις" questions={PRACTICE_MATCH} />
        <QuizBlock title="✍️ Συμπλήρωσε τα κενά" questions={PRACTICE_FILL} />
        <p className="text-sm text-[#857a70]">Γράψε τη λέξη χωρίς άγχος για τόνους ή κεφαλαία, το ελέγχω εγώ.</p>
        <QuizBlock title="✔️ Σωστό ή Λάθος" questions={PRACTICE_TF} />
      </BSection>

      {/* ───────── κάρτες ───────── */}
      <BSection id="kartes" code="🃏" title="Κάρτες για γρήγορη επανάληψη">
        <Text>
          <p>Πες την απάντηση δυνατά πριν γυρίσεις την κάρτα. Ιδανικό για το πρωί πριν το σχολείο!</p>
        </Text>
        <Flashcards />
      </BSection>

      {/* ───────── διαγωνίσματα ───────── */}
      <BSection id="test-a" code="🅰️" title="Διαγώνισμα Α · μέτριας δυσκολίας">
        <Exam groups={TEST_A} level="A" />
      </BSection>

      <BSection id="test-b" code="🅱️" title="Διαγώνισμα Β · δύσκολο (για το 20)">
        <Exam groups={TEST_B} level="B" />
      </BSection>
    </div>
  );
}
