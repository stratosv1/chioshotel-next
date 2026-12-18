"use client";

import dynamic from "next/dynamic";

// Η πρόοδος διαβάζεται από τον browser, άρα φόρτωση μόνο εκεί.
export const QuizBankClient = dynamic(() => import("./QuizBank").then((m) => m.QuizBank), {
  ssr: false,
  loading: () => <p className="py-10 text-center text-sm font-semibold text-[#857261]">Φόρτωση…</p>,
});
