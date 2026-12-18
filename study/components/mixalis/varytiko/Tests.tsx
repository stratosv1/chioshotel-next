"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { parseAnswer } from "@/components/mixalis/omali/Exercises";
import { render as rich } from "./MathText";
import { LEVELS, REVIEW, TESTS, type Review, type Test } from "./tests-data";
import { describeSrc } from "./source";
import { similarFor } from "./similar";

function SrcLine({ src, kind, level }: { src: string; kind: string; level: { label: string; color: string; bg: string } }) {
  const info = describeSrc(src);
  return (
    <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#5b6577]">
      <span className="rounded-full bg-[#eef1f6] px-2 py-0.5 font-bold text-[#3d4452]">{kind}</span>
      <span className="rounded-full px-2 py-0.5 font-bold" style={{ color: level.color, background: level.bg }}>
        {level.label}
      </span>
      <span>
        <b>Πηγή:</b> {info.from} · <b>Αριθμός:</b> {info.num}
      </span>
    </p>
  );
}

function SimilarLine({ hrefs }: { hrefs: string[] }) {
  const uniq = hrefs.filter((h, i) => hrefs.indexOf(h) === i);
  const list = uniq.map(similarFor).filter((x): x is NonNullable<ReturnType<typeof similarFor>> => !!x);
  if (!list.length) return null;
  return (
    <div className="mt-2 space-y-1 text-xs leading-5 text-[#5b6577]">
      {list.map((s) => (
        <p key={s.href}>
          <b>Παρόμοιες:</b>{" "}
          <a href={s.href} className="font-semibold text-[#6b4e00] underline underline-offset-2">
            {s.title}
          </a>
          {s.items.length ? ` · ${s.items.join(" · ")}` : ""}
        </p>
      ))}
    </div>
  );
}

function ReviewLink({ r }: { r?: Review }) {
  if (!r) return null;
  return (
    <a href={r.href} className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#fff4cc] px-3 py-0.5 text-xs font-semibold text-[#6b4e00] hover:bg-[#ffe999]">
      📖 Ξαναδιάβασε: {r.label}
    </a>
  );
}

const STORAGE_KEY = "mixalis-varytiko-tests-v1";
const LETTERS = ["α", "β", "γ", "δ"];
const B_POINTS = [8, 8, 9]; // μονάδες κάθε ερώτησης του Θέματος Β (εύκολα τεστ), σύνολο 25
const D_POINTS = 25; // όλο το Θέμα Δ
/** Δομή Τράπεζας Θεμάτων (μέτρια και δύσκολα): 2.x = Α) επιλογή 4 + Β) αιτιολόγηση 8 ή 9, 4.x = 6, 6, 6, 7. */
const BANK_CHOICE = 3;
const BANK_JUSTIFY = [5, 5, 6]; // + 3 της επιλογής = 8 + 8 + 9 = 25
const bankPartMarks = (n: number) => (n === 4 ? [6, 6, 6, 7] : Array.from({ length: n }, (_, i) => (i === n - 1 ? 25 - Math.floor(25 / n) * (n - 1) : Math.floor(25 / n))));
const SELF = [
  { v: 1, label: "Πλήρης" },
  { v: 0.5, label: "Μισή" },
  { v: 0, label: "Λάθος ή κενή" },
];

type Result = { last: number; best: number; when: string };
type Results = Record<string, Result>;

function loadResults(): Results {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveResult(id: string, score: number): Results {
  const all = loadResults();
  const prev = all[id];
  all[id] = { last: score, best: Math.max(score, prev?.best ?? 0), when: new Date().toLocaleDateString("el-GR") };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    /* no storage */
  }
  return all;
}

function updateResult(id: string, score: number): Results {
  const all = loadResults();
  const prev = all[id];
  all[id] = { last: score, best: Math.max(score, prev?.best ?? 0), when: prev?.when ?? new Date().toLocaleDateString("el-GR") };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    /* no storage */
  }
  return all;
}

/** Δεκαδικά με κόμμα: 45.5 → 45,5 */
const gr = (n: number) => String(n).replace(".", ",");

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;

function grade(pct: number) {
  if (pct >= 90) return { text: "Άριστα! Είσαι έτοιμος για διαγώνισμα.", color: "#2e8b57" };
  if (pct >= 70) return { text: "Πολύ καλά. Δες τη λύση σε ό,τι έχασες.", color: "#2e8b57" };
  if (pct >= 50) return { text: "Καλή αρχή. Ξαναδιάβασε τις περιπτώσεις που έχασες και ξαναδοκίμασε.", color: "#c9822f" };
  return { text: "Θέλει κι άλλο διάβασμα. Γύρνα στις περιπτώσεις (ενότητες 3 και 4) και ξαναδοκίμασε.", color: "#c0392b" };
}

function TestRunner({ test, onExit, onSaved }: { test: Test; onExit: () => void; onSaved: (r: Results) => void }) {
  const total = test.minutes * 60;
  const [left, setLeft] = useState(total);
  const [choices, setChoices] = useState<(number | null)[]>(() => test.theory.map(() => null));
  const [inputs, setInputs] = useState<string[]>(test.problem.parts.map(() => ""));
  const bank = test.level !== "easy";
  const [justif, setJustif] = useState<string[]>(() => test.theory.map(() => ""));
  const [self, setSelf] = useState<(number | null)[]>(() => test.theory.map(() => null));
  const partMarks = bankPartMarks(test.problem.parts.length);
  const [done, setDone] = useState(false);
  const startRef = useRef(Date.now());
  const topRef = useRef<HTMLDivElement>(null);

  const partOk = (i: number) => {
    const p = test.problem.parts[i];
    const got = parseAnswer(inputs[i]);
    if (got === null) return false;
    return Math.abs(got - p.value) <= Math.abs(p.value) * (p.tol ?? 0.03);
  };

  const finish = useCallback(() => {
    setDone(true);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  useEffect(() => {
    if (done) return;
    const id = setInterval(() => {
      const l = total - Math.floor((Date.now() - startRef.current) / 1000);
      setLeft(l);
      if (l <= 0) finish();
    }, 500);
    return () => clearInterval(id);
  }, [done, total, finish]);

  const bScore = bank
    ? test.theory.reduce((s, q, i) => s + (choices[i] === q.correct ? BANK_CHOICE + (self[i] ?? 0) * BANK_JUSTIFY[i] : 0), 0)
    : test.theory.reduce((s, q, i) => s + (choices[i] === q.correct ? B_POINTS[i] ?? 0 : 0), 0);
  const perPart = D_POINTS / test.problem.parts.length;
  const dScore = test.problem.parts.reduce((s, _, i) => s + (partOk(i) ? (bank ? partMarks[i] : perPart) : 0), 0);
  const score = Math.round((bScore + dScore) * 10) / 10;
  const pct = Math.round((score / 50) * 100);

  // Αποθήκευση όταν τελειώσει (και ξανά αν αλλάξει η αυτοβαθμολόγηση της αιτιολόγησης).
  const savedPct = useRef<number | null>(null);
  useEffect(() => {
    if (done && savedPct.current !== pct) {
      const first = savedPct.current === null;
      savedPct.current = pct;
      onSaved(first ? saveResult(test.id, pct) : updateResult(test.id, pct));
    }
  }, [done, pct, test.id, onSaved]);

  const lv = LEVELS[test.level];
  const warn = left <= 120;
  const used = total - Math.max(0, left);

  return (
    <div ref={topRef} data-back-origin="" data-back-label={`στο τεστ «${test.title}»`} className="scroll-mt-24 space-y-4">
      {/* Μπάρα χρόνου */}
      <div className="sticky top-2 z-20 rounded-2xl border border-black/10 bg-white/95 p-3 shadow-sm backdrop-blur" data-freshness="ignore">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold" style={{ color: lv.color }}>
            {test.title} · {test.minutes} λεπτά
          </span>
          {done ? (
            <span className="font-mono text-sm font-semibold text-[#4d4138]">Τελείωσε σε {mmss(Math.min(used, total))}</span>
          ) : (
            <span className={`font-mono text-2xl font-bold ${warn ? "animate-pulse text-[#c0392b]" : "text-[#1c2433]"}`} aria-live="off">
              ⏱ {mmss(Math.max(0, left))}
            </span>
          )}
        </div>
        {!done ? (
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e9e0d5]">
            <div className="h-full rounded-full transition-all" style={{ width: `${(Math.max(0, left) / total) * 100}%`, backgroundColor: warn ? "#c0392b" : lv.color }} />
          </div>
        ) : null}
      </div>

      {done ? (
        <div className="rounded-3xl border-2 p-5" style={{ borderColor: grade(pct).color, backgroundColor: "#fff" }}>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#857261]">Αποτέλεσμα</p>
          <p className="mt-1 text-4xl font-bold" style={{ color: grade(pct).color }}>
            {gr(score)} / 50 <span className="text-2xl">({pct}%)</span>
          </p>
          <p className="mt-1 text-sm text-[#4d4138]">
            {bank ? "ΘΕΜΑ 2" : "Θέμα Β"}: {gr(Math.round(bScore * 10) / 10)} / 25 · {bank ? "ΘΕΜΑ 4" : "Θέμα Δ"}: {gr(Math.round(dScore * 10) / 10)} / 25
            {bank ? <> · <b>στα 20: {gr(Math.round((score / 50) * 200) / 10)}</b></> : null}
          </p>
          {bank && self.some((v, i) => v === null && choices[i] === test.theory[i].correct) ? (
            <p className="mt-1 text-sm font-semibold text-[#c9822f]">Βαθμολόγησε πιο κάτω την αιτιολόγησή σου στο ΘΕΜΑ 2, για να βγει ο τελικός βαθμός.</p>
          ) : null}
          <p className="mt-2 font-semibold" style={{ color: grade(pct).color }}>
            {grade(pct).text}
          </p>
          {(() => {
            const rv = REVIEW[test.id];
            if (!rv) return null;
            const wrong = [
              ...test.theory.map((q, k) => (choices[k] === q.correct ? null : rv.theory[k])),
              ...test.problem.parts.map((_, k) => (partOk(k) ? null : rv.parts[k])),
            ].filter((r): r is Review => !!r);
            const uniq = wrong.filter((r, k) => wrong.findIndex((x) => x.href === r.href) === k);
            if (!uniq.length) return <p className="mt-2 text-sm text-[#2e8b57]">Δεν χρειάζεται επανάληψη. Πέρνα στο επόμενο τεστ! 🏆</p>;
            return (
              <div className="mt-3 rounded-2xl bg-[#fff9e6] p-3">
                <p className="text-sm font-semibold text-[#6b4e00]">Τι να ξαναδιαβάσεις πριν από το επόμενο τεστ:</p>
                <div className="mt-1 flex flex-wrap gap-2">
                  {uniq.map((r) => (
                    <ReviewLink key={r.href} r={r} />
                  ))}
                </div>
              </div>
            );
          })()}
          <p className="mt-1 text-xs text-[#857261]">
            {bank
              ? "Όπως στην Τράπεζα Θεμάτων: στο ΘΕΜΑ 2 η αιτιολόγηση παίρνει μονάδες μόνο αν η επιλογή είναι σωστή. Σύγκρινε τη δική σου με τη σωστή και βαθμολόγησέ τη τίμια."
              : "Στο Θέμα Β βαθμολογείται μόνο η επιλογή. Στο γραπτό σου θα έπρεπε να γράψεις και την αιτιολόγηση: τη βρίσκεις πιο κάτω."}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={onExit} className="rounded-full bg-[#2c2825] px-4 py-1.5 text-sm font-semibold text-white">
              ← Πίσω στα τεστ
            </button>
          </div>
        </div>
      ) : null}

      {/* Θέμα Β / ΘΕΜΑ 2 */}
      {bank ? (
        <section className="rounded-3xl border border-black/10 bg-white p-4 sm:p-6">
          <h3 className="text-lg font-bold text-[#1c2433]">ΘΕΜΑ 2</h3>
          <ol className="mt-3 space-y-6">
            {test.theory.map((q, qi) => {
              const picked = choices[qi];
              const right = picked === q.correct;
              return (
                <li key={qi}>
                  <p className="text-[15px] leading-6 text-[#2c2825]">
                    <b className="mr-1 text-[#c9822f]">2.{qi + 1}.</b>
                    {rich(q.text)}
                  </p>
                  <SrcLine src={q.src} kind="ΘΕΜΑ 2" level={lv} />
                  <p className="mt-3 text-sm font-semibold text-[#2c2825]">
                    Α) Να επιλέξετε τη σωστή απάντηση. <span className="font-normal text-[#857261]">(Μονάδες {BANK_CHOICE})</span>
                  </p>
                  <div className="mt-1.5 grid gap-1.5">
                    {q.options.map((o, i) => {
                      const sel = picked === i;
                      const cls = !done
                        ? sel
                          ? "border-[#2c2825] bg-[#2c2825] text-white"
                          : "border-black/10 bg-[#fbf8f3] text-[#3d4452] hover:bg-[#f3efe8]"
                        : i === q.correct
                          ? "border-[#2e8b57] bg-[#ecf7f0] font-semibold text-[#245c3d]"
                          : sel
                            ? "border-[#c0392b] bg-[#fdeeec] text-[#7a2c22]"
                            : "border-black/10 bg-white text-[#9aa3b2]";
                      return (
                        <button
                          key={i}
                          type="button"
                          disabled={done}
                          onClick={() => setChoices((c) => c.map((v, k) => (k === qi ? i : v)))}
                          aria-pressed={sel}
                          className={`rounded-xl border px-3 py-2 text-left text-sm leading-5 transition ${cls}`}
                        >
                          <b className="mr-1">{LETTERS[i]})</b>
                          {rich(o)}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[#2c2825]">
                    Β) Να δικαιολογήσετε την επιλογή σας. <span className="font-normal text-[#857261]">(Μονάδες {BANK_JUSTIFY[qi]})</span>
                  </p>
                  <textarea
                    value={justif[qi]}
                    disabled={done}
                    onChange={(e) => setJustif((arr) => arr.map((v, k) => (k === qi ? e.target.value : v)))}
                    rows={3}
                    placeholder="Γράψε την αιτιολόγηση όπως στο γραπτό: τύπος, αντικατάσταση, συμπέρασμα."
                    aria-label={`Αιτιολόγηση 2.${qi + 1}`}
                    className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-sm leading-6 outline-none focus:ring-2 focus:ring-[#c9822f]/40"
                  />
                  {done ? (
                    <div className="mt-2 rounded-xl bg-[#ecf7f0] px-3 py-2 text-sm leading-6 text-[#2c2825]">
                      <b className={right ? "text-[#2e8b57]" : "text-[#c0392b]"}>
                        {right ? `Α) Σωστά ✓ (${BANK_CHOICE} μονάδες). ` : picked === null ? "Α) Δεν απάντησες (0). " : "Α) Λάθος (0). "}
                      </b>
                      <b>Σωστή η {LETTERS[q.correct]}). Η σωστή αιτιολόγηση: </b>
                      {rich(q.why)}
                      {right ? (
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-semibold text-[#4d4138]">Β) Η αιτιολόγησή σου ήταν:</span>
                          {SELF.map((o) => (
                            <button
                              key={o.label}
                              type="button"
                              onClick={() => setSelf((arr) => arr.map((v, k) => (k === qi ? o.v : v)))}
                              aria-pressed={self[qi] === o.v}
                              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${self[qi] === o.v ? "border-[#2c2825] bg-[#2c2825] text-white" : "border-black/15 bg-white text-[#4d4138]"}`}
                            >
                              {o.label} ({gr(Math.round(o.v * BANK_JUSTIFY[qi] * 10) / 10)})
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-1 text-xs text-[#7a2c22]">Β) Με λάθος επιλογή η αιτιολόγηση παίρνει 0 μονάδες.</p>
                      )}
                      <SimilarLine hrefs={[REVIEW[test.id]?.theory[qi]?.href].filter((h): h is string => !!h)} />
                      {!right ? <ReviewLink r={REVIEW[test.id]?.theory[qi]} /> : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </section>
      ) : (
      <section className="rounded-3xl border border-black/10 bg-white p-4 sm:p-6">
        <h3 className="text-lg font-bold text-[#1c2433]">Θέμα Β · 3 ερωτήσεις θεωρίας (8 + 8 + 9 μονάδες)</h3>
        <ol className="mt-3 space-y-4">
          {test.theory.map((q, qi) => {
            const picked = choices[qi];
            return (
              <li key={qi}>
                <p className="text-[15px] leading-6 text-[#2c2825]">
                  <b className="mr-1 text-[#c9822f]">Β{qi + 1}.</b>
                  {rich(q.text)}
                </p>
                <SrcLine src={q.src} kind="Θεωρίας · Θέμα Β" level={lv} />
                <div className="mt-2 grid gap-1.5 sm:grid-cols-3">
                  {q.options.map((o, i) => {
                    const sel = picked === i;
                    const cls = !done
                      ? sel
                        ? "border-[#2c2825] bg-[#2c2825] text-white"
                        : "border-black/10 bg-[#fbf8f3] text-[#3d4452] hover:bg-[#f3efe8]"
                      : i === q.correct
                        ? "border-[#2e8b57] bg-[#ecf7f0] font-semibold text-[#245c3d]"
                        : sel
                          ? "border-[#c0392b] bg-[#fdeeec] text-[#7a2c22]"
                          : "border-black/10 bg-white text-[#9aa3b2]";
                    return (
                      <button
                        key={i}
                        type="button"
                        disabled={done}
                        onClick={() => setChoices((c) => c.map((v, k) => (k === qi ? i : v)))}
                        aria-pressed={sel}
                        className={`rounded-xl border px-3 py-2 text-left text-sm leading-5 transition ${cls}`}
                      >
                        <b className="mr-1">({LETTERS[i]})</b>
                        {rich(o)}
                      </button>
                    );
                  })}
                </div>
                {done ? (
                  <div className="mt-2 rounded-xl bg-[#ecf7f0] px-3 py-2 text-sm leading-6 text-[#2c2825]">
                    <b className={picked === q.correct ? "text-[#2e8b57]" : "text-[#c0392b]"}>
                      {picked === q.correct ? "Σωστά ✓ " : picked === null ? "Δεν απάντησες. " : "Λάθος. "}
                    </b>
                    <b>Σωστή η ({LETTERS[q.correct]}). Αιτιολόγηση: </b>
                    {rich(q.why)}
                    <SimilarLine hrefs={[REVIEW[test.id]?.theory[qi]?.href].filter((h): h is string => !!h)} />
                    {picked !== q.correct ? <ReviewLink r={REVIEW[test.id]?.theory[qi]} /> : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      </section>

      )}

      {/* Θέμα Δ */}
      <section className="rounded-3xl border border-black/10 bg-white p-4 sm:p-6">
        <h3 className="text-lg font-bold text-[#1c2433]">{bank ? "ΘΕΜΑ 4" : `Θέμα Δ · πρόβλημα (${D_POINTS} μονάδες)`}</h3>
        <SrcLine src={test.problem.src} kind={bank ? "ΘΕΜΑ 4" : "Πρόβλημα · Θέμα Δ"} level={lv} />
        <p className="mt-2 text-[15px] leading-6 text-[#2c2825]">{rich(test.problem.stem)}</p>
        <p className="mt-1 text-sm text-[#5b6577]">
          <b>Δίνονται:</b> {rich(test.problem.given)}
        </p>
        <p className="mt-2 text-xs text-[#857261]">Λύσε στο χαρτί και γράψε εδώ μόνο το τελικό αποτέλεσμα (μονάδες S.I.). Δέχεται κόμμα, π, √ και δυνάμεις, π.χ. 6,4e7.</p>
        <ol className="mt-3 space-y-2.5">
          {test.problem.parts.map((p, i) => {
            const ok = done && partOk(i);
            return (
              <li key={i} className={`rounded-xl border px-3 py-2.5 ${done ? (ok ? "border-[#2e8b57] bg-[#ecf7f0]" : "border-[#c0392b]/50 bg-[#fdeeec]") : "border-black/10 bg-[#fbf8f3]"}`}>
                <p className="text-sm text-[#2c2825]">
                  <b className="mr-1 text-[#c9822f]">{bank ? `4.${i + 1}.` : `Δ${i + 1}.`}</b>
                  {rich(p.ask)}
                  {bank ? <span className="ml-1 text-[#857261]">(Μονάδες {partMarks[i]})</span> : null}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <input
                    value={inputs[i]}
                    disabled={done}
                    onChange={(e) => setInputs((arr) => arr.map((v, k) => (k === i ? e.target.value : v)))}
                    inputMode="decimal"
                    placeholder="αποτέλεσμα"
                    aria-label={bank ? `Απάντηση 4.${i + 1}` : `Απάντηση Δ${i + 1}`}
                    className="w-44 rounded-lg border border-black/15 bg-white px-2.5 py-1.5 font-mono text-sm outline-none focus:ring-2 focus:ring-[#c9822f]/40"
                  />
                  {p.unit ? <span className="text-sm text-[#857261]">{p.unit}</span> : null}
                  {done ? (
                    <span className={`text-sm font-semibold ${ok ? "text-[#2e8b57]" : "text-[#c0392b]"}`}>
                      {ok ? "Σωστά ✓" : `Σωστό: ${p.answer}`}
                    </span>
                  ) : null}
                </div>
                {done && !ok ? <ReviewLink r={REVIEW[test.id]?.parts[i]} /> : null}
              </li>
            );
          })}
        </ol>
        {done ? (
          <div className="mt-4 rounded-2xl border border-[#1f9d55]/30 bg-[#f6fbf8] p-4">
            <p className="font-semibold text-[#1f9d55]">Η λύση βήμα-βήμα</p>
            <ol className="mt-2 space-y-2">
              {test.problem.steps.map((s, i) => (
                <li key={i} className="flex gap-2.5 text-sm leading-6 text-[#2c2825]">
                  <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-[#1f9d55] text-[11px] font-bold text-white">{i + 1}</span>
                  <span>{rich(s)}</span>
                </li>
              ))}
            </ol>
            <SimilarLine hrefs={(REVIEW[test.id]?.parts ?? []).map((r) => r.href)} />
          </div>
        ) : null}
      </section>

      {!done ? (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Να παραδώσεις το τεστ; Δεν θα μπορείς να αλλάξεις απαντήσεις.")) finish();
            }}
            className="rounded-full px-5 py-2 text-sm font-semibold text-white shadow-sm"
            style={{ backgroundColor: lv.color }}
          >
            ✓ Παράδοση
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Να εγκαταλείψεις το τεστ; Δεν θα βαθμολογηθεί.")) onExit();
            }}
            className="text-sm font-semibold text-[#857261] underline underline-offset-2"
          >
            Εγκατάλειψη
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function Tests() {
  const [active, setActive] = useState<string | null>(null);
  const [results, setResults] = useState<Results>({});
  useEffect(() => setResults(loadResults()), []);
  const test = TESTS.find((t) => t.id === active);

  if (test) return <TestRunner key={test.id} test={test} onExit={() => setActive(null)} onSaved={setResults} />;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-black/10 bg-[#fbf8f3] p-4 text-sm leading-6 text-[#3d4452]">
        <p>
          <b>Πώς δουλεύει:</b> κάθε τεστ είναι σαν μικρό διαγώνισμα: ένα θέμα θεωρίας (3 ερωτήσεις) και ένα πρόβλημα. Τα <b>μέτρια και τα δύσκολα</b> έχουν
          τη δομή της Τράπεζας Θεμάτων: <b>ΘΕΜΑ 2</b> (2.1, 2.2 και 2.3: Α) επιλογή, Β) αιτιολόγηση, μονάδες 3 + 5, 3 + 5 και 3 + 6) και <b>ΘΕΜΑ 4</b> (4.1–4.4,
          μονάδες 6 + 6 + 6 + 7), σύνολο 50. Μόλις πατήσεις
          «Ξεκίνα», αρχίζει η αντίστροφη μέτρηση. Όταν τελειώσει ο χρόνος, το τεστ παραδίδεται μόνο του. Η βαθμολογία και η λύση βήμα-βήμα εμφανίζονται
          στο τέλος.
        </p>
        <p className="mt-1">
          Οι ασκήσεις των τεστ <b>δεν υπάρχουν πουθενά πιο πάνω</b>. Τις λύνεις με όσα έμαθες στις περιπτώσεις.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TESTS.map((t) => {
          const lv = LEVELS[t.level];
          const r = results[t.id];
          return (
            <article key={t.id} className="flex flex-col rounded-2xl border-2 bg-white p-4" style={{ borderColor: lv.color }}>
              <span className="w-fit rounded-full px-2.5 py-0.5 text-xs font-bold" style={{ backgroundColor: lv.bg, color: lv.color }}>
                {lv.label}
              </span>
              <h3 className="mt-2 text-lg font-semibold text-[#1c2433]">{t.title}</h3>
              <p className="text-sm text-[#5b6577]">
                ⏱ {t.minutes} λεπτά · {t.level === "easy" ? "Θέμα Β + Θέμα Δ" : "ΘΕΜΑ 2 + ΘΕΜΑ 4 (δομή Τράπεζας)"}
              </p>
              <p className="mt-1 text-xs text-[#857261]">Πρόβλημα: {t.problem.src.replace(" · Θέμα 4", "")}</p>
              {r ? (
                <p className="mt-2 text-sm text-[#4d4138]">
                  Τελευταία φορά: <b>{r.last}%</b> · καλύτερο: <b>{r.best}%</b> <span className="text-xs text-[#857261]">({r.when})</span>
                </p>
              ) : (
                <p className="mt-2 text-sm text-[#857261]">Δεν το έχεις γράψει ακόμα.</p>
              )}
              <button
                type="button"
                onClick={() => setActive(t.id)}
                className="mt-auto w-fit rounded-full px-4 py-1.5 pt-1.5 text-sm font-semibold text-white"
                style={{ backgroundColor: lv.color, marginTop: "0.75rem" }}
              >
                {r ? "↺ Ξανά" : "▶ Ξεκίνα"}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
