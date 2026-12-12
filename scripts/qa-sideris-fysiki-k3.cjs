#!/usr/bin/env node
/* QA: Φυσική Σιδέρη, Κεφάλαιο 3 (Μάζα και βάρος).
 * - ξαναϋπολογίζει κάθε αριθμητική απάντηση από το `calc`,
 * - ελέγχει ότι κάθε ερώτηση πολλαπλής επιλογής έχει μία έγκυρη σωστή επιλογή και εξήγηση,
 * - ελέγχει ότι κάθε τεστάκι εμφανίζεται στη σελίδα και ότι το πλήθος του διαγωνίσματος συμφωνεί με το κείμενο.
 */
const fs = require("fs");
const path = require("path");
const ts = require("typescript");

const root = path.join(__dirname, "..");
const src = fs.readFileSync(path.join(root, "lib/sideris/physics-k3-quiz.ts"), "utf8");
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const mod = { exports: {} };
new Function("module", "exports", "require", js)(mod, mod.exports, require);
const { MINI_K3: MINI, FINAL_K3: FINAL } = mod.exports;

const errors = [];
const ids = new Set();
const SAFE = /^[\d+\-*/().\s]+$/;
const evalCalc = (expr) => {
  if (!SAFE.test(expr)) throw new Error(`μη ασφαλής πράξη: ${expr}`);
  return Function(`"use strict"; return (${expr});`)();
};
const close = (a, b) => Math.abs(a - b) <= Math.max(1e-9, Math.abs(b) * 1e-9);

function checkQ(q, where) {
  if (ids.has(q.id)) errors.push(`${where}: διπλό id ${q.id}`);
  ids.add(q.id);
  if (!q.q || !q.why) errors.push(`${where}/${q.id}: λείπει εκφώνηση ή εξήγηση`);
  if (q.kind === "mc") {
    if (!Array.isArray(q.choices) || q.choices.length < 2) errors.push(`${where}/${q.id}: λιγότερες από 2 επιλογές`);
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length) errors.push(`${where}/${q.id}: η σωστή επιλογή δεν υπάρχει`);
    if (new Set(q.choices).size !== q.choices.length) errors.push(`${where}/${q.id}: διπλές επιλογές`);
  } else if (q.kind === "tf") {
    if (typeof q.answer !== "boolean") errors.push(`${where}/${q.id}: σωστό/λάθος χωρίς boolean απάντηση`);
  } else if (q.kind === "num") {
    if (!q.calc) errors.push(`${where}/${q.id}: λείπει calc`);
    else {
      const v = evalCalc(q.calc);
      if (!close(v, q.answer)) errors.push(`${where}/${q.id}: calc ${q.calc} = ${v}, αλλά answer = ${q.answer}`);
    }
    if (!q.unit) errors.push(`${where}/${q.id}: λείπει μονάδα`);
  } else errors.push(`${where}/${q.id}: άγνωστο είδος ${q.kind}`);
}

let count = 0;
for (const [sec, qs] of Object.entries(MINI)) {
  if (qs.length < 3 || qs.length > 5) errors.push(`τεστάκι ${sec}: ${qs.length} ερωτήσεις (θέλουμε 3–5)`);
  qs.forEach((q) => (checkQ(q, `MINI ${sec}`), count++));
}
for (const g of FINAL) g.questions.forEach((q) => (checkQ(q, `FINAL ${g.title}`), count++));

// οι ενότητες της σελίδας πρέπει να έχουν τεστάκι, και κάθε τεστάκι να υπάρχει στη σελίδα
const page = fs.readFileSync(path.join(root, "components/sideris/physics/chapters/Kefalaio3.tsx"), "utf8");
for (const sec of Object.keys(MINI)) {
  if (!page.includes(`<MiniQuiz id="${sec}" data={MINI_K3} />`)) errors.push(`τεστάκι ${sec}: δεν εμφανίζεται στη σελίδα`);
  if (!page.includes(`id="${sec}"`)) errors.push(`τεστάκι ${sec}: δεν υπάρχει ενότητα με αυτό το id`);
}
const finalCount = FINAL.reduce((n, g) => n + g.questions.length, 0);
if (!page.includes(`${finalCount} ερωτήσεις`)) errors.push(`το κείμενο του διαγωνίσματος δεν λέει «${finalCount} ερωτήσεις»`);

if (errors.length) {
  console.error(`✗ qa-sideris-fysiki-k3: ${errors.length} πρόβλημα(τα)`);
  errors.forEach((e) => console.error("  - " + e));
  process.exit(1);
}
console.log(`✓ qa-sideris-fysiki-k3: ${count} ερωτήσεις OK`);
