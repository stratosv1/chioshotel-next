// Μικρά βοηθητικά για να γράφονται τα βήματα της θεωρίας σύντομα και πάντα με την ίδια δομή.
import type { Example, FallStop, Scene, Story, WriteStep } from "../stories/data";
import type { Step } from "./plan";

/** Μία ερώτηση και οι γραμμές που την απαντούν (η τελευταία τονίζεται). */
export const q = (question: string, ...lines: string[]) => ({ q: question, lines });
/** Μία στάση: όνομα, παράμετροι του σχήματος, ερωτήσεις. */
export const stop = (name: string, p: Record<string, number>, rows: FallStop["rows"], more: Partial<FallStop> = {}): FallStop => ({ name, p, rows, ...more });
export const w = (say: string, f: string): WriteStep => ({ say, f });
/** Μία πράξη: πρώτα γιατί την κάνω, μετά οι γραμμές. */
export const act = (why: string, ...f: string[]) => ({ why, f });

type Draft = {
  at: [number, number];
  when: string;
  story: string;
  changes: Scene["changes"];
  law: NonNullable<Scene["law"]>;
  stage: string;
  unit?: string;
  data?: string;
  moving?: string[];
  stops: FallStop[];
  writeSteps: WriteStep[];
  examples?: Example[];
  why: [string, string];
  trap?: string;
};
export const step = ({ stage, unit, data, moving, stops, why, writeSteps, ...d }: Draft): Step => ({
  ...d,
  vis: { k: "field", r: 1 },
  cases: [],
  whyQ: why[0],
  whyA: why[1],
  write: writeSteps[0].f,
  writeSteps,
  fall: { k: "stage", stage, unit, data, moving, stops },
});
export type { Story };

export const TRY = "Δοκίμασε πρώτα μόνος σου και μετά άνοιξε τη λύση.";
export const ADME = "Αρχή Διατήρησης της Μηχανικής Ενέργειας (ΑΔΜΕ)";
export const KE = "Κινητική ενέργεια, λόγω ταχύτητας: K = ½·m·υ²";
export const UE = "Δυναμική ενέργεια, λόγω θέσης: U = −G·M·m/r (r = απόσταση από το κέντρο της Γης)";

type Sym = [string, string];
export const S = {
  G: ["G", "η σταθερά της παγκόσμιας έλξης, ίδια παντού"] as Sym,
  M: ["M", "η μάζα της Γης"] as Sym,
  R: ["R", "η ακτίνα της Γης: απόσταση από το κέντρο ως το έδαφος"] as Sym,
  g0: ["g₀", "η ένταση του πεδίου στην επιφάνεια της Γης"] as Sym,
};
export const GM = act("Δεν μου δίνουν το G και το M, αλλά το g₀ και το R. Τα συνδέει ο τύπος της έντασης στην επιφάνεια.", "g₀ = G·M/R², άρα G·M = g₀·R²");
export const GIVEN = "Δίνονται g₀ = 10 m/s² και R = 6.400 km.";
