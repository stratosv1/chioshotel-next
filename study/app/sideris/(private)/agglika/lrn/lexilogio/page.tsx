import Link from "next/link";
import { LRN_CLASS_NOTES, LRN_GLOSSARIES, LRN_TOPICS, type LrnTopic } from "@/lib/sideris/lrn";
import { getDeckReads, readsLabel } from "@/lib/sideris/deck-reads";
import { glossaryTestSlug } from "@/lib/sideris/lrn-glossary-tests";

type Reads = Record<string, number> | null;

function DeckList({ decks, reads = null, withTest = false }: { decks: LrnTopic[]; reads?: Reads; withTest?: boolean }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {decks.map((t) => (
        <li key={t.slug} className="flex flex-col">
          <Link
            href={`/sideris/agglika/lrn/lexilogio/${t.slug}`}
            prefetch={false}
            className="flex h-full flex-col rounded-2xl border border-black/10 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <span className="text-lg font-semibold">{t.title}</span>
            <span className="text-sm font-medium text-[#2f5d8a]">{t.greek}</span>
            <span className="mt-2 text-sm text-[#6f665f]">{t.summary}</span>
            <span className="mt-3 text-sm font-semibold text-[#24496d]">{t.words.length} flashcards →</span>
            {reads ? (
              <span className="mt-2 self-start rounded-full bg-[#f3efe8] px-3 py-1 text-sm font-semibold text-[#5f5045]">
                {readsLabel(reads[t.slug] ?? 0)}
              </span>
            ) : null}
          </Link>
          {withTest ? (
            <Link
              href={`/sideris/agglika/lrn/multiple-choice/${glossaryTestSlug(t.slug)}`}
              prefetch={false}
              className="mt-2 rounded-xl bg-[#2f5d8a] px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-[#24496d]"
            >
              Τεστ πολλαπλών επιλογών · 20 ερωτήσεις →
            </Link>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export default async function LrnVocabPage() {
  const reads = await getDeckReads();
  const count = (decks: LrnTopic[]) => decks.reduce((n, t) => n + t.words.length, 0);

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
            Μπροστά η αγγλική λέξη με προφορά, πίσω η μετάφραση και μια πρόταση που δείχνει πώς χρησιμοποιείται.
          </p>
        </header>

        <section id="michigan" className="mb-10 scroll-mt-6">
          <h2 className="text-2xl font-semibold tracking-tight">Λέξεις Michigan</h2>
          <p className="mt-1 mb-4 text-sm text-[#6f665f]">
            Οι λέξεις που έδωσε η καθηγήτρια στο μάθημα · {count(LRN_CLASS_NOTES)} λέξεις.
          </p>
          <DeckList decks={LRN_CLASS_NOTES} />
          <Link
            href="/sideris/agglika/lrn/multiple-choice/michigan-1-21"
            prefetch={false}
            className="mt-3 inline-block rounded-xl bg-[#2f5d8a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#24496d]"
          >
            Τεστ πολλαπλών επιλογών με αυτές τις λέξεις →
          </Link>
        </section>

        <section id="glossary" className="mb-10 scroll-mt-6">
          <h2 className="text-2xl font-semibold tracking-tight">Glossary των Practice Tests</h2>
          <p className="mt-1 mb-4 text-sm text-[#6f665f]">
            Οι λέξεις του βιβλίου για κάθε τεστ · {count(LRN_GLOSSARIES)} λέξεις. Μάθε τες πριν λύσεις το τεστ.
          </p>
          <DeckList decks={LRN_GLOSSARIES} reads={reads} withTest />
        </section>

        <section id="themata" className="scroll-mt-6">
          <h2 className="text-2xl font-semibold tracking-tight">Θέματα εξετάσεων</h2>
          <p className="mt-1 mb-4 text-sm text-[#6f665f]">
            {LRN_TOPICS.length} θέματα · {count(LRN_TOPICS)} λέξεις που πέφτουν συχνά στο B2.
          </p>
          <DeckList decks={LRN_TOPICS} />
        </section>
      </div>
    </main>
  );
}
