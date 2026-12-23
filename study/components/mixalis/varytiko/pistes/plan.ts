// Η ιεράρχηση της ύλης σε πίστες: από το απλό (δύο μάζες) στο σύνθετο.
// beats: [ιστορία, σκηνές]. types: οι τύποι με κίνηση. drills: ποιοι τύποι έχουν εύκολη άσκηση.
// theory / problems: τα n των περιπτώσεων (101+ = Θ, 201+ = Π, 230 = Π18).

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
};

export const PISTES: Pista[] = [
  {
    id: "p1", short: "Η έλξη", title: "Δύο μάζες τραβιούνται",
    goal: "Ο νόμος του Newton, τι είναι το πεδίο και η ένταση, και πού μηδενίζεται.",
    beats: [[5, [0, 1, 2]]], cards: ["vivlio-1", "vivlio-2", "vivlio-3"], types: [1, 2, 3],
    quiz: ["E1", "E2", "E3", "E14", "D1", "M8", "M9"], drills: [1], theory: [101, 104], problems: [201, 202],
  },
  {
    id: "p2", short: "Πεδίο Γης", title: "Το πεδίο της Γης: ένταση και δυναμικό",
    goal: "Όσο ανεβαίνεις, τι γίνεται το g και το V, και πόσο έργο κάνει το πεδίο.",
    beats: [[1, [0, 1, 2, 3, 4, 5]]], cards: ["vivlio-6", "vivlio-4", "vivlio-5", "vivlio-8", "vivlio-9"], types: [4, 5, 6, 7, 8, 9],
    quiz: ["E4", "E5", "E6", "E8", "E11", "M2", "M3", "M4", "M11", "D10"], drills: [4, 6, 7, 8, 9], theory: [102, 103, 105, 106, 113, 115], problems: [204, 214],
  },
  {
    id: "p3", short: "Διαφυγή", title: "Το πετάω προς τα πάνω: γυρίζει ή φεύγει;",
    goal: "Διατήρηση της ενέργειας, μέγιστο ύψος και ταχύτητα διαφυγής.",
    beats: [[2, [0, 1, 2, 3, 4, 5, 6, 7]]], cards: ["vivlio-12"], types: [10, 12, 13],
    quiz: ["E10", "M5", "M12", "M13", "D5", "D6", "D11"], drills: [12], theory: [107, 108], problems: [205, 206, 207],
  },
  {
    id: "p4", short: "Πτώση", title: "Πέφτει προς τη Γη",
    goal: "Η δυναμική ενέργεια γίνεται κινητική: από ψηλά, από το άπειρο, μέσα στον αέρα.",
    beats: [[3, [0, 1, 2, 3, 4, 5]]], cards: [], types: [11],
    quiz: ["D4"], drills: [], theory: [], problems: [],
  },
  {
    id: "p5", short: "Δορυφόροι", title: "Δορυφόροι: ταχύτητα, περίοδος, ενέργεια",
    goal: "Βάρος = κεντρομόλος, Kepler, αλλαγή τροχιάς, γεωστατικός, έλλειψη.",
    beats: [[4, [0, 1, 2, 3, 4, 5, 6, 7, 8]]], cards: ["vivlio-10", "vivlio-11"], types: [14, 15, 16, 17, 18],
    quiz: ["E9", "E12", "E13", "M6", "M7", "M14", "D2", "D3", "D7", "D8", "D12"], drills: [14, 15, 16], theory: [109, 110, 112], problems: [209, 210, 215, 216, 217, 230],
  },
  {
    id: "p6", short: "Πολλά σώματα", title: "Σώματα ελεύθερα, έκρηξη, κρούση, διπλός αστέρας",
    goal: "Εδώ μπαίνει και η διατήρηση της ορμής, μαζί με την ενέργεια.",
    beats: [[5, [3, 4, 5]]], cards: ["vivlio-7"], types: [],
    quiz: ["E7", "M1", "M10", "D9"], drills: [], theory: [], problems: [203, 208, 211, 212, 213],
  },
  {
    id: "p7", short: "Ζυγαριά", title: "Βάρος, φαινόμενο βάρος, αβαρία",
    goal: "Τι δείχνει η ζυγαριά στο ασανσέρ, στον δορυφόρο και στον ισημερινό.",
    beats: [[6, [0, 1, 2, 3, 4, 5]]], cards: [], types: [],
    quiz: [], drills: [], theory: [114], problems: [],
  },
];

export const FINAL = { id: "telos", short: "Τελική μάχη", title: "Τελική μάχη: όλο το κεφάλαιο" };
export const FINAL_THEORY = [111];
export const FINAL_CARDS = ["vivlio-14"];
