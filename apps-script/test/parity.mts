// Parity check: the site's Booking Core producer (lib/booking-core/beds24-producer-core.ts) must
// build exactly the rows the Apps Script builds from the same Beds24 data (owner, 2026-12-04:
// dropping the Script station). Uses the fake Google services / Beds24 of harness.js.
//   node --experimental-strip-types apps-script/test/parity.mts
import assert from "node:assert";
import { createRequire } from "node:module";
import { buildSnapshotFromBeds24, compareWithScript, fingerprintRows } from "../../lib/booking-core/beds24-producer-core.ts";

const require = createRequire(import.meta.url);
const H = require("./harness.js");
const { ctx, props, pushes } = H;

// The site does not read the Drive price CSV (prices come only from the Beds24 API).
ctx.DriveApp = { getFoldersByName: () => ({ hasNext: () => false }) };

// Script side
assert.strictEqual(ctx.refreshSystem(), true);
assert.strictEqual(pushes.length, 1);
const scriptRows = pushes[0].rows;
const scriptFp = props.BOOKING_CORE_LAST_PUSHED_FINGERPRINT;

// Site side, same fake Beds24
const fakeFetch = async (url: string, init: { headers: Record<string, string> }) => {
  const res = ctx.UrlFetchApp.fetch(url, { method: "get", muteHttpExceptions: true, headers: init.headers });
  return { status: res.getResponseCode(), text: async () => res.getContentText() };
};
const pad = (n: number) => String(n).padStart(2, "0");
const now = new Date();
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const site = await buildSnapshotFromBeds24("TOKEN", { fetch: fakeFetch, today });

const diff = compareWithScript(scriptRows, site.rows);
if (diff.differing || diff.onlyScript || diff.onlySite) console.error(JSON.stringify(diff, null, 2));
assert.strictEqual(diff.differing, 0, "rows differ");
assert.strictEqual(diff.onlyScript + diff.onlySite, 0, "row sets differ");
assert.strictEqual(fingerprintRows(scriptRows), scriptFp, "fingerprint helper matches the Script's own");
assert.strictEqual(site.fingerprint, scriptFp, "same fingerprint as the Script");
console.log(`PARITY OK: ${site.rows.length} rows, fingerprint ${site.fingerprint.slice(0, 12)}…, Beds24 calls ${site.counts.beds24Calls}`);
