"use client";

import { useEffect } from "react";
import { AnimCard, plain } from "@/components/mixalis/pedio/AnimCard";
import type { ECase } from "@/components/mixalis/pedio/kitE";
import { PracticeList, type Practice } from "./Practice";
import { OneAtATime } from "./OneAtATime";
import { EX_HELP } from "./help";
import { EKFONISEIS } from "./ekfoniseis";
import { describeSrc, workedSrc } from "./source";
import { THEORY_CASES } from "./cases-theoria";
import { PROBLEM_CASES } from "./cases-problimata";

const STUDY = { lesson: "varytiko", path: "/mixalis/varytiko" };

function sourceOf(c: ECase): string | undefined {
  const src = workedSrc(c.given);
  if (!src) return undefined;
  const { from, num } = describeSrc(src);
  return `${from}, ${num}`;
}

function CaseRow({ c, practice, accent }: { c: ECase; practice: Practice[]; accent: string }) {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <AnimCard data={c} statement={EKFONISEIS[c.n]} source={sourceOf(c)} accent={accent} study={STUDY} hint={EX_HELP[`k${c.n}`]?.hint} />
      <PracticeList items={practice} accent={accent} worked={{ badge: c.badge, src: workedSrc(c.given), href: `#k${c.n}` }} />
    </div>
  );
}

function CaseList({ cases, accent }: { cases: { c: ECase; practice: Practice[] }[]; accent: string }) {
  // Οι περιπτώσεις φορτώνουν μετά τη σελίδα, άρα ο browser δεν βρίσκει μόνος του το #k… του συνδέσμου.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!cases.some(({ c }) => `k${c.n}` === id)) return;
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 600);
    return () => clearTimeout(t);
  }, [cases]);
  return (
    <div className="space-y-8">
      <nav aria-label="Περιπτώσεις" className="flex flex-wrap gap-1.5">
        {cases.map(({ c }) => (
          <a
            key={c.n}
            href={`#k${c.n}`}
            className="rounded-full border bg-white px-3 py-1 text-xs font-semibold hover:bg-[#f3efe8]"
            style={{ borderColor: accent, color: accent }}
            title={plain(c.title)}
          >
            {c.badge} · {c.kind}
          </a>
        ))}
      </nav>
      {cases.map(({ c, practice }) => (
        <CaseRow key={c.n} c={c} practice={practice} accent={accent} />
      ))}
    </div>
  );
}

/** Μόνο όσες περιπτώσεις ζητηθούν (με το n τους), για τις πίστες. skip: όσες «ίδιες ασκήσεις» λύνονται ήδη αλλού στην πίστα. */
export function SomeCases({ ns, kind, skip }: { ns: number[]; kind: "theory" | "problem"; skip?: (src: string) => boolean }) {
  const all = kind === "theory" ? THEORY_CASES : PROBLEM_CASES;
  const accent = kind === "theory" ? "#6a4c93" : "#1f6fd1";
  const cases = all.filter(({ c }) => ns.includes(c.n)).map(({ c, practice }) => ({ c, practice: skip ? practice.filter((x) => !skip(x.src)) : practice }));
  return <OneAtATime key={kind} color={accent} items={cases.map(({ c, practice }) => ({ id: `k${c.n}`, label: `${c.badge} · ${c.kind}`, node: <CaseRow c={c} practice={practice} accent={accent} /> }))} />;
}

export function TheoryCases() {
  return <CaseList cases={THEORY_CASES} accent="#6a4c93" />;
}

export function ProblemCases() {
  return <CaseList cases={PROBLEM_CASES} accent="#1f6fd1" />;
}
