"use client";

import { useMemo, useState } from "react";
import type { Civ } from "@/lib/sideris/history-types";
import { GLOSSARY, MATCH_PAIRS } from "@/lib/sideris/history-data";
import { CIV_INFO, TRAPS } from "@/lib/sideris/history-extra";
import { Btn, CivTag, SectionTitle, Src, shuffle, useProgress } from "./common";

type Flash = { civ: Civ; front: string; back: string };

export function Cards({ civ }: { civ: Civ | "all" }) {
  const { p, cardKnown } = useProgress();
  const [set, setSet] = useState<"terms" | "names">("terms");
  const all: Flash[] = useMemo(
    () =>
      set === "terms"
        ? GLOSSARY.map((g) => ({ civ: g.civ, front: g.term, back: g.def }))
        : MATCH_PAIRS.map((m) => ({ civ: m.civ, front: m.left, back: m.right })),
    [set],
  );
  const [queue, setQueue] = useState<Flash[] | null>(null);
  const [flip, setFlip] = useState(false);
  const [done, setDone] = useState(0);

  const start = () => {
    setQueue(shuffle(all.filter((c) => civ === "all" || c.civ === civ)));
    setFlip(false);
    setDone(0);
  };

  const card = queue?.[0];
  return (
    <section>
      <SectionTitle
        kicker="Κάρτες"
        title="Όροι, ονόματα, χρονολογίες"
        lead="Δες την μπροστινή πλευρά, πες την απάντηση και γύρνα την κάρτα. Όσες δεν ήξερες ξαναέρχονται στο τέλος."
      />
      <div className="mb-5 flex flex-wrap gap-2">
        <Btn pressed={set === "terms"} onClick={() => { setSet("terms"); setQueue(null); }}>
          Γλωσσάρι του βιβλίου ({GLOSSARY.length})
        </Btn>
        <Btn pressed={set === "names"} onClick={() => { setSet("names"); setQueue(null); }}>
          Ονόματα και χρονολογίες ({MATCH_PAIRS.length})
        </Btn>
      </div>

      {!queue && (
        <Btn kind="primary" onClick={start}>
          Ξεκίνα
        </Btn>
      )}

      {queue && !card && (
        <div className="rounded-2xl border border-black/10 bg-white p-8 text-center shadow-sm">
          <p className="font-serif text-3xl font-semibold">Τέλος! {done} κάρτες.</p>
          <Btn kind="primary" className="mt-4" onClick={start}>
            Ξανά από την αρχή
          </Btn>
        </div>
      )}

      {card && (
        <div>
          <p className="mb-2 text-sm text-[#6b625b]">
            Έμειναν {queue!.length} · ήξερες {done}
          </p>
          <button
            type="button"
            onClick={() => setFlip((f) => !f)}
            className={`grid min-h-64 w-full place-items-center rounded-3xl border-2 bg-white p-8 text-center shadow-sm transition hover:shadow-md ${flip ? "sx-flip" : ""}`}
            style={{ borderColor: CIV_INFO[card.civ].color }}
          >
            <span>
              <CivTag civ={card.civ} small />
              {!flip ? (
                <span className="mt-4 block font-serif text-3xl font-semibold leading-tight sm:text-4xl">{card.front}</span>
              ) : (
                <span className="mt-4 block max-w-xl text-lg leading-8">{card.back}</span>
              )}
              <span className="mt-4 block text-xs text-[#8a7d70]">{flip ? "πάτα για να γυρίσει πίσω" : "πάτα για να τη γυρίσεις"}</span>
            </span>
          </button>
          {flip && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Btn
                onClick={() => {
                  setQueue((q) => (q ? [...q.slice(1), q[0]] : q));
                  setFlip(false);
                }}
              >
                Δεν το ήξερα ↺
              </Btn>
              <Btn
                kind="primary"
                onClick={() => {
                  cardKnown(card.front);
                  setDone((d) => d + 1);
                  setQueue((q) => (q ? q.slice(1) : q));
                  setFlip(false);
                }}
              >
                Το ήξερα ✓
              </Btn>
            </div>
          )}
          {p.cards[card.front] ? <p className="mt-2 text-xs text-[#8a7d70]">Την έχεις πει σωστά {p.cards[card.front]} φορές.</p> : null}
        </div>
      )}
    </section>
  );
}

export function Traps() {
  const [shown, setShown] = useState<Record<number, boolean>>({});
  return (
    <section>
      <SectionTitle
        kicker="Παγίδες"
        title="Εκεί που χάνονται μονάδες"
        lead="Τα λάθη που ξαναβγαίνουν σε διαγωνίσματα καθηγητών, κυρίως στα Σωστό/Λάθος. Διάβασε τη λάθος φράση, σκέψου τι φταίει και μετά άνοιξε τη διόρθωση."
      />
      <div className="grid gap-3 md:grid-cols-2">
        {TRAPS.map((t, i) => (
          <div key={t.wrong} className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
            <p className="text-[15.5px] leading-6">
              <span className="mr-1 font-bold text-[#c0362c]">✗</span>
              <span className="line-through decoration-[#c0362c]/60">{t.wrong}</span>
            </p>
            {shown[i] ? (
              <p className="sx-pop mt-2 text-[15.5px] leading-6">
                <span className="mr-1 font-bold text-[#2f7d4f]">✓</span>
                {t.right}
                <Src>{t.src}</Src>
              </p>
            ) : (
              <button type="button" onClick={() => setShown((s) => ({ ...s, [i]: true }))} className="mt-2 text-sm font-semibold text-[#1d2a44] hover:underline">
                Γιατί είναι λάθος;
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
