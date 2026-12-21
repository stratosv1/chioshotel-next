// Multiple-choice tests built from the practice-test glossaries in lrn.ts: 20 questions per glossary.
// 14 questions fill the gap in the card's example sentence, 6 ask what a word means in Greek.
// The choice of words and wrong options is seeded by the glossary, so a test stays the same between
// visits (the test page still shuffles the order of questions and options on every visit).

import { LRN_GLOSSARIES, type LrnTopic, type LrnWord } from "./lrn";
import type { McQuestion, McTest } from "./lrn-exercises";

const QUESTIONS = 20;
const GAP_QUESTIONS = 14;

function seeded(text: string) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(list: T[], rand: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const gapPattern = (term: string) => new RegExp(`\\b${escape(term)}\\b`, "i");

// Part of speech from the card's note ("verb · …", "phrasal verb", "noun, πληθυντικός"…), to pick wrong
// options of the same kind, so the right answer can't be guessed from grammar alone.
function kind(w: LrnWord): string {
  const note = w.note.toLowerCase();
  for (const k of ["phrasal verb", "verb", "noun", "adjective", "adverb", "preposition", "phrase"]) if (note.includes(k)) return k;
  return "other";
}

function distractors(word: LrnWord, deck: LrnWord[], rand: () => number): LrnWord[] {
  const others = deck.filter((w) => w.term.toLowerCase() !== word.term.toLowerCase() && w.meaning !== word.meaning);
  const same = shuffled(others.filter((w) => kind(w) === kind(word)), rand);
  const rest = shuffled(others.filter((w) => kind(w) !== kind(word)), rand);
  return [...same, ...rest].slice(0, 3);
}

function buildTest(deck: LrnTopic): McTest {
  const rand = seeded(deck.slug);
  const words = shuffled(deck.words, rand);
  const gapWords = words.filter((w) => gapPattern(w.term).test(w.example)).slice(0, GAP_QUESTIONS);
  const meaningWords = words.filter((w) => !gapWords.includes(w)).slice(0, QUESTIONS - gapWords.length);

  const questions: McQuestion[] = [];
  const add = (w: LrnWord, prompt: string, options: { text: string; why: string; meaning?: string }[], rule: string) => {
    const answerPos = Math.floor(rand() * options.length);
    const [right] = options.splice(0, 1);
    options.splice(answerPos, 0, right);
    questions.push({ id: `${deck.slug}-quiz-${questions.length + 1}`, prompt, options, answer: answerPos, rule });
  };

  for (const w of gapWords) {
    const prompt = w.example.replace(gapPattern(w.term), "___");
    const wrong = distractors(w, deck.words, rand);
    add(
      w,
      prompt,
      [
        { text: w.term, why: `«${w.term}» = ${w.meaning}. Ταιριάζει στο νόημα της πρότασης.`, meaning: w.meaning },
        ...wrong.map((o) => ({ text: o.term, why: `«${o.term}» = ${o.meaning}: δεν ταιριάζει στο νόημα της πρότασης.`, meaning: o.meaning })),
      ],
      `${w.term} = ${w.meaning} · ${w.note}`,
    );
  }

  for (const w of meaningWords) {
    const wrong = distractors(w, deck.words, rand);
    add(
      w,
      `Τι σημαίνει «${w.term}»;`,
      [
        { text: w.meaning, why: `Σωστά: «${w.term}» = ${w.meaning}.`, meaning: w.term },
        ...wrong.map((o) => ({ text: o.meaning, why: `Αυτό είναι η σημασία του «${o.term}».`, meaning: o.term })),
      ],
      `${w.term} = ${w.meaning} · π.χ. ${w.example}`,
    );
  }

  return {
    slug: `${deck.slug}-quiz`,
    title: deck.title,
    topic: "Glossary · 20 ερωτήσεις",
    source: deck.greek,
    questions,
  };
}

export const LRN_GLOSSARY_TESTS: McTest[] = LRN_GLOSSARIES.map(buildTest);

export const glossaryTestSlug = (deckSlug: string) => `${deckSlug}-quiz`;
