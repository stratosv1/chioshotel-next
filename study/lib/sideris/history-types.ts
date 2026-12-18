// Τύποι για την Ιστορία Α΄ Γυμνασίου στο /sideris/istoria.

/** k = Κυκλαδικός, m = Μινωικός, y = Μυκηναϊκός */
export type Civ = "k" | "m" | "y";

/** n = νέο βιβλίο, s = σημειώσεις καθηγήτριας (παλιό βιβλίο) */
export type Origin = "n" | "s";

export type Section = {
  id: string;
  civ: Civ;
  origin: Origin;
  title: string;
  page: string;
  text: string;
  keys: string[];
};

/** s = ερωτήσεις-απαντήσεις καθηγήτριας, b = ερωτήσεις κατανόησης βιβλίου, x = επιπλέον */
export type DevQuestion = { civ: Civ; origin: "s" | "b" | "x"; q: string; a: string; points: string[] };

export type McQuestion = { civ: Civ; q: string; options: string[]; answer: number; explain: string };

export type TfStatement = { civ: Civ; text: string; correct: boolean; fix: string };

/** Ζεύγη με το ίδιο group έχουν την ίδια σωστή απάντηση και δεν μπαίνουν μαζί στην ίδια άσκηση. */
export type MatchPair = { civ: Civ; left: string; right: string; group: string };

export type GlossTerm = { civ: Civ; term: string; def: string };

/** Κείμενο με κενά σε αγκύλες: [σωστό|εναλλακτικό]. */
export type FillItem = { civ: Civ; text: string };

/** Μία φράση του πίνακα σύγκρισης: κείμενο και από πού προέρχεται. */
export type CompareCell = { text: string; src: string }[];

export type CompareRow = {
  id: string;
  theme: string;
  icon: string;
  cells: Record<Civ, CompareCell>;
  /** Η διαφορά διατυπωμένη όπως θα τη γράψει στο γραπτό. */
  takeaway: string;
};

export type SortItem = { civ: Civ; text: string; src: string };

export type Trap = { wrong: string; right: string; src: string };

export type SourceQuestion = { q: string; a: string; points: string[] };

export type HistorySource = {
  id: string;
  civ: Civ | "all";
  kind: "book" | "unseen";
  title: string;
  text: string;
  cite: string;
  questions: SourceQuestion[];
};

export type ExamTheme =
  | { kind: "match"; prompt: string; left: string[]; right: string[]; answer: number[] }
  | { kind: "tf"; prompt: string; items: { text: string; correct: boolean; fix: string }[] }
  | { kind: "open"; prompt: string; source?: { title: string; text: string; cite: string }; a: string; points: string[] };

export type Exam = { id: string; title: string; groupA: ExamTheme[]; groupB: ExamTheme[] };
