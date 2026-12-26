import "server-only";
import nodemailer from "nodemailer";

export type FailedBookNow = {
  reason: string;
  room: number;
  checkin: string;
  checkout: string;
  guests: number;
  children: number;
  breakfast: boolean;
  total: number;
  language: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  arrivalTime: string;
  message: string;
};

const HOUR = 60 * 60_000;
const MAX_PER_HOUR = 10;
// Kept in memory, not in Neon: it must work when the database is what failed, and it costs no writes.
const sent = new Map<string, number>();

/** One email per guest and stay each hour, and never a flood through the Gmail account of the bookings. */
function mayAlert(key: string) {
  const now = Date.now();
  for (const [old, at] of sent) if (now - at > HOUR) sent.delete(old);
  if (sent.has(key) || sent.size >= MAX_PER_HOUR) return false;
  sent.set(key, now);
  return true;
}

const day = (iso: string) => iso.split("-").reverse().join("/");

export function buildFailureEmail(booking: FailedBookNow) {
  const name = `${booking.firstName} ${booking.lastName}`;
  const text = [
    "Ένας επισκέπτης προσπάθησε να κλείσει από το Book now και κάτι χάλασε. Στην οθόνη του είδε ότι δεν ολοκληρώθηκε.",
    "",
    `Όνομα: ${name}`,
    `Τηλέφωνο: ${booking.phone}`,
    `Email: ${booking.email}`,
    `Γλώσσα: ${booking.language.toUpperCase()}`,
    "",
    `Δωμάτιο: ${booking.room}`,
    `Ημερομηνίες: ${day(booking.checkin)} - ${day(booking.checkout)}`,
    `Άτομα: ${booking.guests}${booking.children ? `, μαζί με ${booking.children} ${booking.children === 1 ? "παιδί" : "παιδιά"}` : ""}`,
    `Πρωινό: ${booking.breakfast ? "ναι" : "όχι"}`,
    Number.isFinite(booking.total) && booking.total > 0 ? `Σύνολο που είδε: €${booking.total}` : "",
    booking.arrivalTime ? `Ώρα άφιξης: ${booking.arrivalTime}` : "",
    booking.message ? `Μήνυμα: ${booking.message}` : "",
    "",
    "Πριν τον πάρεις, δες στο Beds24 μήπως ξαναδοκίμασε και η κράτηση υπάρχει ήδη, και ότι το δωμάτιο είναι ακόμα ελεύθερο.",
    "Αν απαντήσεις σε αυτό το email, η απάντηση πάει στον επισκέπτη.",
    "",
    `Τεχνική αιτία: ${booking.reason.slice(0, 300)}`,
  ].filter((line, index, all) => line || all[index - 1]).join("\n");
  return { subject: `ΠΡΟΣΟΧΗ: δεν ολοκληρώθηκε κράτηση - ${name}, ${day(booking.checkin)}, δωμάτιο ${booking.room}`, text };
}

/** Tells the owner about a guest whose Book now attempt broke (2026-12-26). Never throws. */
export async function alertFailedBookNow(booking: FailedBookNow) {
  if (process.env.VERCEL_ENV !== "production") return;
  const key = `${booking.email}|${booking.checkin}|${booking.checkout}`;
  if (!mayAlert(key)) return;
  try {
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    if (!user || !pass) throw new Error("SMTP is not configured");
    const port = Number(process.env.SMTP_PORT || "465");
    const transporter = nodemailer.createTransport({ host: process.env.SMTP_HOST || "smtp.gmail.com", port, secure: port === 465, auth: { user, pass } });
    await transporter.sendMail({
      from: `"Voulamandis House Book now" <${process.env.SMTP_FROM || user}>`,
      // Same inbox as the Beds24 booking notifications.
      to: process.env.BEDS24_NOTIFY_TO || process.env.CONTACT_TO || "chioshotel@gmail.com",
      replyTo: booking.email,
      ...buildFailureEmail(booking),
    });
  } catch (error) {
    sent.delete(key);
    console.error("Book now failure alert was not sent", error);
  }
}
