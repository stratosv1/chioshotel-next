import Link from "next/link";
import { notFound } from "next/navigation";
import { Flashcards } from "@/components/sideris/vocab/Flashcards";
import { getDeckReads, readsLabel } from "@/lib/sideris/deck-reads";
import { getLrnTopic, LRN_GLOSSARIES } from "@/lib/sideris/lrn";
import { glossaryTestSlug } from "@/lib/sideris/lrn-glossary-tests";

export default async function LrnVocabTopicPage({ params }: { params: Promise<{ topic: string }> }) {
  const { topic: slug } = await params;
  const topic = getLrnTopic(slug);
  if (!topic) notFound();
  const isGlossary = LRN_GLOSSARIES.some((g) => g.slug === topic.slug);
  const reads = isGlossary ? await getDeckReads() : null;

  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 py-5 text-[#2c2825] sm:px-8 sm:py-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/sideris/agglika/lrn/lexilogio" prefetch={false} className="text-sm font-semibold text-[#5f5045] hover:underline">
          ← Προετοιμασία LRN · Λεξιλόγιο
        </Link>
        <header className="mt-3 mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#857261]">LRN B2 · Λεξιλόγιο</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{topic.title}</h1>
          <p className="mt-1 text-sm text-[#857a70]">
            {topic.greek} · {topic.words.length} λέξεις
            {reads ? ` · ${readsLabel(reads[topic.slug] ?? 0)}` : ""}
          </p>
          {isGlossary ? (
            <Link
              href={`/sideris/agglika/lrn/multiple-choice/${glossaryTestSlug(topic.slug)}`}
              prefetch={false}
              className="mt-3 inline-block rounded-xl bg-[#2f5d8a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#24496d]"
            >
              Τεστ πολλαπλών επιλογών · 20 ερωτήσεις →
            </Link>
          ) : null}
        </header>

        <Flashcards
          words={topic.words}
          storageKey={`sideris:lrn:vocab:${topic.slug}`}
          speechLang="en-GB"
          termLabel="English"
          readsSlug={isGlossary ? topic.slug : undefined}
          accent="bg-[#2f5d8a] text-white"
        />
      </div>
    </main>
  );
}
