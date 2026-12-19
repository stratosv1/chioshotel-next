import type { Metadata } from "next";
import Link from "next/link";
import { StudyBar } from "@/components/mixalis/study/StudyBar";
import { StudyMark } from "@/components/mixalis/study/StudyMark";
import { PyknotisQuiz, PyknotisTheory } from "@/components/mixalis/pyknotis-embeds";

export const metadata: Metadata = {
  title: { absolute: "Πυκνωτές · Θεωρία και quiz · Physics Workspace" },
  description: "Πυκνωτές, Φυσική Γενικής Παιδείας Β΄ Λυκείου: η θεωρία με κινούμενα σχέδια και quiz με τις ερωτήσεις θεωρίας του Σαββάλα και του Καρατζίκου.",
  robots: { index: false, follow: false },
};

export default function PyknotisPage() {
  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 py-5 text-[#2c2825] sm:px-8 sm:py-8">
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
          <p className="mt-5 text-sm font-semibold text-[#c9822f]">Φυσική Γενικής Παιδείας Β΄ Λυκείου</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">Πυκνωτές</h1>
          <p className="mt-4 max-w-3xl text-[15px] leading-7 text-[#5c534c] sm:text-base">
            Πρώτα η θεωρία, μία ιδέα σε κάθε διαφάνεια, με μια ερώτηση εκεί που τη χρειάζεσαι. Μετά το quiz: μία ερώτηση τη φορά, και αν κάνεις λάθος βλέπεις αμέσως το σωστό και το γιατί.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">
            <a href="#theoria" className="rounded-full bg-[#2c2825] px-4 py-2 text-white hover:bg-black">1. Θεωρία</a>
            <a href="#quiz" className="rounded-full border border-black/10 bg-white px-4 py-2 hover:bg-[#f3efe8]">2. Quiz</a>
          </div>
        </header>

        <StudyBar lesson="pyknotis" />

        <section id="theoria" data-study-lesson="pyknotis" data-study-id="theoria" className="scroll-mt-4 rounded-3xl border border-black/10 bg-white p-3 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-end justify-between gap-3 px-2 pb-3 pt-1 sm:px-1">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">1. Η θεωρία με κίνηση</h2>
              <p className="mt-1 max-w-3xl text-[15px] leading-7 text-[#5c534c]">
                24 διαφάνειες από το σχολικό βιβλίο, τον Σαββάλα και τον Καρατζίκο. Μπορείς να σταματήσεις όπου θέλεις: θα ανοίξει στην ίδια διαφάνεια.
              </p>
            </div>
            <a href="/mixalis/pyknotis-intro.html" target="_blank" rel="noopener" className="shrink-0 rounded-full border border-black/10 bg-white px-4 py-1.5 text-sm font-semibold hover:bg-[#f3efe8]">
              Σε πλήρη οθόνη ↗
            </a>
          </div>
          <PyknotisTheory />
          <StudyMark lesson="pyknotis" id="theoria" title="Πυκνωτές: θεωρία" path="/mixalis/pyknotis" className="mt-4 px-2 sm:px-1" />
        </section>

        <section id="quiz" data-study-lesson="pyknotis" data-study-id="quiz" className="scroll-mt-4 rounded-3xl border border-black/10 bg-white p-3 shadow-sm sm:p-5">
          <div className="px-2 pb-3 pt-1 sm:px-1">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">2. Quiz θεωρίας</h2>
            <p className="mt-1 max-w-3xl text-[15px] leading-7 text-[#5c534c]">
              Όλες οι ερωτήσεις θεωρίας του Σαββάλα (8.9–8.32) και του Καρατζίκου (9.5–9.47), μαζί με όσες απάντησες ήδη στη θεωρία. Διάλεξε ενότητα ή ξεκίνα από την αρχή.
            </p>
          </div>
          <PyknotisQuiz />
          <StudyMark lesson="pyknotis" id="quiz" title="Πυκνωτές: quiz θεωρίας" path="/mixalis/pyknotis" className="mt-4 px-2 sm:px-1" />
        </section>

        <p className="px-2 text-sm leading-6 text-[#5c534c]">
          Σύμβολα: στον Σαββάλα και στον Καρατζίκο το εμβαδόν είναι A και η απόσταση d. Στο σχολικό βιβλίο γράφονται S και ℓ.
        </p>
      </div>
    </main>
  );
}
