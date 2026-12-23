"use client";

import { useState } from "react";
import { MBlock } from "../MathText";
import { Rich } from "../thema2/Thema2Gym";
import type { Scenario, ScenarioGroup } from "./falls";

function Card({ s, n }: { s: Scenario; n: number }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="rounded-2xl border border-black/10 bg-white p-4">
      <p className="text-xs font-semibold text-[#857261]">
        Σενάριο {n} · {s.src}
      </p>
      <p className="mt-1 text-[16px] leading-7">
        <Rich t={s.q} />
      </p>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-3 rounded-2xl border-2 border-[#c9822f] px-4 py-2 text-sm font-semibold text-[#8a5417]">
        {open ? "Κρύψε τη λύση" : "Δείξε τη λύση"}
      </button>
      {open && (
        <div className="mt-3 rounded-2xl bg-[#f6f2ec] px-4 py-3">
          <dl className="space-y-2 text-[16px] leading-7">
            {(
              [
                ["👀 Τι βλέπω", s.think.see],
                ["✏️ Τι κάνω", s.think.act],
                ["⚠️ Πρόσεξε", s.think.watch],
              ] as const
            ).map(([k, v]) => (
              <div key={k}>
                <dt className="font-bold">{k}</dt>
                <dd>
                  <Rich t={v} />
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 border-t border-black/10 pt-2 font-bold">🔢 Με αριθμούς</p>
          <div className="mt-2 text-center text-[16px]">
            {s.steps.map((t) => (
              <span key={t} className="block py-1">
                <MBlock t={t} />
              </span>
            ))}
            <span className="block py-1 font-bold">
              <MBlock t={s.answer} />
            </span>
          </div>
        </div>
      )}
    </li>
  );
}

export function Scenarios({ groups }: { groups: ScenarioGroup[] }) {
  let n = 0;
  return (
    <div className="space-y-8">
      {groups.map((g) => (
        <section key={g.title}>
          <h3 className="text-xl font-semibold tracking-tight">{g.title}</h3>
          <p className="mt-1 text-[15px] leading-7 text-[#5c534c]">
            <b>Εργαλείο: </b>
            <Rich t={g.tool} />
          </p>
          <ul className="mt-3 grid items-start gap-3 lg:grid-cols-2">
            {g.items.map((s) => (
              <Card key={s.src} s={s} n={++n} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
