import Link from "next/link";
import { IrregularVerbTrainer } from "@/components/sideris/vocab/IrregularVerbTrainer";
import { IRREGULAR_VERBS } from "@/lib/sideris/irregular-verbs";

export default function IrregularVerbsPage() {
  return (
    <main className="min-h-screen bg-[#0b1326] px-4 py-6 text-[#eff5ff] sm:px-8 sm:py-10">
      <div className="mx-auto max-w-4xl space-y-5">
        <Link href="/sideris#agglika" className="inline-block font-bold text-[#94fff3] underline">
          ← Αγγλικά
        </Link>
        <header className="overflow-hidden rounded-3xl border border-[#4c5f94] bg-[radial-gradient(ellipse_at_top_right,#573c88,#202e58_48%,#151f38_80%)] p-6 sm:p-9">
          <p className="font-bold text-[#94fff3]">Ανώμαλα ρήματα</p>
          <h1 lang="en" className="mt-1 text-5xl font-black tracking-tight sm:text-7xl">Verb Quest <span aria-hidden="true" className="text-[#ffd77a]">✦</span></h1>
          <p className="mt-4 max-w-lg text-[#e1e9fa]">Διάλεξε αποστολή, κάνε ζέσταμα και κέρδισε το αστέρι γράφοντας σωστά και τους δύο τύπους κάθε ρήματος.</p>
        </header>
        <IrregularVerbTrainer />
        <details className="rounded-2xl border border-[#354568] bg-[#141f38] p-5">
          <summary className="cursor-pointer font-bold">Σκονάκι · οι τρεις τύποι και όλα τα ρήματα</summary>
          <ul className="mt-3 space-y-2 text-[#e1e9fa]">
            <li><strong>Base form</strong> · <span lang="en">I <strong>write</strong> every day.</span></li>
            <li><strong>Past Simple</strong> · <span lang="en">Yesterday I <strong>wrote</strong> an email.</span></li>
            <li><strong>Past Participle</strong> · <span lang="en">I have <strong>written</strong> three emails today.</span></li>
          </ul>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-[#263758]"><tr>
                {["Base form", "Σημασία", "Past Simple", "Past Participle"].map((label) => <th key={label} scope="col" className="p-2">{label}</th>)}
              </tr></thead>
              <tbody>
                {IRREGULAR_VERBS.map((verb) => (
                  <tr key={verb.base} className="border-b border-[#354568]">
                    <th scope="row" lang="en" className="p-2">{verb.base}</th>
                    <td className="p-2">{verb.meaning}</td>
                    <td lang="en" className="p-2">{verb.past}</td>
                    <td lang="en" className="p-2">{verb.participle}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </main>
  );
}
