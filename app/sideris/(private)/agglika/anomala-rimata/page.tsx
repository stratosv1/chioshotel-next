import Link from "next/link";
import { IrregularVerbTrainer } from "@/components/sideris/vocab/IrregularVerbTrainer";

export default function IrregularVerbsPage() {
  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 py-6 text-[#2c2825] sm:px-8 sm:py-10">
      <div className="mx-auto max-w-4xl space-y-5">
        <Link href="/sideris#agglika" className="inline-block font-semibold text-[#24496d] underline">
          ← Αγγλικά
        </Link>
        <header className="rounded-3xl bg-[#24496d] p-6 text-white sm:p-8">
          <h1 className="text-3xl font-semibold sm:text-4xl">Ανώμαλα ρήματα</h1>
          <p className="mt-3">Δούλεψε 10 ρήματα τη φορά. Δες την καρτέλα, πες τους τύπους δυνατά και μετά γράψε τους από μνήμης.</p>
        </header>
        <details className="rounded-2xl bg-white p-5">
          <summary className="cursor-pointer font-semibold">Πότε χρησιμοποιώ κάθε τύπο;</summary>
          <ul className="mt-3 space-y-2">
            <li><strong>Base form</strong> · Ο βασικός τύπος. <span lang="en">I <strong>write</strong> every day.</span></li>
            <li><strong>Past Simple</strong> · Για κάτι που έγινε στο παρελθόν. <span lang="en">I <strong>wrote</strong> an email yesterday.</span></li>
            <li><strong>Past Participle</strong> · Το χρησιμοποιώ, για παράδειγμα, μετά από <span lang="en">have / has</span>. <span lang="en">I have <strong>written</strong> three emails today.</span></li>
          </ul>
        </details>
        <IrregularVerbTrainer />
      </div>
    </main>
  );
}
