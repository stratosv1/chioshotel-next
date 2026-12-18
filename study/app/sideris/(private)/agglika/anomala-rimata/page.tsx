import Link from "next/link";
import { IrregularVerbTrainer, VerbCheatSheet } from "@/components/sideris/vocab/IrregularVerbTrainer";

export default function IrregularVerbsPage() {
  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 py-5 text-[#2c2825] sm:px-8 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <Link href="/sideris#agglika" prefetch={false} className="text-sm font-semibold text-[#5f5045] hover:underline">
          ← Αγγλικά
        </Link>
        <header className="mt-3 mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#857261]">Αγγλικά · Verb Quest</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-5xl">Ανώμαλα ρήματα</h1>
          <p className="mt-2 max-w-2xl text-[#6f665f] sm:text-lg">
            100 ρήματα σε 10 αποστολές. Ζέσταμα με επιλογές, μετά γράφεις τους τύπους μόνος σου και κερδίζεις αστέρι.
          </p>
        </header>
        <IrregularVerbTrainer />
        <VerbCheatSheet />
      </div>
    </main>
  );
}
