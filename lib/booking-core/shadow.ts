import "server-only";
import { neon } from "@neondatabase/serverless";
import { compareWithScript, produceBookingCoreSnapshot } from "@/lib/booking-core/beds24-producer";

// Side-by-side check before dropping the Apps Script (owner, 2026-12-04). After each snapshot the
// Script pushes, the site builds its own rows from Beds24 and compares them. It writes NOTHING to
// the inventory: only a short summary in booking_core.settings («booking_core_shadow»), in the
// same request that already woke the database.

const KEY = "booking_core_shadow";

type Stats = {
  runs: number;
  identical: number;
  lastAt: string;
  last: unknown;
  lastMismatch: unknown;
};

export async function runShadowCheck(scriptRows: any[], scriptFingerprint: string | null) {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) return;
  const sql = neon(databaseUrl);
  const started = Date.now();
  let summary: Record<string, unknown>;
  try {
    // Leave the Beds24 credits the Script just used a moment to recover.
    await new Promise((resolve) => setTimeout(resolve, 8_000));
    const site = await produceBookingCoreSnapshot();
    const diff = compareWithScript(scriptRows, site.rows);
    summary = {
      ok: true,
      identical: diff.differing === 0 && diff.onlyScript === 0 && diff.onlySite === 0,
      sameFingerprint: scriptFingerprint ? scriptFingerprint === site.fingerprint : null,
      ...diff,
      window: site.window,
      lastPricedDate: site.lastPricedDate,
      counts: site.counts,
      ms: Date.now() - started,
    };
  } catch (error) {
    summary = { ok: false, error: error instanceof Error ? error.message.slice(0, 300) : String(error), ms: Date.now() - started };
  }
  console.info(JSON.stringify({ level: "info", msg: "booking_core_shadow", ...summary, sample: undefined }));

  try {
    const rows = (await sql`select text_value from booking_core.settings where setting_key = ${KEY} limit 1`) as { text_value: string | null }[];
    let stats: Stats = { runs: 0, identical: 0, lastAt: "", last: null, lastMismatch: null };
    try {
      if (rows[0]?.text_value) stats = { ...stats, ...JSON.parse(rows[0].text_value) };
    } catch {
      /* start over */
    }
    stats.runs += 1;
    if (summary.ok && summary.identical) stats.identical += 1;
    else stats.lastMismatch = { at: new Date().toISOString(), ...summary };
    stats.last = summary;
    stats.lastAt = new Date().toISOString();
    await sql`
      insert into booking_core.settings (setting_key, numeric_value, text_value, description)
      values (${KEY}, null, ${JSON.stringify(stats)}, ${"Side-by-side check: site-built snapshot vs Apps Script push"})
      on conflict (setting_key) do update set text_value = excluded.text_value
    `;
  } catch (error) {
    console.error("[booking-core] shadow summary not saved", error);
  }
}
