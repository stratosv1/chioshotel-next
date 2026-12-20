import "server-only";
import nodemailer from "nodemailer";
import { RESERVATIONS_EMAIL } from "@/lib/crm/email-design";

// Seasonal greetings leave from info@chioshotel.gr through Resend. Every other
// email keeps using Gmail (deliverEmail). There is no fallback to Gmail: a
// greeting either leaves from info@ or it fails.

export const DOMAIN_SENDER = "info@chioshotel.gr";
// Resend's free plan allows 100 emails a day; a few are kept for info@ itself.
export const DOMAIN_DAILY_LIMIT = 90;

const apiKey = () => process.env.RESEND_API_KEY?.trim() ?? "";

export const domainEmailReady = () => Boolean(apiKey());

export function assertDomainEmailReady() {
  if (!domainEmailReady()) throw new Error(`Δεν έχει μπει ακόμα το κλειδί του Resend (RESEND_API_KEY) στο Vercel, οπότε δεν στάλθηκε τίποτα από το ${DOMAIN_SENDER}.`);
}

export async function deliverFromDomain(to: string, subject: string, html: string, text: string, headers?: Record<string, string>) {
  assertDomainEmailReady();
  const transporter = nodemailer.createTransport({ host: "smtp.resend.com", port: 465, secure: true, auth: { user: "resend", pass: apiKey() } });
  await transporter.sendMail({ from: `"Voulamandis House" <${DOMAIN_SENDER}>`, to, replyTo: RESERVATIONS_EMAIL, subject, html, text, headers });
}
