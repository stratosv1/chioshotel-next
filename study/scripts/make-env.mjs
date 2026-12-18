// Φτιάχνει τις μεταβλητές για το project «mathimata» στο Vercel.
// Τρέχει μόνο στον υπολογιστή σου. Οι κωδικοί δεν φαίνονται όταν τους γράφεις
// και δεν αποθηκεύονται πουθενά: βγαίνει μόνο το hash τους.
//
//   node study/scripts/make-env.mjs
//
// Στο τέλος τυπώνει γραμμές ΚΛΕΙΔΙ=τιμή. Τις αντιγράφεις όλες μαζί και τις
// επικολλάς στο Vercel → mathimata → Settings → Environment Variables
// (στο πεδίο «Key»: το Vercel τις χωρίζει μόνο του).

import { randomBytes, scryptSync } from "node:crypto";

let pending = "";
const waiting = [];
const ready = []; // γραμμές που ήρθαν πριν από την ερώτηση (π.χ. από pipe)
process.stdin.setEncoding("utf8");

function feed(chunk) {
  for (const ch of chunk) {
    const job = waiting[0];
    if (ch === "\u0003") process.exit(1); // Ctrl+C
    if (ch === "\r" || ch === "\n") {
      if (!job) {
        ready.push(pending);
        pending = "";
        continue;
      }
      waiting.shift();
      if (job.hidden || !process.stdin.isTTY) process.stdout.write("\n");
      job.resolve(pending);
      pending = "";
      if (!waiting.length) {
        if (process.stdin.isTTY) process.stdin.setRawMode(false);
        process.stdin.pause();
      }
      continue;
    }
    if (ch === "\u007f" || ch === "\b") {
      pending = pending.slice(0, -1);
      continue;
    }
    pending += ch;
    if (job && !job.hidden && process.stdin.isTTY) process.stdout.write(ch);
  }
}
process.stdin.on("data", feed);

function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    process.stdout.write(question);
    if (ready.length) {
      process.stdout.write("\n");
      resolve(ready.shift());
      return;
    }
    waiting.push({ hidden, resolve });
    if (process.stdin.isTTY) process.stdin.setRawMode(true);
    process.stdin.resume();
  });
}

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

async function askPassword(who) {
  for (;;) {
    const first = await ask(`Κωδικός για ${who}: `, { hidden: true });
    if (first.length < 6) {
      console.log("  Τουλάχιστον 6 χαρακτήρες.");
      continue;
    }
    const again = await ask(`Ξανά ο κωδικός για ${who}: `, { hidden: true });
    if (first === again) return first;
    console.log("  Δεν ταιριάζουν, ξαναπροσπάθησε.");
  }
}

const mixalis = await askPassword("τον Μιχάλη (όνομα χρήστη: mixalis)");
const sideris = await askPassword("τον Σιδέρη (όνομα χρήστη: sideris)");
const teacher = (await ask("Κλειδί OpenAI (TEACHER), ή Enter για παράλειψη: ", { hidden: true })).trim();

const lines = [
  "MIXALIS_USERNAME=mixalis",
  `MIXALIS_PASSWORD_HASH=${hashPassword(mixalis)}`,
  `MIXALIS_SESSION_SECRET=${randomBytes(32).toString("base64url")}`,
  "SIDERIS_USERNAME=sideris",
  `SIDERIS_PASSWORD_HASH=${hashPassword(sideris)}`,
  `SIDERIS_SESSION_SECRET=${randomBytes(32).toString("base64url")}`,
];
if (teacher) lines.push(`TEACHER=${teacher}`);

console.log("\n──── Αντίγραψε από εδώ ────");
console.log(lines.join("\n"));
console.log("──── μέχρι εδώ ────\n");
