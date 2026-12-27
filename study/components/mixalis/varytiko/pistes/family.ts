// Η οικογένεια των περιπτώσεων μιας πίστας («Παραδείγματα»). Η οθόνη είναι κοινή (Ptoseis.tsx).
// Κάθε πίστα δίνει τις περιπτώσεις της, τα λόγια της και το δικό της σχήμα.
import type { ReactNode } from "react";
import type { Wrong } from "../stories/data";

/**
 * Η σχέση. now: όρος κάτω από όρο (στήλες: heads της οικογένειας), για να φαίνεται τι άλλαξε.
 * hi: όροι που άλλαξαν, un: ο όρος με το άγνωστο. free: όταν η σχέση δεν χωράει στις στήλες.
 */
export type Rel = { now: string[][]; first?: string; /** Τι είναι η πρώτη γραμμή. Χωρίς αυτό: «Πρώτα, στη διάσπαση». */ firstName?: string; after?: string; hi: number[]; un: number | number[] } | { free: string[]; /** Τι έγραφα στην προηγούμενη, όταν ούτε εκείνη χωράει σε στήλες. */ was?: string };

/** Ένα βήμα της θεωρίας: η θέση του στη σειρά, και το όνομά του. */
export type ReadStep = [number, string];
/** Τα γράμματα των ομάδων, ίδια σε όλες τις καρτέλες. */
export const LETTERS = ["Α", "Β", "Γ", "Δ", "Ε", "ΣΤ"];
/** Ποιο βήμα θεωρίας ανοίγει: το δικό του, αλλιώς αυτό της ομάδας. */
export const readOf = (x: { beat: number; read?: ReadStep }): ReadStep => x.read ?? [x.beat, LETTERS[x.beat]];

export type Case<S = unknown> = {
  id: string;
  /** Ομάδα της οικογένειας, και βήμα της θεωρίας: 0 = Α, 1 = Β… */
  beat: number;
  /** Όταν μία ομάδα έχει πολλά βήματα θεωρίας: ποιο βήμα ανοίγει, και πώς λέγεται («Α2»). */
  read?: ReadStep;
  name: string;
  src: string;
  /** Ίδια περίπτωση σε άλλη άσκηση. */
  also?: string;
  scene: S;
  /** Λεζάντα: στην αρχή, όσο κινείται (ανά κομμάτι), σε κάθε στάση. */
  start: string;
  moving: string[];
  at: string[];
  story: string;
  /** Τα τρία χαρακτηριστικά της οικογένειας. */
  traits: [string, string, string];
  /** Ποια από τα τρία αλλάζουν σε σχέση με την περίπτωση με την οποία συγκρίνεται. */
  changed: number[];
  /** Με ποια περίπτωση συγκρίνεται, τι μένει ίδιο, τι αλλάζει, και γιατί αυτό αλλάζει τη σκέψη μου. */
  vs?: string;
  same: string;
  diff: string;
  so: string;
  ask: string;
  know: string[];
  seek: string;
  law: string;
  why: string;
  rel: Rel;
  /** Τι άλλαξε στη σχέση σε σχέση με πριν, και γιατί. */
  chg: [string, string][];
  /** Με ποια σειρά θα λυνόταν. Χωρίς πράξεις. */
  plan: string[];
  wrong: Wrong;
  /** Πού λύνεται μέσα στην πίστα: σε λυμένη, στα Σενάρια, στη Μάχη, ή μέσα σε ολόκληρο θέμα. */
  go?: { solved: string } | { exercise: string } | { battle: string } | { hard: string } | { thema: string; part: string };
};

/** Μία στιγμή της κίνησης: κομμάτι, και πόσο από αυτό έχει περάσει (0 ως 1). */
export type Moment = { leg: number; p: number };
export type Motion<N extends Moment> = { legs: number; ms: (leg: number) => number; at: (leg: number, p: number) => N };
/** Το σχήμα της οικογένειας: κίνηση, ζωγραφιά, υπόμνημα. */
export type FamilyVis<S, N extends Moment> = {
  motionOf: (scene: S) => Motion<N>;
  Vis: (props: { scene: S; now: N; size: "full" | "half" | "mini"; label: string; max?: number }) => ReactNode;
  Legend: (props: { x: Case<S>; compare?: boolean }) => ReactNode;
  /** Η στιγμή που φαίνεται στον χάρτη της οικογένειας. */
  thumb: (scene: S) => N;
  /** Κοινή κλίμακα, για να συγκρίνονται δύο περιπτώσεις δίπλα δίπλα. */
  max?: (a: S, b: S) => number | undefined;
};

export type Family<S = unknown, N extends Moment = Moment> = {
  items: Case<S>[];
  title: string;
  /** Τι κοινό έχουν όλες, και τι αλλάζει. */
  common: string;
  changes: string;
  /** Πώς λέω τη μία («πτώση», «περίπτωση»): θηλυκό. */
  word: string;
  /** Το κουμπί που ξεκινά την κίνηση. */
  play: string;
  /** Πού στέλνει το go.thema («στο ολόκληρο θέμα»). */
  whole: string;
  /** Οι ομάδες Α, Β, Γ… και τι αλλάζει η καθεμία στη σχέση. */
  groups: [string, string][];
  traits: readonly [string, string, string];
  /** Επικεφαλίδες των στηλών της σχέσης, και τι γράφεται πριν από κάθε στήλη. */
  heads: string[];
  signs: string[];
  vis: FamilyVis<S, N>;
};
/** Όπως τη δέχεται η κοινή οθόνη, όποιο σχήμα κι αν έχει. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyFamily = Family<any, any>;
