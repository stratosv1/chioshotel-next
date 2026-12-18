/**
 * QA για την προπόνηση Θέματος 2 στο βαρυτικό πεδίο (/mixalis/varytiko/thema2).
 * Ελέγχει ότι κάθε γεννήτρια φτιάχνει έγκυρες ερωτήσεις (μία σωστή, 3 διαφορετικές επιλογές),
 * ότι οι σωστές απαντήσεις συμφωνούν με ανεξάρτητο υπολογισμό, και ότι η προσαρμοστική
 * λογική ανεβάζει επίπεδο, βάζει ασκήσεις ίδιας λογικής μετά από λάθος και «κλείνει» την παρανόηση.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

require.extensions[".ts"] = function (module, filename) {
  const out = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, resolveJsonModule: true },
  }).outputText;
  module._compile(out, filename);
};

const dir = path.join(__dirname, "..", "components/mixalis/varytiko/thema2");
const gen = require(path.join(dir, "generators.ts"));
const eng = require(path.join(dir, "engine.ts"));
const { MISCONCEPTIONS } = require(path.join(dir, "misconceptions.ts"));

/* ---------- μορφοποίηση ---------- */
assert.equal(gen.mul(1, 4, "F"), "F/4");
assert.equal(gen.mul(9, 4, "g₀"), "9g₀/4");
assert.equal(gen.mul(2, 2, "E"), "E");
assert.equal(gen.sq(1, 4, "υ"), "υ/2");
assert.equal(gen.sq(1, 2, "υ"), "υ/√2");
assert.equal(gen.sq(8, 1, "T"), "2√2·T");
assert.equal(gen.sq(27, 8, "T"), "3√6·T/4"); // (3/2)^{3/2}
assert.equal(gen.sq(2, 3, "υ"), "√6·υ/3");
assert.equal(gen.expr(1, 2, "G·M·m", "R"), "G·M·m/2R");
assert.equal(gen.expr(-1, 1, "G·M·m", "R"), "−G·M·m/R");
assert.equal(gen.fr(2, 6), "1/3");

/* ---------- κάθε ερώτηση έγκυρη ---------- */
let n = 0;
const tagSeen = new Map();
for (const s of gen.SKILLS) {
  for (const L of [1, 2, 3]) {
    for (let seed = 1; seed <= 150; seed++) {
      const q = gen.makeQuestion(s.id, L, gen.makeRng(seed * 7919 + L));
      n++;
      for (const [name, st] of [["a", q.a], ["b1", q.b1], ["b2", q.b2]]) {
        assert.equal(st.opts.length, 3, `${s.id} L${L} ${name}: 3 επιλογές`);
        assert.equal(st.opts.filter((o) => o.ok).length, 1, `${s.id} L${L} ${name}: μία σωστή`);
        assert.equal(new Set(st.opts.map((o) => o.t)).size, 3, `${s.id} L${L} ${name}: διαφορετικές επιλογές ${st.opts.map((o) => o.t)}`);
        for (const o of st.opts) {
          if (!o.ok) assert(o.mis && MISCONCEPTIONS[o.mis], `${s.id} L${L}: κάθε λάθος δεμένο με παρανόηση`);
          assert(!/undefined|NaN|Infinity/.test(o.t), `${s.id} L${L}: κακό κείμενο «${o.t}»`);
        }
      }
      assert(q.sol.length >= 3);
      for (const line of [q.stem, ...q.sol]) assert(!/undefined|NaN|Infinity|\/\d*[A-Za-zΑ-Ωα-ω]?\)²\s*=\s*\/|= \/\d/.test(line), `${s.id} L${L}: κακή γραμμή «${line}»`);
      for (const t of q.tags) {
        if (!tagSeen.has(s.id)) tagSeen.set(s.id, new Set());
        tagSeen.get(s.id).add(t);
      }
    }
  }
}
// Κάθε παρανόηση που δηλώνει μια δεξιότητα πρέπει να μπορεί να εμφανιστεί σε αυτήν.
for (const s of gen.SKILLS) for (const m of s.mis) assert(tagSeen.get(s.id).has(m), `${s.id}: δεν εμφανίζεται ποτέ η παγίδα ${m}`);
// Στοχευμένες ερωτήσεις: η παγίδα-στόχος εμφανίζεται.
for (const s of gen.SKILLS)
  for (const m of s.mis)
    for (const L of [1, 2, 3]) {
      const q = gen.makeQuestion(s.id, L, gen.makeRng(99 + L), m);
      assert(q.tags.includes(m), `${s.id} L${L}: στόχος ${m} δεν μπήκε`);
    }

/* ---------- ανεξάρτητος έλεγχος φυσικής (με αριθμούς) ---------- */
const G = 6.674e-11, M = 5.97e24, R = 6.37e6, m = 3;
const g0 = (G * M) / R ** 2;
const vEsc = Math.sqrt((2 * G * M) / R);
const close = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(Math.abs(a), Math.abs(b));
// g σε ύψος R/2 = 4g0/9
assert(close((G * M) / (1.5 * R) ** 2, (4 / 9) * g0));
// Δυναμικό σε h = 2R : V0/3
assert(close(-(G * M) / (3 * R), -(G * M) / R / 3));
// Σημείο μηδενισμού m, 2m: x = d(√2−1)
{
  const d = 1, x = Math.SQRT2 - 1;
  assert(close(1 / x ** 2, 2 / (d - x) ** 2));
}
// Έργο από 2R σε 4R (ύψη R, 3R): −GMm/4R
assert(close(-(G * M * m) / (2 * R) - -(G * M * m) / (4 * R), -(G * M * m) / (4 * R)));
// Εκτόξευση υ0² = 2/3 υδ²: h = 2R
{
  const v0sq = (2 / 3) * vEsc ** 2;
  const r = 1 / (1 / R - v0sq / (2 * G * M));
  assert(close(r - R, 2 * R));
}
// Δορυφόροι: T ∝ r^{3/2}, (4R vs 2R) = 2√2
{
  const T = (r) => 2 * Math.PI * Math.sqrt(r ** 3 / (G * M));
  assert(close(T(4 * R) / T(2 * R), 2 * Math.SQRT2));
}
// Αλλαγή τροχιάς 2R → 4R: GMm/8R
assert(close(-(G * M * m) / (8 * R) - -(G * M * m) / (4 * R), (G * M * m) / (8 * R)));
// Υ διαφυγής από h = 3R: υδ/2
assert(close(Math.sqrt((2 * G * M) / (4 * R)), vEsc / 2));

// Επαλήθευση των τιμών των γεννητριών μέσα από το κείμενο της σωστής επιλογής για τις «καθαρές» περιπτώσεις.
function correctText(q) {
  return q.a.opts.find((o) => o.ok).t;
}
for (let seed = 1; seed <= 60; seed++) {
  const r = gen.makeRng(seed);
  const q = gen.makeQuestion("ypsos", 1, r);
  const h = /h = (\d*)R/.exec(q.stem);
  const k = h[1] ? Number(h[1]) : 1;
  const want = gen.mul(1, (k + 1) ** 2, q.stem.includes("βάρος") ? "w" : "g₀");
  assert.equal(correctText(q), want, "ypsos L1");
}
for (let seed = 1; seed <= 60; seed++) {
  const q = gen.makeQuestion("ektoxeysi", 2, gen.makeRng(seed));
  const f = /υ₀² = (\d)υ_δ²\/(\d)/.exec(q.stem);
  const F = f ? Number(f[1]) / Number(f[2]) : 1 / 3;
  const hOverR = F / (1 - F);
  const t = correctText(q);
  const num = /^(\d*)R(?:\/(\d+))?$/.exec(t);
  const val = (num[1] ? Number(num[1]) : 1) / (num[2] ? Number(num[2]) : 1);
  assert(close(val, hOverR), `ektoxeysi L2 ${q.stem} → ${t}`);
}

/* ---------- προσαρμοστική λογική ---------- */
let p = eng.emptyProgress();
assert.equal(eng.nextTask(p).skill, "newton");
assert.equal(eng.nextTask(p).level, 1);
assert.equal(eng.isUnlocked(p, "ypsos"), false);

function answer(q, right, wrongMis) {
  const idx = (st) => {
    if (right) return st.opts.findIndex((o) => o.ok);
    const w = wrongMis ? st.opts.findIndex((o) => o.mis === wrongMis) : -1;
    return w >= 0 ? w : st.opts.findIndex((o) => !o.ok);
  };
  return { a: idx(q.a), b1: right ? q.b1.opts.findIndex((o) => o.ok) : idx(q.b1), b2: q.b2.opts.findIndex((o) => o.ok) };
}

// Δύο σωστές → ανεβαίνει επίπεδο.
for (let i = 0; i < 2; i++) {
  const t = eng.nextTask(p, "newton");
  const q = gen.makeQuestion(t.skill, t.level, gen.makeRng(500 + i), t.target);
  const g = eng.grade(q, answer(q, true));
  assert.equal(g.pts, 12);
  p = eng.applyResult(p, t, q, g, 1000 + i);
}
assert.equal(p.skills.newton.level, 2);
assert.equal(eng.isUnlocked(p, "ypsos"), true);

// Λάθος με συγκεκριμένη παρανόηση → ουρά με ίδια + παρόμοια άσκηση.
{
  const t = { skill: "ypsos", level: 1 };
  const q = gen.makeQuestion("ypsos", 1, gen.makeRng(77), "hR");
  const g = eng.grade(q, answer(q, false, "hR"));
  assert(g.caught.includes("hR"));
  assert(g.pts < 12);
  p = eng.applyResult(p, t, q, g, 2000);
  assert.equal(p.mis.hR.pending, eng.NEED_FIX);
  assert(p.queue.some((x) => x.skill === "ypsos" && x.target === "hR" && x.reason === "twin"));
  // «Παρόμοια» μόνο από ανοιχτές ενότητες.
  for (const x of p.queue) assert(eng.isUnlocked(p, x.skill), `κλειδωμένη ενότητα στην ουρά: ${x.skill}`);
}
// Λύνει σωστά τις στοχευμένες → η παρανόηση «κλείνει».
let guard = 0;
while (p.queue.length && guard++ < 10) {
  const t = eng.nextTask(p);
  const q = gen.makeQuestion(t.skill, t.level, gen.makeRng(900 + guard), t.target);
  if (t.target) assert(q.tags.includes(t.target), `στοχευμένη ${t.skill}/${t.target}`);
  p = eng.applyResult(p, t, q, eng.grade(q, answer(q, true)), 3000 + guard);
}
assert.equal(p.queue.length, 0);
assert.equal(p.mis.hR.fixed, true, "η παρανόηση hR πρέπει να έχει ξεπεραστεί");

// Δύο λάθη στη σειρά σε επίπεδο 2 → πέφτει στο 1.
{
  p.skills.dynamiko.level = 2;
  for (let i = 0; i < 2; i++) {
    const t = { skill: "dynamiko", level: 2 };
    const q = gen.makeQuestion("dynamiko", 2, gen.makeRng(40 + i));
    p = eng.applyResult(p, t, q, eng.grade(q, answer(q, false)), 4000 + i);
    p.queue = [];
  }
  assert.equal(p.skills.dynamiko.level, 1, JSON.stringify(p.skills.dynamiko));
}
// Χαλασμένη αποθήκευση → καθαρή αρχή.
assert.equal(eng.normalizeProgress("x").total.q, 0);
assert.equal(eng.normalizeProgress({ v: 1, skills: { newton: { level: 3 } } }).skills.newton.level, 3);

console.log(`qa-varytiko-thema2: OK (${n} ερωτήσεις)`);
