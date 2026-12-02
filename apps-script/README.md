# Apps Script — Voulamandis Wizard API

Ο κώδικας του Google Apps Script (Beds24 → Booking Core → Neon) ζει εδώ, στο `src/`.
Το workflow `.github/workflows/apps-script.yml` τον συγχρονίζει με το script.google.com.

- **pull** (χειροκίνητα, Actions → Apps Script sync → Run workflow → `pull`):
  φέρνει τον τρέχοντα κώδικα από το script.google.com και τον κάνει commit στο main.
- **push** (αυτόματα σε κάθε αλλαγή του `apps-script/src/**` στο main, ή χειροκίνητα):
  ανεβάζει το `src/` στο script.google.com.

Κανόνας: αλλαγές μόνο από εδώ. Αν αλλάξει κάτι απευθείας στον editor της Google,
τρέξε πρώτα `pull`, αλλιώς το επόμενο push θα το σβήσει.

Secrets (Settings → Secrets and variables → Actions):
- `APPS_SCRIPT_ID` — Script ID (Apps Script → Project Settings ⚙️).
- `CLASPRC_JSON` — όλο το περιεχόμενο του `~/.clasprc.json` μετά από `npx @google/clasp@2 login`
  (με τον λογαριασμό Google που έχει το script).
- `APPS_SCRIPT_DEPLOYMENT_ID` (προαιρετικό) — το Deployment ID του web app (`AKfycb…`). Αν υπάρχει,
  κάθε push φτιάχνει νέα έκδοση και την περνά στο web app, χωρίς χειροκίνητο Deploy.

## Τι κάνει το script (μόνο ό,τι χρειάζεται το site)

- `refreshSystem`: τιμές + κρατήσεις από το Beds24 → φύλλο `Availability` → push στη Neon
  (`/api/booking-core/sync/`). Φύλλο και push μόνο όταν άλλαξε κάτι.
  Τρέχει ~1 λεπτό μετά από κάθε αλλαγή στο Beds24 (webhook) και κάθε 2 ώρες ως δίχτυ ασφαλείας.
- `GET ?action=booking_core_snapshot`: pull fallback για το site (`since=` → `notModified`).
- `GET ?action=booking_core_health`: κατάσταση (πρέπει `ok: true`).
- `POST action=SYNC_ROOM`: webhook του Beds24 (`?key=`).

Το φύλλο `Availability` δεν έχει στοιχεία επισκεπτών, μόνο `bookingId`.
Τα παλιά endpoints (deals, last-minute, turkish, housekeeping, occupancy_*, bookings)
και τα φύλλα τους αφαιρέθηκαν· το site διαβάζει πλέον τα πάντα από τη Neon.

## Έλεγχος

    node apps-script/test/test.js

Ψεύτικες υπηρεσίες Google, χωρίς δίκτυο. Το workflow τα τρέχει πριν από κάθε upload:
αν αποτύχουν, δεν ανεβαίνει τίποτα στο Google.

## Μία φορά, στον editor (μόνο αν χρειαστεί)

- `setupTriggers()`: σβήνει παλιά/διπλά triggers και φτιάχνει `refreshSystem` κάθε 2 ώρες.
- `deleteLegacySheets()`: σβήνει τα παλιά φύλλα που δεν ενημερώνονται πια
  (occupancy_calendar, rate_cache, mapping, debug_*, hk_*).

Προαιρετικό Script Property: `BOOKING_CORE_SNAPSHOT_SECRET` — αν οριστεί, το
`booking_core_snapshot` θέλει `?secret=` (ίδια τιμή με το `OCCUPANCY_SCRIPT_SECRET` στο Vercel).
