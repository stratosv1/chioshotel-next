import { neon } from "@neondatabase/serverless";

// Πόσες φορές διαβάστηκε ολόκληρο κάθε πακέτο flashcards.

function getSql() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL is missing.");
  return neon(databaseUrl);
}

let ensurePromise: Promise<void> | null = null;

async function ensureTable() {
  ensurePromise ??= (async () => {
    const sql = getSql();
    await sql`
      CREATE TABLE IF NOT EXISTS sideris_deck_reads (
        deck_slug text PRIMARY KEY,
        reads integer NOT NULL DEFAULT 0,
        last_read_at timestamptz NOT NULL DEFAULT NOW()
      )
    `;
  })().catch((error) => {
    ensurePromise = null;
    throw error;
  });
  return ensurePromise;
}

/** null όταν η βάση δεν απαντά: τότε δεν δείχνουμε αριθμό αντί να δείξουμε λάθος 0. */
export async function getDeckReads(): Promise<Record<string, number> | null> {
  try {
    await ensureTable();
    const rows = await getSql()`SELECT deck_slug, reads FROM sideris_deck_reads`;
    return Object.fromEntries(rows.map((r) => [String(r.deck_slug), Number(r.reads)]));
  } catch (error) {
    console.error("sideris deck reads:", error);
    return null;
  }
}

export async function addDeckRead(slug: string): Promise<void> {
  await ensureTable();
  await getSql()`
    INSERT INTO sideris_deck_reads (deck_slug, reads) VALUES (${slug}, 1)
    ON CONFLICT (deck_slug) DO UPDATE SET reads = sideris_deck_reads.reads + 1, last_read_at = NOW()
  `;
}

export function readsLabel(count: number): string {
  return `📖 Διαβάστηκε ${count} ${count === 1 ? "φορά" : "φορές"}`;
}
