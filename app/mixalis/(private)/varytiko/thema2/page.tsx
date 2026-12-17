import type { Metadata } from "next";
import Link from "next/link";
import { Thema2GymClient } from "@/components/mixalis/varytiko/thema2/Thema2Client";

export const metadata: Metadata = {
  title: { absolute: "Θέμα 2 · Βαρυτικό πεδίο · Προπόνηση · Physics Workspace" },
  description: "Ασκήσεις Θέματος 2 στο βαρυτικό πεδίο: διάλεξε τη σωστή απάντηση και δες τη λύση εξηγημένη βήμα βήμα.",
  robots: { index: false, follow: false },
};

export default function VarytikoThema2Page() {
  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 py-5 text-[#2c2825] sm:px-8 sm:py-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/mixalis" prefetch={false} className="text-sm font-semibold text-[#857261] hover:text-[#5f5045]">
              ← Τα μαθήματά μου
            </Link>
            <Link href="/mixalis/varytiko" prefetch={false} className="text-sm font-semibold text-[#857261] hover:text-[#5f5045]">
              Βαρυτικό πεδίο: θεωρία και τυπολόγιο →
            </Link>
            <Link href="/mixalis/varytiko/quiz" prefetch={false} className="text-sm font-semibold text-[#c9822f] hover:text-[#a96a20]">
              Quiz Θέματος 2 · 40 ερωτήσεις →
            </Link>
          </div>
          <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-[#c9822f]">Φυσική Β΄ Λυκείου · Τράπεζα Θεμάτων</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">Θέμα 2 · Βαρυτικό πεδίο</h1>
          <p className="mt-4 max-w-3xl text-[16px] leading-7 text-[#5c534c]">
            Διάλεξε τη σωστή απάντηση και πάτα «Έλεγχος». Όποτε θέλεις, το «Δείξε τη λύση» σου εξηγεί τη λύση βήμα βήμα.
          </p>
        </header>

        <Thema2GymClient />
      </div>
    </main>
  );
}
