import Link from "next/link";
import { notFound } from "next/navigation";
import { MultipleChoiceTest } from "@/components/sideris/lrn/MultipleChoiceTest";
import { getLrnMcTest } from "@/lib/sideris/lrn-exercises";

export default async function LrnMcTestPage({ params }: { params: Promise<{ test: string }> }) {
  const { test: slug } = await params;
  const test = getLrnMcTest(slug);
  if (!test) notFound();

  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 pt-5 text-[#2c2825] sm:px-8 sm:pt-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/sideris/agglika/lrn/multiple-choice" prefetch={false} className="text-sm font-semibold text-[#5f5045] hover:underline">
          ← Multiple Choice
        </Link>
        <header className="mt-3 mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#857261]">LRN B2 · {test.topic}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{test.title}</h1>
          <p className="mt-1 text-sm text-[#857a70]">
            Choose the best answer. {test.questions.length} ερωτήσεις · {test.source}
          </p>
        </header>
        <MultipleChoiceTest questions={test.questions} storageKey={`sideris:lrn:mc:${test.slug}:best`} />
      </div>
    </main>
  );
}
