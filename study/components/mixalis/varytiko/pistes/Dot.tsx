import type { ReactNode } from "react";

/** Μία εγγραφή υπομνήματος: χρώμα και τι σημαίνει. */
export const Dot = ({ c, children }: { c: string; children: ReactNode }) => (
  <span className="whitespace-nowrap">
    <span aria-hidden className="mr-1 inline-block h-3 w-3 rounded-sm align-[-1px]" style={{ background: c }} />
    {children}
  </span>
);
