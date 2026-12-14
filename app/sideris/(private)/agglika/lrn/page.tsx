import Link from "next/link";
import { LRN_TOPICS } from "@/lib/sideris/lrn";

export default function LrnPage() {
  const total = LRN_TOPICS.reduce((n, t) => n + t.words.length, 0);

  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 py-5 text-[#2c2825] sm:px-8 sm:py-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/sideris#agglika" prefetch={false} className="text-sm font-semibold text-[#5f5045] hover:underline">
          ← Αγγλικά
        </Link>
        <header className="mt-3 mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#857261]">Αγγλικά · LRN B2</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-5xl">Προετοιμασία LRN</h1>
          <p className="mt-2 max-w-2xl text-[#6f665f] sm:text-lg">
            Ό,τι χρειάζεσαι για το δίπλωμα B2, βήμα βήμα. Ξεκίνα από το λεξιλόγιο των θεμάτων που πέφτουν στις εξετάσεις.
          </p>
        </header>

        <section id="lexilogio" className="scroll-mt-6">
          <h2 className="text-2xl font-semibold tracking-tight">Λεξιλόγιο</h2>
          <p className="mt-1 mb-4 text-sm text-[#6f665f] sm:text-base">
            {LRN_TOPICS.length} θέματα · {total} λέξεις. Μπροστά η αγγλική λέξη με προφορά, πίσω η μετάφραση και μια πρόταση που δείχνει πώς χρησιμοποιείται.
          </p>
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
        </section>
      </div>
    </main>
  );
}
