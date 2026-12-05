"use client";

import { useState } from "react";
import type { Civ } from "@/lib/sideris/history-types";
import { DEV_QUESTIONS } from "@/lib/sideris/history-data";
import { SOURCES } from "@/lib/sideris/history-extra";
import { Btn, Card, CivTag, OpenAnswer, SectionTitle, useProgress } from "./common";

const ORIGINS = [
  { id: "s", label: "Της καθηγήτριας" },
  { id: "b", label: "Του βιβλίου" },
  { id: "x", label: "Επιπλέον" },
] as const;

export function Questions({ civ }: { civ: Civ | "all" }) {
  const { p } = useProgress();
  const [origin, setOrigin] = useState<"all" | "s" | "b" | "x">("all");
  const [onlyNew, setOnlyNew] = useState(false);
  const list = DEV_QUESTIONS.map((q, i) => ({ ...q, id: `dev:${i}` })).filter(
    (q) => (civ === "all" || q.civ === civ) && (origin === "all" || q.origin === origin) && (!onlyNew || !p.known[q.id]),
  );
  const knownCount = DEV_QUESTIONS.filter((_, i) => p.known[`dev:${i}`]).length;

  return (
    <section>
      <SectionTitle
        kicker={`Ερωτήσεις ανάπτυξης · ξέρεις ${knownCount}/${DEV_QUESTIONS.length}`}
        title="Ερωτήσεις και απαντήσεις"
        lead="Οι ερωτήσεις-απαντήσεις της καθηγήτριας, οι ερωτήσεις κατανόησης του βιβλίου και μερικές ακόμη που πέφτουν συχνά. Γράψε ή πες την απάντηση, άνοιξε το πρότυπο και τσέκαρε τα σημεία."
      />
      <div className="mb-5 flex flex-wrap gap-2">
        <Btn pressed={origin === "all"} onClick={() => setOrigin("all")}>Όλες</Btn>
        {ORIGINS.map((o) => (
          <Btn key={o.id} pressed={origin === o.id} onClick={() => setOrigin(o.id)}>
            {o.label}
          </Btn>
        ))}
        <Btn pressed={onlyNew} onClick={() => setOnlyNew((v) => !v)}>Μόνο όσες δεν ξέρω</Btn>
      </div>
      <div className="space-y-4">
        {list.map((q) => (
          <Card key={q.id} civ={q.civ}>
            <div className="flex flex-wrap items-center gap-2">
              <CivTag civ={q.civ} small />
              <span className="text-xs font-medium text-[#8a7d70]">{ORIGINS.find((o) => o.id === q.origin)?.label}</span>
              {p.known[q.id] && <span className="text-xs font-semibold text-[#2f7d4f]">✓ την ξέρεις</span>}
            </div>
            <p className="mt-2 font-serif text-lg font-semibold leading-snug sm:text-xl">{q.q}</p>
            <OpenAnswer id={q.id} a={q.a} points={q.points} />
          </Card>
        ))}
        {list.length === 0 && <p className="text-[#6b625b]">Δεν έμειναν ερωτήσεις σε αυτό το φίλτρο. 👏</p>}
      </div>
    </section>
  );
}

export function Sources({ civ }: { civ: Civ | "all" }) {
  const [kind, setKind] = useState<"book" | "unseen">("book");
  const list = SOURCES.filter((s) => s.kind === kind && (civ === "all" || s.civ === civ || s.civ === "all"));
  return (
    <section>
      <SectionTitle
        kicker="Παραθέματα"
        title="Πηγές του βιβλίου και άγνωστες πηγές"
        lead="Στο τεστ θα υπάρχει μία ερώτηση από τις πηγές του βιβλίου και στην Ομάδα Β πηγές που δεν έχεις ξαναδεί."
      />
      <div className="mb-5 rounded-2xl bg-[#1d2a44] p-5 text-[#eef1f7]">
        <p className="font-serif text-lg font-semibold text-white">Πώς απαντώ σε πηγή, σε 4 βήματα</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-[15px] leading-6">
          <li>Διαβάζω την ερώτηση πρώτα και υπογραμμίζω τι ζητάει (συμπεράσματα; διαφορές; άποψη;).</li>
          <li>Εντοπίζω στην πηγή τις φράσεις που απαντούν και τις αναφέρω («Σύμφωνα με την πηγή…»).</li>
          <li>Τις συνδέω με όσα λέει το βιβλίο («Όπως μάθαμε και στο βιβλίο…»).</li>
          <li>Κλείνω με το συμπέρασμα με δικά μου λόγια. Στις ερωτήσεις άποψης δίνω και επιχείρημα.</li>
        </ol>
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        <Btn pressed={kind === "book"} onClick={() => setKind("book")}>Πηγές του βιβλίου</Btn>
        <Btn pressed={kind === "unseen"} onClick={() => setKind("unseen")}>Άγνωστες πηγές (Ομάδα Β)</Btn>
      </div>
      <div className="space-y-6">
        {list.map((s) => (
          <Card key={s.id} civ={s.civ}>
            <CivTag civ={s.civ} small />
            <h3 className="mt-2 font-serif text-xl font-semibold tracking-tight">{s.title}</h3>
            <blockquote className="mt-3 rounded-xl border-l-4 border-[#c9b89f] bg-[#faf7f1] p-4 font-serif text-[16.5px] leading-8 text-[#3a332d]">
              {s.text}
              {s.cite && <footer className="mt-2 font-sans text-xs not-italic text-[#8a7d70]">{s.cite}</footer>}
            </blockquote>
            {s.questions.map((q, i) => (
              <div key={q.q} className="mt-5 border-t border-black/10 pt-4">
                <p className="font-semibold leading-snug">
                  {s.questions.length > 1 ? `${i + 1}. ` : ""}
                  {q.q}
                </p>
                <OpenAnswer id={`src:${s.id}:${i}`} a={q.a} points={q.points} />
              </div>
            ))}
          </Card>
        ))}
      </div>
    </section>
  );
}
