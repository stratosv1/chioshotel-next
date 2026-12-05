"use client";

import { useMemo, useState } from "react";
import type { Civ, Section } from "@/lib/sideris/history-types";
import { SECTIONS } from "@/lib/sideris/history-data";
import { DATE_CONFLICTS } from "@/lib/sideris/history-extra";
import { Btn, Card, CivTag, SectionTitle, norm, useProgress } from "./common";

type Tok = { w: string; hide: boolean };

/** Ποιες λέξεις κρύβουμε: χρονολογίες/αριθμούς, ονόματα μέσα στην πρόταση, λέξεις σε «» και τις λέξεις-κλειδιά της ενότητας. */
function tokenize(text: string, keys: string[]): Tok[] {
  const keyWords = new Set(
    keys
      .join(" ")
      .split(/[\s,·:()«»→–\-/]+/)
      .map(norm)
      .filter((w) => w.length >= 7),
  );
  const parts = text.split(/(\s+)/);
  let sentenceStart = true;
  let inQuote = false;
  return parts.map((w) => {
    if (/^\s+$/.test(w) || w === "") return { w, hide: false };
    const core = w.replace(/^[«(“"–-]+|[»)”".,;:·!?–-]+$/g, "");
    const opensQuote = w.includes("«");
    if (opensQuote) inQuote = true;
    const quoted = inQuote;
    if (w.includes("»")) inQuote = false;
    const isCap = /^[Α-ΩΆΈΉΊΌΎΏA-Z]/.test(core);
    const hide =
      core.length > 1 &&
      (/\d/.test(core) || quoted || (isCap && !sentenceStart) || keyWords.has(norm(core)));
    sentenceStart = /[.;!?:\n]$/.test(w) || /^•/.test(w);
    return { w, hide };
  });
}

function Paragraph({ text, keys, hidden, revealAll }: { text: string; keys: string[]; hidden: boolean; revealAll: number }) {
  const toks = useMemo(() => tokenize(text, keys), [text, keys]);
  const [shown, setShown] = useState<Record<number, boolean>>({});
  const [epoch, setEpoch] = useState(revealAll);
  if (epoch !== revealAll) {
    setEpoch(revealAll);
    setShown({});
  }
  return (
    <p className="mb-3 text-[16.5px] leading-8 text-[#2c2825]">
      {toks.map((t, i) => {
        if (!hidden || !t.hide || shown[i] || revealAll < 0) return <span key={i}>{t.w}</span>;
        return (
          <button
            key={i}
            type="button"
            onClick={() => setShown((s) => ({ ...s, [i]: true }))}
            className="mx-px rounded bg-[#e9e3d8] px-1 align-baseline text-transparent underline decoration-[#9c8c7c] decoration-2 underline-offset-4 hover:bg-[#ddd4c6]"
            aria-label="Κρυμμένη λέξη: πάτα για να τη δεις"
          >
            {t.w}
          </button>
        );
      })}
    </p>
  );
}

function SectionCard({ s, hidden }: { s: Section; hidden: boolean }) {
  const { p, setKnown } = useProgress();
  const [reveal, setReveal] = useState(0);
  const known = !!p.known[`sec:${s.id}`];
  return (
    <Card civ={s.civ}>
      <div className="flex flex-wrap items-center gap-2">
        <CivTag civ={s.civ} small />
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.origin === "n" ? "bg-[#e7ecf6] text-[#2b3f6b]" : "bg-[#f3ead9] text-[#7a5a1c]"}`}>
          {s.origin === "n" ? "Νέο βιβλίο" : "Σημειώσεις καθηγήτριας"}
        </span>
        <span className="text-xs text-[#8a7d70]">{s.page}</span>
      </div>
      <h3 className="mt-2 font-serif text-xl font-semibold tracking-tight sm:text-2xl">{s.title}</h3>
      <div className="mt-3">
        {s.text.split("\n").map((para, i) => (
          <Paragraph key={i} text={para} keys={s.keys} hidden={hidden} revealAll={reveal} />
        ))}
      </div>
      {hidden && (
        <div className="mb-3 flex flex-wrap gap-2">
          <Btn kind="ghost" onClick={() => setReveal(-1)}>Δείξε όλες τις λέξεις</Btn>
          <Btn kind="ghost" onClick={() => setReveal((r) => (r < 0 ? 1 : r + 1))}>Κρύψε ξανά</Btn>
        </div>
      )}
      <div className="rounded-xl bg-[#f6f2ea] p-4">
        <p className="text-sm font-semibold text-[#5f5045]">Τι πρέπει να θυμάμαι</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] leading-6">
          {s.keys.map((k) => (
            <li key={k}>{k}</li>
          ))}
        </ul>
      </div>
      <div className="mt-3">
        <Btn pressed={known} onClick={() => setKnown(`sec:${s.id}`, !known)}>
          {known ? "✓ Το ξέρω" : "Το ξέρω"}
        </Btn>
      </div>
    </Card>
  );
}

export function Study({ civ }: { civ: Civ | "all" }) {
  const { p } = useProgress();
  const [origin, setOrigin] = useState<"all" | "n" | "s">("n");
  const [hidden, setHidden] = useState(false);
  const list = SECTIONS.filter((s) => (civ === "all" || s.civ === civ) && (origin === "all" || s.origin === origin));
  const known = list.filter((s) => p.known[`sec:${s.id}`]).length;

  return (
    <section>
      <SectionTitle
        kicker="Ύλη · σελ. 21–36"
        title="Διάβασε και αποστήθισε"
        lead="Πρώτα διάβασε κάθε ενότητα. Μετά πάτα «Κρύψε λέξεις»: οι χρονολογίες, τα ονόματα και οι λέξεις-κλειδιά γίνονται κενά. Πες τα από μνήμης και πάτα πάνω τους για να ελέγξεις."
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Btn pressed={origin === "n"} onClick={() => setOrigin("n")}>Νέο βιβλίο</Btn>
        <Btn pressed={origin === "s"} onClick={() => setOrigin("s")}>Σημειώσεις</Btn>
        <Btn pressed={origin === "all"} onClick={() => setOrigin("all")}>Όλα</Btn>
        <span className="mx-1 hidden h-6 w-px bg-black/15 sm:block" />
        <Btn kind="primary" onClick={() => setHidden((h) => !h)}>{hidden ? "Εμφάνισε τις λέξεις" : "Κρύψε λέξεις"}</Btn>
      </div>

      <div className="mb-6">
        <div className="flex justify-between text-sm text-[#6b625b]">
          <span>Ενότητες που ξέρεις</span>
          <span className="font-semibold">
            {known}/{list.length}
          </span>
        </div>
        <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[#e6dfd3]">
          <div className="sx-seg h-full rounded-full bg-[#2f7d4f]" style={{ width: `${list.length ? (known / list.length) * 100 : 0}%` }} />
        </div>
      </div>

      {origin !== "n" && (
        <div className="mb-6 rounded-2xl border border-dashed border-[#c9a45c] bg-[#fffaf0] p-4 text-sm leading-6">
          <p className="font-semibold text-[#7a5a1c]">Προσοχή: πού διαφέρουν το νέο βιβλίο και οι σημειώσεις</p>
          <ul className="mt-2 space-y-1.5">
            {DATE_CONFLICTS.map((d) => (
              <li key={d.topic}>
                <b>{d.topic}:</b> νέο βιβλίο <i>{d.newBook}</i> · σημειώσεις <i>{d.notes}</i>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[#6b625b]">Στο τεστ γράψε αυτό του νέου βιβλίου, εκτός αν η καθηγήτρια ρωτήσει από τις σημειώσεις.</p>
        </div>
      )}

      <div className="space-y-5">
        {list.map((s) => (
          <SectionCard key={s.id} s={s} hidden={hidden} />
        ))}
      </div>
    </section>
  );
}
