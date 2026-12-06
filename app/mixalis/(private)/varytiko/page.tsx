import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { StudyBar } from "@/components/mixalis/study/StudyBar";
import { StudyMark } from "@/components/mixalis/study/StudyMark";
import { Note } from "@/components/mixalis/omali/shared";
import { BackToPoster } from "@/components/mixalis/ormi/BackToPoster";
import { VarytikoIntroEmbed } from "@/components/mixalis/varytiko/VarytikoIntroEmbed";
import { VarytikoAnimationsClient } from "@/components/mixalis/varytiko/VarytikoAnimationsClient";

export const metadata: Metadata = {
  title: { absolute: "Βαρυτικό πεδίο · Τυπολόγιο · Physics Workspace" },
  description:
    "Βαρυτικό πεδίο: θεωρία με κινούμενες διαφάνειες, τυπολόγιο 18 περιπτώσεων (νόμος Newton, ένταση g, δυναμικό, ταχύτητα διαφυγής, δορυφόροι) με κινούμενο σχέδιο και λυμένο παράδειγμα για καθεμία.",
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

type Cell = { n: number; title: string; f: ReactNode; hint: string };
type Group = { title: string; color: string; bg: string; cells: Cell[] };

/* Το τυπολόγιο: κάθε κουτάκι ανοίγει το κινούμενο σχέδιο με τον ίδιο αριθμό. */
const POSTER: Group[] = [
  {
    title: "1 · Νόμος Newton",
    color: "#1f8a70",
    bg: "#e9f6f1",
    cells: [
      { n: 1, title: "Δύναμη έλξης", f: <>F = G·<Frac n="m₁·m₂" d="r²" /></>, hint: "r από κέντρο σε κέντρο · πάντα έλξη" },
      { n: 2, title: "Αναλογίες", f: <><Frac n="F'" d="F" /> = <Frac n="m'" d="m" />·(<Frac n="r" d="r'" />)²</>, hint: "2r ⇒ F/4 · 3r ⇒ F/9" },
      { n: 3, title: "Ολική ένταση 0", f: <><Frac n="GM₁" d="x²" /> = <Frac n="GM₂" d="(d − x)²" /></>, hint: "ανάμεσα, πιο κοντά στο ελαφρύ" },
    ],
  },
  {
    title: "2 · Ένταση g",
    color: "#1f6fd1",
    bg: "#eaf2fd",
    cells: [
      { n: 4, title: "Σε ύψος h", f: <>g = g₀·(<Frac n="R" d="R + h" />)²</>, hint: "g = GM/r², r = R + h" },
      { n: 5, title: "Σε βάθος d", f: <>g = g₀·(1 − <Frac n="d" d="R" />)</>, hint: "γραμμικά · 0 στο κέντρο" },
      { n: 6, title: "Άλλος πλανήτης", f: <><Frac n={<>g<sub>Π</sub></>} d="g₀" /> = <Frac n={<>M<sub>Π</sub></>} d={<>M<sub>Γ</sub></>} />·(<Frac n={<>R<sub>Γ</sub></>} d={<>R<sub>Π</sub></>} />)²</>, hint: "w = m·g · η m ίδια" },
      { n: 7, title: "Μάζα, πυκνότητα", f: <>M = <Frac n="g₀R²" d="G" /> · ρ = <Frac n="3g₀" d="4πGR" /></>, hint: "GM = g₀R²" },
    ],
  },
  {
    title: "3 · Δυναμικό και ενέργεια",
    color: "#6a4c93",
    bg: "#f3edfa",
    cells: [
      { n: 8, title: "V και U", f: <span className="flex flex-col items-center gap-1"><span>V = −<Frac n="GM" d="r" /></span><span>U = −<Frac n="GMm" d="r" /></span></span>, hint: "αρνητικά · 0 στο άπειρο" },
      { n: 9, title: "Έργο βάρους", f: <>W<sub>Α→Β</sub> = U<sub>Α</sub> − U<sub>Β</sub></>, hint: "όχι mgh σε μεγάλα ύψη" },
      { n: 10, title: "Μέγιστο ύψος", f: <>½υ₀² − <Frac n="GM" d="R" /> = −<Frac n="GM" d="r" /></>, hint: "ΑΔΜΕ · h = r − R" },
      { n: 11, title: "Πτώση από ύψος", f: <>½υ² = GM(<Frac n="1" d="R" /> − <Frac n="1" d="r₀" />)</>, hint: "ύψος 3R ⇒ r₀ = 4R" },
    ],
  },
  {
    title: "4 · Ταχύτητα διαφυγής",
    color: "#c9822f",
    bg: "#fdf3e6",
    cells: [
      { n: 12, title: "Διαφυγή", f: <>υ<sub>δ</sub> = <Sqrt><Frac n="2GM" d="R" /></Sqrt> = <Sqrt>2g₀R</Sqrt></>, hint: "≈ 11,2 km/s · ανεξάρτητη από m" },
      { n: 13, title: "υ₀ > υ_δ", f: <>υ<sub>∞</sub>² = υ₀² − υ<sub>δ</sub>²</>, hint: "αφαιρείς τετράγωνα" },
    ],
  },
  {
    title: "5 · Δορυφόροι",
    color: "#d9342b",
    bg: "#fcecea",
    cells: [
      { n: 14, title: "υ και T", f: <span className="flex flex-col items-center gap-1"><span>υ = <Sqrt><Frac n="GM" d="r" /></Sqrt></span><span>T = <Frac n="2πr" d="υ" /></span></span>, hint: "βάρος = κεντρομόλος" },
      { n: 15, title: "Kepler", f: <><Frac n="T₁²" d="r₁³" /> = <Frac n="T₂²" d="r₂³" /></>, hint: "ίδιος κεντρικός πλανήτης" },
      { n: 16, title: "Ενέργειες", f: <span className="flex flex-col items-center gap-1"><span>K = <Frac n="GMm" d="2r" /></span><span className="whitespace-nowrap">U = −2K · E = −K</span></span>, hint: "E < 0: δεμένος" },
      { n: 17, title: "Αλλαγή τροχιάς", f: <span className="flex flex-col items-center gap-1"><span className="whitespace-nowrap">W = E₂ − E₁</span><span>E = −<Frac n="GMm" d="2r" /></span></span>, hint: "στην επιφάνεια E = U" },
      { n: 18, title: "Γεωστατικός", f: <>r = (<Frac n="GM·T²" d="4π²" />)<sup>1/3</sup></>, hint: "T = 86.400 s · h ≈ 36.000 km" },
    ],
  },
];

/** «g_Π» → g με δείκτη Π (ένα γράμμα δείκτη). */
function withSubs(node: string): ReactNode {
  if (!node.includes("_")) return node;
  const parts = node.split(/_(\S)/);
  return parts.map((p, i) => (i % 2 ? <sub key={i}>{p}</sub> : p));
}

const th = "border-b border-black/10 px-3 py-2 text-left font-semibold text-[#1c2433]";
const td = "border-b border-black/5 px-3 py-2 align-top";

export default function VarytikoPage() {
  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 py-5 text-[#2c2825] sm:px-8 sm:py-8">
      <BackToPoster posterId="typologio" />
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/mixalis" prefetch={false} className="text-sm font-semibold text-[#857261] hover:text-[#5f5045]">
              ← Τα μαθήματά μου
            </Link>
            <Link href="/mixalis/pedio" prefetch={false} className="text-sm font-semibold text-[#857261] hover:text-[#5f5045]">
              Ηλεκτρικό πεδίο →
            </Link>
          </div>
          <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-[#c9822f]">Φυσική Β΄ Λυκείου</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">Βαρυτικό πεδίο</h1>
          <p className="mt-4 max-w-3xl text-[15px] leading-7 text-[#5c534c] sm:text-base">
            Όλο το κεφάλαιο σε τρία βήματα. <b>1. Θεωρία με κίνηση:</b> 19 διαφάνειες που εξηγούν από την αρχή τι είναι το πεδίο, η ένταση, το δυναμικό, η
            διαφυγή και οι δορυφόροι. <b>2. Τυπολόγιο:</b> 18 περιπτώσεις σε κουτάκια. <b>3. Κάθε κουτάκι με κίνηση:</b> πάτα ένα κουτάκι και θα σε πάει στο
            κινούμενο σχέδιό του, με δεδομένα, βήματα, λύση και την παγίδα που πρέπει να προσέξεις. Σε κάθε ενότητα υπάρχει και ένα γρήγορο τεστ.
          </p>
        </header>

        <StudyBar lesson="varytiko" />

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

        <section id="typologio" className="scroll-mt-20 rounded-3xl border border-black/10 bg-white p-4 shadow-sm sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9822f]">Τυπολόγιο</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">18 περιπτώσεις βαρυτικού πεδίου</h2>
          <p className="mt-1 max-w-3xl text-[15px] leading-7 text-[#5c534c]">Πάτα ένα κουτάκι για να δεις την περίπτωση με κίνηση και λυμένο παράδειγμα.</p>
          <div className="mt-5 space-y-5">
            {POSTER.map((g) => (
              <div key={g.title}>
                <p className="mb-2 text-sm font-bold" style={{ color: g.color }}>
                  {g.title}
                </p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                  {g.cells.map((c) => (
                    <a
                      key={c.n}
                      id={`t${c.n}`}
                      href={`#k${c.n}`}
                      className="group flex min-h-[150px] flex-col rounded-2xl border-2 p-3 transition hover:-translate-y-0.5 hover:shadow-md"
                      style={{ borderColor: g.color, backgroundColor: g.bg }}
                    >
                      <span className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white" style={{ background: g.color }}>
                          {c.n}
                        </span>
                        <span className="text-sm font-semibold text-[#1c2433]">{withSubs(c.title)}</span>
                      </span>
                      <span className="my-3 flex flex-1 items-center justify-center text-center font-serif text-lg text-[#1c2433]">
                        {c.f}
                      </span>
                      <span className="text-xs leading-5 text-[#5c534c]">{c.hint}</span>
                      <span className="mt-1 text-xs font-semibold group-hover:underline" style={{ color: g.color }}>
                        ▶ δες το με κίνηση
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5">
            <Note tone="info" title="Το κόλπο που σώζει τις ασκήσεις: G·M = g₀·R²">
              Πολλές ασκήσεις δεν δίνουν ούτε G ούτε M, δίνουν όμως g₀ = 10 m/s² και R = 6.400 km. Όπου δεις <b>GM</b>, βάλε <b>g₀R²</b>.
            </Note>
          </div>
        </section>

        <nav className="sticky top-2 z-10 rounded-2xl border border-black/10 bg-white/90 p-2 shadow-sm backdrop-blur" aria-label="Ενότητες">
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
          <p className="mt-2 text-[15px] leading-7 text-[#3d4452]">Πριν γράψεις τύπο, διάβασε τι σου ζητάει η εκφώνηση και βρες τη γραμμή της:</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-[15px] text-[#3d4452]">
              <thead>
                <tr>
                  <th className={th}>Η άσκηση ζητάει / λέει…</th>
                  <th className={th}>Εργαλείο</th>
                  <th className={th}>Κουτάκι</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Δύναμη ανάμεσα σε δύο σώματα", "F = GMm/r²", 1],
                  ["«Αν διπλασιαστεί η απόσταση…»", "Λόγος F'/F", 2],
                  ["Σημείο όπου η ολική ένταση είναι 0", "g₁ = g₂ (επαλληλία)", 3],
                  ["g σε άλλο ύψος ή βάθος, «πόσο θα ζυγίζει εκεί»", "Λόγος g/g₀", 4],
                  ["Σε άλλο πλανήτη", "Λόγος g_Π/g₀ με M και R", 6],
                  ["«Πόσο ψηλά θα φτάσει», ταχύτητα σε άλλο σημείο", "ΑΔΜΕ με U = −GMm/r (όχι mgh)", 10],
                  ["«Να διαφύγει», «να φτάσει στο άπειρο»", "ΑΔΜΕ με τελική ενέργεια 0", 12],
                  ["Ταχύτητα ή περίοδος δορυφόρου", "Βάρος = κεντρομόλος", 14],
                  ["Δύο δορυφόροι του ίδιου πλανήτη", "Kepler: T₁²/r₁³ = T₂²/r₂³", 15],
                  ["Ενέργεια για αλλαγή τροχιάς", "W = E₂ − E₁ με E = −GMm/2r", 17],
                  ["Δεν δίνονται G και M", "GM = g₀R²", 7],
                ].map(([a, b, n]) => (
                  <tr key={String(n) + a}>
                    <td className={td}>{a}</td>
                    <td className={td}>{withSubs(String(b))}</td>
                    <td className={td}>
                      <a href={`#k${n}`} className="font-semibold text-[#2f5d8a] hover:underline">
                        {n}
                      </a>
                    </td>
                  </tr>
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
      </div>
    </main>
  );
}
