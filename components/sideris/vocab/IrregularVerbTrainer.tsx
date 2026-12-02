"use client";

import { useEffect, useState, type FormEvent } from "react";
import { IRREGULAR_VERBS, matchesVerbForm, type IrregularVerb } from "@/lib/sideris/irregular-verbs";
import { readStore, shuffle, speak, writeStore } from "./speak";

const GROUP_SIZE = 10;
const STORAGE_KEY = "sideris:irregular-verbs:progress:v1";
const GROUPS = Array.from({ length: Math.ceil(IRREGULAR_VERBS.length / GROUP_SIZE) }, (_, index) =>
  IRREGULAR_VERBS.slice(index * GROUP_SIZE, (index + 1) * GROUP_SIZE),
);

const panel = "rounded-2xl bg-white p-5 shadow-sm sm:p-6";
const primary = "rounded-xl bg-[#24496d] px-4 py-2.5 font-semibold text-white hover:bg-[#193650] disabled:opacity-45";
const secondary = "rounded-xl border border-[#a5b8ca] px-4 py-2.5 font-semibold text-[#24496d] hover:bg-[#eef4fa] disabled:opacity-45";
const input = "mt-1 w-full rounded-xl border border-[#a5b8ca] bg-white px-3 py-2 text-[#2c2825]";

type Mode = "cards" | "quiz";
type Progress = Record<string, boolean>;
type Result = { past: boolean; participle: boolean };
type Session = { verbs: IrregularVerb[]; mode: Mode; id: number };

function playForms(verb: IrregularVerb) {
  const spoken = verb.base === "read"
    ? "I read every day. Yesterday I read a book. I have read that book."
    : [verb.base, verb.past, verb.participle].join(". ").replaceAll(" / ", " or ");
  speak(spoken, "en-GB");
}

export function IrregularVerbTrainer() {
  const [group, setGroup] = useState(0);
  const [progress, setProgress] = useState<Progress>({});
  const [session, setSession] = useState<Session>({ verbs: GROUPS[0], mode: "cards", id: 0 });
  const missed = IRREGULAR_VERBS.filter((verb) => progress[verb.base] === false);
  const known = IRREGULAR_VERBS.filter((verb) => progress[verb.base] === true).length;

  useEffect(() => {
    setProgress(readStore<Progress>(STORAGE_KEY, {}));
  }, []);

  function start(mode: Mode, verbs = GROUPS[group]) {
    setSession((previous) => ({
      mode,
      verbs: mode === "quiz" ? shuffle(verbs) : verbs,
      id: previous.id + 1,
    }));
  }

  function record(verb: IrregularVerb, correct: boolean) {
    const updated = { ...readStore<Progress>(STORAGE_KEY, progress), [verb.base]: correct };
    writeStore(STORAGE_KEY, updated);
    setProgress(updated);
  }

  return (
    <>
      <section className={panel} aria-labelledby="verb-practice-heading">
        <h2 id="verb-practice-heading" className="text-xl font-semibold">Εξάσκηση</h2>
        <p className="mt-1 text-sm text-[#554d45]" aria-live="polite">
          Σωστά στην τελευταία προσπάθεια σε αυτόν τον browser · {known} / {IRREGULAR_VERBS.length}
        </p>
        <div className="mt-4 flex flex-wrap items-end gap-2">
          <label className="w-full font-medium sm:w-auto">
            Ομάδα ρημάτων
            <select className={input} value={group} onChange={(event) => {
              const next = Number(event.target.value);
              setGroup(next);
              start("cards", GROUPS[next]);
            }}>
              {GROUPS.map((verbs, index) => (
                <option key={verbs[0].base} value={index}>
                  {index + 1} · {verbs[0].base}–{verbs[verbs.length - 1].base}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className={secondary} onClick={() => start("cards")}>Καρτέλες</button>
          <button type="button" className={primary} onClick={() => start("quiz")}>Τεστ ομάδας</button>
          <button type="button" className={secondary} disabled={!missed.length}
            onClick={() => start("quiz", missed.slice(0, GROUP_SIZE))}>Επανάληψη λαθών{missed.length > 0 && ` (${missed.length})`}</button>
        </div>
      </section>

      <Practice key={session.id} session={session} record={record} start={start} />

      <details className={panel}>
        <summary className="cursor-pointer font-semibold">Πίνακας με όλα τα ρήματα</summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#e6eef6] text-[#24496d]">
              <tr>
                {["Base form", "Σημασία", "Past Simple", "Past Participle"].map((label) => (
                  <th key={label} scope="col" className="p-2">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {IRREGULAR_VERBS.map((verb) => (
                <tr key={verb.base} className="border-b border-[#e7e0d8]">
                  <th scope="row" lang="en" className="p-2">{verb.base}</th>
                  <td className="p-2">{verb.meaning}</td>
                  <td lang="en" className="p-2">{verb.past}</td>
                  <td lang="en" className="p-2">{verb.participle}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}

function Practice({ session, record, start }: {
  session: Session;
  record: (verb: IrregularVerb, correct: boolean) => void;
  start: (mode: Mode, verbs?: IrregularVerb[]) => void;
}) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [mistakes, setMistakes] = useState<IrregularVerb[]>([]);
  const verb = session.verbs[index];
  const cards = session.mode === "cards";

  function go(next: number) {
    setIndex(next);
    setResult(null);
    setRevealed(false);
  }

  if (!verb) {
    return (
      <section className={panel} aria-live="polite">
        <h2 className="text-xl font-semibold">Αποτέλεσμα · {session.verbs.length - mistakes.length} / {session.verbs.length}</h2>
        <p className="mt-2">
          {mistakes.length
            ? "Πάμε άλλη μία φορά στα ρήματα που σε δυσκόλεψαν."
            : "Βρήκες και τους δύο τύπους σε όλα τα ρήματα του τεστ. Δοκίμασε ξανά αύριο ή συνέχισε με την επόμενη ομάδα."}
        </p>
        {mistakes.length > 0 && (
          <button className={primary + " mt-4"} type="button" onClick={() => start("quiz", mistakes)}>
            Ξανά στα λάθη αυτού του τεστ
          </button>
        )}
      </section>
    );
  }

  function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (result) {
      go(index + 1);
      return;
    }
    const form = new FormData(event.currentTarget);
    const feedback = {
      past: matchesVerbForm(String(form.get("past") ?? ""), verb.past),
      participle: matchesVerbForm(String(form.get("participle") ?? ""), verb.participle),
    };
    const correct = feedback.past && feedback.participle;
    setResult(feedback);
    if (!correct) setMistakes((previous) => [...previous, verb]);
    record(verb, correct);
  }

  return (
    <section className={panel} aria-label={cards ? "Καρτέλες" : "Τεστ"}>
      <p className="text-sm font-semibold text-[#24496d]">{cards ? "Καρτέλα" : "Ερώτηση"} {index + 1} / {session.verbs.length}</p>
      <h2 lang="en" className="mt-1 text-3xl font-semibold">{verb.base}</h2>
      <p className="mt-1">{verb.meaning}</p>
      {cards ? (
        <>
          <p className="mt-4">Θυμάσαι τους άλλους δύο τύπους; Πες τους πριν γυρίσεις την καρτέλα.</p>
          <button type="button" className={secondary + " mt-3"} onClick={() => setRevealed(!revealed)} aria-expanded={revealed}>
            {revealed ? "Κρύψε τους τύπους" : "Δείξε τους τύπους"}
          </button>
          {revealed && (
            <div className="mt-4 rounded-xl bg-[#e6eef6] p-4">
              <p>Past Simple · <strong lang="en">{verb.past}</strong></p>
              <p>Past Participle · <strong lang="en">{verb.participle}</strong></p>
              {verb.base === "read" && <p className="mt-2">Ίδια γραφή, άλλη προφορά · /riːd/ – /red/ – /red/.</p>}
              <button type="button" className={secondary + " mt-3"} onClick={() => playForms(verb)}>Άκου την προφορά</button>
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={secondary} disabled={index === 0} onClick={() => go(index - 1)}>Προηγούμενη</button>
            {index === session.verbs.length - 1
              ? <button type="button" className={primary} onClick={() => start("quiz", session.verbs)}>Κάνε το τεστ</button>
              : <button type="button" className={primary} onClick={() => go(index + 1)}>Επόμενη</button>}
          </div>
        </>
      ) : (
        <form key={verb.base} onSubmit={check} className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="font-medium">Past Simple
              <input name="past" lang="en" className={input} readOnly={!!result} autoComplete="off" autoCapitalize="none" spellCheck={false} />
            </label>
            <label className="font-medium">Past Participle
              <input name="participle" lang="en" className={input} readOnly={!!result} autoComplete="off" autoCapitalize="none" spellCheck={false} />
            </label>
          </div>
          {!result && <p className="text-sm text-[#554d45]">Αν δεν θυμάσαι κάποιον τύπο, άφησε το πεδίο κενό.</p>}
          {result && (
            <div role="status" className="rounded-xl bg-[#e6eef6] p-4">
              <p>Past Simple · {result.past ? "Σωστό" : "Σωστή απάντηση"} · <strong lang="en">{verb.past}</strong></p>
              <p>Past Participle · {result.participle ? "Σωστό" : "Σωστή απάντηση"} · <strong lang="en">{verb.participle}</strong></p>
              <button type="button" className={secondary + " mt-3"} onClick={() => playForms(verb)}>Άκου την προφορά</button>
            </div>
          )}
          <button className={primary} type="submit">
            {result ? (index + 1 === session.verbs.length ? "Δες το αποτέλεσμα" : "Επόμενη ερώτηση") : "Έλεγχος"}
          </button>
        </form>
      )}
    </section>
  );
}
