import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Note } from "@/components/mixalis/omali/shared";

export const metadata: Metadata = {
  title: { absolute: "Βαρυτικό πεδίο · Τυπολόγιο · Physics Workspace" },
  description:
    "Τυπολόγιο βαρυτικού πεδίου στα ελληνικά: νόμος παγκόσμιας έλξης, ένταση g, δυναμικό, δυναμική ενέργεια, ταχύτητα διαφυγής, δορυφόροι, σύγκριση με το ηλεκτρικό πεδίο.",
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
      <span className="pr-0.5 text-[1.2em] leading-none">√</span>
      <span className="border-t border-current px-1 pt-0.5">{children}</span>
    </span>
  );
}

type Tone = "blue" | "teal" | "amber" | "rose" | "violet";

function Formula({ children, tone = "blue", label }: { children: ReactNode; tone?: Tone; label?: string }) {
  const styles = {
    blue: "border-[#1f6fd1]/25 bg-[#eef4fc]",
    teal: "border-[#1f9d8a]/25 bg-[#ecf7f5]",
    amber: "border-[#c9822f]/30 bg-[#fdf3e6]",
    rose: "border-[#d9342b]/25 bg-[#fdeeec]",
    violet: "border-[#6a4c93]/25 bg-[#f2edf8]",
  }[tone];
  return (
    <div className={`flex min-h-[72px] flex-col items-center justify-center rounded-xl border px-4 py-3 text-[#1c2433] ${styles}`}>
      {label ? <span className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#6b6259]">{label}</span> : null}
      <span className="font-serif text-xl sm:text-2xl">{children}</span>
    </div>
  );
}

function Case({
  n,
  id,
  title,
  formulas,
  children,
  color,
}: {
  n: number | string;
  id: string;
  title: string;
  formulas?: ReactNode;
  children: ReactNode;
  color: string;
}) {
  return (
    <section id={id} className="scroll-mt-20 rounded-3xl border border-black/10 bg-white p-5 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white" style={{ background: color }}>
          {n}
        </span>
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
      </div>
      {formulas ? <div className="mt-5 grid gap-3 sm:grid-cols-2">{formulas}</div> : null}
      <div className="mt-5 space-y-3 text-[15px] leading-7 text-[#3d4452] sm:text-base">{children}</div>
    </section>
  );
}

function Example({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-black/10 bg-[#fbf8f3] p-4 text-sm leading-6 text-[#3d4452]">
      <p className="font-semibold text-[#1c2433]">Με αριθμούς · {title}</p>
      <div className="mt-1">{children}</div>
    </div>
  );
}

/** Ερώτηση ελέγχου: η απάντηση ανοίγει με κλικ. */
function Check({ q, children }: { q: ReactNode; children: ReactNode }) {
  return (
    <details className="group rounded-2xl border border-[#2f5d8a]/25 bg-[#eef3f9] px-4 py-3 text-sm leading-6 text-[#24496d]">
      <summary className="cursor-pointer list-none font-semibold">
        <span className="mr-2 inline-block rounded-full bg-[#2f5d8a] px-2 py-0.5 text-xs text-white">Τεστ</span>
        {q}
        <span className="ml-2 text-xs font-normal text-[#5b7896] group-open:hidden">(πάτα για την απάντηση)</span>
      </summary>
      <div className="mt-2 text-[#2c3e50]">{children}</div>
    </details>
  );
}

const nav: [string, string][] = [
  ["stathera", "Σταθερές"],
  ["k1", "1 · Newton"],
  ["k2", "2 · Ένταση g"],
  ["k3", "3 · Δυναμικό & U"],
  ["k4", "4 · Διαφυγή"],
  ["k5", "5 · Δορυφόροι"],
  ["k6", "6 · vs Ηλεκτρικό"],
  ["k7", "7 · Ποιο εργαλείο"],
];

const th = "border-b border-black/10 px-3 py-2 text-left font-semibold text-[#1c2433]";
const td = "border-b border-black/5 px-3 py-2 align-top";

export default function VarytikoPage() {
  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 py-5 text-[#2c2825] sm:px-8 sm:py-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/mixalis" prefetch={false} className="text-sm font-semibold text-[#857261] hover:text-[#5f5045]">
              ← Physics Workspace
            </Link>
            <Link href="/mixalis/pedio" prefetch={false} className="text-sm font-semibold text-[#857261] hover:text-[#5f5045]">
              Ηλεκτρικό πεδίο →
            </Link>
          </div>
          <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-[#c9822f]">Φυσική Β΄ Λυκείου</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">Βαρυτικό πεδίο: τυπολόγιο</h1>
          <p className="mt-4 max-w-3xl text-[15px] leading-7 text-[#5c534c] sm:text-base">
            Όλο το βαρυτικό πεδίο σε μία σελίδα: για κάθε τύπο <b>τι σημαίνει</b>, <b>πότε τον χρησιμοποιείς</b> και <b>ένα παράδειγμα με
            αριθμούς</b>. Στο τέλος κάθε ενότητας υπάρχει μια ερώτηση για να ελέγξεις αν το κατάλαβες, και στο τέλος της σελίδας ένας πίνακας
            «ποιο εργαλείο πότε» για τις ασκήσεις.
          </p>
        </header>

        <nav className="sticky top-2 z-10 rounded-2xl border border-black/10 bg-white/90 p-2 shadow-sm backdrop-blur" aria-label="Ενότητες">
          <div className="flex gap-1.5 overflow-x-auto text-sm font-semibold">
            {nav.map(([id, name]) => (
              <a key={id} href={`#${id}`} className="shrink-0 rounded-full px-3 py-1.5 text-[#4d4138] hover:bg-[#f3efe8]">
                {name}
              </a>
            ))}
          </div>
        </nav>

        {/* ---------- Σταθερές ---------- */}
        <section id="stathera" className="scroll-mt-20 rounded-3xl border border-black/10 bg-white p-5 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9822f]">Πριν ξεκινήσεις</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Σταθερές και σύμβολα</h2>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-[15px] text-[#3d4452]">
              <thead>
                <tr>
                  <th className={th}>Σύμβολο</th>
                  <th className={th}>Τι είναι</th>
                  <th className={th}>Τιμή / μονάδα</th>
                </tr>
              </thead>
              <tbody>
                <tr><td className={td}><b>G</b></td><td className={td}>Σταθερά παγκόσμιας έλξης</td><td className={td}>6,67·10⁻¹¹ N·m²/kg²</td></tr>
                <tr><td className={td}><b>M</b></td><td className={td}>Μάζα της Γης (ή του πλανήτη-πηγής)</td><td className={td}>Γη ≈ 6·10²⁴ kg</td></tr>
                <tr><td className={td}><b>R</b></td><td className={td}>Ακτίνα της Γης</td><td className={td}>≈ 6.400 km = 6,4·10⁶ m</td></tr>
                <tr><td className={td}><b>g₀</b></td><td className={td}>Ένταση στην επιφάνεια της Γης</td><td className={td}>≈ 9,8 m/s² (στις ασκήσεις συνήθως 10)</td></tr>
                <tr><td className={td}><b>r</b></td><td className={td}>Απόσταση από το <b>κέντρο</b> του πλανήτη</td><td className={td}>m</td></tr>
                <tr><td className={td}><b>h</b></td><td className={td}>Ύψος πάνω από την επιφάνεια, άρα r = R + h</td><td className={td}>m</td></tr>
                <tr><td className={td}><b>d</b></td><td className={td}>Βάθος κάτω από την επιφάνεια, άρα r = R − d</td><td className={td}>m</td></tr>
              </tbody>
            </table>
          </div>
          <div className="mt-5">
            <Note tone="info" title="Το κόλπο που σώζει τις ασκήσεις: G·M = g₀·R²">
              Πολλές ασκήσεις δεν δίνουν ούτε G ούτε M, δίνουν όμως g₀ και R. Τότε, όπου δεις <b>GM</b>, βάζεις <b>g₀R²</b>. Βγαίνει από τον
              τύπο g₀ = GM/R² αν πολλαπλασιάσεις και τα δύο μέλη με R².
            </Note>
          </div>
        </section>

        {/* ---------- 1. Newton ---------- */}
        <Case
          n={1}
          id="k1"
          color="#1f8a70"
          title="Νόμος της παγκόσμιας έλξης"
          formulas={
            <>
              <Formula tone="teal" label="Μέτρο">
                F = G·<Frac n={<>m₁·m₂</>} d="r²" />
              </Formula>
              <Formula tone="blue" label="Διάνυσμα (μείον = έλξη)">
                F⃗ = −G·<Frac n="M·m" d="r²" />·r̂
              </Formula>
            </>
          }
        >
          <p>
            <b>Κάθε</b> σώμα έλκει κάθε άλλο σώμα. Η δύναμη μεγαλώνει όσο μεγαλώνουν οι μάζες και μικραίνει γρήγορα όσο απομακρύνονται: με το{" "}
            <b>τετράγωνο</b> της απόστασης.
          </p>
          <ul className="space-y-1 pl-1">
            <li>• Η δύναμη είναι <b>πάντα ελκτική</b> και έχει τη διεύθυνση της ευθείας που ενώνει τα κέντρα.</li>
            <li>• Δράση–αντίδραση: η Γη τραβά εσένα με την ίδια δύναμη που εσύ τραβάς τη Γη.</li>
            <li>
              • Διπλάσια μάζα ⇒ διπλάσια δύναμη. Διπλάσια απόσταση ⇒ <b>1/4</b> της δύναμης. Τριπλάσια απόσταση ⇒ 1/9.
            </li>
          </ul>
          <Example title="δύο σφαίρες 100 kg σε απόσταση 1 m">
            F = 6,67·10⁻¹¹ · 100 · 100 / 1² = <b>6,67·10⁻⁷ N</b>. Τόσο μικρή που δεν τη νιώθουμε. Γι&apos; αυτό η βαρύτητα «φαίνεται» μόνο όταν
            το ένα σώμα είναι τεράστιο, όπως η Γη.
          </Example>
          <Check q="Αν τριπλασιαστεί η απόσταση δύο σωμάτων, τι γίνεται η δύναμη;">
            Γίνεται <b>1/9</b> της αρχικής, γιατί η απόσταση μπαίνει στο τετράγωνο: 3² = 9.
          </Check>
        </Case>

        {/* ---------- 2. Ένταση ---------- */}
        <Case
          n={2}
          id="k2"
          color="#1f6fd1"
          title="Ένταση του βαρυτικού πεδίου (g)"
          formulas={
            <>
              <Formula tone="blue" label="Ορισμός">
                g⃗ = <Frac n="F⃗" d="m" />
              </Formula>
              <Formula tone="blue" label="Έξω από τον πλανήτη (r ≥ R)">
                g = <Frac n="G·M" d="r²" />
              </Formula>
              <Formula tone="teal" label="Στην επιφάνεια · βάρος">
                g₀ = <Frac n="G·M" d="R²" /> &nbsp;·&nbsp; w = m·g
              </Formula>
              <Formula tone="amber" label="Σε ύψος h">
                g<sub>h</sub> = g₀·
                <span className="inline-flex items-center">
                  (<Frac n="R" d="R + h" />)²
                </span>
              </Formula>
              <Formula tone="rose" label="Σε βάθος d (ομογενής Γη)">
                g<sub>d</sub> = g₀·(1 − <Frac n="d" d="R" />)
              </Formula>
              <Formula tone="violet" label="Στο εσωτερικό, σε απόσταση r">
                g(r) = g₀·<Frac n="r" d="R" />
              </Formula>
            </>
          }
        >
          <p>
            Ένταση είναι η δύναμη που δέχεται <b>κάθε 1 kg</b> σε εκείνο το σημείο. Είναι διάνυσμα με φορά πάντα <b>προς το κέντρο</b> του
            πλανήτη. Μονάδα: N/kg, που είναι το ίδιο με m/s². Γι&apos; αυτό η ένταση είναι και η επιτάχυνση της ελεύθερης πτώσης εκεί.
          </p>
          <p>
            Πώς αλλάζει το g: είναι <b>μέγιστο στην επιφάνεια</b>. Όσο ανεβαίνεις μικραίνει σαν 1/r². Όσο κατεβαίνεις μέσα στη Γη μικραίνει
            γραμμικά, μέχρι να γίνει <b>0 στο κέντρο</b>.
          </p>
          <p>
            <b>Πολλές μάζες (επαλληλία):</b> βρίσκεις την ένταση από κάθε μάζα χωριστά και τις προσθέτεις <b>διανυσματικά</b>, με σχήμα: g⃗<sub>ολ</sub>{" "}
            = g⃗₁ + g⃗₂ + …
          </p>
          <p>
            <b>Μέση πυκνότητα</b> της Γης από το g₀: βάζεις M = ρ·(4/3)πR³ στο g₀ = GM/R² και βγαίνει ρ = 3g₀ / (4πGR).
          </p>
          <Example title="g₀ = 10 m/s², R = 6.400 km">
            Σε ύψος h = R: g = 10·(1/2)² = <b>2,5 m/s²</b>. Σε βάθος d = R/2: g = 10·(1 − 1/2) = <b>5 m/s²</b>. Άρα στο ίδιο «μισό» ταξίδι, πάνω
            χάνεις πολύ περισσότερο g από ό,τι κάτω.
          </Example>
          <Check q="Σε ποιο ύψος πάνω από την επιφάνεια το g γίνεται g₀/4;">
            Θέλουμε (R/(R+h))² = 1/4, άρα R/(R+h) = 1/2, άρα R + h = 2R, δηλαδή <b>h = R</b> (6.400 km).
          </Check>
        </Case>

        {/* ---------- 3. Δυναμικό ---------- */}
        <Case
          n={3}
          id="k3"
          color="#6a4c93"
          title="Δυναμικό, δυναμική ενέργεια και έργο"
          formulas={
            <>
              <Formula tone="violet" label="Δυναμικό (J/kg)">
                V = −<Frac n="G·M" d="r" />
              </Formula>
              <Formula tone="violet" label="Δυναμικό στην επιφάνεια">
                V<sub>επιφ</sub> = −<Frac n="G·M" d="R" /> = −g₀·R
              </Formula>
              <Formula tone="rose" label="Δυναμική ενέργεια (J)">
                U = m·V = −<Frac n="G·M·m" d="r" />
              </Formula>
              <Formula tone="amber" label="Έργο βάρους από Α σε Β">
                W<sub>Α→Β</sub> = U<sub>Α</sub> − U<sub>Β</sub> = m·(V<sub>Α</sub> − V<sub>Β</sub>)
              </Formula>
            </>
          }
        >
          <p>
            Το <b>δυναμικό</b> περιγράφει ένα <b>σημείο</b> του πεδίου (ενέργεια ανά 1 kg). Η <b>δυναμική ενέργεια</b> περιγράφει{" "}
            <b>το σύστημα</b> πλανήτης + σώμα. Και τα δύο είναι <b>αρνητικά</b> και γίνονται 0 στο άπειρο.
          </p>
          <ul className="space-y-1 pl-1">
            <li>• Το έργο του βάρους <b>δεν εξαρτάται από τη διαδρομή</b>, μόνο από την αρχική και την τελική θέση.</li>
            <li>• Όταν το σώμα απομακρύνεται: W βάρους &lt; 0 και η U αυξάνεται (γίνεται λιγότερο αρνητική).</li>
            <li>
              • Δυναμικά πολλών μαζών προστίθενται <b>αλγεβρικά</b>, σαν αριθμοί, χωρίς σχήμα: V<sub>ολ</sub> = V₁ + V₂ + …
            </li>
            <li>
              • Κοντά στην επιφάνεια (h πολύ μικρότερο από R) ξαναβρίσκεις το γνωστό ΔU ≈ m·g₀·h.
            </li>
          </ul>
          <Example title="δορυφόρος 1.000 kg στην επιφάνεια">
            V = −g₀R = −10·6,4·10⁶ = <b>−6,4·10⁷ J/kg</b>. U = m·V = 1.000·(−6,4·10⁷) = <b>−6,4·10¹⁰ J</b>.
          </Example>
          <Check q="Αν διπλασιαστεί η απόσταση r, τι γίνεται το V και τι το g;">
            Το <b>V γίνεται το μισό</b> (έχει r στον παρονομαστή), ενώ το <b>g γίνεται 1/4</b> (έχει r²). Μην τα μπερδεύεις.
          </Check>
        </Case>

        {/* ---------- 4. Διαφυγή ---------- */}
        <Case
          n={4}
          id="k4"
          color="#c9822f"
          title="Ταχύτητα διαφυγής"
          formulas={
            <>
              <Formula tone="amber" label="Από την επιφάνεια">
                υ<sub>δ</sub> = <Sqrt><Frac n="2·G·M" d="R" /></Sqrt> = <Sqrt>2·g₀·R</Sqrt>
              </Formula>
              <Formula tone="teal" label="Από απόσταση r">
                υ<sub>δ</sub> = <Sqrt><Frac n="2·G·M" d="r" /></Sqrt>
              </Formula>
            </>
          }
        >
          <p>
            Είναι η <b>μικρότερη</b> ταχύτητα εκτόξευσης ώστε το σώμα να φτάσει στο άπειρο (εκεί U = 0 και, στην οριακή περίπτωση, K = 0). Βγαίνει
            με <b>ΑΔΜΕ</b>:
          </p>
          <p className="text-center font-serif text-lg text-[#1c2433]">
            ½·m·υ<sub>δ</sub>² − <Frac n="G·M·m" d="R" /> = 0 + 0
          </p>
          <ul className="space-y-1 pl-1">
            <li>• <b>Δεν εξαρτάται από τη μάζα</b> του σώματος (το m φεύγει) ούτε από τη διεύθυνση εκτόξευσης.</li>
            <li>• Στην ίδια απόσταση r: υ<sub>δ</sub> = √2 · υ<sub>τροχιάς</sub>.</li>
          </ul>
          <Example title="Γη, g₀ = 10 m/s², R = 6,4·10⁶ m">
            υ<sub>δ</sub> = √(2·10·6,4·10⁶) = √(1,28·10⁸) ≈ <b>11.300 m/s ≈ 11,3 km/s</b>.
          </Example>
          <Check q="Μια μπάλα και ένας πύραυλος: ποιος χρειάζεται μεγαλύτερη ταχύτητα διαφυγής;">
            Κανένας: χρειάζονται <b>την ίδια</b>. Ο πύραυλος θέλει περισσότερη <b>ενέργεια</b> (μεγαλύτερη μάζα), όχι μεγαλύτερη ταχύτητα.
          </Check>
        </Case>

        {/* ---------- 5. Δορυφόροι ---------- */}
        <Case
          n={5}
          id="k5"
          color="#d9342b"
          title="Δορυφόροι σε κυκλική τροχιά"
          formulas={
            <>
              <Formula tone="rose" label="Το κλειδί: βάρος = κεντρομόλος">
                <Frac n="G·M·m" d="r²" /> = <Frac n="m·υ²" d="r" />
              </Formula>
              <Formula tone="blue" label="Ταχύτητα τροχιάς">
                υ = <Sqrt><Frac n="G·M" d="r" /></Sqrt> = <Sqrt><Frac n="g₀·R²" d="R + h" /></Sqrt>
              </Formula>
              <Formula tone="teal" label="Περίοδος">
                T = <Frac n="2πr" d="υ" /> = 2π·<Sqrt><Frac n="r³" d="G·M" /></Sqrt>
              </Formula>
              <Formula tone="violet" label="3ος νόμος Kepler">
                <Frac n="T²" d="r³" /> = <Frac n="4π²" d="G·M" /> = σταθ.
              </Formula>
              <Formula tone="amber" label="Ενέργειες δορυφόρου">
                K = <Frac n="GMm" d="2r" /> · U = −<Frac n="GMm" d="r" />
              </Formula>
              <Formula tone="rose" label="Ολική ενέργεια">
                E = K + U = −<Frac n="G·M·m" d="2r" />
              </Formula>
            </>
          }
        >
          <p>
            Σε κάθε άσκηση δορυφόρου ξεκινάς από την ίδια εξίσωση: η βαρυτική δύναμη <b>είναι</b> η κεντρομόλος. Όλα τα υπόλοιπα βγαίνουν από
            αυτή. r = R + h πάντα.
          </p>
          <ul className="space-y-1 pl-1">
            <li>• Η υ και η T <b>δεν εξαρτώνται από τη μάζα</b> του δορυφόρου.</li>
            <li>
              • Ισχύει πάντα: <b>E = −K</b> και <b>U = −2K</b>.
            </li>
            <li>• Ψηλότερη τροχιά ⇒ μικρότερη υ, μεγαλύτερη T, μεγαλύτερη (λιγότερο αρνητική) E.</li>
            <li>• Ενέργεια για να πας από τροχιά r₁ σε τροχιά r₂: W = E₂ − E₁.</li>
            <li>• E &lt; 0 ⇒ το σώμα είναι «δεμένο» στον πλανήτη. E ≥ 0 ⇒ διαφεύγει.</li>
          </ul>
          <p>
            <b>Γεωστατικός δορυφόρος:</b> γυρίζει μαζί με τη Γη, πάνω από τον ισημερινό, με T = 24 h, οπότε φαίνεται ακίνητος. Από τον Kepler:
            r = (G·M·T²/4π²)<sup>1/3</sup> ≈ 42.000 km από το κέντρο (h ≈ 36.000 km).
          </p>
          <p>
            <b>2ος νόμος Kepler</b> (ελλειπτικές τροχιές): η ευθεία ήλιου–πλανήτη διαγράφει ίσα εμβαδά σε ίσους χρόνους. Άρα ο πλανήτης τρέχει πιο
            γρήγορα όταν είναι πιο κοντά στον ήλιο.
          </p>
          <Example title="δορυφόρος σε ύψος h = R">
            r = 2R = 1,28·10⁷ m. υ = √(g₀R²/r) = √(10·6,4·10⁶/2) = √(3,2·10⁷) ≈ <b>5.660 m/s</b>. T = 2πr/υ ≈ 2·3,14·1,28·10⁷ / 5.660 ≈{" "}
            <b>14.200 s ≈ 3,9 h</b>. Για 1.000 kg: E = −GMm/(2r) = −g₀R·m/4 = <b>−1,6·10¹⁰ J</b>.
          </Example>
          <Check q="Δύο δορυφόροι στην ίδια τροχιά, ο ένας διπλάσιας μάζας. Ποιος κινείται πιο γρήγορα;">
            Κινούνται <b>με την ίδια ταχύτητα</b> και την ίδια περίοδο: υ = √(GM/r) δεν έχει τη μάζα του δορυφόρου. Ο βαρύτερος έχει διπλάσια K
            και διπλάσια (σε μέτρο) E.
          </Check>
        </Case>

        {/* ---------- 6. Σύγκριση ---------- */}
        <Case n={6} id="k6" color="#2f5d8a" title="Βαρυτικό και ηλεκτρικό πεδίο δίπλα δίπλα">
          <p>
            Οι τύποι είναι οι ίδιοι: αλλάζεις <b>G → k</b>, <b>M → Q</b>, <b>m → q</b>. Η μεγάλη διαφορά είναι τα πρόσημα: η βαρύτητα είναι{" "}
            <b>μόνο ελκτική</b>.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-[15px]">
              <thead>
                <tr>
                  <th className={th}>Μέγεθος</th>
                  <th className={th}>Βαρυτικό</th>
                  <th className={th}>Ηλεκτρικό</th>
                </tr>
              </thead>
              <tbody>
                <tr><td className={td}>Πηγή</td><td className={td}>Μάζα M</td><td className={td}>Φορτίο Q</td></tr>
                <tr><td className={td}>Δύναμη</td><td className={td}>F = GMm/r²</td><td className={td}>F = k|Qq|/r²</td></tr>
                <tr><td className={td}>Ένταση</td><td className={td}>g = GM/r² (N/kg)</td><td className={td}>E = k|Q|/r² (N/C)</td></tr>
                <tr><td className={td}>Δυναμικό</td><td className={td}>V = −GM/r (J/kg)</td><td className={td}>V = kQ/r (V)</td></tr>
                <tr><td className={td}>Δυναμική ενέργεια</td><td className={td}>U = −GMm/r</td><td className={td}>U = kQq/r</td></tr>
                <tr><td className={td}>Είδος δύναμης</td><td className={td}>Πάντα έλξη</td><td className={td}>Έλξη ή άπωση</td></tr>
                <tr><td className={td}>Δυναμικές γραμμές</td><td className={td}>Προς τη μάζα</td><td className={td}>Από το + προς το −</td></tr>
                <tr><td className={td}>Σταθερά</td><td className={td}>G = 6,67·10⁻¹¹ N·m²/kg²</td><td className={td}>k = 9·10⁹ N·m²/C²</td></tr>
              </tbody>
            </table>
          </div>
          <p>Και στα δύο: οι εντάσεις προστίθενται διανυσματικά, τα δυναμικά αλγεβρικά, και W = −ΔU.</p>
          <Check q="Μπορεί το βαρυτικό δυναμικό να είναι θετικό;">
            <b>Όχι.</b> Επειδή οι μάζες είναι πάντα θετικές, V = −GM/r είναι πάντα αρνητικό (0 μόνο στο άπειρο). Στο ηλεκτρικό, αντίθετα, το V
            είναι θετικό γύρω από θετικό φορτίο.
          </Check>
        </Case>

        {/* ---------- 7. Ποιο εργαλείο ---------- */}
        <Case n={7} id="k7" color="#1c2433" title="Ποιο εργαλείο πότε">
          <p>Πριν γράψεις τύπο, διάβασε τι σου ζητάει η εκφώνηση και βρες τη γραμμή της:</p>
          <div className="overflow-x-auto">
            <table className="w-full text-[15px]">
              <thead>
                <tr>
                  <th className={th}>Η άσκηση ζητάει / λέει…</th>
                  <th className={th}>Εργαλείο</th>
                </tr>
              </thead>
              <tbody>
                <tr><td className={td}>Δύναμη ανάμεσα σε δύο σώματα</td><td className={td}>F = GMm/r²</td></tr>
                <tr><td className={td}>g σε άλλο ύψος ή βάθος, «πόσο θα ζυγίζει εκεί»</td><td className={td}>Λόγος g<sub>h</sub>/g₀ ή g<sub>d</sub>/g₀</td></tr>
                <tr><td className={td}>Σημείο όπου η ολική ένταση είναι 0 (π.χ. ανάμεσα σε Γη και Σελήνη)</td><td className={td}>g₁ = g₂ (επαλληλία)</td></tr>
                <tr><td className={td}>Ταχύτητα ή περίοδος δορυφόρου</td><td className={td}>Βάρος = κεντρομόλος</td></tr>
                <tr><td className={td}>Δύο δορυφόροι του ίδιου πλανήτη</td><td className={td}>Kepler: T₁²/r₁³ = T₂²/r₂³</td></tr>
                <tr><td className={td}>Ταχύτητα σε άλλο σημείο μετά από εκτόξευση, «πόσο ψηλά θα φτάσει»</td><td className={td}>ΑΔΜΕ με U = −GMm/r (όχι mgh!)</td></tr>
                <tr><td className={td}>«Να διαφύγει», «να φτάσει στο άπειρο»</td><td className={td}>ΑΔΜΕ με E<sub>τελ</sub> = 0</td></tr>
                <tr><td className={td}>Ενέργεια για αλλαγή τροχιάς</td><td className={td}>W = E₂ − E₁ με E = −GMm/2r</td></tr>
                <tr><td className={td}>Δεν δίνονται G και M</td><td className={td}>Αντικατάσταση GM = g₀R²</td></tr>
              </tbody>
            </table>
          </div>
          <Note tone="warn" title="Συχνά λάθη">
            <ul className="space-y-1">
              <li>• Βάζεις h αντί για r. Το r μετράει από το <b>κέντρο</b>: r = R + h.</li>
              <li>• Ξεχνάς να κάνεις km σε m και ώρες σε s (24 h = 86.400 s).</li>
              <li>• Χρησιμοποιείς U = mgh σε μεγάλα ύψη. Ισχύει μόνο όταν το h είναι πολύ μικρότερο από το R.</li>
              <li>• Χάνεις το πρόσημο «−» στο V και στο U.</li>
              <li>• Προσθέτεις τις εντάσεις σαν αριθμούς. Είναι διανύσματα: κάνε πάντα σχήμα.</li>
              <li>• Διπλάσιο r: F και g πάνε στο 1/4, ενώ V και U στο 1/2.</li>
            </ul>
          </Note>
        </Case>
      </div>
    </main>
  );
}
