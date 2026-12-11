// Θέμα 2 · Βαρυτικό πεδίο: η «προσαρμοστική» λογική.
// - Ξεκινά από εύκολα και ανεβάζει επίπεδο σε κάθε δεξιότητα μετά από 2 πλήρως σωστές στη σειρά.
// - Κάθε λάθος επιλογή → καταγράφεται η παρανόηση → μπαίνουν στη σειρά
//   1 άσκηση ίδιας λογικής (ίδια δεξιότητα) και 1 παρόμοια (άλλη δεξιότητα, ίδια παγίδα).
// - Η παρανόηση θεωρείται «ξεπερασμένη» όταν ο μαθητής αποφύγει την παγίδα 2 φορές.

import type { MisId } from "./misconceptions";
import { SKILLS, type Level, type Question, type SkillId } from "./generators";

export type Task = { skill: SkillId; level: Level; target?: MisId; reason?: "twin" | "similar" | "again" };

export type SkillState = { level: Level; streak: number; bad: number; ok: number; wrong: number; mastered: boolean };
export type MisState = { count: number; pending: number; fixed: boolean; last: number };
export type LogEntry = { s: SkillId; l: Level; pts: number; at: number; full: boolean; mis: MisId[] };

export type Progress = {
  v: 1;
  skills: Record<SkillId, SkillState>;
  mis: Partial<Record<MisId, MisState>>;
  queue: Task[];
  total: { q: number; pts: number; max: number };
  log: LogEntry[];
};

export const STORAGE_KEY = "mixalis-thema2-varytiko-v1";
export const NEED_FIX = 2; // πόσες φορές πρέπει να αποφύγει την παγίδα
const QUEUE_MAX = 6;

export function emptyProgress(): Progress {
  const skills = {} as Record<SkillId, SkillState>;
  for (const s of SKILLS) skills[s.id] = { level: 1, streak: 0, bad: 0, ok: 0, wrong: 0, mastered: false };
  return { v: 1, skills, mis: {}, queue: [], total: { q: 0, pts: 0, max: 0 }, log: [] };
}

/** Ελέγχει ό,τι διαβάστηκε από το localStorage (παλιό ή χαλασμένο → καθαρή αρχή). */
export function normalizeProgress(raw: unknown): Progress {
  const base = emptyProgress();
  if (!raw || typeof raw !== "object" || (raw as Progress).v !== 1) return base;
  const p = raw as Progress;
  for (const s of SKILLS) {
    const x = p.skills?.[s.id];
    if (x && [1, 2, 3].includes(x.level)) base.skills[s.id] = { ...base.skills[s.id], ...x };
  }
  if (p.mis && typeof p.mis === "object") base.mis = p.mis;
  if (Array.isArray(p.queue)) base.queue = p.queue.filter((t) => t && SKILLS.some((s) => s.id === t.skill)).slice(0, QUEUE_MAX);
  if (p.total && typeof p.total.q === "number") base.total = p.total;
  if (Array.isArray(p.log)) base.log = p.log.slice(-200);
  return base;
}

/** Ποια δεξιότητα είναι ανοιχτή: η 1η πάντα, οι επόμενες όταν η προηγούμενη λυθεί σωστά μία φορά. */
export function isUnlocked(p: Progress, skill: SkillId): boolean {
  const i = SKILLS.findIndex((s) => s.id === skill);
  if (i <= 0) return true;
  return p.skills[SKILLS[i - 1].id].ok > 0 || p.skills[skill].ok + p.skills[skill].wrong > 0;
}

/** Η επόμενη άσκηση. focus = ο μαθητής διάλεξε συγκεκριμένη ενότητα. */
export function nextTask(p: Progress, focus?: SkillId | null): Task {
  if (p.queue.length) return p.queue[0];
  if (focus) return { skill: focus, level: p.skills[focus].level };
  const open = SKILLS.filter((s) => isUnlocked(p, s.id));
  const notDone = open.filter((s) => !p.skills[s.id].mastered);
  const pool = notDone.length ? notDone : open;
  // Η πιο «αδύναμη»: χαμηλότερο επίπεδο, μετά λιγότερες σωστές, μετά πρώτη στη σειρά.
  const best = pool.slice().sort((a, b) => {
    const A = p.skills[a.id];
    const B = p.skills[b.id];
    return A.level - B.level || A.ok - B.ok || 0;
  })[0];
  return { skill: best.id, level: p.skills[best.id].level };
}

export type Answer = { a: number; b1: number; b2: number }; // δείκτες επιλογών

export type Graded = {
  pts: number;
  okA: boolean;
  okB1: boolean;
  okB2: boolean;
  full: boolean;
  /** Οι παρανοήσεις που έπιασε (από τις λάθος επιλογές). */
  caught: MisId[];
};

export function grade(q: Question, ans: Answer): Graded {
  const okA = !!q.a.opts[ans.a]?.ok;
  const okB1 = !!q.b1.opts[ans.b1]?.ok;
  const okB2 = !!q.b2.opts[ans.b2]?.ok;
  const caught = new Set<MisId>();
  for (const [s, i] of [[q.a, ans.a], [q.b1, ans.b1], [q.b2, ans.b2]] as const) {
    const m = s.opts[i]?.mis;
    if (m) caught.add(m);
  }
  const pts = (okA ? 4 : 0) + (okB1 ? 4 : 0) + (okB2 ? 4 : 0);
  return { pts, okA, okB1, okB2, full: okA && okB1 && okB2, caught: [...caught] };
}

function similarSkill(p: Progress, mis: MisId, not: SkillId, salt: number): SkillId | null {
  // Μόνο από ενότητες που έχει ήδη ανοίξει: δεν του δίνουμε άσκηση από ύλη που δεν έχει δει.
  const cands = SKILLS.filter((s) => s.id !== not && s.mis.includes(mis) && isUnlocked(p, s.id));
  if (!cands.length) return null;
  return cands[Math.abs(salt) % cands.length].id;
}

/** Ενημερώνει την πρόοδο μετά από μια απάντηση. Επιστρέφει νέο αντικείμενο. */
export function applyResult(prev: Progress, task: Task, q: Question, g: Graded, now = Date.now()): Progress {
  const p: Progress = JSON.parse(JSON.stringify(prev));
  // Αν η άσκηση ήρθε από την ουρά, βγαίνει από αυτήν.
  const head = p.queue[0];
  if (head && head.skill === task.skill && head.target === task.target && head.reason === task.reason) p.queue.shift();

  const sk = p.skills[q.skill];
  if (g.full) {
    sk.ok += 1;
    sk.streak += 1;
    sk.bad = 0;
    if (sk.streak >= 2 && sk.level < 3) {
      sk.level = (sk.level + 1) as Level;
      sk.streak = 0;
    } else if (sk.streak >= 2 && sk.level === 3) sk.mastered = true;
  } else {
    sk.wrong += 1;
    sk.streak = 0;
    sk.bad += 1;
    if (sk.bad >= 2 && sk.level > 1) {
      sk.level = (sk.level - 1) as Level;
      sk.bad = 0;
    }
  }

  // Παρανοήσεις που φάνηκαν.
  for (const m of g.caught) {
    const st = p.mis[m] ?? { count: 0, pending: 0, fixed: false, last: 0 };
    st.count += 1;
    st.pending = NEED_FIX;
    st.fixed = false;
    st.last = now;
    p.mis[m] = st;
    const add = (t: Task) => {
      if (p.queue.length >= QUEUE_MAX) return;
      if (p.queue.some((x) => x.skill === t.skill && x.target === t.target && x.reason === t.reason)) return;
      p.queue.push(t);
    };
    add({ skill: q.skill, level: q.level, target: m, reason: "twin" });
    const other = similarSkill(p, m, q.skill, now + count(p));
    if (other) add({ skill: other, level: p.skills[other].level, target: m, reason: "similar" });
    else add({ skill: q.skill, level: q.level, target: m, reason: "again" });
  }

  // Παγίδες που εμφανίστηκαν και ΔΕΝ τον έπιασαν → βήμα προς τη διόρθωση.
  for (const m of q.tags) {
    if (g.caught.includes(m)) continue;
    const st = p.mis[m];
    if (!st || st.fixed || st.pending <= 0) continue;
    // Μετράει μόνο αν απάντησε σωστά το μέρος όπου υπήρχε η παγίδα.
    const where = [q.a, q.b1, q.b2].filter((s) => s.opts.some((o) => o.mis === m));
    const okThere = where.every((s) => (s === q.a ? g.okA : s === q.b1 ? g.okB1 : g.okB2));
    if (!okThere) continue;
    st.pending -= 1;
    if (st.pending <= 0) st.fixed = true;
  }

  p.total.q += 1;
  p.total.pts += g.pts;
  p.total.max += 12;
  p.log.push({ s: q.skill, l: q.level, pts: g.pts, at: now, full: g.full, mis: g.caught });
  if (p.log.length > 200) p.log = p.log.slice(-200);
  return p;
}

function count(p: Progress) {
  return p.total.q;
}

/** Οι «ενεργές» αδυναμίες, με τη χειρότερη πρώτη. */
export function weaknesses(p: Progress): { id: MisId; st: MisState }[] {
  return (Object.entries(p.mis) as [MisId, MisState][])
    .map(([id, st]) => ({ id, st }))
    .sort((a, b) => Number(a.st.fixed) - Number(b.st.fixed) || b.st.count - a.st.count);
}
