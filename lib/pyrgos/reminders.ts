import "server-only";
import { logHistory } from "./ledger";
import { getSql } from "./store";

// Reminders on a booking (owner, 2026-12-04): free text with an optional date, added from the
// booking panel («🔔 Υπενθύμιση»). A booking with an open reminder shows a 🔔 on its plan bar.
// Internal only: nothing goes to Beds24 or to the guest.

export type Reminder = { id: number; text: string; due: string | null; done: boolean; overdue: boolean; createdAt: string };

let ready = false;

async function ensureRemindersTable() {
  if (ready) return;
  const sql = getSql();
  const rows = (await sql`select to_regclass('public.pyrgos_booking_reminders') as t`) as { t: string | null }[];
  if (!rows[0]?.t) {
    await sql`create table if not exists public.pyrgos_booking_reminders (
      id bigserial primary key,
      booking_id text not null,
      text text not null,
      due date,
      done_at timestamptz,
      created_at timestamptz not null default now()
    )`;
    await sql`create index if not exists pyrgos_booking_reminders_booking on public.pyrgos_booking_reminders (booking_id)`;
  }
  ready = true;
}

const athensToday = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Athens" }).format(new Date());

/** Reminders per booking: open ones first (by date), then the last done ones. */
export async function getReminders(ids: string[]) {
  await ensureRemindersTable();
  const map = new Map<string, Reminder[]>();
  if (!ids.length) return map;
  const rows = (await getSql()`
    select id, booking_id, text, to_char(due, 'YYYY-MM-DD') as due, done_at, to_char(created_at at time zone 'Europe/Athens', 'YYYY-MM-DD') as created
    from public.pyrgos_booking_reminders
    where booking_id = any(${ids}::text[]) and (done_at is null or done_at > now() - interval '30 days')
    order by (done_at is not null), due nulls last, id
  `) as any[];
  const today = athensToday();
  for (const row of rows) {
    const id = String(row.booking_id);
    const list = map.get(id) ?? [];
    list.push({
      id: Number(row.id),
      text: String(row.text),
      due: row.due ?? null,
      done: row.done_at !== null,
      overdue: row.done_at === null && row.due !== null && row.due <= today,
      createdAt: row.created,
    });
    map.set(id, list);
  }
  return map;
}

export async function addReminder(bookingId: string, text: string, due: string | null) {
  await ensureRemindersTable();
  await getSql()`insert into public.pyrgos_booking_reminders (booking_id, text, due) values (${bookingId}, ${text}, ${due}::date)`;
  await logHistory(bookingId, "Υπενθύμιση", `${text}${due ? ` · ${due}` : ""}`, "ok");
}

export async function setReminderDone(reminderId: number, done: boolean) {
  await ensureRemindersTable();
  const rows = (await getSql()`
    update public.pyrgos_booking_reminders set done_at = ${done ? new Date().toISOString() : null}::timestamptz
    where id = ${reminderId} returning booking_id, text
  `) as any[];
  if (!rows.length) return null;
  await logHistory(String(rows[0].booking_id), done ? "Υπενθύμιση έγινε" : "Υπενθύμιση ξανά ανοιχτή", String(rows[0].text), "ok");
  return String(rows[0].booking_id);
}

export async function deleteReminder(reminderId: number) {
  await ensureRemindersTable();
  const rows = (await getSql()`delete from public.pyrgos_booking_reminders where id = ${reminderId} returning booking_id, text`) as any[];
  if (!rows.length) return null;
  await logHistory(String(rows[0].booking_id), "Υπενθύμιση διαγράφηκε", String(rows[0].text), "ok");
  return String(rows[0].booking_id);
}

export type ReminderListItem = {
  reminderId: number;
  bookingId: string;
  text: string;
  due: string | null;
  /** Date has come (today or earlier). */
  overdue: boolean;
  name: string;
  room: number | null;
  checkin: string;
  checkout: string;
};

/** Every open reminder on a live booking, for «Σήμερα» (owner, 2026-12-04): due ones first. */
export async function listOpenReminders(): Promise<ReminderListItem[]> {
  await ensureRemindersTable();
  const rows = (await getSql()`
    select r.id, r.booking_id, r.text, to_char(r.due, 'YYYY-MM-DD') as due, p.first_name, p.last_name, p.room_number,
      to_char(p.checkin, 'YYYY-MM-DD') as checkin, to_char(p.checkout, 'YYYY-MM-DD') as checkout
    from public.pyrgos_booking_reminders r
    join public.pyrgos_bookings p on p.booking_id = r.booking_id
    where r.done_at is null and p.status in ('confirmed', 'new', 'request')
    order by r.due nulls last, p.checkin, r.id
    limit 60
  `) as any[];
  const today = athensToday();
  return rows.map((row) => ({
    reminderId: Number(row.id),
    bookingId: String(row.booking_id),
    text: String(row.text),
    due: row.due ?? null,
    overdue: row.due !== null && row.due <= today,
    name: `${row.first_name ?? ""} ${row.last_name ?? ""}`.trim() || "Χωρίς όνομα",
    room: row.room_number === null ? null : Number(row.room_number),
    checkin: row.checkin,
    checkout: row.checkout,
  }));
}
