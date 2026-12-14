import Link from "next/link";
import { MATH_CHAPTERS } from "@/lib/sideris/math";
import { PHYSICS_CHAPTERS } from "@/lib/sideris/physics";
import { BIOLOGY_CHAPTERS } from "@/lib/sideris/biology";

type SubLink = { label: string; href: string };
type Lesson = {
  title: string;
  subtitle: string;
  href: string;
  links: SubLink[];
  pdf?: string;
};
type Subject = {
  key: string;
  name: string;
  badge: string;
  accent: string; // tailwind classes for the accent bar / badge
  soft: string;
  lessons: Lesson[];
};

// Add a lesson here when its page exists under app/sideris/(private)/<slug>.
const SUBJECTS: Subject[] = [
  {
    key: "mathimatika",
    name: "Μαθηματικά",
    badge: "∑",
    accent: "bg-[#3d6b3a] text-white",
    soft: "bg-[#e3eee0] text-[#2c5229]",
    lessons: MATH_CHAPTERS.map((c) => ({
      title: `Κεφάλαιο ${c.number}: ${c.title}`,
      subtitle: c.summary,
      href: `/sideris/mathimatika/${c.slug}`,
      links: c.sections.map((s) => ({ label: `${s.code} ${s.title}`, href: `/sideris/mathimatika/${c.slug}#${s.id}` })),
    })),
  },
  {
    key: "fysiki",
    name: "Φυσική",
    badge: "⚛",
    accent: "bg-[#6b3fa0] text-white",
    soft: "bg-[#f1eafa] text-[#55307f]",
    lessons: PHYSICS_CHAPTERS.map((c) => ({
      title: `Κεφάλαιο ${c.number}: ${c.title}`,
      subtitle: c.summary,
      href: `/sideris/fysiki/${c.slug}`,
      links: c.sections.map((s) => ({ label: s.title, href: `/sideris/fysiki/${c.slug}#${s.id}` })),
    })),
  },
  {
    key: "viologia",
    name: "Βιολογία",
    badge: "🌿",
    accent: "bg-[#2f7d4f] text-white",
    soft: "bg-[#e5f3e8] text-[#1f5a37]",
    lessons: BIOLOGY_CHAPTERS.map((c) => ({
      title: `Κεφάλαιο ${c.number}: ${c.title}`,
      subtitle: c.summary,
      href: `/sideris/viologia/${c.slug}`,
      links: c.sections.map((s) => ({ label: s.title, href: `/sideris/viologia/${c.slug}#${s.id}` })),
    })),
  },
  {
    key: "istoria",
    name: "Ιστορία",
    badge: "🏛",
    accent: "bg-[#1d2a44] text-white",
    soft: "bg-[#e6e9f1] text-[#1d2a44]",
    lessons: [
      {
        title: "Κυκλαδικός, Μινωικός, Μυκηναϊκός πολιτισμός",
        subtitle:
          "Κεφ. 3–5 (σελ. 21–36): ύλη με κρυμμένες λέξεις, σύγκριση των τριών πολιτισμών, ερωτήσεις καθηγήτριας, πηγές, εξάσκηση, παγίδες και διαγώνισμα /20.",
        href: "/sideris/istoria",
        links: [
          { label: "Ύλη", href: "/sideris/istoria#yli" },
          { label: "Σύγκριση", href: "/sideris/istoria#sygkrisi" },
          { label: "Πηγές", href: "/sideris/istoria#piges" },
          { label: "Εξάσκηση", href: "/sideris/istoria#exaskisi" },
          { label: "Διαγώνισμα", href: "/sideris/istoria#diagonisma" },
        ],
      },
    ],
  },
  {
    key: "oikiaki",
    name: "Οικιακή Οικονομία",
    badge: "🍎",
    accent: "bg-[#b5562a] text-white",
    soft: "bg-[#fdf0e8] text-[#86391a]",
    lessons: [
      {
        title: "Κεφάλαιο 3: Διατροφή",
        subtitle:
          "Τρόφιμο, θρεπτικά συστατικά και θερμίδες, αναιμία και οστεοπόρωση, οι 5 ομάδες τροφίμων, γάλα, φρούτα και φυτικές ίνες. Με παιχνίδια, κάρτες και διαγώνισμα σε 4 θέματα.",
        href: "/sideris/oikiaki",
        links: [
          { label: "Θρεπτικά συστατικά", href: "/sideris/oikiaki#oik-3" },
          { label: "5 ομάδες", href: "/sideris/oikiaki#oik-4" },
          { label: "Φρούτα – χορταρικά", href: "/sideris/oikiaki#oik-6" },
          { label: "Κάρτες", href: "/sideris/oikiaki#oik-kartes" },
          { label: "Διαγώνισμα", href: "/sideris/oikiaki#oik-test" },
        ],
      },
    ],
  },
  {
    key: "agglika",
    name: "Αγγλικά",
    badge: "EN",
    accent: "bg-[#2f5d8a] text-white",
    soft: "bg-[#e6eef6] text-[#24496d]",
    lessons: [
      {
        title: "Λέξεις",
        subtitle: "Οι λέξεις κάθε κεφαλαίου από φωτογραφία, flashcards με προφορά και επαναληπτικό κάθε 5 κεφάλαια.",
        href: "/sideris/agglika/lexeis",
        links: [],
      },
      {
        title: "Προετοιμασία LRN B2",
        subtitle: "Λεξιλόγιο με flashcards ανά θέμα των εξετάσεων και τα multiple choice του βιβλίου με εξήγηση σε κάθε λάθος.",
        href: "/sideris/agglika/lrn",
        links: [
          { label: "Λεξιλόγιο", href: "/sideris/agglika/lrn/lexilogio" },
          { label: "Multiple Choice", href: "/sideris/agglika/lrn/multiple-choice" },
        ],
      },
      {
        title: "Verb Quest · Ανώμαλα ρήματα",
        subtitle: "10 διαστημικές αποστολές με 100 ρήματα, γραπτά boss και αστέρια.",
        href: "/sideris/agglika/anomala-rimata",
        links: [],
      },
    ],
  },
  {
    key: "germanika",
    name: "Γερμανικά",
    badge: "DE",
    accent: "bg-[#b5562a] text-white",
    soft: "bg-[#f8e9e0] text-[#86391a]",
    lessons: [
      {
        title: "Wörter · Λέξεις",
        subtitle: "Οι λέξεις κάθε Lektion από φωτογραφία, flashcards με προφορά και επαναληπτικό κάθε 5 κεφάλαια.",
        href: "/sideris/germanika/lexeis",
        links: [],
      },
      {
        title: "ÖSD KID A1 · Lesen & Sprechen",
        subtitle: "3 ασκήσεις αντιστοίχισης, 4 τεστ συμπλήρωσης λέξεων, 32 ερωτήσεις προφορικών και εκτύπωση χωρίς λύσεις.",
        href: "/sideris/germanika/kid-a1",
        links: [
          { label: "Die neue Mode", href: "/sideris/germanika/kid-a1#die-neue-mode" },
          { label: "Der Elefant", href: "/sideris/germanika/kid-a1#der-elefant" },
          { label: "Ein kurzer Flug", href: "/sideris/germanika/kid-a1#kurzer-flug" },
          { label: "Die Goggis", href: "/sideris/germanika/kid-a1#lesen-1" },
          { label: "Pinocchio", href: "/sideris/germanika/kid-a1#lesen-2" },
          { label: "Oldtimer", href: "/sideris/germanika/kid-a1#lesen-3" },
          { label: "Asterix und Obelix", href: "/sideris/germanika/kid-a1#lesen-4" },
          { label: "Προφορικά", href: "/sideris/germanika/kid-a1#sprechen" },
        ],
      },
    ],
  },
];

export default function SiderisDashboardPage() {
  const lessonCount = SUBJECTS.reduce((n, s) => n + s.lessons.length, 0);

  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 py-5 text-[#2c2825] sm:px-8 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6 flex flex-col gap-5 rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#857261]">Α΄ Γυμνασίου</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Τα μαθήματα του Σιδέρη</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6b625b] sm:text-base">
              {lessonCount > 0
                ? `${lessonCount} μαθήματα σε ${SUBJECTS.length} αντικείμενα. Πάτησε ένα μάθημα για να το ανοίξεις ή μια ενότητα για να πας κατευθείαν εκεί.`
                : "Εδώ θα μπαίνουν τα μαθήματά σου, με θεωρία, λεξιλόγιο, γραμματική και ασκήσεις."}
            </p>
          </div>
          <form action="/sideris/auth/logout" method="post">
            <button type="submit" className="rounded-xl border border-black/15 bg-white px-4 py-2.5 text-sm font-medium transition hover:bg-[#f7f4ef]">
              Αποσύνδεση
            </button>
          </form>
        </header>

        {SUBJECTS.length === 0 ? (
          <section className="rounded-3xl border border-dashed border-black/15 bg-white/70 p-8 text-center shadow-sm">
            <h2 className="text-xl font-semibold tracking-tight">Δεν υπάρχουν ακόμη μαθήματα</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[#6f665f]">
              Τα πρώτα μαθήματα θα εμφανιστούν σύντομα εδώ, χωρισμένα ανά αντικείμενο.
            </p>
          </section>
        ) : (
          <>
            <nav aria-label="Αντικείμενα" className="mb-8 flex flex-wrap gap-2">
              {SUBJECTS.map((s) => (
                <a key={s.key} href={`#${s.key}`} className={`rounded-full px-4 py-2 text-sm font-semibold ${s.soft}`}>
                  {s.name}
                </a>
              ))}
            </nav>

            <div className="space-y-10">
              {SUBJECTS.map((s) => (
                <section key={s.key} id={s.key} className="scroll-mt-6">
                  <div className="mb-4 flex items-center gap-3">
                    <span className={`grid h-10 w-10 place-items-center rounded-xl text-lg font-bold ${s.accent}`}>{s.badge}</span>
                    <h2 className="text-2xl font-semibold tracking-tight">{s.name}</h2>
                  </div>

                  {s.lessons.length === 0 ? (
                    <p className="rounded-3xl border border-dashed border-black/15 bg-white/70 p-6 text-sm leading-6 text-[#6f665f]">
                      Τα μαθήματα για {s.name} θα εμφανιστούν σύντομα εδώ.
                    </p>
                  ) : (
                  <div className="grid gap-5 md:grid-cols-2">
                    {s.lessons.map((lesson) => (
                      <article key={lesson.href} className="flex flex-col overflow-hidden rounded-3xl border border-black/10 bg-white shadow-sm">
                        <div className={`h-1.5 ${s.accent}`} />
                        <div className="flex flex-1 flex-col gap-4 p-6">
                          <div>
                            <Link href={lesson.href} prefetch={false} className="group inline-flex items-baseline gap-2">
                              <h3 className="text-xl font-semibold tracking-tight group-hover:underline sm:text-2xl">{lesson.title}</h3>
                            </Link>
                            <p className="mt-2 text-sm leading-6 text-[#6f665f] sm:text-base">{lesson.subtitle}</p>
                          </div>

                          {lesson.links.length > 0 && (
                            <ul className="flex flex-wrap gap-2">
                              {lesson.links.map((link) => (
                                <li key={link.href}>
                                  <Link
                                    href={link.href}
                                    prefetch={false}
                                    className="inline-block rounded-full border border-black/10 bg-[#f7f4ef] px-3 py-1.5 text-sm font-medium text-[#4d4138] transition hover:bg-[#ece4da]"
                                  >
                                    {link.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          )}

                          <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-black/10 pt-4">
                            <Link
                              href={lesson.href}
                              prefetch={false}
                              className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition hover:opacity-90 ${s.accent}`}
                            >
                              Άνοιγμα μαθήματος →
                            </Link>
                            {lesson.pdf && (
                              <a href={lesson.pdf} target="_blank" rel="noopener" className="text-sm font-semibold text-[#5f5045] underline-offset-4 hover:underline">
                                Τυπολόγιο A4 (PDF)
                              </a>
                            )}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                  )}
                </section>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
