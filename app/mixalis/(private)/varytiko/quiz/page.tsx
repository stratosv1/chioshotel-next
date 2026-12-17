import type { Metadata } from "next";
import Link from "next/link";
import { QuizBankClient } from "@/components/mixalis/varytiko/quiz/QuizBankClient";

export const metadata: Metadata = {
  title: { absolute: "Quiz Θέματος 2 · Βαρυτικό πεδίο · Physics Workspace" },
  description: "40 ερωτήσεις Θέματος 2 σε μορφή Τράπεζας Θεμάτων για όλη την ύλη του βαρυτικού πεδίου: εύκολες, μέτριες και δύσκολες, με λύση βήμα βήμα.",
  robots: { index: false, follow: false },
};

export default function VarytikoQuizPage() {
  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 py-5 text-[#2c2825] sm:px-8 sm:py-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/mixalis" prefetch={false} className="text-sm font-semibold text-[#857261] hover:text-[#5f5045]">
              ← Τα μαθήματά μου
            </Link>
            <Link href="/mixalis/varytiko#vivlio" prefetch={false} className="text-sm font-semibold text-[#857261] hover:text-[#5f5045]">
              Η θεωρία του βιβλίου →
            </Link>
            <Link href="/mixalis/varytiko/thema2" prefetch={false} className="text-sm font-semibold text-[#857261] hover:text-[#5f5045]">
              Προπόνηση με νέους αριθμούς →
            </Link>
          </div>
          <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-[#c9822f]">Φυσική Β΄ Λυκείου · μορφή Τράπεζας Θεμάτων</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">Quiz Θέματος 2 · Βαρυτικό πεδίο</h1>
          <p className="mt-4 text-[16px] leading-7 text-[#5c534c]">
            40 ερωτήσεις από όλη την ύλη, σε τρία επίπεδα. Διάλεξε τη σωστή απάντηση και πάτα «Έλεγχος». Μετά άνοιξε το «Δείξε τη λύση»: εκεί είναι η αιτιολόγηση, όπως τη γράφεις στο γραπτό.
          </p>
        </header>

        <QuizBankClient />
      </div>
    </main>
  );
}
