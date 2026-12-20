import { button, emailShell, esc, htmlToText, paragraph as p, SITE_URL, type EmailLanguage } from "@/lib/crm/email-design";

// Seasonal greetings sent by hand from /staff/crm to past guests. No Node or
// DB imports: the staff panel renders previews in the browser.

export const GREETING_TYPES = ["christmas", "easter"] as const;
export type GreetingType = (typeof GREETING_TYPES)[number];

export const GREETING_LABELS: Record<GreetingType, string> = {
  christmas: "Χριστούγεννα & Νέος χρόνος",
  easter: "Πάσχα",
};

export type GreetingContext = { firstName: string; lastName: string; year: number; unsubscribeUrl: string };

const SITE_HOME: Record<EmailLanguage, string> = { el: `${SITE_URL}/el/`, en: `${SITE_URL}/`, tr: `${SITE_URL}/tr/` };

// Seasonal photo; a type without one uses the standard email photo.
const HERO_IMAGES: Partial<Record<GreetingType, string>> = {
  christmas: `${SITE_URL}/images/voulamandis-house-christmas-tree-email.jpg`,
};

const UNSUBSCRIBE: Record<EmailLanguage, { text: string; link: string }> = {
  el: { text: "Δεν θέλετε να λαμβάνετε τέτοια μηνύματα;", link: "Διαγραφή (unsubscribe)" },
  en: { text: "Prefer not to receive messages like this?", link: "Unsubscribe" },
  tr: { text: "Bu tür mesajlar almak istemiyor musunuz?", link: "Abonelikten çık" },
};

type Entry = { subject: string; eyebrow: string; heading: string; preheader: string; body: string };

function entries(language: EmailLanguage, ctx: GreetingContext): Record<GreetingType, Entry> {
  const full = esc(`${ctx.firstName} ${ctx.lastName}`.trim());
  const next = ctx.year + 1;
  const home = SITE_HOME[language];
  const greet = (salutation: string) => (full ? p(`${salutation} ${full},`) : "");

  const content: Record<GreetingType, Record<EmailLanguage, Entry>> = {
    christmas: {
      el: {
        subject: "Χρόνια πολλά από τον Κάμπο 🍊",
        eyebrow: `Χριστούγεννα ${ctx.year}`,
        heading: "Καλά Χριστούγεννα και καλή χρονιά!",
        preheader: "Λίγη μυρωδιά από τα μανταρίνια μας, μαζί με τις ευχές μας.",
        body: p("Στον Κάμπο είναι η εποχή των μανταρινιών και ο κήπος μας μοσχοβολάει. Είπαμε να σας στείλουμε λίγη από αυτή τη μυρωδιά, μαζί με τις ευχές μας.")
          + p("Καλά Χριστούγεννα και καλή χρονιά, με υγεία και όμορφες στιγμές με τους δικούς σας ανθρώπους.")
          + p("Θα χαρούμε πολύ να σας ξαναδούμε.")
          + button(home, "Voulamandis House"),
      },
      en: {
        subject: "Season's greetings from our garden in Chios 🍊",
        eyebrow: `Christmas ${ctx.year}`,
        heading: "Merry Christmas and a happy New Year!",
        preheader: "A little of our mandarin season, along with our warmest wishes.",
        body: p("It's mandarin season in Kambos and the whole garden smells of citrus. We wanted to send you a little of it, along with our warmest wishes.")
          + p("Merry Christmas and a happy New Year, with good health and time with the people you love.")
          + p("We would be delighted to see you again.")
          + button(home, "Voulamandis House"),
      },
      tr: {
        subject: "Sakız Adası'ndan mutlu yıllar 🍊",
        eyebrow: `Yeni yıl ${next}`,
        heading: "Mutlu yıllar!",
        preheader: "Mandalina bahçemizden sıcak yeni yıl dilekleri.",
        body: p("Kambos'ta mandalina mevsimi, bahçemiz mis gibi kokuyor. Size bu kokudan biraz göndermek ve yeni yılınızı kutlamak istedik.")
          + p("Yeni yılın size ve sevdiklerinize sağlık, huzur ve mutluluk getirmesini dileriz.")
          + p("Sizi yeniden görmekten çok mutlu oluruz.")
          + button(home, "Voulamandis House"),
      },
    },
    easter: {
      el: {
        subject: "Καλό Πάσχα από τη Χίο 🌿",
        eyebrow: `Πάσχα ${ctx.year}`,
        heading: "Καλό Πάσχα και Καλή Ανάσταση!",
        preheader: "Ανοιξιάτικες ευχές από όλους μας στο Voulamandis House.",
        body: greet("Αγαπητέ/ή")
          + p("Ο Κάμπος έχει ανθίσει και το άρωμα από τα άνθη των εσπεριδοειδών γεμίζει τον αέρα. Είναι η πιο όμορφη εποχή στη Χίο και σας σκεφτόμαστε με χαρά.")
          + p("Σας ευχόμαστε Καλή Ανάσταση, υγεία και ένα όμορφο καλοκαίρι. Θα χαρούμε πολύ να σας ξαναδούμε κοντά μας.")
          + button(home, "Voulamandis House"),
      },
      en: {
        subject: "Happy Easter from Chios 🌿",
        eyebrow: `Easter ${ctx.year}`,
        heading: "Happy Easter!",
        preheader: "Spring wishes from all of us at Voulamandis House.",
        body: greet("Dear")
          + p("Kambos is in bloom and the scent of citrus blossom fills the air. It is the most beautiful time of year on Chios, and we are thinking of you.")
          + p("We wish you a joyful Easter, good health and a lovely summer ahead. It would be a pleasure to welcome you back.")
          + button(home, "Voulamandis House"),
      },
      tr: {
        subject: "İyi Paskalyalar! Sakız Adası'ndan bahar selamları 🌿",
        eyebrow: `Paskalya ${ctx.year}`,
        heading: "İyi Paskalyalar, güzel bir bahar dileriz!",
        preheader: "Voulamandis House'taki hepimizden bahar dilekleri.",
        body: greet("Sevgili")
          + p("Kambos çiçek açtı ve narenciye çiçeklerinin kokusu her yeri sardı. Sakız Adası'nın en güzel mevsiminde sizi sevgiyle anıyoruz.")
          + p("Size sağlık, huzur ve güzel bir yaz diliyoruz. Sizi yeniden ağırlamaktan mutluluk duyarız.")
          + button(home, "Voulamandis House"),
      },
    },
  };
  return { christmas: content.christmas[language], easter: content.easter[language] };
}

export function buildGreetingEmail(type: GreetingType, language: EmailLanguage, ctx: GreetingContext) {
  const entry = entries(language, ctx)[type];
  const unsubscribe = UNSUBSCRIBE[language];
  const footerNote = `${esc(unsubscribe.text)} <a href="${esc(ctx.unsubscribeUrl)}" style="color:#7c8682;text-decoration:underline">${esc(unsubscribe.link)}</a>`;
  const html = emailShell({ language, preheader: entry.preheader, eyebrow: entry.eyebrow, heading: entry.heading, body: entry.body, heroImage: HERO_IMAGES[type], footerNote });
  return { subject: entry.subject, html, text: htmlToText(html) };
}
