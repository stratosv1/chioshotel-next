"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { IRREGULAR_VERBS, matchesVerbForm, type IrregularVerb } from "@/lib/sideris/irregular-verbs";
import { readStore, shuffle, speak, writeStore } from "./speak";

const SIZE = 10;
const PROGRESS = "sideris:irregular-verbs:progress:v1";
const STARS = "sideris:irregular-verbs:stars:v1";
const MISSIONS = ["Εκτόξευση", "Σεληνιακή βάση", "Κόκκινος πλανήτης", "Ζώνη αστεροειδών", "Δίας", "Δαχτυλίδια του Κρόνου", "Παγωμένος γίγαντας", "Ποσειδώνας", "Πέρα από τον Ήλιο", "Τελικός γαλαξίας"];
const GROUPS = MISSIONS.map((_, i) => IRREGULAR_VERBS.slice(i * SIZE, (i + 1) * SIZE));
const panel = "rounded-3xl border border-[#354568] bg-[#141f38] p-5 sm:p-7";
const button = "min-h-11 rounded-xl border border-[#526284] px-4 py-2 font-bold text-white hover:bg-[#263758] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#69ebde] disabled:opacity-40";
const primary = "min-h-11 rounded-xl bg-[#69ebde] px-5 py-2 font-extrabold text-[#0c2630] hover:bg-[#a1fff1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const field = "mt-1 w-full rounded-xl border border-[#526284] bg-[#0c1528] px-3 py-2.5 text-white focus-visible:outline-2 focus-visible:outline-[#69ebde]";
const fields = ["past", "participle"] as const;
const labels = { past: "Past Simple", participle: "Past Participle" };

type Progress = Record<string, boolean>;
type Phase = "launch" | "boss" | "review";
type Round = { mission: number; phase: Phase; verbs: IrregularVerb[]; id: number };

function play(verb: IrregularVerb) {
  speak(verb.base === "read"
    ? "I read every day. Yesterday I read a book. I have read that book."
    : [verb.base, verb.past, verb.participle].join(". ").replaceAll(" / ", " or "), "en-GB");
}

export function IrregularVerbTrainer() {
  const [progress, setProgress] = useState<Progress>({});
  const [stars, setStars] = useState<number[]>([]);
  const [round, setRound] = useState<Round | null>(null);
  const nextId = useRef(0);

  useEffect(() => {
    setProgress(readStore<Progress>(PROGRESS, {}));
    setStars(readStore<number[]>(STARS, []));
  }, []);

  const missed = IRREGULAR_VERBS.filter((verb) => progress[verb.base] === false);
  const known = IRREGULAR_VERBS.filter((verb) => progress[verb.base] === true).length;

  function start(mission: number, phase: Phase, verbs = GROUPS[mission]) {
    setRound({ mission, phase, verbs: shuffle(verbs), id: nextId.current++ });
  }

  function record(verb: IrregularVerb, correct: boolean) {
    const next = { ...readStore<Progress>(PROGRESS, progress), [verb.base]: correct };
    writeStore(PROGRESS, next);
    setProgress(next);
  }

  function earnStar(mission: number) {
    const saved = readStore<number[]>(STARS, stars);
    const next = [...new Set([...saved, mission])];
    writeStore(STARS, next);
    setStars(next);
  }

  if (round) {
    return <Flight key={round.id} round={round} start={start} record={record} earnStar={earnStar} exit={() => setRound(null)} />;
  }

  return (
    <section className={panel} aria-labelledby="mission-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="mission-heading" className="text-2xl font-black">Διάλεξε αποστολή</h2>
        <p className="font-bold text-[#ffd77a]">★ {stars.length} / {MISSIONS.length} αστέρια</p>
      </div>
      <p className="mt-1 text-sm text-[#bbcbe6]">{known} / {IRREGULAR_VERBS.length} ρήματα σωστά στην τελευταία γραπτή προσπάθεια</p>
      <ol className="mt-5 grid gap-2 sm:grid-cols-2">
        {MISSIONS.map((name, i) => {
          const verbs = GROUPS[i];
          return (
            <li key={name}>
              <button type="button" className={button + " flex w-full items-center gap-3 text-left"} onClick={() => start(i, "launch")}>
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-[#31466d] text-[#94fff3]">{i + 1}</span>
                <span className="flex-1">{name} <small lang="en" className="block font-medium text-[#bbcbe6]">{verbs[0].base}–{verbs.at(-1)?.base}</small></span>
                {stars.includes(i) && <span className="text-[#ffd77a]" aria-label="Αποστολή ολοκληρωμένη">★</span>}
              </button>
            </li>
          );
        })}
      </ol>
      {missed.length > 0 && (
        <button type="button" className={primary + " mt-5"} onClick={() => start(0, "review", shuffle(missed).slice(0, SIZE))}>
          Αποστολή διάσωσης · {missed.length} για επανάληψη
        </button>
      )}
    </section>
  );
}

function Flight({ round, start, record, earnStar, exit }: {
  round: Round;
  start: (mission: number, phase: Phase, verbs?: IrregularVerb[]) => void;
  record: (verb: IrregularVerb, correct: boolean) => void;
  earnStar: (mission: number) => void;
  exit: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [streak, setStreak] = useState(0);
  const [misses, setMisses] = useState<IrregularVerb[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const verb = round.verbs[index];
  const launch = round.phase === "launch";
  const finished = !verb;
  const count = round.verbs.length;
  const title = round.phase === "review" ? "Αποστολή διάσωσης" : MISSIONS[round.mission];

  useEffect(() => { heading.current?.focus(); }, [index]);

  function advance(correct: boolean) {
    if (!launch) record(verb, correct);
    if (!correct) setMisses([...misses, verb]);
    setStreak(correct ? streak + 1 : 0);
    if (round.phase === "boss" && index + 1 === count && correct && misses.length === 0) earnStar(round.mission);
    setIndex(index + 1);
  }

  return (
    <section className={panel}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" className={button} onClick={exit}>← Χάρτης</button>
        {!finished && <p className="text-sm font-bold text-[#ffd77a]">Σερί · {streak}</p>}
      </div>
      <h2 ref={heading} tabIndex={-1} className="mt-4 text-2xl font-black focus:outline-none">
        {finished ? (round.phase === "boss" && !misses.length ? "★ Κέρδισες αστέρι!" : "Ο γύρος τελείωσε!") : title}
      </h2>
      {finished ? (
        <div className="mt-3 space-y-4">
          <p>Πέτυχες {count - misses.length} από τα {count} ρήματα.</p>
          {launch && <p>Ώρα για το boss. Γράψε και τους δύο τύπους κάθε ρήματος από μνήμης.</p>}
          {!launch && !!misses.length && <p>Κάνε μια αποστολή διάσωσης με όσα σε δυσκόλεψαν.</p>}
          <div className="flex flex-wrap gap-2">
            {launch && <button className={primary} type="button" onClick={() => start(round.mission, "boss")}>Παίξε το boss</button>}
            {!launch && !!misses.length && <button className={primary} type="button" onClick={() => start(round.mission, "review", misses)}>Ξανά στα λάθη</button>}
            {round.phase === "review" && !misses.length && <button className={button} type="button" onClick={exit}>Πίσω στις αποστολές</button>}
            {round.phase === "boss" && round.mission + 1 < MISSIONS.length && !misses.length && (
              <button className={primary} type="button" onClick={() => start(round.mission + 1, "launch")}>Επόμενη αποστολή</button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="mt-3 flex items-center justify-between gap-2 text-sm font-bold text-[#bbcbe6]">
            <span>{launch ? "Ζέσταμα · διάλεξε τύπο" : "Γράψε τους τύπους από μνήμης"}</span><span>{index + 1} / {count}</span>
          </div>
          <div className="mt-2 flex gap-1" aria-hidden="true">
            {round.verbs.map((item, i) => <span key={item.base} className={"h-2 flex-1 rounded-full " + (i <= index ? "bg-[#69ebde]" : "bg-[#354568]")} />)}
          </div>
          <Challenge key={verb.base} verb={verb} launch={launch} target={fields[index % fields.length]} advance={advance} />
        </>
      )}
    </section>
  );
}

function Challenge({ verb, launch, target, advance }: {
  verb: IrregularVerb;
  launch: boolean;
  target: typeof fields[number];
  advance: (correct: boolean) => void;
}) {
  const [result, setResult] = useState<boolean | null>(null);
  const [options] = useState(() => {
    if (!launch) return [];
    const answer = verb[target];
    const other = verb[target === "past" ? "participle" : "past"].split(" / ")[0];
    const wrong = new Set([other, verb.base, ...shuffle(IRREGULAR_VERBS).map((candidate) => candidate[target].split(" / ")[0])]);
    return shuffle([answer, ...[...wrong].filter((value) => !matchesVerbForm(value, answer)).slice(0, 3)]);
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (result !== null) {
      advance(result);
      return;
    }
    const form = new FormData(event.currentTarget);
    setResult(fields.every((key) => matchesVerbForm(String(form.get(key) ?? ""), verb[key])));
  }

  return (
    <form onSubmit={submit} className="mt-5 space-y-4">
      <div className="rounded-2xl bg-[#202f50] px-5 py-5">
        <h3 lang="en" className="text-4xl font-black tracking-tight text-[#94fff3]">{verb.base}</h3>
        <p className="mt-1 text-[#d3def1]">{verb.meaning}</p>
      </div>
      {launch ? (
        <>
          <p className="font-bold">Ποιος είναι ο τύπος <span lang="en">{labels[target]}</span>;</p>
          <div className="grid grid-cols-2 gap-2">
            {options.map((option) => (
              <button key={option} lang="en" type="button" disabled={result !== null} className={button}
                onClick={() => setResult(option === verb[target])}>{option}</button>
            ))}
          </div>
        </>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {fields.map((key) => <label key={key} className="font-bold">{labels[key]}
            <input lang="en" name={key} className={field} readOnly={result !== null} autoComplete="off" autoCapitalize="none" spellCheck={false} />
          </label>)}
        </div>
      )}
      {result !== null && (
        <div role="status" className="rounded-2xl border border-[#526284] p-4">
          <p className="font-black text-[#ffd77a]">{result ? "Σωστά! ✦" : "Δες τους τύπους και πες τους δυνατά."}</p>
          <p lang="en" className="mt-1 break-words font-bold">{verb.base} → {verb.past} → {verb.participle}</p>
          {verb.base === "read" && <p className="mt-1 text-sm">Ίδια γραφή, άλλη προφορά · /riːd/ – /red/ – /red/</p>}
          <button type="button" className={button + " mt-3"} onClick={() => play(verb)}>Άκου την προφορά</button>
        </div>
      )}
      {(!launch || result !== null) && <button className={primary} type="submit">{result === null ? "Έλεγχος" : "Συνέχεια →"}</button>}
    </form>
  );
}
