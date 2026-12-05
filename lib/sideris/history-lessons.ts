// Η «Ύλη» ως μαθήματα: κάθε ενότητα του βιβλίου (και των σημειώσεων) με τις δικές της ερωτήσεις για το βήμα «Ελέγξου».
// Μπαίνουν μόνο ερωτήσεις που απαντιούνται από το κείμενο της ίδιας ενότητας (όσες βασίζονται σε πηγή ή στις ερωτήσεις-απαντήσεις μένουν στην Εξάσκηση).
// Οι αριθμοί δείχνουν θέσεις στους πίνακες MC_QUESTIONS, TF_STATEMENTS, FILL_ITEMS του history-data.
import type { Civ, FillItem } from "./history-types";
import { FILL_ITEMS } from "./history-data";
import { SECTION_FILLS } from "./history-fills";

export type LessonQuiz = { mc: number[]; tf: number[]; fill: number[] };

export const CHAPTERS: { civ: Civ; num: number; title: string; sections: string[] }[] = [
  { civ: "k", num: 3, title: "Κυκλαδικός πολιτισμός", sections: ["k1", "k2", "k3", "k4", "k5", "k6", "ks1", "ks2"] },
  { civ: "m", num: 4, title: "Μινωικός πολιτισμός", sections: ["m1", "m2", "m3", "m4", "m5", "m6", "m7", "ms1", "ms2", "ms3"] },
  { civ: "y", num: 5, title: "Μυκηναϊκός πολιτισμός", sections: ["y1", "y2", "y3", "y4", "y5", "y6", "ys1", "ys2", "ys3"] },
];

export const LESSON_QUIZ: Record<string, LessonQuiz> = {
  k1: { mc: [8], tf: [7], fill: [0] },
  k2: { mc: [0], tf: [0, 8], fill: [3, 4] },
  k3: { mc: [2, 3], tf: [6], fill: [8] },
  k4: { mc: [1], tf: [1, 2], fill: [5] },
  k5: { mc: [4, 5, 6], tf: [3, 4, 5, 13], fill: [6, 7] },
  k6: { mc: [7], tf: [12], fill: [] },
  ks1: { mc: [10, 11, 12], tf: [9, 10, 11], fill: [1, 2, 9] },
  ks2: { mc: [9, 13], tf: [], fill: [] },
  m1: { mc: [14, 15], tf: [14, 15, 16], fill: [10] },
  m2: { mc: [16, 17, 18, 30], tf: [17, 19], fill: [11, 12, 13] },
  m3: { mc: [19, 20, 21], tf: [18, 30], fill: [14, 15, 16] },
  m4: { mc: [22, 23], tf: [25], fill: [17] },
  m5: { mc: [24, 25], tf: [21, 22], fill: [18] },
  m6: { mc: [26, 36], tf: [], fill: [19] },
  m7: { mc: [33, 34, 35], tf: [29], fill: [20] },
  ms1: { mc: [31, 32], tf: [], fill: [] },
  ms2: { mc: [], tf: [20, 31], fill: [] },
  ms3: { mc: [27, 28, 29], tf: [23, 24, 26, 27, 28], fill: [] },
  y1: { mc: [38, 39, 40], tf: [32, 35, 36], fill: [21, 22] },
  y2: { mc: [41, 42, 43, 44], tf: [37, 38], fill: [23] },
  y3: { mc: [46, 47, 48, 49, 50, 51, 58], tf: [42, 43, 47], fill: [26, 27] },
  y4: { mc: [52, 53, 54, 55], tf: [40, 41], fill: [24, 25] },
  y5: { mc: [57], tf: [44], fill: [28] },
  y6: { mc: [65], tf: [46], fill: [30] },
  ys1: { mc: [45], tf: [39], fill: [] },
  ys2: { mc: [60, 61], tf: [33, 34, 48], fill: [] },
  ys3: { mc: [59, 63, 64], tf: [49, 50], fill: [29] },
};

// Όλα τα «Συμπλήρωσε τα κενά»: πρώτα τα παλιά FILL_ITEMS (ίδιοι αριθμοί, ίδια κλειδιά «fill:i» στην πρόοδο),
// μετά οι προτάσεις του βιβλίου ανά ενότητα (history-fills). Κάθε ενότητα παίρνει και τις δικές της στο LESSON_QUIZ.
export const ALL_FILLS: FillItem[] = [...FILL_ITEMS];
for (const [sec, list] of Object.entries(SECTION_FILLS)) {
  const civ = sec[0] as Civ;
  for (const text of list) {
    const i = ALL_FILLS.push({ civ, text }) - 1;
    (LESSON_QUIZ[sec] ??= { mc: [], tf: [], fill: [] }).fill.push(i);
  }
}
