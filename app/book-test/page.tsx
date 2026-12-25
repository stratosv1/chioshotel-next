import type { Metadata } from "next";
import { BookNow } from "@/components/book-now/BookNow";
import { bookNowCopy, type BookNowLocale } from "@/components/book-now/book-now-copy";

// TEST PAGE of the new Book now (owner, 2026-12-25). Must not go live before he approves it:
// this branch is only for the Vercel preview.

export const metadata: Metadata = {
  title: "Book now – test",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const NAMES: Record<BookNowLocale, string> = { el: "Ελληνικά", en: "English", fr: "Français", de: "Deutsch", it: "Italiano", es: "Español", tr: "Türkçe" };

export default async function Page({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const { lang } = await searchParams;
  const locale: BookNowLocale = lang && lang in bookNowCopy ? (lang as BookNowLocale) : "el";
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Athens" }).format(new Date());
  return (
    <main lang={locale} className="min-h-screen bg-[#fdfaf5]">
      <nav className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-[#fff3cd] px-4 py-2 text-sm text-[#5b4300]" aria-label="Test languages">
        <strong>{process.env.BOOK_NOW_LIVE === "1" ? "Δοκιμαστική σελίδα · ΠΡΟΣΟΧΗ: εδώ οι κρατήσεις γράφονται στο Beds24" : "Δοκιμαστική σελίδα · δεν γίνονται κρατήσεις"}</strong>
        {(Object.keys(NAMES) as BookNowLocale[]).map((code) => (
          <a key={code} href={`/book-test/?lang=${code}`} className={`inline-flex min-h-9 items-center ${code === locale ? "font-bold" : "underline"}`}>{NAMES[code]}</a>
        ))}
      </nav>
      <BookNow key={locale} locale={locale} today={today} />
    </main>
  );
}
