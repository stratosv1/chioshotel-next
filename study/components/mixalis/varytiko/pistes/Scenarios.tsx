"use client";

import { useState } from "react";
import { EX_HELP } from "../help";
import { MBlock } from "../MathText";
import { Rich } from "../thema2/Thema2Gym";
import { OneAtATime } from "../OneAtATime";
import type { Scenario, ScenarioGroup } from "./falls";

function Card({ s, n }: { s: Scenario; n: number }) {
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const help = EX_HELP[s.src];
  return (
    <div className="rounded-2xl border border-black/10 bg-white p-4">
      <p className="text-xs font-semibold text-[#857261]">
        Σενάριο {n} · {s.src}
      </p>
      <p className="mt-1 text-[16px] leading-7">
        <Rich t={s.q} />
      </p>
      {help && !open ? (
        <button type="button" aria-expanded={hint} onClick={() => setHint(!hint)} className="mr-2 mt-3 min-h-10 rounded-2xl border-2 border-[#c9822f] bg-[#fdf3e6] px-4 py-2 text-sm font-semibold text-[#8a5417]">
          {hint ? "Κρύψε την υπόδειξη" : "💡 Υπόδειξη"}
        </button>
      ) : null}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-3 rounded-2xl border-2 border-[#c9822f] px-4 py-2 text-sm font-semibold text-[#8a5417]">
        {open ? "Κρύψε τη λύση" : "Δείξε τη λύση"}
      </button>
      {help && hint && !open ? (
        <p className="mt-3 rounded-2xl bg-[#fdf3e6] px-4 py-3 text-[16px] leading-7">
          <Rich t={help.hint} />
        </p>
      ) : null}
      {help?.read && (hint || open) ? (
        <p className="mt-2 text-sm">
          <a href={help.read.href} className="font-semibold text-[#8a5417] underline underline-offset-2">
            📖 {help.read.label}
          </a>
        </p>
      ) : null}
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
    </div>
  );
}

export function Scenarios({ groups }: { groups: ScenarioGroup[] }) {
  let n = 0;
  const items = groups.flatMap((g) =>
    g.items.map((s) => ({
      id: s.src,
      label: g.title.split(" · ")[0],
      node: (
        <section className="mx-auto max-w-3xl">
          <h3 className="text-xl font-semibold tracking-tight">{g.title}</h3>
          <p className="mb-3 mt-1 text-[15px] leading-7 text-[#5c534c]">
            <b>Εργαλείο: </b>
            <Rich t={g.tool} />
          </p>
          <Card s={s} n={++n} />
        </section>
      ),
    })),
  );
  return <OneAtATime items={items} color="#2c2825" />;
}
