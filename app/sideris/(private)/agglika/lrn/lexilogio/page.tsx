import Link from "next/link";
import { LRN_TOPICS } from "@/lib/sideris/lrn";

export default function LrnVocabPage() {
  const total = LRN_TOPICS.reduce((n, t) => n + t.words.length, 0);

  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 py-5 text-[#2c2825] sm:px-8 sm:py-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/sideris/agglika/lrn" prefetch={false} className="text-sm font-semibold text-[#5f5045] hover:underline">
          ← Προετοιμασία LRN
        </Link>
        <header className="mt-3 mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#857261]">LRN B2</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">Λεξιλόγιο</h1>
          <p className="mt-2 text-sm text-[#6f665f] sm:text-base">
            {LRN_TOPICS.length} θέματα · {total} λέξεις. Μπροστά η αγγλική λέξη με προφορά, πίσω η μετάφραση και μια πρόταση που δείχνει πώς χρησιμοποιείται.
          </p>
        </header>
        <ul className="grid gap-3 sm:grid-cols-2">
          {LRN_TOPICS.map((t) => (
            <li key={t.slug}>
              <Link
                href={`/sideris/agglika/lrn/lexilogio/${t.slug}`}
                prefetch={false}
                className="flex h-full flex-col rounded-2xl border border-black/10 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <span className="text-lg font-semibold">{t.title}</span>
                <span className="text-sm font-medium text-[#2f5d8a]">{t.greek}</span>
                <span className="mt-2 text-sm text-[#6f665f]">{t.summary}</span>
                <span className="mt-3 text-sm font-semibold text-[#24496d]">{t.words.length} flashcards →</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
