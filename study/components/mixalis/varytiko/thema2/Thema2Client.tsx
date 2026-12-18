"use client";

import dynamic from "next/dynamic";

// Οι ερωτήσεις φτιάχνονται τυχαία, άρα μόνο στον browser (αποφυγή hydration mismatch).
export const Thema2GymClient = dynamic(() => import("./Thema2Gym").then((m) => m.Thema2Gym), {
  ssr: false,
  loading: () => <p className="py-10 text-center text-sm font-semibold text-[#857261]">Φόρτωση…</p>,
});
