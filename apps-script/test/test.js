// Τοπικό test του Apps Script με ψεύτικες υπηρεσίες Google: node apps-script/test/test.js [path/to/script.js]  (default: apps-script/src)
const assert = require('assert');
const H = require('./harness.js');
const { ctx, props, sheets, pushes, T } = H;
const get = q => ctx.doGet({ parameter: q }).json();
const post = b => ctx.doPost({ parameter: {}, postData: { contents: JSON.stringify(b) } }).json();

// Neon replace_inventory_snapshot + route parser rules
function neonValidate(p) {
  assert.strictEqual(p.ok, true); assert.strictEqual(p.success, true); assert.strictEqual(p.type, 'booking_core_snapshot');
  assert.strictEqual(p.schemaVersion, 1); assert.strictEqual(p.source, 'google_sheet_availability'); assert.strictEqual(p.refreshState, 'READY');
  assert.strictEqual(p.count, p.rows.length);
  const active = ['267788|1','268803|1','267788|2','267788|3','626129|1','268803|2','626129|2','265595|1','265595|2','265595|3','345347|1'];
  const rows = p.rows.filter(r => active.includes(r.roomId + '|' + r.unitId));
  const dates = [...new Set(rows.map(r => r.date))].sort();
  const span = (new Date(dates[dates.length - 1]) - new Date(dates[0])) / 864e5 + 1;
  assert.strictEqual(dates.length, span, 'gaps'); assert.strictEqual(rows.length, 11 * dates.length, 'not rectangular');
  for (const r of p.rows) {
    assert(['PRICE_OK', 'BOOKED', 'CLOSED'].includes(r.reason), r.reason);
    assert.strictEqual(typeof r.available, 'boolean');
    if (r.available) { assert.strictEqual(r.reason, 'PRICE_OK'); assert(r.price > 0); } else assert.notStrictEqual(r.reason, 'PRICE_OK');
    if (r.reason !== 'BOOKED') assert(!r.bookingId);
  }
  return { rows, dates };
}

// 1. first refresh: writes sheets, pushes
assert.strictEqual(ctx.refreshSystem(), true);
assert.strictEqual(props.BOOKING_CORE_REFRESH_STATE, 'READY');
assert.strictEqual(pushes.length, 1);
const { rows, dates } = neonValidate(pushes[0]);
assert.strictEqual(dates[0], T(-70), 'CSV dates extend the window');  // csv starts at -70
assert.strictEqual(dates[dates.length - 1], T(540));
const at = (d, room, unit) => rows.find(r => r.date === d && r.roomId === room && r.unitId === unit);
assert.strictEqual(at(T(0), '267788', '1').reason, 'BOOKED');
assert.strictEqual(at(T(0), '267788', '1').bookingId, '1');
assert.strictEqual(at(T(2), '267788', '1').reason, 'PRICE_OK');          // departure day free
assert.strictEqual(at(T(2), '267788', '1').price, 80);                    // API price
assert.strictEqual(at(T(-5), '267788', '2').price, 70);                   // past = CSV
assert.strictEqual(at(T(2), '626129', '1').price, 65);                    // derived 80-15
assert.strictEqual(at(T(20), '626129', '1').price, 70);                   // derived 85-15
assert.strictEqual(at(T(3), '268803', '2').reason, 'PRICE_OK');           // cancelled ignored
assert.strictEqual(at(T(3), '265595', '3').reason, 'PRICE_OK');           // inquiry ignored
assert.strictEqual(at(T(10), '268803', '1').reason, 'CLOSED');            // numAvail 0
assert.strictEqual(at(T(10), '268803', '1').price, 60);                   // reference price kept
assert.strictEqual(at(T(2), '345347', '1').reason, 'BOOKED');
assert.strictEqual(at(T(300), '345347', '1').price, 90);                  // fixed
assert.strictEqual(at(T(30), '265595', '2').bookingId, '6');             // unassigned → first unit free all nights
assert.strictEqual(at(T(32), '265595', '2').bookingId, '6');
assert.strictEqual(at(T(32), '265595', '1').reason, 'PRICE_OK');
assert.strictEqual(at(T(30), '265595', '3').reason, 'PRICE_OK');           // only one unit taken
assert.strictEqual(at(T(33), '265595', '2').reason, 'PRICE_OK');           // departure day free
const avail = sheets.Availability.getDataRange().getValues();
assert.deepStrictEqual(avail[0], ['date', 'roomId', 'roomName', 'unitId', 'unitName', 'price', 'available', 'reason', 'bookingId']);
assert(avail.some(r => r[8] === 1), 'bookingId written');
assert(!JSON.stringify(avail).includes('EVIL') && !JSON.stringify(avail).includes('a@b.gr'), 'no guest data in the sheet');
assert.deepStrictEqual(Object.keys(sheets), ['Availability'], 'only the Availability sheet is written');
const writes1 = sheets.Availability.writes;

// 2. second refresh: nothing changed → no sheet writes, no push
assert.strictEqual(ctx.refreshSystem(), true);
assert.strictEqual(sheets.Availability.writes, writes1, 'sheets rewritten although unchanged');
assert.strictEqual(pushes.length, 1, 'pushed although unchanged');

// 3. pull snapshot == pushed rows (same fingerprint path from the sheet)
const snap = get({ action: 'booking_core_snapshot' });
neonValidate(snap);
assert.strictEqual(ctx.computeBookingCoreFingerprint_(snap.rows), ctx.computeBookingCoreFingerprint_(pushes[0].rows), 'pull vs push differ');
assert.strictEqual(snap.dataUpdatedAt, pushes[0].dataUpdatedAt);

// 3b. since = current dataUpdatedAt → not modified, no rows, sheet not read
const nm = get({ action: 'booking_core_snapshot', since: snap.dataUpdatedAt });
assert.strictEqual(nm.ok, true); assert.strictEqual(nm.notModified, true); assert.strictEqual(nm.rows.length, 0);
assert.strictEqual(nm.refreshState, 'READY'); assert.strictEqual(nm.sourceRefreshedAt, props.BOOKING_CORE_LAST_REFRESH_COMPLETED_AT);
assert.strictEqual(get({ action: 'booking_core_snapshot', since: '2020-01-01T00:00:00.000Z' }).rows.length, snap.rows.length, 'old since → full');
H.setLock(true);
assert.strictEqual(get({ action: 'booking_core_snapshot', since: snap.dataUpdatedAt }).notModified, true, 'refresh running → still not modified');
assert.strictEqual(get({ action: 'booking_core_snapshot', since: 'other' }).code, 'SOURCE_BUSY');
H.setLock(false);

// 4. snapshot secret
props.BOOKING_CORE_SNAPSHOT_SECRET = 's3';
assert.strictEqual(get({ action: 'booking_core_snapshot' }).code, 'UNAUTHORIZED');
assert.strictEqual(get({ action: 'booking_core_snapshot', secret: 's3' }).ok, true);
delete props.BOOKING_CORE_SNAPSHOT_SECRET;

// 5. lock busy
H.setLock(true); assert.strictEqual(get({ action: 'booking_core_snapshot' }).code, 'SOURCE_BUSY'); assert.strictEqual(ctx.refreshSystem(), false); H.setLock(false);

// 6. stuck UPDATING → self-heal (even when the caller sends since)
props.BOOKING_CORE_REFRESH_STATE = 'UPDATING';
assert.strictEqual(get({ action: 'booking_core_snapshot', since: snap.dataUpdatedAt }).code, 'SOURCE_REFRESH_ERROR');
props.BOOKING_CORE_REFRESH_STATE = 'UPDATING';
for (const k of Object.keys(H.cacheStore)) delete H.cacheStore[k];
H.triggers.splice(0, H.triggers.length, ...H.triggers.filter(t => t.h !== 'runBeds24WebhookRefresh'));
const healed = get({ action: 'booking_core_snapshot' });
assert.strictEqual(healed.code, 'SOURCE_REFRESH_ERROR'); assert.strictEqual(healed.selfHealRefreshScheduled, true);
assert(H.triggers.some(t => t.h === 'runBeds24WebhookRefresh'));
assert.strictEqual(get({ action: 'booking_core_snapshot' }).selfHealRefreshScheduled, false, 'throttled');
ctx.runBeds24WebhookRefresh();
assert.strictEqual(props.BOOKING_CORE_REFRESH_STATE, 'READY');
assert(!H.triggers.some(t => t.h === 'runBeds24WebhookRefresh'));

// 7. API failure → CSV fallback (prices only to +30) → still valid
H.calendarApiFails = true;
assert.strictEqual(ctx.refreshSystem(), true);
assert.strictEqual(pushes.length, 2);
const fb = neonValidate(pushes[1]);
const fbAt = (d, room, unit) => fb.rows.find(r => r.date === d && r.roomId === room && r.unitId === unit);
assert.strictEqual(fbAt(T(5), '267788', '2').price, 70);
assert.strictEqual(fbAt(T(100), '267788', '2').reason, 'CLOSED');
assert.strictEqual(fbAt(T(100), '345347', '1').reason, 'CLOSED', 'apt11 only within priced dates');
H.calendarApiFails = false;
ctx.refreshSystem();

// 8. no prices at all → ERROR, sheets untouched (the old guard never fired)
const savedFolder = ctx.DriveApp.getFoldersByName;
ctx.DriveApp.getFoldersByName = () => ({ hasNext: () => false });
H.calendarApiFails = true;
const pushesBefore = pushes.length, w = sheets.Availability.writes;
assert.throws(() => ctx.refreshSystem(), /Δεν βρέθηκαν τιμές/);
assert.strictEqual(props.BOOKING_CORE_REFRESH_STATE, 'ERROR');
assert.strictEqual(sheets.Availability.writes, w); assert.strictEqual(pushes.length, pushesBefore);
ctx.DriveApp.getFoldersByName = savedFolder; H.calendarApiFails = false;
ctx.refreshSystem(); assert.strictEqual(props.BOOKING_CORE_REFRESH_STATE, 'READY');

// 9. legacy endpoints are gone
for (const action of ['deals', 'cachedDeals', 'turkish_deals', 'occupancy_snapshot', 'occupancy_prices', 'bookings', 'hk_calendar']) {
  assert.strictEqual(get({ action }).error, 'Unknown action', action);
}
for (const action of ['availability', 'get_last_minute_cache', 'hk_add_stay']) {
  assert.strictEqual(post({ action }).error, 'Unknown action', action);
}

// 13. webhook + health + triggers
assert.strictEqual(ctx.doPost({ parameter: { key: 'x' }, postData: { contents: '{"action":"SYNC_ROOM"}' } }).json().error, 'Unauthorized');
ctx.setupBeds24Webhook();
assert.strictEqual(ctx.doPost({ parameter: { key: props.BEDS24_WEBHOOK_KEY }, postData: { contents: '{"action":"SYNC_ROOM","roomId":1}' } }).json().scheduled, true);
ctx.runBeds24WebhookRefresh();
// The leftover «runRefreshNow» trigger repairs the triggers itself and refreshes once.
H.triggers.splice(0, H.triggers.length, { h: 'runRefreshNow' }, { h: 'refreshTurkishCache' });
ctx.runRefreshNow();
assert.deepStrictEqual(H.triggers.map(t => t.h), ['refreshSystem'], 'runRefreshNow installs refreshSystem and removes itself');
ctx.setupTriggers();
assert.deepStrictEqual(H.triggers.map(t => t.h), ['refreshSystem']);
const h = get({ action: 'booking_core_health' });
assert.strictEqual(h.ok, true); assert.strictEqual(h.refreshTriggerInstalled, true); assert.strictEqual(h.pushPending, false);
assert.strictEqual(props.STAFF_API_KEY, undefined, 'unused property removed');

// 14. one-off cleanup of the old sheets
ctx.SpreadsheetApp.openById().insertSheet('occupancy_calendar');
ctx.deleteLegacySheets();
assert.deepStrictEqual(Object.keys(sheets), ['Availability']);
console.log('ALL TESTS PASSED; pushes=' + pushes.length + ', rows/push=' + pushes[0].rows.length + ', payload KB=' + Math.round(JSON.stringify(pushes[0]).length / 1024));
