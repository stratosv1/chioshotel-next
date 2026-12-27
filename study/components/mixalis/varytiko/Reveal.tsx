"use client";

import { useState, type ReactNode } from "react";
import { Rich } from "./thema2/Thema2Gym";
import type { Wrong } from "./stories/data";

/** Μπρος και πίσω στις πράξεις. Το «πίσω» κρύβει την τελευταία που άνοιξε. */
export function StepButtons({ n, total, set }: { n: number; total: number; set: (n: number) => void }) {
  if (total < 2) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-2 text-[16px]">
      <button type="button" disabled={n === 1} onClick={() => set(n - 1)} className="min-h-10 rounded-full border-2 border-black/15 bg-white px-4 py-1.5 font-semibold text-[#2c2825] disabled:opacity-40">
        Προηγούμενη πράξη
      </button>
      {n < total ? (
        <button type="button" onClick={() => set(n + 1)} className="min-h-10 rounded-full border-2 border-[#c9822f] bg-white px-4 py-1.5 font-semibold text-[#8a5417]">
          Επόμενη πράξη ({n + 1} / {total})
        </button>
      ) : null}
    </div>
  );
}

/** Η λύση, μία πράξη τη φορά. */
export function Reveal({ items }: { items: ReactNode[] }) {
  const [n, setN] = useState(1);
  return (
    <>
      <ol className="list-decimal space-y-2 pl-5 text-[16px] leading-7">
        {items.slice(0, n).map((x, k) => (
          <li key={k}>{x}</li>
        ))}
      </ol>
      <StepButtons n={n} total={items.length} set={setN} />
    </>
  );
}

/** Η λάθος σκέψη και γιατί δεν ισχύει σε αυτή την περίπτωση. */
export function WrongThought({ w }: { w: Wrong }) {
  return (
    <div className="rounded-2xl bg-[#fcecea] px-4 py-3 text-[16px] leading-7 text-[#7c1d17]">
      <p>
        <b>❌ Θα ήταν λάθος να σκεφτείς:</b> «<Rich t={w.say} />»
      </p>
      {w.why.split("\n").map((t, k) => (
        <p key={t} className="mt-1">
          {k === 0 ? <b>Γιατί: </b> : null}
          <Rich t={t} />
        </p>
      ))}
    </div>
  );
}
