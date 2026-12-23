"use client";

import dynamic from "next/dynamic";

// Τα σχέδια και η πρόοδος υπάρχουν μόνο στον browser.
export const PistesClient = dynamic(() => import("./Pistes").then((m) => m.Pistes), {
  ssr: false,
  loading: () => <p className="py-10 text-center text-sm font-semibold text-[#857261]">Φόρτωση…</p>,
});
