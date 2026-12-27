// Κοινά για τα αρχεία βοήθειας κάθε πίστας.
import type { Step } from "../steps-trapeza";
import type { Wrong } from "../stories/data";

export type StepRef = { href: string; label: string };
export type ExHelp = {
  hint: string;
  /** Γιατί διαλέγω αυτόν τον δρόμο. */
  road?: string;
  /** Η λάθος σκέψη που ταιριάζει εδώ, δίπλα στη λύση. */
  notThis?: Wrong;
  /** Για κάθε λάθος επιλογή (0 = α): η σκέψη που οδηγεί εκεί. */
  wrong?: Record<number, string>;
  /** Μήνυμα όταν ο αριθμός που έγραψε είναι λάθος. */
  check?: string;
  read?: StepRef;
  /** Τι χρειάζεται που δεν έχει διδαχθεί ακόμα. */
  later?: string;
  steps?: Step[];
};

/** Σύνδεσμος προς βήμα θεωρίας: ιστορία και σκηνή, όπως το at του βήματος. */
export const ref = (story: number, scene: number, label: string): StepRef => ({ href: `/mixalis/varytiko-pistes#vima-${story}-${scene}`, label });
export const ex = (read: StepRef, hint: string, more: Omit<ExHelp, "read" | "hint"> = {}): ExHelp => ({ read, hint, ...more });
export const st = (...rows: [string, string][]): Step[] => rows.map(([t, b]) => ({ t, b }));

export type Twin = { stem: string; opts: [string, string, string]; ok: 0 | 1 | 2; sol: string[]; wrong: Record<number, string> };
export type BattleHelp = {
  wrong: Record<number, string>;
  /** Η ίδια ιδέα με άλλον τρόπο. */
  again: string;
  /** Βήμα της θεωρίας (0 = πρώτο) και το όνομά του. */
  beat: number;
  read: string;
  twin: Twin;
};
export const bt = (beat: number, read: string, wrong: Record<number, string>, again: string, twin: Twin): BattleHelp => ({ beat, read, wrong, again, twin });
export const tw = (stem: string, opts: Twin["opts"], ok: Twin["ok"], sol: string[], wrong: Record<number, string>): Twin => ({ stem, opts, ok, sol, wrong });
