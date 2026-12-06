import { THEORY_CASES } from "./cases-theoria";
import { PROBLEM_CASES } from "./cases-problimata";
import { describeSrc, workedSrc } from "./source";

/** Παρόμοιες ασκήσεις για μια περίπτωση (σύνδεσμος #kN): η λυμένη και οι ασκήσεις εξάσκησης. */
export type Similar = { href: string; title: string; items: string[] };

const ALL = [...THEORY_CASES, ...PROBLEM_CASES];

export function similarFor(href: string): Similar | null {
  const n = Number(href.replace("#k", ""));
  const found = ALL.find((x) => x.c.n === n);
  if (!found) {
    if (n >= 1 && n <= 18) return { href, title: `κουτάκι ${n} του τυπολογίου (λυμένο παράδειγμα με κίνηση)`, items: [] };
    return null;
  }
  const w = workedSrc(found.c.given);
  return {
    href,
    title: `λυμένη ${found.c.badge}${w ? ` (${describeSrc(w).short})` : ""}`,
    items: found.practice.map((p) => describeSrc(p.src).short),
  };
}
