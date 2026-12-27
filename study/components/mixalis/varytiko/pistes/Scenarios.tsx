"use client";

import { Fragment, useState } from "react";
import { EX_HELP } from "../help";
import { MBlock } from "../MathText";
import { Rich } from "../thema2/Thema2Gym";
import { OneAtATime } from "../OneAtATime";
import { Reveal, WrongThought } from "../Reveal";
import type { Scenario, ScenarioGroup } from "./falls";

function Card({ s, g, n }: { s: Scenario; g: ScenarioGroup; n: number }) {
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
      <div className="mt-3 rounded-2xl bg-[#e8f4f0] px-4 py-3 text-[16px] leading-7">
        <p>
          <b>Νόμος:</b> <Rich t={g.tool} />
        </p>
        <p className="mt-1">
          <b>Γιατί αυτόν:</b> <Rich t={g.why} />
        </p>
      </div>
      <div className="mt-2">
        <WrongThought w={g.wrong} />
      </div>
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
                ["👀 Τι βλέπω", s.see],
                ["✏️ Τι κάνω", s.act],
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
          <div className="mt-3">
            <WrongThought w={s.wrong} />
          </div>
          <p className="mb-2 mt-3 border-t border-black/10 pt-2 font-bold">🔢 Οι πράξεις</p>
          <Reveal
            items={[...s.steps, ["Τι βρήκα:", s.answer] as const].map(([why, f], k) => (
              <Fragment key={f}>
                <Rich t={why} />
                <span className={`block py-1 text-center ${k === s.steps.length ? "font-bold" : ""}`}>
                  <MBlock t={f} />
                </span>
              </Fragment>
            ))}
          />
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
          <h3 className="mb-3 text-xl font-semibold tracking-tight">{g.title}</h3>
          <Card s={s} g={g} n={++n} />
        </section>
      ),
    })),
  );
  return <OneAtATime items={items} color="#2c2825" />;
}
