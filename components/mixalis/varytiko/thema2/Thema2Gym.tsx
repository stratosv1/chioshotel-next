"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { makeQuestion, makeRng, type Question, type SkillId } from "./generators";
import { STORAGE_KEY, applyResult, emptyProgress, nextTask, normalizeProgress, type Graded, type Progress, type Task } from "./engine";
import { Figure } from "./Figure";

// Θέμα 2 · Βαρυτικό πεδίο: απλή μορφή.
// Μόνο η ερώτηση, οι επιλογές (Α), ο έλεγχος και η λύση εξηγημένη βήμα βήμα.
// Η σειρά των ασκήσεων (από εύκολες σε δύσκολες) συνεχίζει να γίνεται αυτόματα στο παρασκήνιο.

const LETTERS = ["α", "β", "γ"];

/** Η βασική ιδέα κάθε ενότητας, όπως θα την έλεγε ένας καθηγητής, πριν από τις πράξεις. */
const IDEA: Record<SkillId, string> = {
  newton:
    "Η έλξη ανάμεσα σε δύο μάζες εξαρτάται από τις μάζες και από το τετράγωνο της απόστασης. Γράφουμε τον τύπο πριν και μετά την αλλαγή και τους διαιρούμε: έτσι φεύγουν όσα μένουν ίδια (G, μάζες) και μένει μόνο αυτό που άλλαξε.",
  ypsos:
    "Η ένταση g μικραίνει όσο απομακρυνόμαστε από τη Γη, με το τετράγωνο της απόστασης από το ΚΕΝΤΡΟ της. Προσοχή: απόσταση από το κέντρο = R + h, όχι σκέτο h.",
  planitis:
    "Ο τύπος g = G·M/R² ισχύει για κάθε πλανήτη. Τον γράφουμε για τον πλανήτη και για τη Γη, διαιρούμε, και βλέπουμε πόσες φορές αλλάζει το g από τη μάζα και από την ακτίνα.",
  midenismos:
    "Ανάμεσα σε δύο μάζες, κάθε μία τραβάει προς το μέρος της, άρα οι εντάσεις έχουν αντίθετη φορά. Η ολική ένταση μηδενίζεται εκεί που οι δύο εντάσεις έχουν ίσο μέτρο. Αυτό συμβαίνει πιο κοντά στη μικρή μάζα.",
  dynamiko:
    "Το δυναμικό V = −G·M/r έχει σκέτο r, χωρίς τετράγωνο, και είναι πάντα αρνητικό. Η δυναμική ενέργεια σώματος είναι U = m·V. Πάντα μετράμε το r από το κέντρο.",
  ergo:
    "Το βάρος είναι συντηρητική δύναμη: το έργο του εξαρτάται μόνο από το πού ξεκινάει και πού τελειώνει το σώμα, και ισούται με W = U_αρχ − U_τελ. Όταν το σώμα απομακρύνεται, το έργο βγαίνει αρνητικό.",
  diafygi:
    "Διαφυγή σημαίνει ότι το σώμα φτάνει «στο άπειρο» και εκεί σταματάει. Γράφουμε διατήρηση ενέργειας από την αρχή ως το άπειρο, όπου κινητική και δυναμική είναι μηδέν. Η μάζα του σώματος φεύγει από τις πράξεις.",
  doryforos:
    "Σε κυκλική τροχιά, η βαρυτική έλξη είναι η κεντρομόλος δύναμη. Από αυτό βγαίνει η ταχύτητα υ = √(G·M/r): όσο πιο ψηλά, τόσο πιο αργά, και η περίοδος μεγαλώνει.",
  energeies:
    "Για δορυφόρο σε κυκλική τροχιά, βάρος = κεντρομόλος δίνει K = G·M·m/2r. Η δυναμική είναι U = −G·M·m/r = −2K, και η ολική E = K + U = −K. Όλες αλλάζουν με 1/r.",
  ektoxeysi:
    "Το σώμα ανεβαίνει ώσπου η ταχύτητά του να γίνει μηδέν. Γράφουμε διατήρηση ενέργειας από την επιφάνεια ως το ψηλότερο σημείο, με U = −G·M·m/r, γιατί σε μεγάλα ύψη το m·g·h δεν ισχύει.",
};

/** «υ_δ», «W_{Α→Β}», «r^{3/2}» → δείκτες και εκθέτες. */
export function Rich({ t }: { t: string }) {
  const out: ReactNode[] = [];
  const re = /_\{([^}]*)\}|_([^\s{])|\^\{([^}]*)\}/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(t))) {
    if (m.index > last) out.push(t.slice(last, m.index));
    if (m[3] !== undefined) out.push(<sup key={i++}>{m[3]}</sup>);
    else out.push(<sub key={i++}>{m[1] ?? m[2]}</sub>);
    last = re.lastIndex;
  }
  if (last < t.length) out.push(t.slice(last));
  return <>{out}</>;
}

function readProgress(): Progress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return normalizeProgress(raw ? JSON.parse(raw) : null);
  } catch {
    return emptyProgress();
  }
}

function saveProgress(p: Progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // ιδιωτική περιήγηση: απλώς δεν αποθηκεύεται
  }
}

type Current = { task: Task; q: Question };

function newCurrent(p: Progress, salt: number): Current {
  // Χωρίς ασκήσεις «διόρθωσης παγίδας»: μόνο η κανονική σειρά.
  const task = nextTask({ ...p, queue: [] }, null);
  const q = makeQuestion(task.skill, task.level, makeRng(Date.now() + salt * 7919));
  return { task, q };
}

export function Thema2Gym() {
  const [p, setP] = useState<Progress>(() => emptyProgress());
  const [cur, setCur] = useState<Current | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [showSol, setShowSol] = useState(false);
  const [salt, setSalt] = useState(1);

  useEffect(() => {
    const loaded = readProgress();
    setP(loaded);
    setCur(newCurrent(loaded, 0));
  }, []);

  const next = useCallback(() => {
    setCur(newCurrent(p, salt + 1));
    setSalt((s) => s + 1);
    setPicked(null);
    setChecked(false);
    setShowSol(false);
    document.getElementById("thema2-question")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [p, salt]);

  const check = () => {
    if (!cur || picked === null) return;
    const ok = !!cur.q.a.opts[picked]?.ok;
    const g: Graded = { pts: ok ? 4 : 0, okA: ok, okB1: true, okB2: true, full: ok, caught: [] };
    const after = applyResult(p, cur.task, cur.q, g);
    after.queue = [];
    saveProgress(after);
    setP(after);
    setChecked(true);
  };

  if (!cur) return <p className="py-10 text-center text-sm font-semibold text-[#857261]">Φόρτωση…</p>;

  const { q } = cur;
  const correct = q.a.opts.find((o) => o.ok)!;
  const right = checked && picked !== null && !!q.a.opts[picked]?.ok;

  return (
    <section id="thema2-question" className="scroll-mt-20 rounded-3xl border border-black/10 bg-white p-5 shadow-sm sm:p-8">
      <p className="text-[18px] leading-8 text-[#1c2433] sm:text-[19px]">
        <Rich t={q.stem} />
      </p>
      {q.fig && (
        <div className="mx-auto mt-4 max-w-2xl rounded-2xl bg-[#fbf8f3] p-2 sm:p-3">
          <Figure fig={q.fig} />
        </div>
      )}

      <h3 className="mt-6 text-lg font-semibold text-[#2c2825]">Α. Να επιλέξετε τη σωστή απάντηση</h3>
      {q.a.q && (
        <p className="mt-1 font-semibold text-[#4d4138]">
          <Rich t={q.a.q} />
        </p>
      )}
      <div className="mt-3 grid gap-2">
        {q.a.opts.map((o, i) => {
          const isPicked = picked === i;
          let cls = "border-black/10 bg-white hover:border-[#c9822f] hover:bg-[#fffaf2]";
          if (!checked && isPicked) cls = "border-[#2c2825] bg-[#2c2825] text-white";
          if (checked && o.ok) cls = "border-[#1f8a70] bg-[#e9f6f1] text-[#14523f]";
          if (checked && isPicked && !o.ok) cls = "border-[#d9342b] bg-[#fcecea] text-[#7c1d17]";
          if (checked && !isPicked && !o.ok) cls = "border-black/5 bg-white text-[#5c534c] opacity-60";
          return (
            <button
              key={i}
              type="button"
              disabled={checked}
              onClick={() => setPicked(i)}
              aria-pressed={isPicked}
              className={`flex w-full items-start gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[16px] leading-7 transition ${cls}`}
            >
              <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-current text-sm font-bold">{LETTERS[i]}</span>
              <span className="flex-1">
                <Rich t={o.t} />
              </span>
              {checked && o.ok && <span className="shrink-0 font-bold">✓</span>}
              {checked && isPicked && !o.ok && <span className="shrink-0 font-bold">✗</span>}
            </button>
          );
        })}
      </div>

      {checked && (
        <p className={`mt-5 rounded-2xl px-4 py-3 text-[17px] font-semibold ${right ? "bg-[#e9f6f1] text-[#14523f]" : "bg-[#fcecea] text-[#7c1d17]"}`}>
          {right ? (
            "Σωστά!"
          ) : (
            <>
              Όχι. Η σωστή απάντηση είναι: <Rich t={correct.t} />
            </>
          )}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        {!checked && (
          <button
            type="button"
            disabled={picked === null}
            onClick={check}
            className="rounded-2xl bg-[#2c2825] px-6 py-3.5 text-[17px] font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-30"
          >
            Έλεγχος
          </button>
        )}
        <button
          type="button"
          onClick={() => setShowSol((v) => !v)}
          aria-expanded={showSol}
          className="rounded-2xl border-2 border-[#c9822f] bg-white px-6 py-3 text-[17px] font-semibold text-[#8a5417] transition hover:bg-[#fffaf2]"
        >
          {showSol ? "Κρύψε τη λύση" : "Δείξε τη λύση"}
        </button>
        {checked && (
          <button
            type="button"
            onClick={next}
            className="rounded-2xl bg-[#c9822f] px-6 py-3.5 text-[17px] font-semibold text-white transition hover:bg-[#a96a20]"
          >
            Επόμενη άσκηση →
          </button>
        )}
      </div>

      {showSol && (
        <div className="mt-6 rounded-2xl bg-[#f6f2ec] p-4 sm:p-5">
          <p className="text-[17px] font-semibold text-[#2c2825]">Η ιδέα</p>
          <p className="mt-1 text-[16px] leading-7 text-[#4d4138]">
            <Rich t={IDEA[q.skill]} />
          </p>
          <p className="mt-5 text-[17px] font-semibold text-[#2c2825]">Η λύση, βήμα βήμα</p>
          <ol className="mt-3 space-y-3 text-[16px] leading-7 text-[#1c2433]">
            {q.sol.map((line, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#2c2825] text-xs font-bold text-white">{i + 1}</span>
                <span>
                  <Rich t={line} />
                </span>
              </li>
            ))}
            <li className="flex gap-3 font-semibold">
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#1f8a70] text-xs font-bold text-white">✓</span>
              <span>
                Σωστή απάντηση: <Rich t={correct.t} />
              </span>
            </li>
          </ol>
          {!checked && (
            <button type="button" onClick={next} className="mt-5 text-[15px] font-semibold text-[#8a5417] underline underline-offset-4">
              Πάμε σε άλλη άσκηση →
            </button>
          )}
        </div>
      )}
    </section>
  );
}
