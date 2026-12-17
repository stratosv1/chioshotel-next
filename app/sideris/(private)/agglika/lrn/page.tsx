import Link from "next/link";
import { LRN_MC_TESTS } from "@/lib/sideris/lrn-exercises";
import { LRN_GLOSSARIES, LRN_TOPICS } from "@/lib/sideris/lrn";

export default function LrnPage() {
  const decks = [...LRN_GLOSSARIES, ...LRN_TOPICS];
  const words = decks.reduce((n, t) => n + t.words.length, 0);
  const questions = LRN_MC_TESTS.reduce((n, t) => n + t.questions.length, 0);
  const sections = [
    {
      href: "/sideris/agglika/lrn/exetasi",
      badge: "B2",
      title: "Η εξέταση",
      text: "Τα 4 μέρη, πόσες ερωτήσεις έχει το καθένα, πώς βαθμολογείται και τι χρειάζεσαι για να περάσεις. Με Writing και Speaking για εξάσκηση.",
      count: "Επίσημη ύλη LRN · 80 μονάδες",
    },
    {
      href: "/sideris/agglika/lrn/lexilogio",
      badge: "Aa",
      title: "Λεξιλόγιο",
      text: "Flashcards με το glossary κάθε τεστ και λέξεις ανά θέμα: άκουσε τη λέξη, δες τη μετάφραση και μια πρόταση που δείχνει πώς χρησιμοποιείται.",
      count: `${decks.length} ενότητες · ${words} λέξεις`,
    },
    {
      href: "/sideris/agglika/lrn/multiple-choice",
      badge: "ABC",
      title: "Multiple Choice",
      text: "Τα τεστ του βιβλίου, σε νέα σειρά κάθε φορά. Στον έλεγχο εξηγεί γιατί η σωστή απάντηση είναι σωστή και γιατί η δική σου όχι.",
      count: `${LRN_MC_TESTS.length} τεστ · ${questions} ερωτήσεις`,
    },
  ];

  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 py-5 text-[#2c2825] sm:px-8 sm:py-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/sideris#agglika" prefetch={false} className="text-sm font-semibold text-[#5f5045] hover:underline">
          ← Αγγλικά
        </Link>
        <header className="mt-3 mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#857261]">Αγγλικά · LRN B2</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-5xl">Προετοιμασία LRN</h1>
          <p className="mt-2 max-w-2xl text-[#6f665f] sm:text-lg">Ό,τι χρειάζεσαι για το δίπλωμα B2, βήμα βήμα. Διάλεξε τι θα κάνεις σήμερα.</p>
        </header>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((s) => (
            <li key={s.href}>
              <Link
                href={s.href}
                prefetch={false}
                className="flex h-full flex-col rounded-3xl border border-black/10 bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#2f5d8a] text-sm font-bold text-white">{s.badge}</span>
                <span className="mt-4 text-2xl font-semibold tracking-tight">{s.title}</span>
                <span className="mt-2 text-sm leading-6 text-[#6f665f] sm:text-base">{s.text}</span>
                <span className="mt-auto pt-4 text-sm font-semibold text-[#24496d]">{s.count} →</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
