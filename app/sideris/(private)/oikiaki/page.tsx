import Link from "next/link";
import { DiatrofiLesson } from "@/components/sideris/oikiaki/Diatrofi";

// Οικιακή Οικονομία Α΄ Γυμνασίου · Κεφάλαιο 3: Διατροφή (από τις φωτογραφίες του βιβλίου του Σιδέρη).
const SECTIONS = [
  { id: "oik-plano", code: "📋", title: "Πλάνο" },
  { id: "oik-1", code: "1", title: "Τρόφιμο" },
  { id: "oik-2", code: "2", title: "Ελλείψεις" },
  { id: "oik-3", code: "3", title: "Θρεπτικά συστατικά" },
  { id: "oik-4", code: "4", title: "5 ομάδες" },
  { id: "oik-5", code: "5", title: "Γάλα – ασβέστιο" },
  { id: "oik-6", code: "6", title: "Φρούτα – χορταρικά" },
  { id: "oik-7", code: "7", title: "Φυτικές ίνες" },
  { id: "oik-kartes", code: "🃏", title: "Κάρτες" },
  { id: "oik-test", code: "🏁", title: "Διαγώνισμα" },
];

export default function OikiakiPage() {
  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 py-5 text-[#2c2825] sm:px-8 sm:py-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/sideris" prefetch={false} className="text-sm font-semibold text-[#5f5045] hover:underline">
          ← Τα μαθήματά μου
        </Link>

        <header className="mt-3 mb-4 overflow-hidden rounded-3xl border border-black/10 bg-white shadow-sm">
          <div className="h-1.5 bg-[#b5562a]" />
          <div className="p-6 sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#857261]">Οικιακή Οικονομία · Κεφάλαιο 3</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Διατροφή: τροφή, θρεπτικά συστατικά, ομάδες τροφίμων</h1>
            <p className="mt-3 text-sm leading-6 text-[#6b625b] sm:text-base">
              3.1 Τροφή και τρόφιμα · 3.2 Ομάδες τροφίμων · γάλα και ασβέστιο · 3.4 Φρούτα και χορταρικά · φυτικές ίνες. Διάβασε, παίξε, κάνε
              τα τεστάκια και στο τέλος γράψε το διαγώνισμα.
            </p>
          </div>
        </header>

        <nav
          aria-label="Ενότητες"
          className="sticky top-0 z-10 -mx-4 mb-8 flex gap-2 overflow-x-auto bg-[#f3efe8]/95 px-4 py-3 backdrop-blur sm:mx-0 sm:flex-wrap sm:rounded-2xl sm:px-0"
        >
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="shrink-0 rounded-full border border-black/10 bg-white px-3 py-1.5 text-sm font-semibold text-[#b5562a] shadow-sm transition hover:bg-[#fdf4ee]"
            >
              {s.code} {s.title}
            </a>
          ))}
        </nav>

        <DiatrofiLesson />

        <p className="mt-12 text-center text-sm text-[#857a70]">
          <a href="#" className="font-semibold hover:underline">
            ↑ Πάνω
          </a>
        </p>
      </div>
    </main>
  );
}
