"use client";

import dynamic from "next/dynamic";

// Live SVG animation: render only in the browser to avoid hydration mismatches.
const PedioGavriil = dynamic(() => import("./PedioGavriil").then((m) => m.PedioGavriil), {
  ssr: false,
  loading: () => <p className="py-10 text-center text-sm font-semibold text-[#857261]">Φόρτωση καρτελών…</p>,
});

export function PedioGavriilClient() {
  return <PedioGavriil />;
}
