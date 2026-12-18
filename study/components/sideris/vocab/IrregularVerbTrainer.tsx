"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { IRREGULAR_VERBS, matchesVerbForm, type IrregularVerb } from "@/lib/sideris/irregular-verbs";
import { readStore, shuffle, speak, writeStore } from "./speak";

const SIZE = 10;
const PROGRESS = "sideris:irregular-verbs:progress:v1";
const STARS = "sideris:irregular-verbs:stars:v1";
const MISSIONS = ["Εκτόξευση", "Σεληνιακή βάση", "Κόκκινος πλανήτης", "Ζώνη αστεροειδών", "Δίας", "Δαχτυλίδια του Κρόνου", "Παγωμένος γίγαντας", "Ποσειδώνας", "Πέρα από τον Ήλιο", "Τελικός γαλαξίας"];
const ICONS = ["🚀", "🌙", "🔴", "☄️", "🪐", "💫", "🧊", "🌊", "☀️", "🌌"];
const GROUPS = MISSIONS.map((_, i) => IRREGULAR_VERBS.slice(i * SIZE, (i + 1) * SIZE));
const fields = ["past", "participle"] as const;
const labels = { base: "Base form", past: "Past Simple", participle: "Past Participle" };
const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f5d8a]";
const primary = `min-h-12 rounded-2xl bg-[#2f5d8a] px-6 py-3 text-base font-bold text-white transition hover:bg-[#24496d] ${ring}`;
const ghost = `min-h-12 rounded-2xl border border-black/15 bg-white px-5 py-3 text-base font-semibold text-[#2c2825] transition hover:bg-[#f7f4ef] ${ring}`;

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
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setProgress(readStore<Progress>(PROGRESS, {}));
    setStars(readStore<number[]>(STARS, []));
  }, []);

  const missed = IRREGULAR_VERBS.filter((verb) => progress[verb.base] === false);
  const known = IRREGULAR_VERBS.filter((verb) => progress[verb.base] === true).length;
  const nextMission = MISSIONS.findIndex((_, i) => !stars.includes(i));

  function start(mission: number, phase: Phase, verbs = GROUPS[mission]) {
    setRound({ mission, phase, verbs: shuffle(verbs), id: nextId.current++ });
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function record(verb: IrregularVerb, correct: boolean) {
    const next = { ...readStore<Progress>(PROGRESS, progress), [verb.base]: correct };
    writeStore(PROGRESS, next);
    setProgress(next);
  }

  function earnStar(mission: number) {
    const next = [...new Set([...readStore<number[]>(STARS, stars), mission])];
    writeStore(STARS, next);
    setStars(next);
  }

  return (
    <div ref={top} className="scroll-mt-4">
      {round ? (
        <Flight key={round.id} round={round} start={start} record={record} earnStar={earnStar} exit={() => setRound(null)} />
      ) : (
        <section aria-labelledby="mission-heading">
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat value={`${stars.length}/${MISSIONS.length}`} label="αστέρια" tone="text-[#b7791f]" />
            <Stat value={`${known}/${IRREGULAR_VERBS.length}`} label="ρήματα τα ξέρεις" tone="text-[#2f7a4f]" />
            <Stat value={String(missed.length)} label="θέλουν επανάληψη" tone="text-[#b5562a]" />
          </div>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="mission-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">Οι 10 αποστολές</h2>
              <p className="mt-1 text-[#6f665f]">10 ρήματα η καθεμία. Πρώτα ζέσταμα με επιλογές, μετά το boss: γράφεις μόνος σου.</p>
            </div>
            {nextMission >= 0 && (
              <button type="button" className={primary} onClick={() => start(nextMission, "launch")}>
                Συνέχισε · {MISSIONS[nextMission]} →
              </button>
            )}
          </div>

          <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {MISSIONS.map((name, i) => {
              const verbs = GROUPS[i];
              const done = verbs.filter((v) => progress[v.base] === true).length;
              const star = stars.includes(i);
              return (
                <li key={name}>
                  <button type="button" onClick={() => start(i, "launch")}
                    className={`flex h-full w-full flex-col rounded-3xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${ring} ${star ? "border-[#e2b26a]" : "border-black/10"}`}>
                    <span className="flex items-center justify-between">
                      <span aria-hidden="true" className="text-3xl">{ICONS[i]}</span>
                      <span className={`text-2xl ${star ? "text-[#d69e2e]" : "text-black/15"}`} aria-label={star ? "Ολοκληρώθηκε" : undefined}>★</span>
                    </span>
                    <span className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#857261]">Αποστολή {i + 1}</span>
                    <span className="mt-0.5 text-lg font-semibold leading-snug">{name}</span>
                    <span lang="en" className="mt-1 text-sm text-[#6f665f]">{verbs[0].base} – {verbs.at(-1)?.base}</span>
                    <span className="mt-auto pt-4">
                      <span className="block h-1.5 overflow-hidden rounded-full bg-[#ece4da]">
                        <span className="block h-full rounded-full bg-[#2f7a4f]" style={{ width: `${done * 10}%` }} />
                      </span>
                      <span className="mt-1 block text-xs text-[#857a70]">{done}/10 σωστά</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="mt-6 flex flex-wrap gap-3">
            {missed.length > 0 && (
              <button type="button" className={primary + " bg-[#b5562a] hover:bg-[#86391a]"} onClick={() => start(0, "review", shuffle(missed).slice(0, SIZE))}>
                🛟 Αποστολή διάσωσης · {missed.length} λάθη
              </button>
            )}
            <button type="button" className={ghost} onClick={() => start(-1, "review", shuffle(IRREGULAR_VERBS).slice(0, SIZE))}>
              🎲 10 τυχαία ρήματα
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function Stat({ value, label, tone }: { value: string; label: string; tone: string }) {
  return (
    <div className="rounded-3xl border border-black/10 bg-white px-5 py-4 shadow-sm">
      <p className={`text-3xl font-bold tracking-tight ${tone}`}>{value}</p>
      <p className="text-sm text-[#6f665f]">{label}</p>
    </div>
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
  const title = round.mission < 0 ? "🎲 Τυχαία ρήματα" : round.phase === "review" ? "🛟 Αποστολή διάσωσης" : `${ICONS[round.mission]} ${MISSIONS[round.mission]}`;
  const wonStar = round.phase === "boss" && !misses.length;

  useEffect(() => { heading.current?.focus(); }, [index]);

  function advance(correct: boolean) {
    if (!launch) record(verb, correct);
    if (!correct) setMisses([...misses, verb]);
    setStreak(correct ? streak + 1 : 0);
    if (round.phase === "boss" && index + 1 === count && correct && misses.length === 0) earnStar(round.mission);
    setIndex(index + 1);
  }

  return (
    <section className="rounded-[2rem] border border-black/10 bg-white px-4 py-5 shadow-sm sm:px-10 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className={`rounded-xl px-2 py-1 font-semibold text-[#5f5045] hover:underline ${ring}`} onClick={exit}>← Αποστολές</button>
        {!finished && (
          <p className="flex items-center gap-4 text-sm font-semibold text-[#6f665f]">
            <span>{launch ? "Ζέσταμα" : round.phase === "boss" ? "Boss · γράψε τα" : "Επανάληψη"}</span>
            <span>{index + 1}/{count}</span>
            <span className={streak >= 3 ? "text-[#b5562a]" : ""}>🔥 {streak}</span>
          </p>
        )}
      </div>

      <div className="mt-3 flex gap-1" aria-hidden="true">
        {round.verbs.map((item, i) => (
          <span key={item.base} className={"h-2 flex-1 rounded-full transition " + (i < index ? (misses.includes(item) ? "bg-[#e08a63]" : "bg-[#2f7a4f]") : i === index ? "bg-[#2f5d8a]" : "bg-[#ece4da]")} />
        ))}
      </div>

      <h2 ref={heading} tabIndex={-1} className="mt-6 text-center text-xl font-semibold tracking-tight focus:outline-none sm:text-2xl">
        {finished ? (wonStar ? "Κέρδισες αστέρι!" : "Ο γύρος τελείωσε!") : title}
      </h2>

      {finished ? (
        <div className="sx-pop mx-auto mt-4 max-w-xl text-center">
          <p className="text-6xl" aria-hidden="true">{wonStar ? "⭐" : misses.length ? "💪" : "🎉"}</p>
          <p className="mt-3 text-2xl font-bold">{count - misses.length} / {count} σωστά</p>
          <p className="mt-2 text-[#6f665f]">
            {launch ? "Ωραίο ζέσταμα. Τώρα το boss: γράψε και τους δύο τύπους κάθε ρήματος από μνήμης."
              : misses.length ? "Μια ακόμη γρήγορη βόλτα στα λάθη και τα έχεις." : "Τέλειο, καθαρό γύρισμα."}
          </p>
          {!!misses.length && (
            <ul className="mt-4 flex flex-wrap justify-center gap-2">
              {misses.map((v) => <li key={v.base} lang="en" className="rounded-full bg-[#f8e9e0] px-3 py-1 text-sm font-semibold text-[#86391a]">{v.base} → {v.past} → {v.participle}</li>)}
            </ul>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {launch && <button className={primary} type="button" onClick={() => start(round.mission, "boss")}>Παίξε το boss →</button>}
            {!launch && !!misses.length && <button className={primary} type="button" onClick={() => start(round.mission, "review", misses)}>Ξανά στα λάθη</button>}
            {round.phase === "boss" && round.mission + 1 < MISSIONS.length && !misses.length && (
              <button className={primary} type="button" onClick={() => start(round.mission + 1, "launch")}>Επόμενη αποστολή →</button>
            )}
            <button className={ghost} type="button" onClick={exit}>Πίσω στις αποστολές</button>
          </div>
        </div>
      ) : (
        <Challenge key={verb.base + index} verb={verb} launch={launch} advance={advance} />
      )}
    </section>
  );
}

function Challenge({ verb, launch, advance }: {
  verb: IrregularVerb;
  launch: boolean;
  advance: (correct: boolean) => void;
}) {
  const [result, setResult] = useState<boolean | null>(null);
  const [picked, setPicked] = useState<Partial<Record<typeof fields[number], string>>>({});
  const [typed, setTyped] = useState<Record<string, boolean>>({});
  const first = useRef<HTMLInputElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const [options] = useState(() => {
    if (!launch) return { past: [], participle: [] };
    const build = (target: typeof fields[number]) => {
      const answer = verb[target];
      const other = verb[target === "past" ? "participle" : "past"].split(" / ")[0];
      const wrong = new Set([other, verb.base, ...shuffle(IRREGULAR_VERBS).map((candidate) => candidate[target].split(" / ")[0])]);
      return shuffle([answer, ...[...wrong].filter((value) => !matchesVerbForm(value, answer)).slice(0, 3)]);
    };
    return { past: build("past"), participle: build("participle") };
  });
  const step = picked.past === undefined ? "past" : picked.participle === undefined ? "participle" : null;

  useEffect(() => { if (!launch) first.current?.focus(); }, [launch]);
  useEffect(() => { if (result !== null) next.current?.focus(); }, [result]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (result !== null) return advance(result);
    const form = new FormData(event.currentTarget);
    const marks = Object.fromEntries(fields.map((key) => [key, matchesVerbForm(String(form.get(key) ?? ""), verb[key])]));
    setTyped(marks);
    setResult(fields.every((key) => marks[key]));
  }

  function choose(target: typeof fields[number], option: string) {
    const next = { ...picked, [target]: option };
    const marks = { ...typed, [target]: option === verb[target] };
    setPicked(next);
    setTyped(marks);
    if (target === "participle") setResult(fields.every((key) => marks[key]));
  }

  function tile(key: "base" | typeof fields[number]) {
    const isBase = key === "base";
    const asked = !isBase;
    const answered = launch ? picked[key] !== undefined : result !== null;
    const ok = typed[key];
    const tone = !asked || !answered ? (launch && key === step ? "border-[#2f5d8a] bg-[#e6eef6]" : "border-black/10 bg-[#faf7f2]")
      : ok ? "border-[#2f7a4f] bg-[#e8f3ec]" : "border-[#c4572d] bg-[#fbebe3]";
    return (
      <div key={key} className={`flex min-w-0 flex-col rounded-2xl border-2 px-2 py-3 text-center transition sm:px-4 sm:py-5 ${tone}`}>
        <span lang="en" className="text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[#857261] sm:text-xs">{labels[key]}</span>
        {isBase ? (
          <span lang="en" className="mt-2 break-words text-2xl font-bold tracking-tight text-[#24496d] sm:text-5xl">{verb.base}</span>
        ) : answered ? (
          <span lang="en" className={`mt-2 break-words text-xl font-bold tracking-tight sm:text-4xl ${asked && !ok ? "text-[#2f7a4f]" : ""}`}>
            {verb[key]}
          </span>
        ) : launch ? (
          <span className="mt-2 text-2xl font-bold text-[#2f5d8a] sm:text-5xl" aria-hidden="true">?</span>
        ) : (
          <input ref={key === "past" ? first : undefined} lang="en" name={key} aria-label={labels[key]} placeholder="…"
            autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false}
            className="mt-2 w-full min-w-0 rounded-xl border border-black/15 bg-white px-2 py-2 text-center text-lg font-bold focus-visible:outline-2 focus-visible:outline-[#2f5d8a] sm:text-3xl" />
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="sx-pop mx-auto mt-5 max-w-4xl">
      <p className="text-center text-lg text-[#6f665f]">{verb.meaning}</p>

      <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-4">
        {tile("base")}
        {tile("past")}
        {tile("participle")}
      </div>

      {launch && (
        <>
          {step && (
            <p className="mt-6 text-center font-semibold">
              {step === "past" ? "1/2 · " : "2/2 · "}Ποιο είναι το <span lang="en">{labels[step]}</span>
              {step === "past" ? " (αόριστος)" : " (μετοχή παρακειμένου)"};
            </p>
          )}
          {step && (
            <div key={step} className="sx-pop mx-auto mt-3 grid max-w-2xl grid-cols-2 gap-3">
              {options[step].map((option) => (
                <button key={option} lang="en" type="button" onClick={() => choose(step, option)}
                  className={`min-h-14 rounded-2xl border-2 border-black/10 bg-white px-3 py-3 text-lg font-bold transition hover:border-[#2f5d8a] hover:bg-[#e6eef6] sm:text-xl ${ring}`}>
                  {option}
                </button>
              ))}
            </div>
          )}
          {!step && fields.some((key) => !typed[key]) && (
            <p className="mt-4 text-center text-[#6f665f]">
              Διάλεξες: {fields.filter((key) => !typed[key]).map((key) => <span key={key} lang="en" className="mx-1 font-semibold text-[#b5562a] line-through">{picked[key]}</span>)}
            </p>
          )}
        </>
      )}

      <div className="mt-6 flex min-h-12 flex-wrap items-center justify-center gap-3" role="status">
        {result !== null && (
          <>
            <p className={`sx-bounce text-lg font-bold ${result ? "text-[#2f7a4f]" : "text-[#b5562a]"}`}>
              {result ? "Σωστά! ✦" : "Σχεδόν! Πες τους δυνατά 3 φορές."}
            </p>
            <button type="button" className={ghost} onClick={() => play(verb)}>🔊 Άκου</button>
          </>
        )}
        {(!launch || result !== null) && (
          <button ref={next} className={primary} type="submit">{result === null ? "Έλεγχος" : "Συνέχεια →"}</button>
        )}
      </div>
      {result !== null && verb.base === "read" && (
        <p className="mt-2 text-center text-sm text-[#6f665f]">Ίδια γραφή, άλλη προφορά · /riːd/ – /red/ – /red/</p>
      )}
    </form>
  );
}

export function VerbCheatSheet() {
  const [query, setQuery] = useState("");
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return IRREGULAR_VERBS;
    return IRREGULAR_VERBS.filter((v) => [v.base, v.past, v.participle, v.meaning].some((s) => s.toLowerCase().includes(q)));
  }, [query]);

  return (
    <section aria-labelledby="cheat-heading" className="mt-14">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="cheat-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">Σκονάκι · όλα τα ρήματα</h2>
          <p className="mt-1 text-[#6f665f]">Πάτα 🔊 για να ακούσεις και τους τρεις τύπους.</p>
        </div>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ψάξε ρήμα ή σημασία…"
          aria-label="Αναζήτηση ρήματος"
          className="w-full rounded-2xl border border-black/15 bg-white px-4 py-3 sm:w-72 focus-visible:outline-2 focus-visible:outline-[#2f5d8a]" />
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          ["Base form", "I write every day.", "write"],
          ["Past Simple", "Yesterday I wrote an email.", "wrote"],
          ["Past Participle", "I have written three emails.", "written"],
        ].map(([label, sentence, word]) => (
          <p key={label} className="rounded-2xl bg-[#e6eef6] px-4 py-3 text-[#24496d]">
            <span lang="en" className="block text-xs font-semibold uppercase tracking-[0.12em]">{label}</span>
            <span lang="en">{sentence.split(word)[0]}<strong>{word}</strong>{sentence.split(word)[1]}</span>
          </p>
        ))}
      </div>

      <div className="mt-5 overflow-x-auto rounded-3xl border border-black/10 bg-white shadow-sm">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 bg-[#f7f4ef] text-xs uppercase tracking-[0.12em] text-[#857261]">
            <tr>
              {["Base form", "Σημασία", "Past Simple", "Past Participle", ""].map((label) => (
                <th key={label} scope="col" className="px-4 py-3 font-semibold">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((verb) => (
              <tr key={verb.base} className="border-t border-black/5 even:bg-[#fcfaf7]">
                <th scope="row" lang="en" className="px-4 py-2.5 font-bold text-[#24496d]">{verb.base}</th>
                <td className="px-4 py-2.5 text-[#6f665f]">{verb.meaning}</td>
                <td lang="en" className="px-4 py-2.5 font-semibold">{verb.past}</td>
                <td lang="en" className="px-4 py-2.5 font-semibold">{verb.participle}</td>
                <td className="px-2 py-1 text-right">
                  <button type="button" onClick={() => play(verb)} aria-label={`Άκου ${verb.base}`}
                    className={`rounded-xl px-2 py-1.5 hover:bg-[#e6eef6] ${ring}`}>🔊</button>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={5} className="px-4 py-6 text-center text-[#6f665f]">Δεν βρέθηκε ρήμα.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
