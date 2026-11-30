import Link from "next/link";
import { notFound } from "next/navigation";
import { Kefalaio1Viologia } from "@/components/sideris/biology/Kefalaio1";
import { getBiologyChapter } from "@/lib/sideris/biology";

export default function ViologiaKefalaio1Page() {
  const chapter = getBiologyChapter("kefalaio-1");
  if (!chapter) notFound();

  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 py-5 text-[#2c2825] sm:px-8 sm:py-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/sideris/viologia" prefetch={false} className="text-sm font-semibold text-[#5f5045] hover:underline">
          ← Βιολογία · Κεφάλαια
        </Link>

        <header className="mt-3 mb-4 overflow-hidden rounded-3xl border border-black/10 bg-white shadow-sm">
          <div className="h-1.5 bg-[#2f7d4f]" />
          <div className="p-6 sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#857261]">Βιολογία · Κεφάλαιο {chapter.number} · σελ. 18–25</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{chapter.title}</h1>
            <p className="mt-3 text-sm leading-6 text-[#6b625b] sm:text-base">
              Διάβασε τις 4 ενότητες, πάτα πάνω στα κύτταρα, κάνε τα τεστάκια και την εξάσκηση και στο τέλος γράψε τα δύο διαγωνίσματα. Καλή
              επιτυχία στο τεστ! 🍀
            </p>
          </div>
        </header>

        <nav
          aria-label="Ενότητες"
          className="sticky top-0 z-10 -mx-4 mb-8 flex gap-2 overflow-x-auto bg-[#f3efe8]/95 px-4 py-3 backdrop-blur sm:mx-0 sm:flex-wrap sm:rounded-2xl sm:px-0"
        >
          {chapter.sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="shrink-0 rounded-full border border-black/10 bg-white px-3 py-1.5 text-sm font-semibold text-[#2f7d4f] shadow-sm transition hover:bg-[#eaf5ec]"
            >
              {s.code} {s.title}
            </a>
          ))}
        </nav>

        <Kefalaio1Viologia />

        <p className="mt-12 text-center text-sm text-[#857a70]">
          <a href="#" className="font-semibold hover:underline">
            ↑ Πάνω
          </a>
        </p>
      </div>
    </main>
  );
}
