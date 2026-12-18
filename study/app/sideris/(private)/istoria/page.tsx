import Link from "next/link";
import { HistoryApp } from "@/components/sideris/history/HistoryApp";

export default function IstoriaPage() {
  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 py-5 text-[#2c2825] sm:px-8 sm:py-8">
      <div className="mx-auto max-w-5xl">
        <Link href="/sideris" prefetch={false} className="mb-3 inline-block text-sm font-semibold text-[#5f5045] hover:underline">
          ← Τα μαθήματά μου
        </Link>
        <HistoryApp />
        <p className="mt-12 text-center text-sm text-[#857a70]">
          <a href="#" className="font-semibold hover:underline">
            ↑ Πάνω
          </a>
        </p>
      </div>
    </main>
  );
}
