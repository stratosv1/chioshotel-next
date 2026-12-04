/******************************************************************
 * VOULAMANDIS HOUSE — BOOKING SOURCE (Beds24 → Google Sheet → Neon)
 *
 * Ροή:
 *   refreshSystem (Beds24 webhook ~1 λεπτό μετά από κάθε αλλαγή + δίχτυ ασφαλείας κάθε REFRESH_EVERY_HOURS)
 *     → τιμές (Beds24 API, fallback CSV) + κρατήσεις (Beds24 API)
 *     → φύλλα Availability / occupancy_calendar (μόνο όταν άλλαξε κάτι)
 *     → push στο https://chioshotel.gr/api/booking-core/sync/ (μόνο όταν άλλαξε κάτι)
 *
 * Το script κάνει ΜΟΝΟ ό,τι χρειάζεται το site (chioshotel-next):
 *   POST /api/booking-core/sync/         (push από εδώ, μόνο όταν άλλαξε κάτι)
 *   GET  ?action=booking_core_snapshot   (pull fallback του /api/booking-core/sync)
 *   GET  ?action=booking_core_health     (έλεγχος κατάστασης)
 *   POST action=SYNC_ROOM                (webhook του Beds24)
 * Στο Google Sheet γράφεται μόνο το φύλλο Availability, χωρίς στοιχεία
 * επισκεπτών (μόνο bookingId). Τα στοιχεία επισκεπτών μένουν στο Beds24.
 *
 * Ο κώδικας ζει στο GitHub (apps-script/src) και ανεβαίνει αυτόματα.
 * Μία φορά μετά το deploy: τρέξε setupTriggers().
 ******************************************************************/

/******************************************************************
 * ΡΥΘΜΙΣΕΙΣ
 ******************************************************************/

const SPREADSHEET_ID = '1Q4FRcDGWGbEeLJ7OBKGjuUFbGibj0989QzpwZs-MKCM';
const PROPERTY_ID = '117813';
const PRICE_CSV_FOLDER_NAME = 'Beds24_Prices_Uploads';

const AVAILABILITY_SHEET = 'Availability';

// Παλιά φύλλα που δεν γράφονται πια (σβήνονται με deleteLegacySheets).
const LEGACY_SHEETS = ['occupancy_calendar', 'rate_cache', 'mapping', 'debug_prices', 'debug_bookings', 'hk_stays', 'hk_tasks'];

// Κυλιόμενο παράθυρο ημερολογίου: σήμερα - DAYS_BACK έως σήμερα + DAYS_AHEAD.
const CALENDAR_DAYS_BACK = 60;
const CALENDAR_DAYS_AHEAD = 540;
const PRICE_CSV_WARNING_DAYS = 120;

// Περιοδικό refresh = μόνο δίχτυ ασφαλείας: κάθε αλλαγή στο Beds24 (κράτηση,
// ακύρωση, τιμή, κλείσιμο) φέρνει ήδη refresh σε ~1 λεπτό μέσω webhook.
// Πιάνει επίσης την αλλαγή ημέρας (το ημερολόγιο προχωράει μία μέρα).
// Επιτρεπτές τιμές: 1, 2, 4, 6, 8, 12.
const REFRESH_EVERY_HOURS = 2;

const LOCK_WAIT_MS = 1000;
const SNAPSHOT_LOCK_WAIT_MS = 3000;

// Τιμές από Beds24 API (price1) από σήμερα και μετά. Αν το API αποτύχει → CSV.
const USE_BEDS24_API_PRICES = true;
// Δωμάτια χωρίς δική τους ημερήσια τιμή στο Beds24.
// Ισόγειο (626129) = Πρώτος Όροφος (267788) - 15€.
const DERIVED_PRICE_RULES = {
  '626129': { fromRoomId: '267788', offset: -15 }
};
// Σταθερή τιμή για όλες τις ημερομηνίες (Apt 11).
const FIXED_PRICES = {
  '345347': 90
};
// Κρατήσεις με αυτά τα status δεν πιάνουν το δωμάτιο.
const IGNORED_BOOKING_STATUSES = ['cancelled', 'inquiry'];

// Όνομα δωματίου στο CSV του Beds24 → roomId.
const ROOM_NAME_TO_ID = {
  'Apartmentbooking.com': '265595',
  'First Floor Double RoomBooking.com': '267788',
  'Economy Double RoomBooking.com': '268803',
  'Ground Floor RoomGround Floor Rate': '626129'
};

const ROOM_TYPE_NAMES = {
  '265595': 'Apartment',
  '267788': 'First Floor Double Room',
  '268803': 'Economy Double Room',
  '626129': 'Ground Floor Room',
  '345347': 'Apt 11'
};

// Η ΜΟΝΑΔΙΚΗ λίστα μονάδων. number = αριθμός δωματίου (= unitName στα φύλλα).
const UNITS = [
  { number: 1,  roomId: '267788', unitId: '1' },
  { number: 2,  roomId: '268803', unitId: '1' },
  { number: 3,  roomId: '267788', unitId: '2' },
  { number: 4,  roomId: '267788', unitId: '3' },
  { number: 5,  roomId: '626129', unitId: '1' },
  { number: 6,  roomId: '268803', unitId: '2' },
  { number: 7,  roomId: '626129', unitId: '2' },
  { number: 8,  roomId: '265595', unitId: '1' },
  { number: 9,  roomId: '265595', unitId: '2' },
  { number: 10, roomId: '265595', unitId: '3' },
  { number: 11, roomId: '345347', unitId: '1' }
];

// --- Script Properties (ονόματα) ---
const PROP = {
  BEDS24_TOKEN: 'beds24',
  PUSH_URL: 'BOOKING_CORE_PUSH_URL',
  PUSH_SECRET: 'BOOKING_CORE_PUSH_SECRET',
  // Προαιρετικό: αν οριστεί, το booking_core_snapshot θέλει ?secret=… (ίδιο με OCCUPANCY_SCRIPT_SECRET στο Vercel).
  SNAPSHOT_SECRET: 'BOOKING_CORE_SNAPSHOT_SECRET',
  WEBHOOK_KEY: 'BEDS24_WEBHOOK_KEY',
  WEBHOOK_LAST_AT: 'BEDS24_WEBHOOK_LAST_AT',
  STATE: 'BOOKING_CORE_REFRESH_STATE',
  STARTED_AT: 'BOOKING_CORE_REFRESH_STARTED_AT',
  ERROR: 'BOOKING_CORE_REFRESH_ERROR',
  DATA_UPDATED_AT: 'BOOKING_CORE_DATA_UPDATED_AT',
  COMPLETED_AT: 'BOOKING_CORE_LAST_REFRESH_COMPLETED_AT',
  OBSERVED_FP: 'BOOKING_CORE_LAST_OBSERVED_FINGERPRINT',
  PUSHED_FP: 'BOOKING_CORE_LAST_PUSHED_FINGERPRINT',
  PUSH_ERROR: 'BOOKING_CORE_PUSH_ERROR',
  SHEETS_HASH: 'SOURCE_SHEETS_HASH',
  PRICE_LAST_DATE: 'PRICE_CSV_LAST_DATE'
};

const BOOKING_CORE_SCHEMA_VERSION = 1;
const DEFAULT_PUSH_URL = 'https://chioshotel.gr/api/booking-core/sync/';

const CACHE = {
  WEBHOOK_PENDING: 'BEDS24_WEBHOOK_REFRESH_PENDING',
  SELF_HEAL: 'BOOKING_CORE_SELF_HEAL_REQUESTED'
};

const WEBHOOK_DELAY_MS = 60 * 1000;
const WEBHOOK_RETRY_MS = 2 * 60 * 1000;

/******************************************************************
 * ROUTER
 ******************************************************************/

function doGet(e) {
  const p = (e && e.parameter) || {};
  const action = String(p.action || '').trim();
  try {
    switch (action) {
      case 'ping': return jsonOutput_({ ok: true, pong: true, ts: nowIso_(), source: 'PING' });
      case 'booking_core_snapshot': return getBookingCoreSnapshot_(p);
      case 'booking_core_health': return getBookingCoreHealth_();
      default: return jsonOutput_({ ok: false, success: false, error: 'Unknown action' });
    }
  } catch (err) {
    return jsonOutput_({ ok: false, success: false, error: errorText_(err) });
  }
}

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const payload = JSON.parse(raw);
    const action = String(payload.action || '').trim();

    switch (action) {
      case 'SYNC_ROOM': return handleBeds24InventoryWebhook_(e, payload);
      case 'ping': return jsonOutput_({ ok: true, pong: true, ts: nowIso_(), source: 'PING' });
      default: return jsonOutput_({ ok: false, success: false, error: 'Unknown action' });
    }
  } catch (err) {
    return jsonOutput_({ ok: false, success: false, error: errorText_(err) });
  }
}

/******************************************************************
 * MAIN REFRESH
 ******************************************************************/

function refreshSystem() {
  const startedMs = Date.now();
  const lock = tryScriptLock_('refreshSystem', LOCK_WAIT_MS);
  if (!lock) return false;

  const props = PropertiesService.getScriptProperties();
  let coreReady = false;
  props.setProperty(PROP.STATE, 'UPDATING');
  props.setProperty(PROP.STARTED_AT, nowIso_());
  props.deleteProperty(PROP.ERROR);

  let stepMs = Date.now();
  const step = function(label) {
    console.log('[refreshSystem] ' + label + ': ' + Math.round((Date.now() - stepMs) / 1000) + 's');
    stepMs = Date.now();
  };

  try {
    const token = props.getProperty(PROP.BEDS24_TOKEN);
    if (!token) throw new Error('Δεν βρέθηκε Script Property "' + PROP.BEDS24_TOKEN + '"');

    // 1. Τιμές
    const csvImport = importPricesFromCsvSafe_();
    let prices = csvImport.prices;
    if (USE_BEDS24_API_PRICES) prices = applyBeds24ApiPrices_(prices, token);

    // Έλεγχος ΠΡΙΝ μπουν οι σταθερές τιμές, αλλιώς δεν αποτυγχάνει ποτέ.
    const lastPriceDate = getLastPricedDate_(prices);
    if (!lastPriceDate) {
      throw new Error('Δεν βρέθηκαν τιμές ούτε από Beds24 API ούτε από CSV (' +
        (csvImport.debug.fileName || csvImport.debug.error || 'χωρίς CSV') + ').');
    }
    props.setProperty(PROP.PRICE_LAST_DATE, lastPriceDate);
    if (lastPriceDate < formatDate_(addDays_(todayNoon_(), PRICE_CSV_WARNING_DAYS))) {
      console.warn('Οι τιμές τελειώνουν στις ' + lastPriceDate + '. Ανέβασε νεότερες τιμές.');
    }
    applyFixedPrices_(prices);
    step('prices');

    // 2. Κρατήσεις
    const bookingsResp = getBookings_(token);
    step('bookings (' + bookingsResp.count + ')');

    // 3. Γραμμές φύλλου (στη μνήμη)
    const occupiedMap = buildOccupiedMap_(bookingsResp.data);
    const unitsList = buildUnitsList_(bookingsResp.data);
    const dates = getRollingCalendarDates_(prices);
    const availabilityRows = buildAvailabilityRows_(unitsList, dates, occupiedMap, prices);
    step('build rows');

    // 4. Γράψιμο φύλλου μόνο όταν άλλαξε κάτι (η πιο ακριβή δουλειά του refresh).
    const sheetsHash = sha256Hex_(JSON.stringify(availabilityRows));
    if (sheetsHash !== String(props.getProperty(PROP.SHEETS_HASH) || '')) {
      const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
      writeRows_(getOrCreateSheet_(ss, AVAILABILITY_SHEET), availabilityRows);
      SpreadsheetApp.flush();
      props.setProperty(PROP.SHEETS_HASH, sheetsHash);
      step('write sheet');
    } else {
      step('sheet unchanged, write skipped');
    }

    // 5. Booking Core: push στο Vercel μόνο όταν αλλάζει το canonical snapshot.
    const coreRows = buildBookingCoreRowsFromAvailability_(availabilityRows).rows;
    const fingerprint = computeBookingCoreFingerprint_(coreRows);
    const completedAt = nowIso_();
    let dataUpdatedAt = String(props.getProperty(PROP.DATA_UPDATED_AT) || '');

    if (!dataUpdatedAt || fingerprint !== String(props.getProperty(PROP.OBSERVED_FP) || '')) {
      dataUpdatedAt = completedAt;
      props.setProperty(PROP.DATA_UPDATED_AT, dataUpdatedAt);
      props.setProperty(PROP.OBSERVED_FP, fingerprint);
    }

    props.setProperty(PROP.COMPLETED_AT, completedAt);
    props.setProperty(PROP.STATE, 'READY');
    props.deleteProperty(PROP.ERROR);
    coreReady = true;

    if (fingerprint !== String(props.getProperty(PROP.PUSHED_FP) || '')) {
      const pushResult = pushBookingCoreSnapshotToVercel_(
        buildBookingCoreSnapshotPayload_(coreRows, dataUpdatedAt, completedAt)
      );
      if (pushResult.ok) {
        props.setProperty(PROP.PUSHED_FP, fingerprint);
        props.deleteProperty(PROP.PUSH_ERROR);
        console.log('Booking Core pushed to Vercel. Rows: ' + coreRows.length);
      } else {
        props.setProperty(PROP.PUSH_ERROR, String(pushResult.error || 'Unknown push error').slice(0, 500));
        console.error('Booking Core push failed; retry on next refresh: ' + pushResult.error);
      }
    } else {
      console.log('Booking Core unchanged; push skipped.');
    }
    step('Booking Core sync');

    console.log('refreshSystem completed successfully.');
    return true;
  } catch (err) {
    if (!coreReady) {
      props.setProperty(PROP.STATE, 'ERROR');
      props.setProperty(PROP.ERROR, errorText_(err).slice(0, 500));
    }
    throw err;
  } finally {
    console.log('refreshSystem runtime: ' + Math.round((Date.now() - startedMs) / 1000) + 's');
    lock.releaseLock();
  }
}

// Χειροκίνητο: ξαναστέλνει το τρέχον snapshot στο Vercel, ακόμη κι αν δεν άλλαξε.
function forcePushBookingCore() {
  const lock = tryScriptLock_('forcePushBookingCore', 30000);
  if (!lock) throw new Error('Τρέχει refresh αυτή τη στιγμή, δοκίμασε σε λίγο.');
  try {
    const props = PropertiesService.getScriptProperties();
    const rows = buildBookingCoreRowsFromAvailability_().rows;
    const now = nowIso_();
    const result = pushBookingCoreSnapshotToVercel_(buildBookingCoreSnapshotPayload_(
      rows,
      String(props.getProperty(PROP.DATA_UPDATED_AT) || now),
      String(props.getProperty(PROP.COMPLETED_AT) || now)
    ));
    if (!result.ok) throw new Error(result.error || 'Booking Core force push failed');
    const fingerprint = computeBookingCoreFingerprint_(rows);
    props.setProperty(PROP.OBSERVED_FP, fingerprint);
    props.setProperty(PROP.PUSHED_FP, fingerprint);
    console.log(JSON.stringify(result.response));
  } finally {
    lock.releaseLock();
  }
}

/******************************************************************
 * TRIGGERS
 ******************************************************************/

// Τρέξ' το μία φορά μετά το deploy. Σβήνει παλιά/διπλά triggers και φτιάχνει ένα.
function setupTriggers() {
  deleteTriggers_([
    'refreshSystem',
    'runRefreshNow',
    'refreshTurkishCache',
    'refreshLastMinuteDefaultCache',
    'updateDealsCache',
    'rebuildOccupancyCalendarNow'
  ]);
  ScriptApp.newTrigger('refreshSystem').timeBased().everyHours(REFRESH_EVERY_HOURS).create();
  ['LATEST_DEALS_JSON', 'STAFF_API_KEY'].concat(
    [1, 2, 3, 4].map(function(n) { return 'LAST_MINUTE_CACHE_' + n; }),
    [1, 2, 3, 4].map(function(n) { return 'TURKISH_DEALS_CACHE_' + n; })
  ).forEach(function(key) { PropertiesService.getScriptProperties().deleteProperty(key); });
  console.log('Trigger: refreshSystem κάθε ' + REFRESH_EVERY_HOURS + ' ώρες. Triggers τώρα: ' +
    ScriptApp.getProjectTriggers().map(function(t) { return t.getHandlerFunction(); }).join(', '));
}

// Χειροκίνητο, μία φορά: σβήνει τα παλιά φύλλα που δεν ενημερώνονται πια.
function deleteLegacySheets() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  LEGACY_SHEETS.forEach(function(name) {
    const sh = ss.getSheetByName(name);
    if (sh) {
      ss.deleteSheet(sh);
      console.log('Σβήστηκε το φύλλο ' + name);
    }
  });
}

function deleteTriggers_(handlerNames) {
  ScriptApp.getProjectTriggers().forEach(function(t) {
    if (handlerNames.indexOf(t.getHandlerFunction()) !== -1) ScriptApp.deleteTrigger(t);
  });
}

/******************************************************************
 * BEDS24 INVENTORY WEBHOOK
 * Ρύθμιση μία φορά: τρέξε setupBeds24Webhook και βάλε στο Beds24
 * (Settings > Marketplace > Webhooks) το URL που γράφει στο log.
 ******************************************************************/

function handleBeds24InventoryWebhook_(e, payload) {
  const props = PropertiesService.getScriptProperties();
  const expectedKey = String(props.getProperty(PROP.WEBHOOK_KEY) || '').trim();
  const suppliedKey = String((e && e.parameter && e.parameter.key) || '').trim();
  if (!expectedKey || suppliedKey !== expectedKey) return jsonOutput_({ ok: false, error: 'Unauthorized' });

  props.setProperty(PROP.WEBHOOK_LAST_AT, nowIso_());
  console.log('Beds24 webhook SYNC_ROOM για room ' + String(payload.roomId || '?'));
  return jsonOutput_({ ok: true, scheduled: scheduleRefresh_(WEBHOOK_DELAY_MS) });
}

// Μία εκκρεμής εκτέλεση τη φορά: πολλές ειδοποιήσεις μαζί = ένα refresh.
function scheduleRefresh_(delayMs) {
  const cache = CacheService.getScriptCache();
  if (cache.get(CACHE.WEBHOOK_PENDING)) return false;

  const pending = ScriptApp.getProjectTriggers().some(function(t) {
    return t.getHandlerFunction() === 'runBeds24WebhookRefresh';
  });
  cache.put(CACHE.WEBHOOK_PENDING, '1', 600);
  if (pending) return false;

  ScriptApp.newTrigger('runBeds24WebhookRefresh').timeBased().after(delayMs).create();
  return true;
}

function runBeds24WebhookRefresh() {
  // Καθαρίζει πρώτα, ώστε ειδοποίηση που έρχεται όσο τρέχει να προγραμματίσει νέα εκτέλεση.
  deleteTriggers_(['runBeds24WebhookRefresh']);
  CacheService.getScriptCache().remove(CACHE.WEBHOOK_PENDING);

  if (refreshSystem() === false) {
    console.log('Webhook refresh: άλλο refresh σε εξέλιξη, νέα προσπάθεια σε 2 λεπτά.');
    scheduleRefresh_(WEBHOOK_RETRY_MS);
  }
}

function setupBeds24Webhook() {
  const props = PropertiesService.getScriptProperties();
  let key = String(props.getProperty(PROP.WEBHOOK_KEY) || '').trim();
  if (!key) {
    key = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
    props.setProperty(PROP.WEBHOOK_KEY, key);
  }
  const baseUrl = ScriptApp.getService().getUrl();
  if (!baseUrl) {
    console.log('Δεν βρέθηκε URL web app. Κάνε πρώτα Deploy ως Web app και ξανατρέξε.');
    return;
  }
  console.log('Βάλε αυτό το URL στο Beds24 (Settings > Marketplace > Webhooks):\n' + baseUrl + '?key=' + key);
}

/******************************************************************
 * ΤΙΜΕΣ
 ******************************************************************/

// Το CSV είναι πλέον μόνο ιστορικό/fallback: αν λείπει, συνεχίζουμε με το API.
function importPricesFromCsvSafe_() {
  try {
    return importPricesFromCSV_();
  } catch (err) {
    if (!USE_BEDS24_API_PRICES) throw err;
    console.warn('CSV τιμών μη διαθέσιμο, συνέχεια μόνο με Beds24 API: ' + errorText_(err));
    return { prices: {}, debug: { folderName: PRICE_CSV_FOLDER_NAME, error: errorText_(err) } };
  }
}

function importPricesFromCSV_() {
  const folders = DriveApp.getFoldersByName(PRICE_CSV_FOLDER_NAME);
  if (!folders.hasNext()) throw new Error('Δεν βρέθηκε folder: ' + PRICE_CSV_FOLDER_NAME);
  const files = folders.next().getFiles();

  let latestFile = null;
  let latestTime = 0;
  while (files.hasNext()) {
    const file = files.next();
    if (!/\.csv$/i.test(String(file.getName() || ''))) continue;
    const modified = file.getLastUpdated().getTime();
    if (modified > latestTime) {
      latestTime = modified;
      latestFile = file;
    }
  }
  if (!latestFile) throw new Error('Δεν βρέθηκε CSV');

  const parsedCsv = parsePriceCsv_(latestFile.getBlob().getDataAsString('UTF-8'));
  const rows = parsedCsv.rows;
  if (!rows || rows.length < 2) throw new Error('Το CSV είναι άδειο');

  const headers = rows[0];
  const headerDates = headers.map(parseBedsDate_);
  const prices = {};
  const unmatchedNames = {};
  const matchedNames = {};
  let parsedDateHeaders = 0;

  for (let r = 1; r < rows.length; r++) {
    const rawName = String(rows[r][0] || '').trim();
    if (!rawName) continue;
    const roomId = ROOM_NAME_TO_ID[rawName];
    if (!roomId) {
      unmatchedNames[rawName] = true;
      continue;
    }
    matchedNames[rawName] = true;
    if (!prices[roomId]) prices[roomId] = {};
    for (let c = 1; c < headers.length; c++) {
      if (!headerDates[c]) continue;
      parsedDateHeaders++;
      prices[roomId][headerDates[c]] = normalizePriceValue_(rows[r][c]);
    }
  }

  return {
    prices: prices,
    debug: {
      folderName: PRICE_CSV_FOLDER_NAME,
      fileName: latestFile.getName(),
      fileUpdatedAt: latestFile.getLastUpdated().toISOString(),
      totalRows: rows.length,
      totalColumns: headers.length,
      delimiter: parsedCsv.delimiter,
      matchedRoomIds: Object.keys(prices),
      matchedNames: Object.keys(matchedNames),
      unmatchedNames: Object.keys(unmatchedNames),
      parsedDateHeaders: parsedDateHeaders,
      firstTenHeaders: headers.slice(0, 10)
    }
  };
}

// CSV με κόμμα ή ευρωπαϊκό CSV με semicolon.
function parsePriceCsv_(text) {
  const cleaned = String(text || '')
    .replace(/^﻿/, '')
    .replace(/\r\n?/g, '\n')
    .trim();
  if (!cleaned) return { rows: [], delimiter: '' };

  const firstLine = cleaned.split('\n')[0] || '';
  const delimiter = (firstLine.match(/,/g) || []).length >= (firstLine.match(/;/g) || []).length ? ',' : ';';
  const rows = Utilities.parseCsv(cleaned, delimiter).filter(function(row) {
    return row.some(function(cell) { return String(cell || '').trim() !== ''; });
  });
  return { rows: rows, delimiter: delimiter };
}

function parseBedsDate_(value) {
  const s = String(value || '').trim().replace(/\s+/g, ' ');
  if (!s) return '';
  let m = s.match(/^(?:[A-Za-z]{3}\s+)?(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/);
  if (m) {
    const mon = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' }[m[2]];
    return mon ? m[3] + '-' + mon + '-' + String(Number(m[1])).padStart(2, '0') : '';
  }
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? s : '';
}

function normalizePriceValue_(value) {
  if (value === '' || value == null) return 0;
  if (typeof value === 'number') return isNaN(value) ? 0 : value;
  const n = Number(String(value).replace(/[^\d.,-]/g, '').replace(',', '.').trim());
  return isNaN(n) ? 0 : n;
}

// Από σήμερα και μετά: τιμή = price1 του Beds24 (ή DERIVED_PRICE_RULES).
// Πριν από σήμερα: μένουν οι τιμές του CSV. Αποτυχία API → CSV όπως είναι.
// Επιστρέφει τις τιμές και γεμίζει το _beds24NoAvailability['roomId|date'] = true
// για μέρες με 0 διαθέσιμα στο Beds24 (οι ελεύθερες μονάδες γράφονται CLOSED).
function applyBeds24ApiPrices_(csvPrices, token) {
  _beds24NoAvailability = {};

  const roomIds = {};
  Object.keys(ROOM_NAME_TO_ID).forEach(function(name) { roomIds[ROOM_NAME_TO_ID[name]] = true; });
  Object.keys(DERIVED_PRICE_RULES).forEach(function(id) {
    roomIds[id] = true;
    roomIds[DERIVED_PRICE_RULES[id].fromRoomId] = true;
  });
  const ids = Object.keys(roomIds);

  const startDate = formatDate_(todayNoon_());
  const endDate = formatDate_(addDays_(todayNoon_(), CALENDAR_DAYS_AHEAD));

  let api;
  try {
    api = fetchBeds24Calendar_(token, ids, startDate, endDate);
  } catch (err) {
    console.error('Beds24 API τιμές απέτυχαν, χρησιμοποιείται το CSV: ' + errorText_(err));
    return csvPrices;
  }

  const missing = ids.filter(function(id) { return !api[id] || Object.keys(api[id]).length === 0; });
  if (missing.length) {
    console.error('Beds24 API χωρίς δεδομένα για δωμάτια ' + missing.join(', ') + ', χρησιμοποιείται το CSV.');
    return csvPrices;
  }

  const prices = JSON.parse(JSON.stringify(csvPrices || {}));
  const noAvail = {};
  let apiPriced = 0;
  let derivedPriced = 0;

  ids.forEach(function(roomId) {
    if (!prices[roomId]) prices[roomId] = {};
    Object.keys(prices[roomId]).forEach(function(d) {
      if (d >= startDate) delete prices[roomId][d];
    });

    const rule = DERIVED_PRICE_RULES[roomId];
    const days = api[roomId];
    Object.keys(days).forEach(function(date) {
      const day = days[date];
      let price = Number(day.price1) || 0;

      if (price > 0) {
        apiPriced++;
      } else if (rule) {
        const src = api[rule.fromRoomId] && api[rule.fromRoomId][date];
        const srcPrice = src ? (Number(src.price1) || 0) : 0;
        if (srcPrice > 0) {
          price = round2_(srcPrice + Number(rule.offset || 0));
          derivedPriced++;
        }
      }

      prices[roomId][date] = price > 0 ? price : 0;
      if (day.numAvail !== undefined && day.numAvail !== null && Number(day.numAvail) <= 0) {
        noAvail[roomId + '|' + date] = true;
      }
    });
  });

  _beds24NoAvailability = noAvail;
  console.log('Beds24 API τιμές: ' + apiPriced + ' price1, ' + derivedPriced + ' από κανόνα, ' +
    Object.keys(noAvail).length + ' μέρες με 0 διαθέσιμα (' + startDate + ' έως ' + endDate + ').');
  return prices;
}

// Συμπληρώνεται από το applyBeds24ApiPrices_ σε κάθε refresh.
let _beds24NoAvailability = {};

function isClosedByBeds24_(roomId, date) {
  return !!_beds24NoAvailability[String(roomId) + '|' + date];
}

function fetchBeds24Calendar_(token, roomIds, startDate, endDate) {
  let url = 'https://api.beds24.com/v2/inventory/rooms/calendar?' +
    roomIds.map(function(id) { return 'roomId=' + encodeURIComponent(id); }).join('&') +
    '&startDate=' + startDate + '&endDate=' + endDate +
    '&includePrices=true&includeNumAvail=true';

  const result = {};
  let pages = 0;
  while (url) {
    if (++pages > 30) throw new Error('Πάρα πολλές σελίδες από το Beds24 calendar API');
    const parsed = beds24Get_(url, token, 'calendar');
    if (parsed && parsed.success === false) throw new Error('Beds24 calendar API: ' + JSON.stringify(parsed).slice(0, 300));

    beds24Items_(parsed).forEach(function(item) {
      const roomId = String(item.roomId || '');
      if (!roomId) return;
      if (!result[roomId]) result[roomId] = {};
      (Array.isArray(item.calendar) ? item.calendar : []).forEach(function(range) {
        const from = parseIsoDate_(range.from || range.date);
        const to = parseIsoDate_(range.to || range.date);
        if (!from || !to) return;
        for (let d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) {
          result[roomId][formatDate_(d)] = range;
        }
      });
    });

    url = nextPageUrl_(parsed);
  }
  return result;
}

function applyFixedPrices_(prices) {
  const dates = getAllPriceDates_(prices);
  Object.keys(FIXED_PRICES).forEach(function(roomId) {
    if (!prices[roomId]) prices[roomId] = {};
    dates.forEach(function(date) { prices[roomId][date] = FIXED_PRICES[roomId]; });
  });
  return prices;
}

function getAllPriceDates_(prices) {
  const set = {};
  Object.keys(prices || {}).forEach(function(roomId) {
    Object.keys(prices[roomId] || {}).forEach(function(date) { set[date] = true; });
  });
  return Object.keys(set).sort();
}

function getLastPricedDate_(prices) {
  let last = '';
  Object.keys(prices || {}).forEach(function(roomId) {
    Object.keys(prices[roomId] || {}).forEach(function(date) {
      if (Number(prices[roomId][date]) > 0 && date > last) last = date;
    });
  });
  return last;
}

function getRoomPrice_(prices, roomId, date) {
  return (prices[roomId] && prices[roomId][date]) ? Number(prices[roomId][date]) : 0;
}

// Όλες οι ημερομηνίες του αρχείου τιμών ∪ σήμερα - DAYS_BACK … σήμερα + DAYS_AHEAD.
function getRollingCalendarDates_(prices) {
  const set = {};
  getAllPriceDates_(prices).forEach(function(date) { set[date] = true; });
  const today = todayNoon_();
  for (let i = -CALENDAR_DAYS_BACK; i <= CALENDAR_DAYS_AHEAD; i++) set[formatDate_(addDays_(today, i))] = true;
  return Object.keys(set).sort();
}

/******************************************************************
 * ΚΡΑΤΗΣΕΙΣ
 ******************************************************************/

// Όλες οι κρατήσεις που επικαλύπτουν το παράθυρο (μία κλήση + σελιδοποίηση):
// αναχώρηση μετά την αρχή του παραθύρου και άφιξη πριν το τέλος του.
function getBookings_(token) {
  const fromDate = formatDate_(addDays_(todayNoon_(), -CALENDAR_DAYS_BACK));
  const toDate = formatDate_(addDays_(todayNoon_(), CALENDAR_DAYS_AHEAD));

  let url = 'https://api.beds24.com/v2/bookings?propertyId=' + PROPERTY_ID +
    '&departureFrom=' + fromDate + '&arrivalTo=' + toDate;

  const all = [];
  let pages = 0;
  while (url) {
    if (++pages > 100) throw new Error('Πάρα πολλές σελίδες από το Beds24 bookings API');
    const parsed = beds24Get_(url, token, 'bookings ' + fromDate + '..' + toDate);
    beds24Items_(parsed).forEach(function(b) { all.push(b); });
    url = nextPageUrl_(parsed);
  }

  const seen = {};
  const deduped = all.filter(function(b) {
    const id = String(b && (b.id || b.bookId) ? (b.id || b.bookId) : '');
    if (!id || seen[id]) return false;
    seen[id] = true;
    return true;
  });

  return {
    success: true,
    type: 'booking',
    count: deduped.length,
    fetchWindow: { fromDate: fromDate, toDate: toDate, daysBack: CALENDAR_DAYS_BACK, daysAhead: CALENDAR_DAYS_AHEAD },
    data: deduped
  };
}

function beds24Get_(url, token, label) {
  const resp = UrlFetchApp.fetch(url, {
    method: 'get',
    muteHttpExceptions: true,
    headers: { accept: 'application/json', token: token }
  });
  const code = resp.getResponseCode();
  const body = resp.getContentText();
  if (code >= 300) throw new Error('Beds24 API ' + code + ' (' + label + '): ' + body.slice(0, 300));
  return JSON.parse(body);
}

function beds24Items_(parsed) {
  return Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.data) ? parsed.data : []);
}

function nextPageUrl_(parsed) {
  return (parsed && parsed.pages && parsed.pages.nextPageExists && parsed.pages.nextPageLink)
    ? parsed.pages.nextPageLink
    : null;
}

function isIgnoredBooking_(b) {
  return IGNORED_BOOKING_STATUSES.indexOf(String(b && b.status || '').toLowerCase()) !== -1;
}

function buildOccupiedMap_(bookings) {
  const map = {};
  const unassigned = [];

  bookings.forEach(function(b) {
    if (!b.roomId || !b.arrival || !b.departure || isIgnoredBooking_(b)) return;
    const arr = parseIsoDate_(b.arrival);
    const dep = parseIsoDate_(b.departure);
    if (!arr || !dep) return;

    // Μόνο το bookingId: τα στοιχεία επισκεπτών μένουν στο Beds24.
    const occ = { bookingId: safeSheetCell_(b.id || b.bookId, 100) };

    const nights = [];
    for (let d = new Date(arr); d < dep; d.setDate(d.getDate() + 1)) nights.push(formatDate_(d));

    // Κράτηση χωρίς μονάδα (unitId 0/κενό): τοποθετείται μετά, σε ελεύθερη μονάδα του ίδιου τύπου.
    if (!Number(b.unitId)) {
      unassigned.push({ roomId: String(b.roomId), nights: nights, occ: occ });
      return;
    }
    nights.forEach(function(n) { map[n + '|' + b.roomId + '|' + b.unitId] = occ; });
  });

  unassigned.forEach(function(u) { placeUnassignedBooking_(map, u.roomId, u.nights, u.occ); });
  return map;
}

// Το Beds24 μπορεί να δεχτεί κράτηση χωρίς να ορίσει μονάδα. Χωρίς αυτό, όλες οι
// μονάδες του τύπου θα φαίνονταν ελεύθερες. Προτιμά μονάδα ελεύθερη όλες τις νύχτες,
// αλλιώς πιάνει όποια είναι ελεύθερη κάθε νύχτα.
function placeUnassignedBooking_(map, roomId, nights, occ) {
  const unitIds = UNITS.filter(function(u) { return u.roomId === roomId; }).map(function(u) { return u.unitId; });
  if (!unitIds.length) {
    console.warn('Κράτηση ' + occ.bookingId + ' χωρίς μονάδα για άγνωστο roomId ' + roomId);
    return;
  }
  const isFree = function(unitId, night) { return !map[night + '|' + roomId + '|' + unitId]; };
  const whole = unitIds.filter(function(unitId) {
    return nights.every(function(n) { return isFree(unitId, n); });
  })[0];

  nights.forEach(function(n) {
    const unitId = whole || unitIds.filter(function(id) { return isFree(id, n); })[0];
    if (unitId) {
      map[n + '|' + roomId + '|' + unitId] = occ;
    } else {
      console.warn('Κράτηση ' + occ.bookingId + ' χωρίς μονάδα: καμία ελεύθερη μονάδα ' + roomId + ' στις ' + n);
    }
  });
}

/******************************************************************
 * ΓΡΑΜΜΕΣ ΦΥΛΛΩΝ
 ******************************************************************/

// Σταθερές μονάδες + όποια επιπλέον μονάδα εμφανιστεί σε κράτηση.
function buildUnitsList_(bookings) {
  const map = {};
  UNITS.forEach(function(u) {
    map[u.roomId + '|' + u.unitId] = { roomId: u.roomId, roomName: ROOM_TYPE_NAMES[u.roomId] || '', unitId: u.unitId, unitName: String(u.number) };
  });
  bookings.forEach(function(b) {
    if (!b.roomId || !b.unitId) return;
    const key = b.roomId + '|' + b.unitId;
    if (!map[key]) {
      map[key] = { roomId: String(b.roomId), roomName: ROOM_TYPE_NAMES[String(b.roomId)] || '', unitId: String(b.unitId), unitName: String(b.unitId) };
    }
  });
  return Object.keys(map).map(function(k) { return map[k]; }).sort(function(a, b) {
    return Number(a.roomId) !== Number(b.roomId) ? Number(a.roomId) - Number(b.roomId) : Number(a.unitId) - Number(b.unitId);
  });
}

function nightStatus_(unit, date, occupiedMap, prices) {
  const occ = occupiedMap[date + '|' + unit.roomId + '|' + unit.unitId];
  const price = getRoomPrice_(prices, unit.roomId, date);
  if (occ) return { occ: occ, price: price, reason: 'BOOKED' };
  if (!price || isClosedByBeds24_(unit.roomId, date)) return { occ: null, price: price, reason: 'CLOSED' };
  return { occ: null, price: price, reason: 'PRICE_OK' };
}

const AVAILABILITY_HEADERS = ['date', 'roomId', 'roomName', 'unitId', 'unitName', 'price', 'available', 'reason', 'bookingId'];

function buildAvailabilityRows_(unitsList, dates, occupiedMap, prices) {
  const rows = [AVAILABILITY_HEADERS.slice()];
  unitsList.forEach(function(u) {
    const roomId = safeSheetCell_(u.roomId, 100);
    const roomName = safeSheetCell_(u.roomName, 200);
    const unitId = safeSheetCell_(u.unitId, 100);
    const unitName = safeSheetCell_(u.unitName, 200);

    dates.forEach(function(d) {
      const s = nightStatus_(u, d, occupiedMap, prices);
      rows.push([
        d, roomId, roomName, unitId, unitName, s.price,
        s.reason === 'PRICE_OK' ? 'YES' : 'NO', s.reason,
        s.occ ? s.occ.bookingId : ''
      ]);
    });
  });
  return rows;
}

function writeRows_(sheet, rows) {
  sheet.clearContents();
  if (!rows.length) return;
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
}

/******************************************************************
 * BOOKING CORE: CANONICAL SNAPSHOT
 * Μοναδικό read contract για τη Neon booking_core (βλ. chioshotel-next
 * app/api/booking-core/sync/route.ts). Διαβάζει το φύλλο Availability.
 ******************************************************************/

function buildBookingCoreRowsFromAvailability_(preloadedValues) {
  let values;
  if (preloadedValues && preloadedValues.length) {
    // Ίδια μορφή με το διάβασμα από το φύλλο: το Sheets αφαιρεί το αρχικό ' του safeSheetCell_.
    values = preloadedValues.map(function(row) {
      return row.map(function(v) { return (typeof v === 'string' && v.charAt(0) === "'") ? v.substring(1) : v; });
    });
  } else {
    const sh = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(AVAILABILITY_SHEET);
    if (!sh) throw new Error('Sheet Availability not found');
    values = sh.getDataRange().getValues();
  }
  if (!values || values.length < 2) throw new Error('Sheet Availability is empty');

  const index = {};
  values[0].forEach(function(h, i) {
    const name = String(h == null ? '' : h).trim();
    if (name) index[name] = i;
  });
  const missing = ['date', 'roomId', 'roomName', 'unitId', 'unitName', 'price', 'available', 'reason']
    .filter(function(name) { return index[name] === undefined; });
  if (missing.length) throw new Error('Availability sheet is missing required columns: ' + missing.join(', '));

  const str = function(v) { return String(v == null ? '' : v).trim(); };
  const rows = [];
  let invalid = 0;

  for (let r = 1; r < values.length; r++) {
    const src = values[r];
    const date = normalizeDate_(src[index.date]);
    const roomId = str(src[index.roomId]);
    const unitId = str(src[index.unitId]);
    if (!date || !roomId || !unitId) continue;

    const roomName = str(src[index.roomName]);
    const unitName = str(src[index.unitName]);
    const parsedPrice = Number(str(src[index.price]).replace(',', '.'));
    const price = Number.isFinite(parsedPrice) && parsedPrice > 0 ? round2_(parsedPrice) : null;
    const availableText = str(src[index.available]).toUpperCase();
    const available = availableText === 'YES' || availableText === 'TRUE' || availableText === '1';
    const reason = str(src[index.reason]).toUpperCase();
    const bookingId = index.bookingId === undefined ? '' : str(src[index.bookingId]);

    if (available && price === null) {
      invalid++;
      continue;
    }

    rows.push({
      date: date,
      roomId: roomId,
      roomName: roomName,
      unitId: unitId,
      unitName: unitName,
      label: roomName + ' / ' + unitName,
      price: price,
      available: available,
      status: available ? String(price) : (reason || 'CLOSED'),
      reason: reason || (available ? 'PRICE_OK' : 'CLOSED'),
      bookingId: reason === 'BOOKED' ? bookingId : ''
    });
  }

  if (invalid) throw new Error('Availability contains sellable rows without required reference prices: ' + invalid);
  if (!rows.length) throw new Error('No canonical booking rows found');

  rows.sort(function(a, b) {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    if (Number(a.roomId) !== Number(b.roomId)) return Number(a.roomId) - Number(b.roomId);
    return Number(a.unitId) - Number(b.unitId);
  });
  return { rows: rows };
}

function computeBookingCoreFingerprint_(rows) {
  return sha256Hex_(JSON.stringify((rows || []).map(function(row) {
    return [row.date, row.roomId, row.roomName, row.unitId, row.unitName, row.label,
      row.price, row.available === true, row.status, row.reason, row.bookingId || ''];
  })));
}

function buildBookingCoreSnapshotPayload_(rows, dataUpdatedAt, sourceRefreshedAt) {
  let minDate = rows[0].date;
  let maxDate = rows[0].date;
  rows.forEach(function(row) {
    if (row.date < minDate) minDate = row.date;
    if (row.date > maxDate) maxDate = row.date;
  });

  return {
    success: true,
    ok: true,
    type: 'booking_core_snapshot',
    schemaVersion: BOOKING_CORE_SCHEMA_VERSION,
    source: 'google_sheet_availability',
    spreadsheetId: SPREADSHEET_ID,
    sheetName: AVAILABILITY_SHEET,
    refreshState: 'READY',
    generatedAt: nowIso_(),
    sourceRefreshedAt: sourceRefreshedAt || null,
    dataUpdatedAt: dataUpdatedAt,
    range: { minDate: minDate, maxDate: maxDate },
    count: rows.length,
    rows: rows
  };
}

function pushBookingCoreSnapshotToVercel_(payload) {
  const props = PropertiesService.getScriptProperties();
  const url = String(props.getProperty(PROP.PUSH_URL) || DEFAULT_PUSH_URL).trim();
  const secret = String(props.getProperty(PROP.PUSH_SECRET) || '').trim();
  if (!secret) return { ok: false, error: 'Missing Script Property ' + PROP.PUSH_SECRET };

  try {
    const response = UrlFetchApp.fetch(url, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(payload),
      muteHttpExceptions: true,
      headers: { Accept: 'application/json', Authorization: 'Bearer ' + secret }
    });
    const status = response.getResponseCode();
    const body = response.getContentText();
    let parsed = null;
    try { parsed = JSON.parse(body); } catch (e) {}
    if (status < 200 || status >= 300 || !parsed || parsed.ok !== true) {
      return { ok: false, error: 'Vercel HTTP ' + status + ': ' + String(body || '').slice(0, 300) };
    }
    return { ok: true, response: parsed };
  } catch (err) {
    return { ok: false, error: errorText_(err) };
  }
}

function snapshotError_(code, error, extra) {
  const out = {
    success: false,
    ok: false,
    type: 'booking_core_snapshot',
    schemaVersion: BOOKING_CORE_SCHEMA_VERSION,
    code: code,
    error: error,
    generatedAt: nowIso_(),
    rows: []
  };
  Object.keys(extra || {}).forEach(function(k) { out[k] = extra[k]; });
  return jsonOutput_(out);
}

function getBookingCoreSnapshot_(params) {
  const props = PropertiesService.getScriptProperties();
  const expectedSecret = String(props.getProperty(PROP.SNAPSHOT_SECRET) || '').trim();
  if (expectedSecret && String((params && params.secret) || '').trim() !== expectedSecret) {
    return snapshotError_('UNAUTHORIZED', 'Unauthorized');
  }

  const startedMs = Date.now();
  // since = dataUpdatedAt που έχει ήδη η Neon. Αν δεν άλλαξε τίποτα, απαντάμε
  // χωρίς γραμμές και χωρίς να διαβάσουμε το φύλλο.
  const since = String((params && params.since) || '').trim();
  const lock = LockService.getScriptLock();

  if (!lock.tryLock(since ? 0 : SNAPSHOT_LOCK_WAIT_MS)) {
    // Τρέχει refresh: ό,τι αλλάξει θα έρθει με push, τα τρέχοντα δεδομένα ισχύουν.
    const running = notModifiedSnapshot_(props, since);
    return running || snapshotError_('SOURCE_BUSY', 'Booking source refresh is currently running');
  }

  try {
    let state = String(props.getProperty(PROP.STATE) || '').trim().toUpperCase();
    const dataUpdatedAt = String(props.getProperty(PROP.DATA_UPDATED_AT) || '').trim();
    const sourceRefreshedAt = String(props.getProperty(PROP.COMPLETED_AT) || '').trim();

    // Self-healing: κρατάμε το lock, άρα δεν τρέχει refresh. Αν η κατάσταση είναι
    // ακόμα UPDATING, το προηγούμενο refresh σκοτώθηκε (π.χ. όριο 6 λεπτών).
    if (state === 'UPDATING') {
      state = 'ERROR';
      props.setProperty(PROP.STATE, state);
      props.setProperty(PROP.ERROR, 'Previous refresh was interrupted (started ' + (props.getProperty(PROP.STARTED_AT) || '?') + ')');
    }

    if (state !== 'READY' || !dataUpdatedAt || isNaN(new Date(dataUpdatedAt).getTime())) {
      const healScheduled = requestSelfHealRefresh_();
      return snapshotError_(
        state === 'ERROR' ? 'SOURCE_REFRESH_ERROR' : 'SOURCE_NOT_READY',
        state === 'ERROR'
          ? String(props.getProperty(PROP.ERROR) || 'Last source refresh failed')
          : 'Booking source has not completed a successful refresh yet',
        {
          refreshState: state || 'UNKNOWN',
          sourceRefreshedAt: sourceRefreshedAt || null,
          dataUpdatedAt: dataUpdatedAt || null,
          selfHealRefreshScheduled: healScheduled
        }
      );
    }

    const unchanged = notModifiedSnapshot_(props, since);
    if (unchanged) return unchanged;

    const payload = buildBookingCoreSnapshotPayload_(buildBookingCoreRowsFromAvailability_().rows, dataUpdatedAt, sourceRefreshedAt);
    payload.durationMs = Date.now() - startedMs;
    return jsonOutput_(payload);
  } catch (err) {
    return snapshotError_('SOURCE_EXCEPTION', errorText_(err));
  } finally {
    lock.releaseLock();
  }
}

// Απάντηση «δεν άλλαξε τίποτα» όταν ο καλών έχει ήδη τα τρέχοντα δεδομένα (null αλλιώς).
function notModifiedSnapshot_(props, since) {
  const dataUpdatedAt = String(props.getProperty(PROP.DATA_UPDATED_AT) || '').trim();
  const sourceRefreshedAt = String(props.getProperty(PROP.COMPLETED_AT) || '').trim();
  if (!since || since !== dataUpdatedAt || !sourceRefreshedAt) return null;
  return jsonOutput_({
    success: true,
    ok: true,
    type: 'booking_core_snapshot',
    schemaVersion: BOOKING_CORE_SCHEMA_VERSION,
    source: 'google_sheet_availability',
    refreshState: 'READY',
    notModified: true,
    generatedAt: nowIso_(),
    sourceRefreshedAt: sourceRefreshedAt,
    dataUpdatedAt: dataUpdatedAt,
    count: 0,
    rows: []
  });
}

// Το παλιό trigger «runRefreshNow» (κάθε 12 ώρες) έμεινε από την προηγούμενη έκδοση και έστελνε
// email «Script function not found: runRefreshNow» (owner, 2026-12-04). Την επόμενη φορά που θα
// τρέξει, στήνει τα σωστά triggers (refreshSystem κάθε 2 ώρες, σβήνει το ίδιο το runRefreshNow)
// και κάνει ένα refresh. Μετά δεν ξανατρέχει ποτέ.
function runRefreshNow() {
  setupTriggers();
  return refreshSystem();
}

// Το πολύ ένα αυτόματο refresh ανά 15 λεπτά από αποτυχημένα snapshots.
function requestSelfHealRefresh_() {
  const cache = CacheService.getScriptCache();
  if (cache.get(CACHE.SELF_HEAL)) return false;
  cache.put(CACHE.SELF_HEAL, '1', 15 * 60);
  return scheduleRefresh_(WEBHOOK_DELAY_MS);
}

function getBookingCoreHealth_() {
  const props = PropertiesService.getScriptProperties().getProperties();
  const state = String(props[PROP.STATE] || '').trim().toUpperCase();
  const completedAt = String(props[PROP.COMPLETED_AT] || '').trim();
  const triggers = ScriptApp.getProjectTriggers().map(function(t) { return t.getHandlerFunction(); });
  const ok = state === 'READY' && !!completedAt;

  return jsonOutput_({
    success: ok,
    ok: ok,
    type: 'booking_core_health',
    schemaVersion: BOOKING_CORE_SCHEMA_VERSION,
    refreshState: state || 'UNKNOWN',
    refreshStartedAt: props[PROP.STARTED_AT] || null,
    lastRefreshCompletedAt: completedAt || null,
    lastRefreshAgeMinutes: completedAt ? Math.round((Date.now() - new Date(completedAt).getTime()) / 60000) : null,
    lastRefreshError: props[PROP.ERROR] || null,
    dataUpdatedAt: props[PROP.DATA_UPDATED_AT] || null,
    lastPushError: props[PROP.PUSH_ERROR] || null,
    pushPending: (props[PROP.OBSERVED_FP] || '') !== (props[PROP.PUSHED_FP] || ''),
    priceLastDate: props[PROP.PRICE_LAST_DATE] || null,
    lastBeds24WebhookAt: props[PROP.WEBHOOK_LAST_AT] || null,
    refreshTriggerInstalled: triggers.indexOf('refreshSystem') !== -1,
    triggers: triggers,
    calendarDaysAhead: CALENDAR_DAYS_AHEAD,
    generatedAt: nowIso_()
  });
}

/******************************************************************
 * ΒΟΗΘΗΤΙΚΑ
 ******************************************************************/

function tryScriptLock_(label, waitMs) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(waitMs)) {
    console.log(label + ' skipped: another script execution is already running.');
    return null;
  }
  return lock;
}

function jsonOutput_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function errorText_(err) {
  return err && err.message ? err.message : String(err);
}

function nowIso_() {
  return new Date().toISOString();
}

function todayNoon_() {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  return d;
}

function addDays_(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function formatDate_(d) {
  return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

function parseIsoDate_(value) {
  const m = String(value || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.getFullYear() === Number(m[1]) && d.getMonth() === Number(m[2]) - 1 && d.getDate() === Number(m[3]) ? d : null;
}

// Date ή κείμενο → yyyy-MM-dd ('' αν δεν είναι ημερομηνία).
function normalizeDate_(value) {
  if (value === null || value === undefined || value === '') return '';
  if (Object.prototype.toString.call(value) === '[object Date]') return isNaN(value.getTime()) ? '' : formatDate_(value);
  const raw = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  if (/^\d{4}\/\d{2}\/\d{2}$/.test(raw)) return raw.replace(/\//g, '-');
  if (!/\d{4}/.test(raw)) return '';
  const parsed = new Date(raw);
  return isNaN(parsed.getTime()) ? '' : formatDate_(parsed);
}

function round2_(n) {
  return Math.round(n * 100) / 100;
}

function sha256Hex_(text) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8)
    .map(function(b) { return ('0' + (b < 0 ? b + 256 : b).toString(16)).slice(-2); })
    .join('');
}

function getOrCreateSheet_(ss, name) {
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

function safeSheetCell_(value, maxLen) {
  maxLen = maxLen || 1000;
  if (value === null || value === undefined) return '';
  let text;
  if (typeof value === 'object') {
    try { text = JSON.stringify(value); } catch (e) { text = String(value); }
  } else {
    text = String(value);
  }
  // Προστασία από spreadsheet formula injection (π.χ. ονόματα επισκεπτών).
  if (/^[=+\-@]/.test(text)) text = "'" + text;
  return text.length > maxLen ? text.substring(0, maxLen) + '... [TRUNCATED]' : text;
}
