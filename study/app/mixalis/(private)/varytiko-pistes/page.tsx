import type { Metadata } from "next";
import { Fragment } from "react";
import { PistesClient } from "@/components/mixalis/varytiko/pistes/PistesClient";
import { QUICK, TOOL_GROUPS, refLabel, subs, withSubs } from "@/components/mixalis/varytiko/toolkit";

export const metadata: Metadata = {
  title: { absolute: "Βαρυτικό πεδίο σε πίστες · Physics Workspace" },
  robots: { index: false, follow: false },
};

const cell = "border-b border-black/5 px-3 py-2 align-top text-left";

function Formulas() {
  return (
    <section>
      <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">Οι 10 βασικοί τύποι</h3>
      <ol className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {QUICK.map((q, i) => (
          <li key={q.label} className="flex flex-col rounded-2xl border border-black/10 bg-[#fbf8f3] p-3">
            <span className="text-sm font-semibold">
              {i + 1}. {q.label}
            </span>
            <span className="my-3 flex flex-1 items-center justify-center text-center font-serif text-lg">{q.f}</span>
            <span className="text-xs leading-5 text-[#5c534c]">{withSubs(q.note)}</span>
            <a href={`#k${q.box}`} className="mt-1 text-xs font-semibold text-[#1f6fd1]">
              → δες το με κίνηση
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Tools() {
  return (
    <section>
      <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">Ποιο εργαλείο πότε</h3>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-[15px]">
          <thead>
            <tr>
              <th className={cell}>Η άσκηση ζητάει / λέει…</th>
              <th className={cell}>Εργαλείο</th>
              <th className={cell}>Δες</th>
            </tr>
          </thead>
          <tbody>
            {TOOL_GROUPS.map((g) => (
              <Fragment key={g.title}>
                <tr>
                  <td colSpan={3} className="bg-[#f7f1e8] px-3 py-2 text-sm font-bold text-[#8a5a22]">
                    {g.title}
                  </td>
                </tr>
                {g.rows.map(([a, b, refs]) => (
                  <tr key={a}>
                    <td className={cell}>{subs(a)}</td>
                    <td className={cell}>{subs(b)}</td>
                    <td className={`${cell} whitespace-nowrap`}>
                      {refs.map((n, i) => (
                        <span key={n}>
                          {i ? " · " : ""}
                          <a href={`#k${n}`} className="font-semibold text-[#2f5d8a]">
                            {refLabel(n)}
                          </a>
                        </span>
                      ))}
                    </td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function VarytikoPistesPage() {
  return (
    <main className="min-h-screen bg-white text-[#2c2825]">
      <PistesClient formulas={<Formulas />} tools={<Tools />} />
    </main>
  );
}
