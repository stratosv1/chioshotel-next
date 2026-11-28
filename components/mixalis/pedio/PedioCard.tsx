"use client";

import { Fragment } from "react";
import { MoreQuestions } from "@/components/mixalis/ormi/MoreQuestions";
import { AnimCard } from "./AnimCard";
import type { ECase } from "./kitE";
import { PEDIO_MORE } from "./more-pedio";
import { PEDIO_STEPS } from "./solutions";

/**
 * One electric-field card with its step-by-step solution, and — when it has teacher
 * questions — a «Τι άλλο μπορεί να ρωτήσει ο καθηγητής» panel next to it in the grid.
 */
export function PedioCard({ c, accent }: { c: ECase; accent: string }) {
  const more = PEDIO_MORE[c.n];
  const steps = c.steps ?? PEDIO_STEPS[c.n];
  const data: ECase = { ...c, ...(steps ? { steps } : {}), ...(more ? { more: undefined } : {}) };
  return (
    <Fragment>
      <AnimCard data={data} accent={accent} study={{ lesson: "pedio", path: "/mixalis/pedio" }} />
      {more ? <MoreQuestions n={c.n} title={c.title} items={more} asCard label={c.badge ? `Κάρτα ${c.badge}` : `Κουτάκι ${c.n}`} /> : null}
    </Fragment>
  );
}
