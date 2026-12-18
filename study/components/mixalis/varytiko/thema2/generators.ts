// Θέμα 2 · Βαρυτικό πεδίο: γεννήτριες ερωτήσεων.
// Κάθε γεννήτρια φτιάχνει μια ερώτηση τύπου Τράπεζας Θεμάτων (επιλογή α/β/γ + αιτιολόγηση)
// με νέους αριθμούς κάθε φορά. Κάθε λάθος επιλογή είναι δεμένη με μια παρανόηση (MisId).

import type { MisId } from "./misconceptions";

export type SkillId =
  | "newton"
  | "ypsos"
  | "planitis"
  | "midenismos"
  | "dynamiko"
  | "ergo"
  | "diafygi"
  | "doryforos"
  | "energeies"
  | "ektoxeysi";

export type Level = 1 | 2 | 3;

export type Opt = { t: string; ok?: boolean; mis?: MisId };
export type Step = { q: string; opts: Opt[] };

export type Fig =
  | { k: "two"; N: string; ratioPx: number; newton?: boolean }
  | { k: "height"; pts: { lab: string; r: number | "inf" }[] }
  | { k: "planets"; a: string; kR: number }
  | { k: "orbits"; r1: number; r2: number }
  | { k: "path" }
  | { k: "launch"; hR: number | null };

export type Question = {
  skill: SkillId;
  level: Level;
  /** Τι είδους άσκηση είναι (φαίνεται πάνω από την εκφώνηση). */
  kind: string;
  stem: string;
  fig?: Fig;
  /** Μέρος Α: η επιλογή (4 μονάδες). */
  a: Step;
  /** Μέρος Β, βήμα 1: από ποιον νόμο/τύπο ξεκινάς (4 μονάδες). */
  b1: Step;
  /** Μέρος Β, βήμα 2: ποια σχέση/λόγος προκύπτει (4 μονάδες). */
  b2: Step;
  /** Η πλήρης αιτιολόγηση όπως γράφεται στο γραπτό. */
  sol: string[];
  /** Όλες οι παρανοήσεις που «παγιδεύει» η ερώτηση. */
  tags: MisId[];
};

export type Skill = { id: SkillId; title: string; short: string; mis: MisId[] };

export const SKILLS: Skill[] = [
  { id: "newton", title: "Νόμος Newton: πώς αλλάζει η δύναμη", short: "Newton", mis: ["inv1", "inverse", "FvsU", "lin"] },
  { id: "ypsos", title: "Ένταση g σε ύψος h", short: "g σε ύψος", mis: ["inv1", "hR"] },
  { id: "planitis", title: "Ένταση σε άλλον πλανήτη", short: "Άλλος πλανήτης", mis: ["inv1", "inverse", "density"] },
  { id: "midenismos", title: "Πού μηδενίζεται η ένταση ανάμεσα σε δύο μάζες", short: "g = 0", mis: ["lin", "closeHeavy", "VforG", "signV"] },
  { id: "dynamiko", title: "Δυναμικό και δυναμική ενέργεια", short: "Δυναμικό", mis: ["power2", "hR", "signV", "UvsV"] },
  { id: "ergo", title: "Έργο του βάρους από Α σε Β", short: "Έργο", mis: ["signW", "mgh", "hR", "zeroInf", "path", "inverse"] },
  { id: "diafygi", title: "Ταχύτητα διαφυγής", short: "Διαφυγή", mis: ["mass", "sqrt", "power2", "inverse", "hR", "orbitEsc", "mgh"] },
  { id: "doryforos", title: "Δορυφόροι: ταχύτητα και περίοδος", short: "Δορυφόροι", mis: ["sqrt", "higherFaster", "lin", "hR", "orbitEsc"] },
  { id: "energeies", title: "Ενέργειες δορυφόρου", short: "Ενέργειες", mis: ["Esat", "signV", "power2", "Uonly", "higherFaster"] },
  { id: "ektoxeysi", title: "Εκτόξευση: ως πού θα φτάσει", short: "Εκτόξευση", mis: ["mgh", "hR", "finalE", "zeroInf", "sqrt"] },
];

/* ----------------------------- τυχαιότητα ----------------------------- */

export type Rng = () => number;

export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(r: Rng, arr: readonly T[]): T {
  return arr[Math.floor(r() * arr.length)];
}

function shuffle<T>(r: Rng, arr: T[]): T[] {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* ----------------------------- αριθμοί ----------------------------- */

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

function red(n: number, d: number): [number, number] {
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  return [n / g, d / g];
}

/** (n/d)·sym, π.χ. mul(1,4,"F") = "F/4", mul(9,4,"g₀") = "9g₀/4". */
export function mul(n: number, d: number, sym: string): string {
  [n, d] = red(n, d);
  if (n === 0) return "0";
  const sign = n < 0 ? "−" : "";
  n = Math.abs(n);
  if (n === 1 && d === 1) return sign + sym;
  if (d === 1) return `${sign}${n}${sym}`;
  if (n === 1) return `${sign}${sym}/${d}`;
  return `${sign}${n}${sym}/${d}`;
}

/** Σκέτο κλάσμα: fr(1,4) = "1/4", fr(4,1) = "4". */
export function fr(n: number, d: number): string {
  [n, d] = red(n, d);
  const sign = n < 0 ? "−" : "";
  return d === 1 ? `${sign}${Math.abs(n)}` : `${sign}${Math.abs(n)}/${d}`;
}

/** (n/d)·num/den, π.χ. expr(1,2,"G·M·m","R") = "G·M·m/2R". */
export function expr(n: number, d: number, num: string, den: string): string {
  [n, d] = red(n, d);
  if (n === 0) return "0";
  const sign = n < 0 ? "−" : "";
  n = Math.abs(n);
  return `${sign}${n === 1 ? "" : n}${num}/${d === 1 ? "" : d}${den}`;
}

function sqFactor(x: number): [number, number] {
  let a = 1;
  let rest = x;
  for (let f = 2; f * f <= rest; f++) {
    while (rest % (f * f) === 0) {
      rest /= f * f;
      a *= f;
    }
  }
  return [a, rest];
}

/** sym·√(p/q) απλοποιημένο: √(1/4)·υ = "υ/2", √(1/2)·υ = "υ/√2", √8 = "2√2·υ". */
export function sq(p: number, q: number, sym: string): string {
  [p, q] = red(p, q);
  const [a0, p1] = sqFactor(p);
  const [b0, q1] = sqFactor(q);
  const [a, b] = red(a0, b0);
  if (p1 === 1 && q1 === 1) return mul(a, b, sym);
  if (p1 === 1) return `${a === 1 ? "" : a}${sym}/${b === 1 ? "" : b}√${q1}`;
  // ρητοποίηση: √(p/q) = √(p·q)/q
  const [c0, rest] = sqFactor(p * q);
  const [c, d] = red(c0, q);
  const top = `${c === 1 ? "" : c}√${rest}·${sym}`;
  return d === 1 ? top : `${top}/${d}`;
}

/* ----------------------------- επιλογές ----------------------------- */

type Cand = { t: string; v?: number; mis: MisId };

const near = (x: number, y: number) => Math.abs(x - y) < 1e-9 * Math.max(1, Math.abs(x), Math.abs(y));

/** Σωστή + 2 λάθος (διαφορετικές τιμές), με προτεραιότητα στην παρανόηση-στόχο. */
function choose(r: Rng, correct: { t: string; v?: number }, cands: Cand[], target?: MisId): Opt[] {
  const seen: { t: string; v?: number }[] = [correct];
  const clash = (c: { t: string; v?: number }) =>
    seen.some((s) => s.t === c.t || (s.v !== undefined && c.v !== undefined && near(s.v, c.v)));
  const valid: Cand[] = [];
  for (const c of cands) {
    if (c.v !== undefined && !Number.isFinite(c.v)) continue;
    if (clash(c)) continue;
    seen.push(c);
    valid.push(c);
  }
  const ordered = [
    ...shuffle(r, valid.filter((c) => c.mis === target)),
    ...shuffle(r, valid.filter((c) => c.mis !== target)),
  ];
  if (ordered.length < 2) throw new Error(`Λίγες λάθος επιλογές για «${correct.t}»`);
  const opts: Opt[] = [{ t: correct.t, ok: true }, ...ordered.slice(0, 2).map((c) => ({ t: c.t, mis: c.mis }))];
  return shuffle(r, opts);
}

function step(r: Rng, q: string, ok: string, wrong: [string, MisId][], target?: MisId): Step {
  return { q, opts: choose(r, { t: ok }, wrong.map(([t, mis]) => ({ t, mis })), target) };
}

function build(q: Omit<Question, "tags">): Question {
  const tags = new Set<MisId>();
  for (const s of [q.a, q.b1, q.b2]) for (const o of s.opts) if (o.mis) tags.add(o.mis);
  return { ...q, tags: [...tags] };
}

const Q_FORMULA = "Από ποιον νόμο ή τύπο ξεκινά η αιτιολόγηση;";
const Q_RELATION = "Ποια σχέση γράφεις μετά, για να καταλήξεις;";

/* ----------------------------- 1. Νόμος Newton ----------------------------- */

function genNewton(L: Level, r: Rng, target?: MisId): Question {
  const b1 = step(r, Q_FORMULA, "F = G·m₁·m₂/r²", [
    ["F = G·m₁·m₂/r", "inv1"],
    ["F = −G·m₁·m₂/r", "FvsU"],
  ], target);

  if (L === 3) {
    const n = pick(r, [4, 9, 2, 3]);
    const up = r() < 0.5;
    const correct = up ? { t: sq(1, n, "r"), v: 1 / Math.sqrt(n) } : { t: sq(n, 1, "r"), v: Math.sqrt(n) };
    const cands: Cand[] = up
      ? [
          { t: mul(1, n, "r"), v: 1 / n, mis: "lin" },
          { t: sq(n, 1, "r"), v: Math.sqrt(n), mis: "inverse" },
        ]
      : [
          { t: mul(n, 1, "r"), v: n, mis: "lin" },
          { t: sq(1, n, "r"), v: 1 / Math.sqrt(n), mis: "inverse" },
        ];
    const fWord = up ? `${n}F` : `F/${n}`;
    return build({
      skill: "newton",
      level: L,
      kind: "Νόμος Newton · βρίσκω τη νέα απόσταση",
      stem: `Δύο σημειακές μάζες m₁ και m₂ απέχουν r και έλκονται με δύναμη μέτρου F. Σε ποια απόσταση r′ πρέπει να τις φέρουμε ώστε η δύναμη να γίνει ${fWord};`,
      fig: { k: "two", N: "m₂", ratioPx: 1, newton: true },
      a: { q: "Η νέα απόσταση είναι r′ =", opts: choose(r, correct, cands, target) },
      b1,
      b2: step(r, Q_RELATION, "F′/F = (r/r′)²", [
        ["F′/F = r/r′", "lin"],
        ["F′/F = (r′/r)²", "inverse"],
      ], target),
      sol: [
        "Από τον νόμο της παγκόσμιας έλξης: F = G·m₁·m₂/r² και F′ = G·m₁·m₂/r′².",
        "Διαιρώ κατά μέλη (τα G, m₁, m₂ απλοποιούνται): F′/F = (r/r′)².",
        `Θέλω F′/F = ${up ? n : `1/${n}`}, άρα (r/r′)² = ${up ? n : `1/${n}`} ⇒ r/r′ = ${up ? `√${n}` : `1/√${n}`}.`,
        `Άρα r′ = ${correct.t}. ${up ? "Μεγαλύτερη δύναμη θέλει μικρότερη απόσταση" : "Μικρότερη δύναμη θέλει μεγαλύτερη απόσταση"}, όπως περιμέναμε.`,
      ],
    });
  }

  let a = 1;
  let massText = "";
  if (L === 2) {
    if (r() < 0.5) {
      a = pick(r, [2, 3, 4]);
      massText = `η μάζα m₁ γίνεται ${a}m₁ και `;
    } else {
      const b = pick(r, [2, 3]);
      a = b * b;
      massText = `και οι δύο μάζες γίνονται ${b} φορές μεγαλύτερες και `;
    }
  }
  const k = pick(r, L === 1 ? [2, 3, 4] : [2, 3]);
  const far = L === 2 ? true : r() < 0.6;
  // F′/F = a·(r/r′)², r′ = k·r (far) ή r/k
  const [cn, cd] = far ? [a, k * k] : [a * k * k, 1];
  const [in1n, in1d] = far ? [a, k] : [a * k, 1];
  const [ivn, ivd] = far ? [a * k * k, 1] : [a, k * k];
  const distText = far ? `${k}r` : `r/${k}`;
  return build({
    skill: "newton",
    level: L,
    kind: L === 1 ? "Νόμος Newton · αλλάζει η απόσταση" : "Νόμος Newton · αλλάζουν μάζα και απόσταση",
    stem: `Δύο σημειακές μάζες m₁ και m₂ απέχουν r και έλκονται με δύναμη μέτρου F. Αν ${massText}η απόστασή τους γίνει ${distText}, το μέτρο της δύναμης γίνεται:`,
    fig: { k: "two", N: "m₂", ratioPx: 1, newton: true },
    a: {
      q: "F′ =",
      opts: choose(r, { t: mul(cn, cd, "F"), v: cn / cd }, [
        { t: mul(in1n, in1d, "F"), v: in1n / in1d, mis: "inv1" },
        { t: mul(ivn, ivd, "F"), v: ivn / ivd, mis: "inverse" },
      ], target),
    },
    b1,
    b2: step(r, Q_RELATION, "F′/F = (m₁′·m₂′)/(m₁·m₂) · (r/r′)²", [
      ["F′/F = (m₁′·m₂′)/(m₁·m₂) · (r/r′)", "inv1"],
      ["F′/F = (m₁′·m₂′)/(m₁·m₂) · (r′/r)²", "inverse"],
    ], target),
    sol: [
      "Από τον νόμο της παγκόσμιας έλξης: F = G·m₁·m₂/r².",
      `Μετά την αλλαγή: F′ = G·m₁′·m₂′/r′², με ${a === 1 ? "ίδιες μάζες" : `γινόμενο μαζών ${a} φορές μεγαλύτερο`} και r′ = ${distText}.`,
      `Διαιρώ κατά μέλη: F′/F = ${a === 1 ? "" : `${a}·`}(r/r′)² = ${a === 1 ? "" : `${a}·`}${far ? `(1/${k})²` : `${k}²`} = ${fr(cn, cd)}.`,
      `Άρα F′ = ${mul(cn, cd, "F")}.`,
    ],
  });
}

/* ----------------------------- 2. g σε ύψος ----------------------------- */

function genYpsos(L: Level, r: Rng, target?: MisId): Question {
  const b1 = step(r, Q_FORMULA, "g = G·M/(R + h)²", [
    ["g = G·M/h²", "hR"],
    ["g = G·M/(R + h)", "inv1"],
  ], target);
  const b2 = step(r, Q_RELATION, "g/g₀ = R²/(R + h)²", [
    ["g/g₀ = R²/h²", "hR"],
    ["g/g₀ = R/(R + h)", "inv1"],
  ], target);

  if (L === 3) {
    const s = pick(r, [2, 3, 4]);
    const n = s * s;
    return build({
      skill: "ypsos",
      level: L,
      kind: "Ένταση σε ύψος · βρίσκω το ύψος",
      stem: `Η ένταση του βαρυτικού πεδίου στην επιφάνεια της Γης (ακτίνα R) είναι g₀. Σε ποιο ύψος h από την επιφάνεια η ένταση γίνεται g₀/${n};`,
      fig: { k: "height", pts: [{ lab: "h = ;", r: s }] },
      a: {
        q: "Το ύψος είναι h =",
        opts: choose(r, { t: mul(s - 1, 1, "R"), v: s - 1 }, [
          { t: mul(s, 1, "R"), v: s, mis: "hR" },
          { t: mul(n - 1, 1, "R"), v: n - 1, mis: "inv1" },
        ], target),
      },
      b1,
      b2,
      sol: [
        "Η ένταση σε απόσταση r από το κέντρο είναι g = G·M/r², με r = R + h.",
        "Στην επιφάνεια g₀ = G·M/R². Διαιρώ: g/g₀ = R²/(R + h)².",
        `Θέλω g/g₀ = 1/${n} ⇒ (R + h)/R = ${s} ⇒ R + h = ${mul(s, 1, "R")}.`,
        `Άρα h = ${mul(s - 1, 1, "R")} (το r = ${mul(s, 1, "R")} είναι η απόσταση από το ΚΕΝΤΡΟ, όχι το ύψος).`,
      ],
    });
  }

  // h = (p/q)·R
  const [p, q] = L === 1 ? pick(r, [[1, 1], [2, 1]] as const) : pick(r, [[1, 2], [3, 1], [1, 3]] as const);
  const rn = p + q; // r = (rn/q)·R
  const sym = r() < 0.5 ? "g₀" : "w";
  const what = sym === "g₀" ? "Η ένταση του πεδίου στην επιφάνεια της Γης είναι g₀" : "Ένα σώμα έχει βάρος w στην επιφάνεια της Γης";
  const ask = sym === "g₀" ? "η ένταση γίνεται:" : "το βάρος του γίνεται:";
  const hText = mul(p, q, "R");
  return build({
    skill: "ypsos",
    level: L,
    kind: sym === "g₀" ? "Ένταση σε ύψος h" : "Βάρος σε ύψος h",
    stem: `${what} (ακτίνα Γης R). Σε ύψος h = ${hText} από την επιφάνεια ${ask}`,
    fig: { k: "height", pts: [{ lab: `h = ${hText}`, r: rn / q }] },
    a: {
      q: `${sym === "g₀" ? "g" : "w′"} =`,
      opts: choose(r, { t: mul(q * q, rn * rn, sym), v: (q * q) / (rn * rn) }, [
        { t: mul(q, rn, sym), v: q / rn, mis: "inv1" },
        { t: mul(q * q, p * p, sym), v: (q * q) / (p * p), mis: "hR" },
      ], target),
    },
    b1,
    b2,
    sol: [
      `Η απόσταση από το κέντρο είναι r = R + h = ${mul(rn, q, "R")}.`,
      "Ένταση: g = G·M/r² και στην επιφάνεια g₀ = G·M/R². Διαιρώ: g/g₀ = R²/r².",
      `g/g₀ = (R / ${mul(rn, q, "R")})² = (${fr(q, rn)})² = ${fr(q * q, rn * rn)}.`,
      sym === "g₀"
        ? `Άρα g = ${mul(q * q, rn * rn, "g₀")}.`
        : `Το βάρος είναι w = m·g, η μάζα δεν αλλάζει, άρα w′ = ${mul(q * q, rn * rn, "w")}.`,
    ],
  });
}

/* ----------------------------- 3. Άλλος πλανήτης ----------------------------- */

function genPlanitis(L: Level, r: Rng, target?: MisId): Question {
  if (L === 3) {
    const k = pick(r, [2, 3]);
    return build({
      skill: "planitis",
      level: L,
      kind: "Άλλος πλανήτης · ίδια πυκνότητα",
      stem: `Ένας πλανήτης έχει την ίδια (μέση) πυκνότητα με τη Γη και ακτίνα ${k}R, όπου R η ακτίνα της Γης. Αν στην επιφάνεια της Γης η ένταση είναι g₀, στην επιφάνεια του πλανήτη η ένταση είναι:`,
      fig: { k: "planets", a: "ίδια ρ", kR: k },
      a: {
        q: "g_Π =",
        opts: choose(r, { t: mul(k, 1, "g₀"), v: k }, [
          { t: mul(1, k * k, "g₀"), v: 1 / (k * k), mis: "density" },
          { t: mul(k ** 3, 1, "g₀"), v: k ** 3, mis: "density" },
          { t: mul(1, k, "g₀"), v: 1 / k, mis: "inverse" },
        ], target),
      },
      b1: step(r, Q_FORMULA, "g = G·M/R² με M = ρ·(4/3)·π·R³", [
        ["g = G·M/R² με την ίδια M", "density"],
        ["g = G·M/R με M = ρ·(4/3)·π·R³", "inv1"],
      ], target),
      b2: step(r, Q_RELATION, "g = (4/3)·π·G·ρ·R ⇒ g ∝ R", [
        ["g ∝ 1/R²", "density"],
        ["g ∝ R³", "density"],
      ], target),
      sol: [
        "Η μάζα ενός πλανήτη είναι M = ρ·V = ρ·(4/3)·π·R³.",
        "Άρα g = G·M/R² = G·ρ·(4/3)·π·R³/R² = (4/3)·π·G·ρ·R.",
        `Με ίδια ρ: g_Π/g₀ = R_Π/R = ${k}.`,
        `Άρα g_Π = ${mul(k, 1, "g₀")}. (Η μάζα δεν μένει ίδια: είναι ${k ** 3} φορές μεγαλύτερη.)`,
      ],
    });
  }
  const [a, k]: readonly [number, number] =
    L === 1
      ? pick(r, [[1, 2], [1, 3], [1, 4]] as const)
      : pick(r, [[8, 2], [2, 2], [3, 3], [16, 2], [9, 3], [4, 2], [27, 3]] as const);
  const mText = a === 1 ? "ίδια μάζα με τη Γη" : `μάζα ${a}M`;
  const rText = k === 1 ? "ίδια ακτίνα με τη Γη" : `ακτίνα ${k}R`;
  return build({
    skill: "planitis",
    level: L,
    kind: "Ένταση σε άλλον πλανήτη",
    stem: `Ένας πλανήτης έχει ${mText} και ${rText}, όπου M και R η μάζα και η ακτίνα της Γης. Αν στην επιφάνεια της Γης η ένταση είναι g₀, στην επιφάνεια του πλανήτη η ένταση είναι:`,
    fig: { k: "planets", a: a === 1 ? "M" : `${a}M`, kR: k },
    a: {
      q: "g_Π =",
      opts: choose(r, { t: mul(a, k * k, "g₀"), v: a / (k * k) }, [
        { t: mul(a, k, "g₀"), v: a / k, mis: "inv1" },
        { t: mul(a * k * k, 1, "g₀"), v: a * k * k, mis: "inverse" },
        { t: mul(k * k, a, "g₀"), v: (k * k) / a, mis: "inverse" },
      ], target),
    },
    b1: step(r, Q_FORMULA, "g = G·M/R²", [
      ["g = G·M/R", "inv1"],
      ["g = G·R²/M", "inverse"],
    ], target),
    b2: step(r, Q_RELATION, "g_Π/g₀ = (M_Π/M)·(R/R_Π)²", [
      ["g_Π/g₀ = (M_Π/M)·(R/R_Π)", "inv1"],
      ["g_Π/g₀ = (M_Π/M)·(R_Π/R)²", "inverse"],
    ], target),
    sol: [
      "Η ένταση στην επιφάνεια ενός πλανήτη είναι g = G·M/R².",
      "Γράφω τον τύπο για τον πλανήτη και για τη Γη και διαιρώ: g_Π/g₀ = (M_Π/M)·(R/R_Π)².",
      `g_Π/g₀ = ${a}·(1/${k})² = ${fr(a, k * k)}.`,
      `Άρα g_Π = ${mul(a, k * k, "g₀")}.`,
    ],
  });
}

/* ----------------------------- 4. Σημείο μηδενικής έντασης ----------------------------- */

function genMidenismos(L: Level, r: Rng, target?: MisId): Question {
  const theory = L === 2 && (target === "VforG" || target === "signV" || (!target && r() < 0.4));
  if (theory) {
    return build({
      skill: "midenismos",
      level: L,
      kind: "Θεωρία · ένταση ή δυναμικό;",
      stem: "Δύο σημειακές μάζες m και 4m απέχουν d. Στο σημείο Σ ανάμεσά τους, όπου η ολική ένταση του πεδίου είναι μηδέν, το ολικό δυναμικό:",
      fig: { k: "two", N: "4m", ratioPx: 2 },
      a: {
        q: "Στο Σ το δυναμικό είναι:",
        opts: choose(r, { t: "αρνητικό (διάφορο του μηδενός)" }, [
          { t: "μηδέν, όπως και η ένταση", mis: "VforG" },
          { t: "θετικό", mis: "signV" },
        ], target),
      },
      b1: step(r, Q_FORMULA, "V = −G·M/r: κάθε μάζα δίνει αρνητικό δυναμικό", [
        ["Οι εντάσεις είναι αντίθετες, άρα αλληλοαναιρούνται και τα δυναμικά", "VforG"],
        ["V = +G·M/r: κάθε μάζα δίνει θετικό δυναμικό", "signV"],
      ], target),
      b2: step(r, Q_RELATION, "V_Σ = V₁ + V₂ (άθροισμα αριθμών, χωρίς διανύσματα)", [
        ["V_Σ = V₁ − V₂ (αφαιρώ γιατί έχουν αντίθετη φορά)", "VforG"],
        ["V_Σ = |V₁| + |V₂| > 0", "signV"],
      ], target),
      sol: [
        "Η ένταση είναι διάνυσμα: στο Σ οι δύο εντάσεις έχουν ίσα μέτρα και αντίθετες φορές, άρα g_{ολ} = 0.",
        "Το δυναμικό είναι μονόμετρο μέγεθος: V_Σ = V₁ + V₂ = −G·m/x − G·4m/(d − x).",
        "Και οι δύο όροι είναι αρνητικοί, άρα το άθροισμα είναι αρνητικό.",
        "Άρα V_Σ < 0, όχι μηδέν. Στο βαρυτικό πεδίο το δυναμικό μηδενίζεται μόνο στο άπειρο.",
      ],
    });
  }
  const N = L === 1 ? 4 : L === 2 ? pick(r, [9, 16]) : pick(r, [2, 3]);
  const s = Math.sqrt(N);
  const perfect = Number.isInteger(s);
  const correct = perfect
    ? { t: mul(1, s + 1, "d"), v: 1 / (s + 1) }
    : { t: N === 2 ? "(√2 − 1)·d" : "(√3 − 1)·d/2", v: 1 / (1 + s) };
  const rootN = perfect ? `${s}` : `√${N}`;
  const heavySide = perfect
    ? { t: mul(s, s + 1, "d"), v: s / (s + 1) }
    : { t: N === 2 ? "(2 − √2)·d" : "(3 − √3)·d/2", v: s / (1 + s) };
  return build({
    skill: "midenismos",
    level: L,
    kind: "Σημείο όπου η ολική ένταση είναι μηδέν",
    stem: `Δύο σημειακές μάζες m και ${N}m απέχουν απόσταση d. Το σημείο Σ ανάμεσά τους, όπου η ολική ένταση του βαρυτικού πεδίου είναι μηδέν, απέχει από τη μάζα m:`,
    fig: { k: "two", N: `${N}m`, ratioPx: Math.min(2.4, 1 + Math.log2(N) / 3) },
    a: {
      q: "x =",
      opts: choose(r, correct, [
        { t: mul(1, N + 1, "d"), v: 1 / (N + 1), mis: "lin" },
        { ...heavySide, mis: "closeHeavy" },
      ], target),
    },
    b1: step(r, Q_FORMULA, `G·m/x² = G·${N}m/(d − x)²`, [
      [`G·m/x = G·${N}m/(d − x)`, "VforG"],
      [`G·${N}m/x² = G·m/(d − x)²`, "closeHeavy"],
    ], target),
    b2: step(r, Q_RELATION, `(d − x)/x = ${rootN}`, [
      [`(d − x)/x = ${N}`, "lin"],
      [`x/(d − x) = ${rootN}`, "closeHeavy"],
    ], target),
    sol: [
      "Στο Σ οι δύο εντάσεις έχουν αντίθετες φορές, άρα για να είναι g_{ολ} = 0 πρέπει να έχουν ίσα μέτρα: g₁ = g₂.",
      `G·m/x² = G·${N}m/(d − x)² ⇒ (d − x)²/x² = ${N}.`,
      `Παίρνω θετική ρίζα (x < d): (d − x)/x = ${rootN} ⇒ d = x·(1 + ${rootN}).`,
      `Άρα x = d/(1 + ${rootN}) = ${correct.t}. Το Σ είναι πιο κοντά στη μικρή μάζα m.`,
    ],
  });
}

/* ----------------------------- 5. Δυναμικό ----------------------------- */

function genDynamiko(L: Level, r: Rng, target?: MisId): Question {
  const b1V = step(r, Q_FORMULA, "V = −G·M/r", [
    ["V = −G·M/r²", "power2"],
    ["V = +G·M/r", "signV"],
  ], target);
  const b2V = step(r, Q_RELATION, "V/V₀ = R/(R + h)", [
    ["V/V₀ = R²/(R + h)²", "power2"],
    ["V/V₀ = R/h", "hR"],
  ], target);

  if (L === 3) {
    const n = pick(r, [2, 3, 4]);
    const s = Math.sqrt(n);
    return build({
      skill: "dynamiko",
      level: L,
      kind: "Δυναμικό · βρίσκω το ύψος",
      stem: `Στην επιφάνεια της Γης (ακτίνα R) το δυναμικό του βαρυτικού πεδίου είναι V₀. Σε ποιο ύψος h από την επιφάνεια το δυναμικό γίνεται V₀/${n};`,
      fig: { k: "height", pts: [{ lab: "h = ;", r: n }] },
      a: {
        q: "h =",
        opts: choose(r, { t: mul(n - 1, 1, "R"), v: n - 1 }, [
          { t: mul(n, 1, "R"), v: n, mis: "hR" },
          { t: Number.isInteger(s) ? mul(s - 1, 1, "R") : `(√${n} − 1)·R`, v: s - 1, mis: "power2" },
        ], target),
      },
      b1: b1V,
      b2: b2V,
      sol: [
        "Δυναμικό σε απόσταση r από το κέντρο: V = −G·M/r. Στην επιφάνεια V₀ = −G·M/R.",
        "Διαιρώ: V/V₀ = R/r με r = R + h (χωρίς τετράγωνο!).",
        `Θέλω V/V₀ = 1/${n} ⇒ r = ${mul(n, 1, "R")}.`,
        `Άρα h = r − R = ${mul(n - 1, 1, "R")}.`,
      ],
    });
  }

  if (L === 2 && (target === "signV" || (!target && r() < 0.35))) {
    return build({
      skill: "dynamiko",
      level: L,
      kind: "Θεωρία · σύγκριση δυναμικών",
      stem: "Τα σημεία Α και Β βρίσκονται σε ύψη R και 3R αντίστοιχα από την επιφάνεια της Γης (ακτίνα R). Για τα δυναμικά V_Α και V_Β του βαρυτικού πεδίου ισχύει:",
      fig: { k: "height", pts: [{ lab: "Α", r: 2 }, { lab: "Β", r: 4 }] },
      a: {
        q: "Ισχύει:",
        opts: choose(r, { t: "V_Α = 2V_Β, άρα V_Α < V_Β" }, [
          { t: "V_Α = 2V_Β, άρα V_Α > V_Β", mis: "signV" },
          { t: "V_Α = 4V_Β", mis: "power2" },
          { t: "V_Α = 3V_Β", mis: "hR" },
        ], target),
      },
      b1: b1V,
      b2: step(r, Q_RELATION, "V_Α/V_Β = r_Β/r_Α = 4R/2R, και τα δύο αρνητικά", [
        ["V_Α/V_Β = (r_Β/r_Α)²", "power2"],
        ["V_Α/V_Β = h_Β/h_Α = 3R/R", "hR"],
      ], target),
      sol: [
        "Οι αποστάσεις από το κέντρο είναι r_Α = R + R = 2R και r_Β = R + 3R = 4R.",
        "V = −G·M/r ⇒ V_Α/V_Β = r_Β/r_Α = 4R/2R = 2 ⇒ V_Α = 2V_Β.",
        "Τα δυναμικά είναι αρνητικά: αν V_Β = −x, τότε V_Α = −2x, που είναι μικρότερο.",
        "Άρα V_Α < V_Β: πιο κοντά στη Γη το δυναμικό είναι πιο αρνητικό.",
      ],
    });
  }

  const k = pick(r, L === 1 ? [1, 2, 3] : [1, 2, 3, 4]);
  if (L === 2) {
    // U σώματος μάζας 2m σε ύψος kR, όταν U₀ για μάζα m στην επιφάνεια
    return build({
      skill: "dynamiko",
      level: L,
      kind: "Δυναμική ενέργεια · άλλη μάζα, άλλο ύψος",
      stem: `Ένα σώμα μάζας m στην επιφάνεια της Γης (ακτίνα R) έχει δυναμική ενέργεια U₀. Ένα σώμα μάζας 2m σε ύψος h = ${mul(k, 1, "R")} από την επιφάνεια έχει δυναμική ενέργεια:`,
      fig: { k: "height", pts: [{ lab: `h = ${mul(k, 1, "R")}`, r: k + 1 }] },
      a: {
        q: "U =",
        opts: choose(r, { t: mul(2, k + 1, "U₀"), v: 2 / (k + 1) }, [
          { t: mul(1, k + 1, "U₀"), v: 1 / (k + 1), mis: "UvsV" },
          { t: mul(2, (k + 1) ** 2, "U₀"), v: 2 / (k + 1) ** 2, mis: "power2" },
          { t: mul(2, k, "U₀"), v: 2 / k, mis: "hR" },
        ], target),
      },
      b1: step(r, Q_FORMULA, "U = m·V = −G·M·m/r", [
        ["U = V = −G·M/r (δεν εξαρτάται από τη μάζα)", "UvsV"],
        ["U = −G·M·m/r²", "power2"],
      ], target),
      b2: step(r, Q_RELATION, "U/U₀ = (2m/m)·R/(R + h)", [
        ["U/U₀ = R/(R + h)", "UvsV"],
        ["U/U₀ = (2m/m)·R²/(R + h)²", "power2"],
      ], target),
      sol: [
        "Δυναμική ενέργεια: U = −G·M·m/r, με r από το κέντρο.",
        `Για το σώμα 2m: r = R + ${mul(k, 1, "R")} = ${mul(k + 1, 1, "R")}, άρα U = −G·M·2m/${mul(k + 1, 1, "R")}.`,
        `Διαιρώ με U₀ = −G·M·m/R: U/U₀ = 2·R/${mul(k + 1, 1, "R")} = ${fr(2, k + 1)}.`,
        `Άρα U = ${mul(2, k + 1, "U₀")}.`,
      ],
    });
  }
  return build({
    skill: "dynamiko",
    level: L,
    kind: "Δυναμικό σε ύψος h",
    stem: `Στην επιφάνεια της Γης (ακτίνα R) το δυναμικό του βαρυτικού πεδίου είναι V₀. Σε ύψος h = ${mul(k, 1, "R")} από την επιφάνεια το δυναμικό είναι:`,
    fig: { k: "height", pts: [{ lab: `h = ${mul(k, 1, "R")}`, r: k + 1 }] },
    a: {
      q: "V =",
      opts: choose(r, { t: mul(1, k + 1, "V₀"), v: 1 / (k + 1) }, [
        { t: mul(1, (k + 1) ** 2, "V₀"), v: 1 / (k + 1) ** 2, mis: "power2" },
        { t: mul(1, k, "V₀"), v: 1 / k, mis: "hR" },
      ], target),
    },
    b1: b1V,
    b2: b2V,
    sol: [
      "Δυναμικό: V = −G·M/r, όπου r η απόσταση από το κέντρο της Γης.",
      `Στην επιφάνεια V₀ = −G·M/R. Στο ύψος r = R + h = ${mul(k + 1, 1, "R")}.`,
      `Διαιρώ: V/V₀ = R/r = R/${mul(k + 1, 1, "R")} = 1/${k + 1} (το δυναμικό δεν έχει τετράγωνο).`,
      `Άρα V = ${mul(1, k + 1, "V₀")}.`,
    ],
  });
}

/* ----------------------------- 6. Έργο βάρους ----------------------------- */

function wExpr(n: number, d: number) {
  return expr(n, d, "G·M·m", "R");
}

function genErgo(L: Level, r: Rng, target?: MisId): Question {
  const b1 = step(r, Q_FORMULA, "W_{Α→Β} = U_Α − U_Β", [
    ["W_{Α→Β} = U_Β − U_Α", "signW"],
    ["W = −m·g₀·(h_Β − h_Α)", "mgh"],
  ], target);

  if (L === 3) {
    if (target === "path" || (!target && r() < 0.5)) {
      return build({
        skill: "ergo",
        level: L,
        kind: "Θεωρία · εξαρτάται το έργο από τη διαδρομή;",
        stem: "Ένα σώμα μεταφέρεται από το σημείο Α στο σημείο Β του βαρυτικού πεδίου της Γης μία φορά κατά μήκος της ευθείας ΑΒ (έργο βάρους W₁) και μία φορά από μια πολύ μεγαλύτερη καμπύλη διαδρομή (έργο βάρους W₂). Ισχύει:",
        fig: { k: "path" },
        a: {
          q: "Ισχύει:",
          opts: choose(r, { t: "W₁ = W₂" }, [
            { t: "|W₂| > |W₁|, γιατί η καμπύλη διαδρομή είναι μεγαλύτερη", mis: "path" },
            { t: "W₁ = −W₂", mis: "signW" },
          ], target),
        },
        b1: step(r, Q_FORMULA, "Η βαρυτική δύναμη είναι συντηρητική", [
          ["W = F·s, όπου s το μήκος της διαδρομής", "path"],
          ["W = m·g·h", "mgh"],
        ], target),
        b2: step(r, Q_RELATION, "W₁ = W₂ = U_Α − U_Β", [
          ["W₂/W₁ = s₂/s₁", "path"],
          ["W₁ = U_Α − U_Β, W₂ = U_Β − U_Α", "signW"],
        ], target),
        sol: [
          "Η βαρυτική δύναμη είναι συντηρητική δύναμη.",
          "Το έργο μιας συντηρητικής δύναμης εξαρτάται μόνο από την αρχική και την τελική θέση, όχι από τη διαδρομή.",
          "Και στις δύο διαδρομές: W = U_Α − U_Β.",
          "Άρα W₁ = W₂.",
        ],
      });
    }
    const b = pick(r, [2, 3, 4]);
    // W1: R → bR ,  W2: bR → ∞ ;  W1/W2 = (1/b − 1)/(−1/b) = b − 1
    return build({
      skill: "ergo",
      level: L,
      kind: "Έργο βάρους · σύγκριση δύο μετακινήσεων",
      stem: `Ένα σώμα μεταφέρεται από την επιφάνεια της Γης (ακτίνα R) σε ύψος h = ${mul(b - 1, 1, "R")} (έργο βάρους W₁) και από εκεί στο άπειρο (έργο βάρους W₂). Ο λόγος W₁/W₂ είναι:`,
      fig: { k: "height", pts: [{ lab: "Α", r: 1 }, { lab: `h = ${mul(b - 1, 1, "R")}`, r: b }, { lab: "∞", r: "inf" }] },
      a: {
        q: "W₁/W₂ =",
        opts: choose(r, { t: `${b - 1}`, v: b - 1 }, [
          { t: fr(1, b - 1), v: 1 / (b - 1), mis: "inverse" },
          { t: "Δεν ορίζεται, γιατί W₂ = 0 (στο άπειρο V = 0)", mis: "zeroInf" },
          { t: `−${b - 1}`, v: -(b - 1), mis: "signW" },
        ] as Cand[], target),
      },
      b1,
      b2: step(r, Q_RELATION, "W = G·M·m·(1/r_Β − 1/r_Α)", [
        ["W = G·M·m·(1/r_Α − 1/r_Β)", "signW"],
        ["W_{→∞} = 0", "zeroInf"],
      ], target),
      sol: [
        "Έργο βάρους: W_{Α→Β} = U_Α − U_Β = G·M·m·(1/r_Β − 1/r_Α).",
        `W₁ (R → ${mul(b, 1, "R")}): G·M·m·(1/${b}R − 1/R) = ${wExpr(1 - b, b)}.`,
        `W₂ (${mul(b, 1, "R")} → ∞): G·M·m·(0 − 1/${b}R) = ${wExpr(-1, b)}. Δεν είναι 0!`,
        `W₁/W₂ = ${b - 1}. Και τα δύο έργα είναι αρνητικά, γιατί το σώμα απομακρύνεται.`,
      ],
    });
  }

  const pairs: [number, number | "inf"][] = L === 1 ? [[1, 2], [1, "inf"], [1, 3]] : [[2, 4], [4, 2], [2, 3], [3, 2], [2, "inf"]];
  const [a, b] = pick(r, pairs);
  const bInf = b === "inf";
  // W/(GMm/R) = 1/b − 1/a
  const [cn, cd] = bInf ? [-1, a] : red(a - (b as number), a * (b as number));
  const cands: Cand[] = [{ t: wExpr(-cn, cd), v: -cn / cd, mis: "signW" }];
  if (bInf) cands.push({ t: "0", v: 0, mis: "zeroInf" });
  else {
    cands.push({ t: wExpr(a - (b as number), 1), v: a - (b as number), mis: "mgh" });
    if (a > 1) {
      const ha = a - 1;
      const hb = (b as number) - 1;
      const [hn, hd] = red(ha - hb, ha * hb);
      cands.push({ t: wExpr(hn, hd), v: hn / hd, mis: "hR" });
    }
  }
  const pos = (x: number | "inf") => (x === "inf" ? "στο άπειρο" : x === 1 ? "στην επιφάνεια της Γης" : `σε ύψος ${mul(x - 1, 1, "R")}`);
  return build({
    skill: "ergo",
    level: L,
    kind: "Έργο του βάρους από Α σε Β",
    stem: `Σώμα μάζας m μεταφέρεται από ένα σημείο Α ${pos(a)} σε ένα σημείο Β ${pos(b)} (M, R: μάζα και ακτίνα της Γης). Το έργο του βάρους του είναι:`,
    fig: { k: "height", pts: [{ lab: "Α", r: a }, { lab: "Β", r: b }] },
    a: { q: "W_{Α→Β} =", opts: choose(r, { t: wExpr(cn, cd), v: cn / cd }, cands, target) },
    b1,
    b2: step(r, Q_RELATION, "W = G·M·m·(1/r_Β − 1/r_Α)", [
      ["W = G·M·m·(1/r_Α − 1/r_Β)", "signW"],
      [a > 1 ? "W = G·M·m·(1/h_Β − 1/h_Α)" : "W = (G·M·m/R²)·(r_Α − r_Β)", a > 1 ? "hR" : "mgh"],
    ], target),
    sol: [
      `Οι αποστάσεις από το κέντρο: r_Α = ${mul(a, 1, "R")}, r_Β = ${bInf ? "∞" : mul(b as number, 1, "R")}.`,
      "Το έργο του βάρους είναι W_{Α→Β} = U_Α − U_Β, με U = −G·M·m/r (όχι m·g·h, γιατί το ύψος είναι μεγάλο).",
      `W = −G·M·m/${mul(a, 1, "R")} − (${bInf ? "0" : `−G·M·m/${mul(b as number, 1, "R")}`}) = ${wExpr(cn, cd)}.`,
      cn < 0
        ? "Το έργο είναι αρνητικό: το σώμα απομακρύνεται και το βάρος είναι αντίθετο στη μετατόπιση."
        : "Το έργο είναι θετικό: το σώμα πλησιάζει τη Γη και το βάρος έχει τη φορά της μετατόπισης.",
    ],
  });
}

/* ----------------------------- 7. Ταχύτητα διαφυγής ----------------------------- */

function genDiafygi(L: Level, r: Rng, target?: MisId): Question {
  const b1 = step(r, Q_FORMULA, "ΑΔΜΕ: ½·m·υ_δ² − G·M·m/r = 0", [
    ["½·m·υ² = m·g₀·h", "mgh"],
    ["G·M·m/r² = m·υ²/r", "orbitEsc"],
  ], target);

  if (L === 1 && (target === "mass" || (!target && r() < 0.5))) {
    const k = pick(r, [2, 3, 4]);
    return build({
      skill: "diafygi",
      level: L,
      kind: "Θεωρία · εξαρτάται η υ_δ από τη μάζα;",
      stem: `Η ταχύτητα διαφυγής από την επιφάνεια της Γης για ένα σώμα μάζας m είναι υ_δ. Για ένα σώμα μάζας ${k}m η ταχύτητα διαφυγής είναι:`,
      fig: { k: "launch", hR: null },
      a: {
        q: "υ_δ′ =",
        opts: choose(r, { t: "υ_δ (ίδια)" }, [
          { t: sq(1, k, "υ_δ"), mis: "mass" },
          { t: sq(k, 1, "υ_δ"), mis: "mass" },
          { t: mul(1, k, "υ_δ"), mis: "mass" },
        ], target),
      },
      b1,
      b2: step(r, Q_RELATION, "υ_δ = √(2G·M/R): δεν περιέχει το m", [
        ["υ_δ = √(2G·M·m/R)", "mass"],
        ["υ_δ = √(G·M/R)", "orbitEsc"],
      ], target),
      sol: [
        "Για να διαφύγει, το σώμα πρέπει να φτάσει στο άπειρο με (τουλάχιστον) μηδενική ταχύτητα.",
        "ΑΔΜΕ: ½·m·υ_δ² − G·M·m/R = 0 + 0.",
        "Το m υπάρχει σε όλους τους όρους και απλοποιείται: υ_δ = √(2G·M/R).",
        "Άρα η ταχύτητα διαφυγής δεν εξαρτάται από τη μάζα του σώματος: είναι ίδια, υ_δ.",
      ],
    });
  }

  if (L === 3) {
    const k = pick(r, [1, 3, 8]);
    return build({
      skill: "diafygi",
      level: L,
      kind: "Ταχύτητα διαφυγής από ύψος h",
      stem: `Η ταχύτητα διαφυγής από την επιφάνεια της Γης (ακτίνα R) είναι υ_δ. Η ταχύτητα διαφυγής για σώμα που βρίσκεται ακίνητο σε ύψος h = ${mul(k, 1, "R")} από την επιφάνεια είναι:`,
      fig: { k: "height", pts: [{ lab: `h = ${mul(k, 1, "R")}`, r: k + 1 }] },
      a: {
        q: "υ_δ′ =",
        opts: choose(r, { t: sq(1, k + 1, "υ_δ"), v: 1 / Math.sqrt(k + 1) }, [
          { t: mul(1, k + 1, "υ_δ"), v: 1 / (k + 1), mis: "sqrt" },
          { t: sq(1, k, "υ_δ"), v: 1 / Math.sqrt(k), mis: "hR" },
          { t: sq(1, 2 * (k + 1), "υ_δ"), v: 1 / Math.sqrt(2 * (k + 1)), mis: "orbitEsc" },
        ], target),
      },
      b1,
      b2: step(r, Q_RELATION, "υ_δ = √(2G·M/r), r = R + h", [
        ["υ_δ = 2G·M/r", "sqrt"],
        ["υ_δ = √(2G·M/h)", "hR"],
      ], target),
      sol: [
        "ΑΔΜΕ από το σημείο ως το άπειρο: ½·m·υ_δ′² − G·M·m/r = 0, με r = R + h.",
        `r = R + ${mul(k, 1, "R")} = ${mul(k + 1, 1, "R")} ⇒ υ_δ′ = √(2G·M/${mul(k + 1, 1, "R")}).`,
        `Διαιρώ με υ_δ = √(2G·M/R): υ_δ′/υ_δ = √(1/${k + 1}).`,
        `Άρα υ_δ′ = ${sq(1, k + 1, "υ_δ")}.`,
      ],
    });
  }

  const [a, k] = L === 1 ? pick(r, [[1, 4], [1, 9], [4, 1], [9, 1]] as const) : pick(r, [[8, 2], [2, 8], [2, 1], [12, 3], [3, 12], [18, 2]] as const);
  return build({
    skill: "diafygi",
    level: L,
    kind: "Ταχύτητα διαφυγής σε άλλον πλανήτη",
    stem: `Η ταχύτητα διαφυγής από τη Γη (μάζα M, ακτίνα R) είναι υ_δ. Ένας πλανήτης έχει ${a === 1 ? "μάζα M" : `μάζα ${a}M`} και ${k === 1 ? "ακτίνα R" : `ακτίνα ${k}R`}. Η ταχύτητα διαφυγής από την επιφάνειά του είναι:`,
    fig: { k: "planets", a: a === 1 ? "M" : `${a}M`, kR: k },
    a: {
      q: "υ_Π =",
      opts: choose(r, { t: sq(a, k, "υ_δ"), v: Math.sqrt(a / k) }, [
        { t: mul(a, k, "υ_δ"), v: a / k, mis: "sqrt" },
        { t: sq(a, k * k, "υ_δ"), v: Math.sqrt(a / (k * k)), mis: "power2" },
        { t: sq(k, a, "υ_δ"), v: Math.sqrt(k / a), mis: "inverse" },
      ], target),
    },
    b1,
    b2: step(r, Q_RELATION, "υ_Π/υ_δ = √((M_Π/M)·(R/R_Π))", [
      ["υ_Π/υ_δ = (M_Π/M)·(R/R_Π)", "sqrt"],
      ["υ_Π/υ_δ = √((M_Π/M)·(R/R_Π)²)", "power2"],
    ], target),
    sol: [
      "ΑΔΜΕ για διαφυγή: ½·m·υ_δ² − G·M·m/R = 0 ⇒ υ_δ = √(2G·M/R).",
      "Γράφω τον ίδιο τύπο για τον πλανήτη και διαιρώ: υ_Π/υ_δ = √((M_Π/M)·(R/R_Π)).",
      `υ_Π/υ_δ = √(${a}/${k})${k === 1 ? "" : ` = √(${fr(a, k)})`}.`,
      `Άρα υ_Π = ${sq(a, k, "υ_δ")}.`,
    ],
  });
}

/* ----------------------------- 8. Δορυφόροι ----------------------------- */

function genDoryforos(L: Level, r: Rng, target?: MisId): Question {
  const b1 = step(r, Q_FORMULA, "G·M·m/r² = m·υ²/r (βάρος = κεντρομόλος)", [
    ["½·m·υ² − G·M·m/r = 0", "orbitEsc"],
    ["G·M·m/h² = m·υ²/h", "hR"],
  ], target);
  const askT = L === 2 || (L === 3 && r() < 0.5);
  const b2 = askT
    ? step(r, Q_RELATION, "T = 2πr/υ ⇒ T₂/T₁ = (r₂/r₁)^{3/2}", [
        ["T₂/T₁ = r₂/r₁", "lin"],
        ["T₂/T₁ = (r₁/r₂)^{3/2}", "higherFaster"],
      ], target)
    : step(r, Q_RELATION, "υ = √(G·M/r) ⇒ υ₂/υ₁ = √(r₁/r₂)", [
        ["υ₂/υ₁ = r₁/r₂", "sqrt"],
        ["υ₂/υ₁ = √(r₂/r₁)", "higherFaster"],
      ], target);

  let r1: number;
  let r2: number;
  let h1 = 0;
  let h2 = 0;
  let stem: string;
  if (L === 3) {
    [h1, h2] = pick(r, [[1, 3], [1, 7], [3, 8]] as const);
    r1 = h1 + 1;
    r2 = h2 + 1;
    stem = `Δύο δορυφόροι κινούνται σε κυκλικές τροχιές γύρω από τη Γη (ακτίνα R) σε ύψη h₁ = ${mul(h1, 1, "R")} και h₂ = ${mul(h2, 1, "R")} από την επιφάνεια. `;
  } else {
    r1 = 1;
    r2 = pick(r, [2, 4, 9]);
    stem = `Δύο δορυφόροι κινούνται σε κυκλικές τροχιές γύρω από τη Γη με ακτίνες r₁ = r και r₂ = ${r2}r. `;
  }
  const kind = askT ? "Δορυφόροι · σύγκριση περιόδων" : "Δορυφόροι · σύγκριση ταχυτήτων";
  if (askT) {
    // T2/T1 = (r2/r1)^{3/2} = sqrt(r2^3/r1^3)
    const cands: Cand[] = [
      { t: mul(r2, r1, "T₁"), v: r2 / r1, mis: "lin" },
      { t: sq(r1 ** 3, r2 ** 3, "T₁"), v: Math.sqrt(r1 ** 3 / r2 ** 3), mis: "higherFaster" },
      { t: sq(r2, r1, "T₁"), v: Math.sqrt(r2 / r1), mis: "sqrt" },
    ];
    if (L === 3) cands.push({ t: sq(h2 ** 3, h1 ** 3, "T₁"), v: Math.sqrt(h2 ** 3 / h1 ** 3), mis: "hR" });
    return build({
      skill: "doryforos",
      level: L,
      kind,
      stem: stem + "Αν T₁ η περίοδος του πρώτου, η περίοδος του δεύτερου είναι:",
      fig: { k: "orbits", r1, r2 },
      a: { q: "T₂ =", opts: choose(r, { t: sq(r2 ** 3, r1 ** 3, "T₁"), v: Math.sqrt(r2 ** 3 / r1 ** 3) }, cands, target) },
      b1,
      b2,
      sol: [
        "Η κεντρομόλος δύναμη είναι το βάρος: G·M·m/r² = m·υ²/r ⇒ υ = √(G·M/r).",
        "Περίοδος: T = 2πr/υ = 2π·√(r³/(G·M)), άρα T ∝ r^{3/2} (3ος νόμος Kepler: T²/r³ = σταθ.).",
        `${L === 3 ? `r₁ = ${mul(r1, 1, "R")}, r₂ = ${mul(r2, 1, "R")} (από το κέντρο!). ` : ""}T₂/T₁ = (r₂/r₁)^{3/2} = (${fr(r2, r1)})^{3/2}.`,
        `Άρα T₂ = ${sq(r2 ** 3, r1 ** 3, "T₁")}. Ο ψηλότερος δορυφόρος κάνει πιο αργά τον γύρο.`,
      ],
    });
  }
  const cands: Cand[] = [
    { t: mul(r1, r2, "υ₁"), v: r1 / r2, mis: "sqrt" },
    { t: sq(r2, r1, "υ₁"), v: Math.sqrt(r2 / r1), mis: "higherFaster" },
  ];
  if (L === 3) cands.push({ t: sq(h1, h2, "υ₁"), v: Math.sqrt(h1 / h2), mis: "hR" });
  return build({
    skill: "doryforos",
    level: L,
    kind,
    stem: stem + "Αν υ₁ η ταχύτητα του πρώτου, η ταχύτητα του δεύτερου είναι:",
    fig: { k: "orbits", r1, r2 },
    a: { q: "υ₂ =", opts: choose(r, { t: sq(r1, r2, "υ₁"), v: Math.sqrt(r1 / r2) }, cands, target) },
    b1,
    b2,
    sol: [
      "Η κεντρομόλος δύναμη είναι το βάρος: G·M·m/r² = m·υ²/r.",
      "Λύνω: υ = √(G·M/r). Η μάζα m του δορυφόρου απλοποιείται.",
      `${L === 3 ? `r₁ = ${mul(r1, 1, "R")}, r₂ = ${mul(r2, 1, "R")} (από το κέντρο!). ` : ""}υ₂/υ₁ = √(r₁/r₂) = √(${fr(r1, r2)}).`,
      `Άρα υ₂ = ${sq(r1, r2, "υ₁")}. Ο ψηλότερος δορυφόρος είναι πιο αργός.`,
    ],
  });
}

/* ----------------------------- 9. Ενέργειες δορυφόρου ----------------------------- */

function genEnergeies(L: Level, r: Rng, target?: MisId): Question {
  const b1E = step(r, Q_FORMULA, "E = K + U = −G·M·m/2r", [
    ["E = U = −G·M·m/r", "Uonly"],
    ["E = +G·M·m/2r", "signV"],
  ], target);

  if (L === 1) {
    const askU = r() < 0.5;
    return build({
      skill: "energeies",
      level: L,
      kind: "Θεωρία · σχέση ενεργειών δορυφόρου",
      stem: `Δορυφόρος κινείται σε κυκλική τροχιά γύρω από τη Γη και έχει κινητική ενέργεια K. ${askU ? "Η δυναμική του ενέργεια" : "Η μηχανική (ολική) του ενέργεια"} είναι:`,
      fig: { k: "orbits", r1: 2, r2: 2 },
      a: {
        q: askU ? "U =" : "E =",
        opts: askU
          ? choose(r, { t: "−2K" }, [
              { t: "−K", mis: "Esat" },
              { t: "2K", mis: "signV" },
              { t: "−K/2", mis: "Esat" },
            ], target)
          : choose(r, { t: "−K" }, [
              { t: "−2K", mis: "Esat" },
              { t: "K", mis: "signV" },
              { t: "−3K", mis: "Esat" },
            ], target),
      },
      b1: step(r, Q_FORMULA, "G·M·m/r² = m·υ²/r ⇒ K = G·M·m/2r", [
        ["K = G·M·m/r", "Esat"],
        ["K = G·M·m/2r²", "power2"],
      ], target),
      b2: askU
        ? step(r, Q_RELATION, "U = −G·M·m/r = −2·(G·M·m/2r)", [
            ["U = −G·M·m/2r", "Esat"],
            ["U = +G·M·m/r", "signV"],
          ], target)
        : step(r, Q_RELATION, "E = K + U = G·M·m/2r − G·M·m/r", [
            ["E = K − U = G·M·m/2r + G·M·m/r", "signV"],
            ["E = U = −G·M·m/r", "Uonly"],
          ], target),
      sol: [
        "Το βάρος είναι η κεντρομόλος: G·M·m/r² = m·υ²/r ⇒ m·υ² = G·M·m/r.",
        "Άρα K = ½·m·υ² = G·M·m/2r.",
        "Η δυναμική ενέργεια είναι U = −G·M·m/r = −2K.",
        askU ? "Άρα U = −2K." : "Η ολική ενέργεια είναι E = K + U = K − 2K = −K.",
      ],
    });
  }

  if (L === 2) {
    const k = pick(r, [2, 3, 4]);
    const askK = r() < 0.5;
    return build({
      skill: "energeies",
      level: L,
      kind: askK ? "Δορυφόρος σε ψηλότερη τροχιά · κινητική" : "Δορυφόρος σε ψηλότερη τροχιά · μηχανική ενέργεια",
      stem: `Δορυφόρος σε κυκλική τροχιά ακτίνας r έχει ${askK ? "κινητική ενέργεια K" : "μηχανική ενέργεια E"}. Αν μεταφερθεί σε κυκλική τροχιά ακτίνας ${k}r, ${askK ? "η κινητική του ενέργεια" : "η μηχανική του ενέργεια"} θα είναι:`,
      fig: { k: "orbits", r1: 1, r2: k },
      a: {
        q: askK ? "K′ =" : "E′ =",
        opts: askK
          ? choose(r, { t: mul(1, k, "K"), v: 1 / k }, [
              { t: mul(1, k * k, "K"), v: 1 / (k * k), mis: "power2" },
              { t: mul(k, 1, "K"), v: k, mis: "higherFaster" },
            ], target)
          : choose(r, { t: `${mul(1, k, "E")} (δηλαδή μεγαλύτερη, γιατί E < 0)`, v: 1 / k }, [
              { t: `${mul(k, 1, "E")} (δηλαδή μεγαλύτερη)`, v: k, mis: "signV" },
              { t: mul(1, k * k, "E"), v: 1 / (k * k), mis: "power2" },
              { t: mul(2, k, "E"), v: 2 / k, mis: "Esat" },
            ], target),
      },
      b1: askK
        ? step(r, Q_FORMULA, "G·M·m/r² = m·υ²/r ⇒ K = G·M·m/2r", [
            ["K = G·M·m/2r²", "power2"],
            ["K = ½·m·υ², και ψηλότερα η υ μεγαλώνει", "higherFaster"],
          ], target)
        : b1E,
      b2: step(r, Q_RELATION, askK ? "K ∝ 1/r ⇒ K′/K = r/r′" : "E ∝ −1/r ⇒ E′/E = r/r′", [
        [askK ? "K ∝ 1/r² ⇒ K′/K = (r/r′)²" : "E ∝ −1/r² ⇒ E′/E = (r/r′)²", "power2"],
        [askK ? "K ∝ r ⇒ K′/K = r′/r" : "E′/E = r′/r", askK ? "higherFaster" : "signV"],
      ], target),
      sol: askK
        ? [
            "Βάρος = κεντρομόλος: G·M·m/r² = m·υ²/r ⇒ K = ½·m·υ² = G·M·m/2r.",
            "Άρα K ∝ 1/r (χωρίς τετράγωνο).",
            `K′/K = r/(${k}r) = 1/${k}.`,
            `Άρα K′ = ${mul(1, k, "K")}: ψηλότερα ο δορυφόρος είναι πιο αργός.`,
          ]
        : [
            "Μηχανική ενέργεια δορυφόρου: E = K + U = G·M·m/2r − G·M·m/r = −G·M·m/2r.",
            `E′/E = r/(${k}r) = 1/${k} ⇒ E′ = ${mul(1, k, "E")}.`,
            `Επειδή E < 0, το ${mul(1, k, "E")} είναι πιο κοντά στο 0, δηλαδή ΜΕΓΑΛΥΤΕΡΟ από το E.`,
            "Για να ανέβει ο δορυφόρος πρέπει να του δώσουμε ενέργεια.",
          ],
    });
  }

  const [a, b] = pick(r, [[2, 4], [2, 3], [3, 6], [2, 5]] as const);
  // W = GMm/R·(1/2a − 1/2b)
  const [cn, cd] = red(b - a, 2 * a * b);
  const [un, ud] = red(b - a, a * b);
  return build({
    skill: "energeies",
    level: L,
    kind: "Αλλαγή τροχιάς · πόση ενέργεια χρειάζεται",
    stem: `Δορυφόρος μάζας m κινείται σε κυκλική τροχιά ακτίνας r₁ = ${mul(a, 1, "R")} γύρω από τη Γη (μάζα M, ακτίνα R). Η ενέργεια που πρέπει να του δοθεί για να κινηθεί σε κυκλική τροχιά ακτίνας r₂ = ${mul(b, 1, "R")} είναι:`,
    fig: { k: "orbits", r1: a, r2: b },
    a: {
      q: "W =",
      opts: choose(r, { t: wExpr(cn, cd), v: cn / cd }, [
        { t: wExpr(un, ud), v: un / ud, mis: "Uonly" },
        { t: wExpr(-cn, cd), v: -cn / cd, mis: "signV" },
        { t: wExpr(cn, cd * 2), v: cn / (cd * 2), mis: "Esat" },
      ], target),
    },
    b1: b1E,
    b2: step(r, Q_RELATION, "W = E₂ − E₁", [
      ["W = U₂ − U₁", "Uonly"],
      ["W = E₁ − E₂", "signV"],
    ], target),
    sol: [
      "Σε κυκλική τροχιά: K = G·M·m/2r, U = −G·M·m/r, άρα E = −G·M·m/2r.",
      `E₁ = −G·M·m/${mul(2 * a, 1, "R")}, E₂ = −G·M·m/${mul(2 * b, 1, "R")}.`,
      `Η ενέργεια που δίνουμε είναι W = E₂ − E₁ = ${wExpr(cn, cd)}.`,
      `Δεν είναι ΔU (= ${wExpr(un, ud)}): κατά την άνοδο η κινητική ΜΙΚΡΑΙΝΕΙ και «δίνει πίσω» ενέργεια.`,
    ],
  });
}

/* ----------------------------- 10. Εκτόξευση ----------------------------- */

function genEktoxeysi(L: Level, r: Rng, target?: MisId): Question {
  const b1 = step(r, Q_FORMULA, "ΑΔΜΕ: ½·m·υ₀² − G·M·m/R = −G·M·m/r", [
    ["½·m·υ₀² = m·g₀·h", "mgh"],
    ["½·m·υ₀² − G·M·m/R = 0", "finalE"],
  ], target);
  const b2 = step(r, Q_RELATION, "Στο ανώτερο σημείο υ = 0 και r = R + h", [
    ["Στο ανώτερο σημείο υ = 0 και r = h", "hR"],
    ["Στο ανώτερο σημείο U = 0", "zeroInf"],
  ], target);

  if (L === 3) {
    const n = pick(r, [1, 2, 3]);
    // f = n/(n+1): υ0² = f·υδ²
    const cands: Cand[] = [
      { t: `υ₀² = ${mul(n, 1, "υ_δ²")}`, v: n, mis: "mgh" },
      { t: "υ₀² = υ_δ²", v: 1, mis: "finalE" },
      { t: `υ₀² = ${mul(n * n, (n + 1) ** 2, "υ_δ²")}`, v: (n / (n + 1)) ** 2, mis: "sqrt" },
    ];
    if (n > 1) cands.push({ t: `υ₀² = ${mul(n - 1, n, "υ_δ²")}`, v: (n - 1) / n, mis: "hR" });
    return build({
      skill: "ektoxeysi",
      level: L,
      kind: "Εκτόξευση · πόση ταχύτητα για ύψος h",
      stem: `Σώμα εκτοξεύεται κατακόρυφα από την επιφάνεια της Γης (ακτίνα R). Η ταχύτητα διαφυγής είναι υ_δ. Για να φτάσει σε μέγιστο ύψος h = ${mul(n, 1, "R")}, η ταχύτητα εκτόξευσης υ₀ πρέπει να είναι τέτοια ώστε:`,
      fig: { k: "launch", hR: n },
      a: { q: "", opts: choose(r, { t: `υ₀² = ${mul(n, n + 1, "υ_δ²")}`, v: n / (n + 1) }, cands, target) },
      b1,
      b2,
      sol: [
        "ΑΔΜΕ από την επιφάνεια (r = R) ως το ανώτερο σημείο (υ = 0, r = R + h): ½·m·υ₀² − G·M·m/R = −G·M·m/(R + h).",
        `R + h = ${mul(n + 1, 1, "R")} ⇒ ½·υ₀² = G·M/R − G·M/${mul(n + 1, 1, "R")} = ${expr(n, n + 1, "G·M", "R")}.`,
        "Από τη διαφυγή: ½·υ_δ² = G·M/R. Διαιρώ κατά μέλη.",
        `υ₀²/υ_δ² = ${fr(n, n + 1)} ⇒ υ₀² = ${mul(n, n + 1, "υ_δ²")}.`,
      ],
    });
  }

  const [fn, fd] = L === 1 ? [1, 2] : pick(r, [[2, 3], [3, 4], [1, 3]] as const);
  // h = R·f/(1−f) ;  mgh: h = f·R ;  hR: r = R/(1−f)
  const [hn, hd] = red(fn, fd - fn);
  const [rn, rd] = red(fd, fd - fn);
  const stemV = fn === 1 && fd === 2 ? "υ₀ = υ_δ/√2" : `υ₀² = ${mul(fn, fd, "υ_δ²")}`;
  return build({
    skill: "ektoxeysi",
    level: L,
    kind: "Εκτόξευση · ως πού θα φτάσει",
    stem: `Σώμα εκτοξεύεται κατακόρυφα προς τα πάνω από την επιφάνεια της Γης (ακτίνα R) με ταχύτητα τέτοια ώστε ${stemV}, όπου υ_δ η ταχύτητα διαφυγής. Το μέγιστο ύψος από την επιφάνεια που θα φτάσει είναι:`,
    fig: { k: "launch", hR: hn / hd },
    a: {
      q: "h =",
      opts: choose(r, { t: mul(hn, hd, "R"), v: hn / hd }, [
        { t: mul(fn, fd, "R"), v: fn / fd, mis: "mgh" },
        { t: mul(rn, rd, "R"), v: rn / rd, mis: "hR" },
        { t: "Διαφεύγει (h → ∞)", mis: "finalE" },
      ], target),
    },
    b1,
    b2,
    sol: [
      "Ενέργεια διαφυγής: ½·υ_δ² = G·M/R. Άρα " + (fn === 1 && fd === 2 ? "½·υ₀² = ½·(υ_δ²/2) = G·M/2R." : `½·υ₀² = ${expr(fn, fd, "G·M", "R")}.`),
      "ΑΔΜΕ ως το ανώτερο σημείο (υ = 0, r = R + h): ½·υ₀² − G·M/R = −G·M/r.",
      `${expr(fn, fd, "G·M", "R")} − G·M/R = −G·M/r ⇒ G·M/r = ${expr(fd - fn, fd, "G·M", "R")} ⇒ r = ${mul(rn, rd, "R")}.`,
      `Άρα h = r − R = ${mul(hn, hd, "R")}. Δεν διαφεύγει, γιατί υ₀ < υ_δ.`,
    ],
  });
}

/* ----------------------------- κοινή είσοδος ----------------------------- */

const GENERATORS: Record<SkillId, (L: Level, r: Rng, target?: MisId) => Question> = {
  newton: genNewton,
  ypsos: genYpsos,
  planitis: genPlanitis,
  midenismos: genMidenismos,
  dynamiko: genDynamiko,
  ergo: genErgo,
  diafygi: genDiafygi,
  doryforos: genDoryforos,
  energeies: genEnergeies,
  ektoxeysi: genEktoxeysi,
};

/**
 * Φτιάχνει ερώτηση για μια δεξιότητα. Με «target» προσπαθεί η ερώτηση
 * να περιέχει την παρανόηση που ψάχνουμε (πρώτα στο ίδιο επίπεδο, μετά στα άλλα).
 */
export function makeQuestion(skill: SkillId, level: Level, r: Rng, target?: MisId): Question {
  const gen = GENERATORS[skill];
  const levels: Level[] = [level, ...([1, 2, 3] as Level[]).filter((l) => l !== level)];
  let first: Question | null = null;
  let fallback: Question | null = null;
  for (const L of levels) {
    for (let i = 0; i < 25; i++) {
      const q = gen(L, r, target);
      if (!first) first = q;
      if (!target || q.a.opts.some((o) => o.mis === target)) return q;
      if (!fallback && q.tags.includes(target)) fallback = q;
    }
    if (!target) break;
  }
  return (fallback ?? first) as Question;
}
