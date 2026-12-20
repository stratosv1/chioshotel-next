import "server-only";
import { athensDate, BULK_LANGUAGES, getBulkStatus, greetingsSentLastDay, sendBulkBatch, unsubscribeUrl, type BulkChannel, type BulkStatus } from "@/lib/crm/bulk-email";
import { assertDomainEmailReady, deliverFromDomain, DOMAIN_DAILY_LIMIT, DOMAIN_SENDER, domainEmailReady } from "@/lib/crm/domain-email";
import { buildGreetingEmail, type GreetingType } from "@/lib/crm/greeting-templates";
import { SITE_URL, type EmailLanguage } from "@/lib/crm/email-design";
import { normalizeEmail } from "@/lib/crm/store";

/** A January send still belongs to the Christmas just gone. */
export function greetingYear(type: GreetingType) {
  const [year, month] = athensDate().split("-").map(Number);
  return type === "christmas" && month === 1 ? year - 1 : year;
}

const CHANNEL: BulkChannel = { deliver: deliverFromDomain, dailyLimit: DOMAIN_DAILY_LIMIT, countSent: greetingsSentLastDay };
// The Turkish Christmas email is a New Year wish, so it can leave last.
const LANGUAGE_ORDER: EmailLanguage[] = ["el", "en", "tr"];

const keyPrefix = (type: GreetingType, year: number) => `greeting:${type}:${year}:`;

export type GreetingStatus = BulkStatus & { type: GreetingType; year: number; sender: string; senderReady: boolean };

export async function getGreetingStatus(type: GreetingType): Promise<GreetingStatus> {
  const year = greetingYear(type);
  return { ...(await getBulkStatus(keyPrefix(type, year), BULK_LANGUAGES, CHANNEL)), type, year, sender: DOMAIN_SENDER, senderReady: domainEmailReady() };
}

export async function sendGreetingBatch(type: GreetingType, languages: EmailLanguage[], retryFailed: boolean) {
  // Checked first, so a missing key never marks guests as failed.
  assertDomainEmailReady();
  const year = greetingYear(type);
  return sendBulkBatch({
    channel: CHANNEL,
    languageOrder: LANGUAGE_ORDER,
    prefix: keyPrefix(type, year),
    emailType: `greeting_${type}`,
    languages,
    retryFailed,
    build: (recipient, unsubscribe) => buildGreetingEmail(type, recipient.language, { ...recipient, year, unsubscribeUrl: unsubscribe }),
  });
}

const SAMPLE = { firstName: "Maria", lastName: "Papadopoulou" };

export function renderGreetingPreview(type: GreetingType, language: EmailLanguage) {
  return buildGreetingEmail(type, language, { ...SAMPLE, year: greetingYear(type), unsubscribeUrl: `${SITE_URL}/` });
}

export async function sendGreetingTest(type: GreetingType, language: EmailLanguage, to: string) {
  const email = buildGreetingEmail(type, language, { ...SAMPLE, year: greetingYear(type), unsubscribeUrl: unsubscribeUrl(normalizeEmail(to), language) });
  await deliverFromDomain(to, `[ΔΟΚΙΜΗ] ${email.subject}`, email.html, email.text);
}
