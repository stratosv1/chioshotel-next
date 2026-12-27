import type { Drill } from "../Drills";
import type { Scene } from "../stories/data";
import { STEPS_1 } from "./steps1";
import { STEPS_2 } from "./steps2";
import { STEPS_3 } from "./steps3";
import { STEPS_5 } from "./steps5";
import { STEPS_6 } from "./steps6";
import { STEPS_7 } from "./steps7";
import { FAMILY_1 } from "./elxeis1";
import { FAMILY_2 } from "./pedio2";
import { DRILLS_FALL, DRILLS_MANY, DRILLS_PULL, DRILLS_SCALE } from "./extra";
import { FALL_EDITS, FALL_GROUPS, FALL_SCENES, type ScenarioGroup } from "./falls";
import type { AnyFamily } from "./family";
import { SOLVED_1 } from "./lymenes1";
import { SOLVED_2 } from "./lymenes2";
import { SOLVED_4, type Solved } from "./lymenes4";
import { MAXI_1 } from "./maxi1";
import { MAXI_2 } from "./maxi2";
import { MAXI_4, type ThemaPair } from "./maxi4";
import { FAMILY_4 } from "./ptoseis4";
import { PULL_GROUPS } from "./scenaria1";
import { FIELD_GROUPS } from "./scenaria2";
import { THEMATA_1 } from "./themata1";
import { THEMATA_2 } from "./themata2";
import { THEMATA_4, type ThemaD } from "./themata4";
import { TOOLS_1 } from "./tools1";
import { TOOLS_2 } from "./tools2";
import { TOOLS_4, type ToolGame } from "./tools4";

// Η ιεράρχηση της ύλης σε πίστες: από το απλό (δύο μάζες) στο σύνθετο.
// beats: [ιστορία, σκηνές]. types: οι τύποι με κίνηση. drills: ποιοι τύποι έχουν εύκολη άσκηση.
// theory / problems: τα n των περιπτώσεων (101+ = Θ, 201+ = Π, 230 = Π18).

type SceneEdit = Partial<Scene>;
export type Step = Scene & { at: [number, number] };

export type Pista = {
  id: string;
  short: string;
  title: string;
  goal: string;
  beats: [number, number[]][];
  cards: string[];
  types: number[];
  quiz: string[];
  drills: number[];
  theory: number[];
  problems: number[];
  /** Αλλαγές μόνο για τις πίστες: εισαγωγή της ιστορίας και σκηνές με κλειδί «ιστορία.σκηνή». */
  intro?: string;
  edit?: Record<string, SceneEdit>;
  extraDrills?: Drill[];
  /** Ομάδες σεναρίων από τα βοηθήματα. */
  groups?: ScenarioGroup[];
  /** Ολόκληρα Θέματα Δ, πρώτα μέσα στις Ασκήσεις. */
  themata?: ThemaD[];
  /** Πώς λέγονται, όταν δεν είναι Θέματα Δ της Τράπεζας. */
  themataName?: string;
  /** «Ποιο εργαλείο;»: διαλέγει νόμο από τη φράση της άσκησης, πριν από τις ασκήσεις. */
  tools?: ToolGame;
  /** «Λυμένες ασκήσεις»: λύνονται μαζί με τον μαθητή, στάδιο στάδιο. */
  solved?: Solved[];
  /** «Παραδείγματα» ως οικογένεια περιπτώσεων με κίνηση. Όπου υπάρχει, παίρνει τη θέση των καρτών. */
  family?: AnyFamily;
  /** Η Μάχη ως Θέμα Β, με επιλογή και αιτιολόγηση. Όπου υπάρχει, παίρνει τη θέση του quiz. */
  maxi?: ThemaPair[];
  /** Ολόκληρη η θεωρία της πίστας, όταν είναι γραμμένη με τον οδηγό. Το at δείχνει την ιστορία και τη σκηνή από όπου προέρχεται. */
  steps?: Step[];
  /** Βήματα θεωρίας μόνο των πιστών, που μπαίνουν μετά τη σκηνή του κλειδιού. */
  add?: Record<string, Scene[]>;
};

/** Ό,τι λύνεται μέσα σε ολόκληρο θέμα δεν ξαναμπαίνει κομμάτι κομμάτι στα «Σενάρια». */
const inThema = (src: string) => THEMATA_4.some((t) => src.startsWith(`${t.src.split(" · ")[0]} `));
const SCENARIA_4 = FALL_GROUPS.map((g) => ({ ...g, items: g.items.filter((x) => !inThema(x.src)) })).filter((g) => g.items.length);

export const PISTES: Pista[] = [
  {
    id: "p1", steps: STEPS_1, short: "Η έλξη", title: "Δύο μάζες τραβιούνται",
    goal: "Ο νόμος του Newton, τι είναι το πεδίο και η ένταση, και πού μηδενίζεται.",
    beats: [[5, [0, 1, 2]]], cards: ["vivlio-1", "vivlio-2", "vivlio-3"], types: [1, 2, 3], groups: PULL_GROUPS, family: FAMILY_1, tools: TOOLS_1, solved: SOLVED_1, themata: THEMATA_1, themataName: "🎯 Μεγάλες ασκήσεις", maxi: MAXI_1,
    quiz: ["E1", "E2", "E3", "E14", "D1", "A1"], drills: [1], extraDrills: DRILLS_PULL, theory: [101], problems: [202],
    intro: "Κάθε σώμα τραβάει κάθε άλλο. Η ερώτηση είναι σχεδόν πάντα η ίδια: ποιοι τραβάνε, και προς τα πού; Υπάρχουν τέσσερις περιπτώσεις, Α ως Δ, και θα τις ξαναβρείς στις ασκήσεις. Το δυναμικό και την ενέργεια θα τα δούμε αργότερα.",
    edit: {
      "5.0": {
        vis: { k: "two", forces: true, d: 1, v: 0, mode: "rest", U: -1 },
        story: "Δύο σώματα κρατιούνται ακίνητα σε απόσταση d. Το καθένα τραβάει το άλλο με δύναμη ίδιου μέτρου, F = G·m₁·m₂/d², ακόμα κι αν το ένα είναι πολύ βαρύτερο.",
        changes: [{ q: "Δυνάμεις", d: "same", t: "ίσες και αντίθετες" }],
        write: "F = G·m₁·m₂/d²",
      },
      "5.1": {
        vis: { k: "two", forces: true, d: 1, v: 0, mode: "mid", U: -1 },
        story: "Αν βάλουμε ένα μικρό σώμα ανάμεσά τους, η μία μάζα το τραβάει αριστερά και η άλλη δεξιά. Οι δύο εντάσεις είναι αντίθετες, άρα αφαιρούνται. Κάπου ανάμεσα γίνονται ίσες και η ολική ένταση μηδενίζεται: εκεί το σώμα ισορροπεί. Το σημείο αυτό είναι πιο κοντά στη μικρότερη μάζα.",
        changes: [{ q: "Ένταση g", d: "zero", t: "σε ένα σημείο, κοντά στη μικρή μάζα" }],
        whyQ: "Γιατί οι εντάσεις αφαιρούνται;",
        whyA: "Η ένταση έχει φορά (βελάκι): η κάθε μάζα τραβάει προς τον εαυτό της, άρα ανάμεσά τους τα βελάκια είναι αντίθετα.",
        write: "g_{ολ} = g₁ − g₂ · g = 0: G·m₁/x² = G·m₂/(d − x)²",
        trap: "",
      },
      "5.2": {
        vis: { k: "two", forces: true, d: 1, v: 0, mode: "three", U: -3 },
        story: "Με τρεις ίσες μάζες στις κορυφές ενός ισόπλευρου τριγώνου, κάθε μάζα δέχεται δύο δυνάμεις που σχηματίζουν γωνία 60°: τις προσθέτουμε σαν διανύσματα.",
        changes: [{ q: "Δυνάμεις σε κάθε μάζα", d: "same", t: "δύο ίσες, με γωνία 60°" }],
        whyQ: "Γιατί δεν προσθέτω απλώς τα μέτρα τους;",
        whyA: "Γιατί δεν έχουν την ίδια κατεύθυνση. Όταν σχηματίζουν γωνία, η συνισταμένη βγαίνει από τον νόμο των συνημιτόνων και είναι μικρότερη από το 2F.",
        write: "ΣF² = F² + F² + 2F·F·συν60° ⇒ ΣF = F·√3",
      },
    },
  },
  {
    id: "p2", steps: STEPS_2, short: "Πεδίο Γης", title: "Το πεδίο της Γης: ένταση και δυναμικό",
    goal: "Όσο ανεβαίνεις, τι γίνεται το g και το V, και πόσο έργο κάνει το πεδίο.",
    beats: [[1, [0, 1, 2, 3, 4, 5]]], cards: ["vivlio-6", "vivlio-4", "vivlio-5", "vivlio-8", "vivlio-9"], types: [4, 5, 6, 7, 8, 9], groups: FIELD_GROUPS, family: FAMILY_2, tools: TOOLS_2, solved: SOLVED_2, themata: THEMATA_2, themataName: "🎯 Μεγάλες ασκήσεις", maxi: MAXI_2,
    quiz: ["E4", "E5", "E6", "E8", "E11", "M2", "M3", "M4", "M11", "D10"], drills: [4, 6, 7, 8, 9],
    intro: "Η Γη δημιουργεί γύρω της ένα πεδίο: όπου κι αν βάλεις ένα σώμα, το τραβάει. Θα το περιγράψουμε με δύο αριθμούς για κάθε σημείο: την ένταση g (πόσο δυνατά τραβάει κάθε κιλό) και το δυναμικό V (πόση δυναμική ενέργεια έχει κάθε κιλό). Υπάρχουν πέντε περιπτώσεις, Α ως Ε, και θα τις ξαναβρείς στις ασκήσεις.", theory: [113], problems: [204],
  },
  {
    id: "p3", steps: STEPS_3, short: "Διαφυγή", title: "Το πετάω προς τα πάνω: γυρίζει ή φεύγει;",
    goal: "Διατήρηση της ενέργειας, μέγιστο ύψος και ταχύτητα διαφυγής.",
    beats: [[2, [0, 1, 2, 3, 4, 5, 6, 7]]], cards: ["vivlio-12"], types: [10, 12, 13],
    quiz: ["E10", "M5", "M12", "M13", "D5", "D6", "D11", "A4"], drills: [12],
    intro: "Πετάμε ένα σώμα κατακόρυφα προς τα πάνω, χωρίς αέρα. Η ερώτηση είναι πάντα: θα γυρίσει ή θα φύγει; Την απάντηση τη δίνει η ολική ενέργεια. Αρνητική: γυρίζει. Μηδέν ή θετική: φεύγει για πάντα.", theory: [107, 108], problems: [205, 206, 207],
  },
  {
    id: "p4", short: "Πτώση", title: "Πέφτει προς τη Γη",
    goal: "Η δυναμική ενέργεια γίνεται κινητική.",
    beats: [[3, [0, 3, 4]]], cards: [], types: [11], groups: SCENARIA_4, family: FAMILY_4, tools: TOOLS_4, solved: SOLVED_4, themata: THEMATA_4, maxi: MAXI_4, add: FALL_SCENES, edit: FALL_EDITS,
    intro: "Η Γη τραβάει το σώμα προς τα κάτω. Η ερώτηση είναι σχεδόν πάντα η ίδια: με πόση ταχύτητα φτάνει; Υπάρχουν πέντε περιπτώσεις, Α ως Ε, και θα τις ξαναβρείς στις ασκήσεις.",
    quiz: ["D4", "F1", "F2", "F5", "F6", "F4"], drills: [], extraDrills: DRILLS_FALL, theory: [], problems: [],
  },
  {
    id: "p5", steps: STEPS_5,
    intro: "Ένας δορυφόρος δεν έχει μηχανές αναμμένες. Γυρίζει μόνο επειδή τρέχει στο πλάι και το βάρος του τον στρίβει. Θα δούμε με πόση ταχύτητα γυρίζει, πόση ενέργεια έχει, και τι γίνεται όταν αλλάζει τροχιά.",
    short: "Δορυφόροι", title: "Δορυφόροι: ταχύτητα, περίοδος, ενέργεια",
    goal: "Βάρος = κεντρομόλος, Kepler, αλλαγή τροχιάς, γεωστατικός, έλλειψη.",
    beats: [[4, [0, 1, 2, 3, 4, 5, 6, 7, 8]]], cards: ["vivlio-10", "vivlio-11"], types: [14, 15, 16, 17, 18],
    quiz: ["E9", "E12", "E13", "M6", "M7", "M14", "D2", "D3", "D7", "D8", "D12", "A5", "A6", "A7"], drills: [14, 15, 16], theory: [109, 110, 112, 115], problems: [209, 210, 216, 217, 230],
  },
  {
    id: "p6", steps: STEPS_6,
    intro: "Ως τώρα η Γη ήταν τεράστια και ακίνητη. Εδώ έχουμε δύο ή περισσότερα σώματα που έλκονται και μπορούν να κινηθούν όλα. Θα χρειαστούμε και τη διατήρηση της ορμής.",
    short: "Πολλά σώματα", title: "Σώματα ελεύθερα, έκρηξη, κρούση, διπλός αστέρας",
    goal: "Δυναμικό και ενέργεια πολλών μαζών, και η διατήρηση της ορμής.",
    beats: [[5, [1, 2, 3, 4]], [3, [5]], [5, [5]]], cards: ["vivlio-7"], types: [],
    quiz: ["E7", "M8", "M9", "M1", "M10", "D9", "A2", "A3"], drills: [], extraDrills: DRILLS_MANY, theory: [], problems: [201, 203, 208, 211, 212, 213],
    edit: {
      "5.1": {
        when: "Το δυναμικό ανάμεσα σε δύο μάζες",
        story: "Στην Πίστα 1 είδαμε ότι ανάμεσα σε δύο μάζες οι εντάσεις αφαιρούνται και σε ένα σημείο g = 0. Τα δύο δυναμικά όμως είναι αριθμοί αρνητικοί και προστίθενται: το δυναμικό εκεί ΔΕΝ είναι μηδέν.",
        changes: [{ q: "Δυναμικό V", d: "same", t: "αρνητικό: δεν μηδενίζεται πουθενά ανάμεσα" }],
        whyQ: "Γιατί τα δυναμικά προστίθενται;",
        whyA: "Το δυναμικό δεν έχει φορά: είναι σκέτος αριθμός, και αρνητικός για κάθε μάζα. Δύο αρνητικοί αριθμοί δίνουν άθροισμα πιο αρνητικό.",
        write: "V_{ολ} = V₁ + V₂ · V_{ολ} = −G·m₁/x − G·m₂/(d − x)",
      },
      "5.2": {
        when: "Η ενέργεια τριών ή τεσσάρων μαζών",
        story: "Η δυναμική ενέργεια του συστήματος είναι το άθροισμα για κάθε ζευγάρι. Με τρεις ίσες μάζες σε ισόπλευρο τρίγωνο έχουμε τρία ζευγάρια, άρα U = −3 (σε μονάδες G·m²/α). Με τέσσερις μάζες σε τετράγωνο έχουμε έξι ζευγάρια.",
        write: "U = −G·Σ m_i·m_j/r_{ij}",
      },
    },
  },
  {
    id: "p7", steps: STEPS_7,
    intro: "Ανεβαίνουμε σε μια ζυγαριά σε διάφορα μέρη. Θα δούμε γιατί δείχνει άλλοτε περισσότερο, άλλοτε λιγότερο και άλλοτε μηδέν, ενώ το βάρος μας δεν εξαφανίζεται ποτέ.",
    short: "Ζυγαριά", title: "Βάρος, φαινόμενο βάρος, αβαρία",
    goal: "Τι δείχνει η ζυγαριά στο ασανσέρ, στον δορυφόρο και στον ισημερινό.",
    beats: [[6, [0, 1, 2, 3, 4, 5]]], cards: [], types: [],
    quiz: ["Z1", "Z2", "Z3", "A8", "Z4", "Z5"], drills: [], extraDrills: DRILLS_SCALE, theory: [114], problems: [215],
  },
];

export const FINAL = { id: "telos", short: "Τελική μάχη", title: "Τελική μάχη: όλο το κεφάλαιο" };
export const FINAL_THEORY = [111];
export const FINAL_CARDS = ["vivlio-14"];
