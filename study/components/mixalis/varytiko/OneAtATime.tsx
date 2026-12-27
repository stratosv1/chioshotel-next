"use client";

import { useEffect, useState, type ReactNode } from "react";
import { rich } from "@/components/mixalis/pedio/AnimCard";

/** Ζητάει να φανεί η κάρτα με αυτό το id, αν είναι κρυμμένη. */
export const SHOW_EVENT = "varytiko-show-item";
export const showItem = (id: string) => window.dispatchEvent(new CustomEvent(SHOW_EVENT, { detail: id }));

/** Μία κάρτα τη φορά, με αρίθμηση. Οι άλλες μένουν κρυφές, για να μη χάνονται οι απαντήσεις. */
export function OneAtATime({ items, color }: { items: { id: string; label: string; node: ReactNode }[]; color: string }) {
  const [cur, setCur] = useState(0);
  useEffect(() => {
    const on = (e: Event) => {
      const k = items.findIndex((x) => x.id === (e as CustomEvent<string>).detail);
      if (k >= 0) setCur(k);
    };
    window.addEventListener(SHOW_EVENT, on);
    return () => window.removeEventListener(SHOW_EVENT, on);
  }, [items]);
  const at = Math.min(cur, items.length - 1);
  return (
    <div>
      {items.length > 1 ? (
        <div role="group" aria-label="Διάλεξε" className="mb-3 flex flex-wrap gap-1.5">
          {items.map((x, k) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={k === at}
              onClick={() => setCur(k)}
              className="min-h-10 rounded-full border-2 px-3 py-1 text-left text-sm font-semibold"
              style={k === at ? { borderColor: color, background: color, color: "#fff" } : { borderColor: "rgba(0,0,0,.12)" }}
            >
              {k + 1}. {rich(x.label)}
            </button>
          ))}
        </div>
      ) : null}
      {items.map((x, k) => (
        <div key={x.id} hidden={k !== at}>
          {x.node}
        </div>
      ))}
    </div>
  );
}
