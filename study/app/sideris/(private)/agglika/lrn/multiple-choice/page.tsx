import Link from "next/link";
import { LRN_MC_TESTS, type McTest } from "@/lib/sideris/lrn-exercises";
import { LRN_GLOSSARY_TESTS } from "@/lib/sideris/lrn-glossary-tests";

function TestList({ tests }: { tests: McTest[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {tests.map((t) => (
        <li key={t.slug}>
          <Link
            href={`/sideris/agglika/lrn/multiple-choice/${t.slug}`}
            prefetch={false}
            className="flex h-full flex-col rounded-2xl border border-black/10 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <span className="text-lg font-semibold">{t.title}</span>
            <span className="text-sm font-medium text-[#2f5d8a]">{t.topic}</span>
            <span className="mt-2 text-sm text-[#6f665f]">{t.source}</span>
            <span className="mt-3 text-sm font-semibold text-[#24496d]">{t.questions.length} ερωτήσεις →</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function LrnMultipleChoicePage() {
  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 py-5 text-[#2c2825] sm:px-8 sm:py-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/sideris/agglika/lrn" prefetch={false} className="text-sm font-semibold text-[#5f5045] hover:underline">
          ← Προετοιμασία LRN
        </Link>
        <header className="mt-3 mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#857261]">LRN B2</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">Multiple Choice</h1>
          <p className="mt-2 text-sm text-[#6f665f] sm:text-base">
            Κάθε φορά που ανοίγεις ένα τεστ, οι ερωτήσεις και οι απαντήσεις αλλάζουν σειρά. Μόλις διαλέξεις απάντηση, βλέπεις αμέσως αν είναι σωστή ή λάθος και γιατί.
          </p>
        </header>
        <TestList tests={LRN_MC_TESTS} />

        <section id="glossary" className="mt-10 scroll-mt-6">
          <h2 className="text-2xl font-semibold tracking-tight">Λεξιλόγιο των Practice Tests</h2>
          <p className="mt-1 mb-4 text-sm text-[#6f665f]">Ένα τεστ 20 ερωτήσεων για κάθε glossary.</p>
          <TestList tests={LRN_GLOSSARY_TESTS} />
        </section>
      </div>
    </main>
  );
}
