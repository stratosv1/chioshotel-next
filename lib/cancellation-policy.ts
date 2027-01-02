import { daysBetweenIsoDates, parseStrictIsoDate } from "@/lib/ai-assistant/room-finder-date";

/**
 * Cancellation of direct bookings (owner, 2027-01-02): free up to 60 days before arrival, then 100% of
 * the booking is charged. The same for every guest. The last free day counts in full, Greek time.
 * The booking terms page and db/seeds/property-knowledge.json say the same: change them together.
 */
export const FREE_CANCELLATION_DAYS = 60;

export type CancellationLocale = "en" | "el" | "fr" | "de" | "it" | "es" | "tr" | "pl";

/** Last day (YYYY-MM-DD) the guest can cancel for free; "" when check-in is not a real date. */
export function freeCancellationDeadline(checkin: string) {
  const date = parseStrictIsoDate(checkin);
  if (!date) return "";
  date.setUTCDate(date.getUTCDate() - FREE_CANCELLATION_DAYS);
  return date.toISOString().slice(0, 10);
}

/** `today` is today's date in Greece (YYYY-MM-DD). */
export function canCancelFree(checkin: string, today: string) {
  return daysBetweenIsoDates(today, checkin) >= FREE_CANCELLATION_DAYS;
}

type Copy = {
  title: string;
  /** The rule on its own, when the arrival date is not known. */
  rule: string;
  free: (deadline: string) => string;
  after: string;
  none: string;
  agreeFree: (deadline: string) => string;
  agreeNone: string;
  forArrival: (arrival: string) => string;
  askDate: string;
};

const INTL: Record<CancellationLocale, string> = { en: "en-GB", el: "el-GR", fr: "fr-FR", de: "de-DE", it: "it-IT", es: "es-ES", tr: "tr-TR", pl: "pl-PL" };

const COPY: Record<CancellationLocale, Copy> = {
  el: {
    title: "Πολιτική ακύρωσης",
    rule: `Μπορείτε να ακυρώσετε δωρεάν έως και ${FREE_CANCELLATION_DAYS} ημέρες πριν από την ημέρα άφιξης. Μετά χρεώνεται το 100% της κράτησης. Αν κάνετε κράτηση λιγότερο από ${FREE_CANCELLATION_DAYS} ημέρες πριν από την άφιξη, δεν υπάρχει δωρεάν ακύρωση.`,
    free: (d) => `Δωρεάν ακύρωση έως και ${d} (ώρα Ελλάδας).`,
    after: "Μετά χρεώνεται το 100% της κράτησης.",
    none: `Δεν υπάρχει δωρεάν ακύρωση, γιατί η άφιξη είναι σε λιγότερες από ${FREE_CANCELLATION_DAYS} ημέρες. Αν ακυρώσετε, χρεώνεται το 100% της κράτησης.`,
    agreeFree: (d) => `Αποδέχομαι την πολιτική ακύρωσης: δωρεάν έως και ${d}, μετά χρέωση 100%.`,
    agreeNone: "Αποδέχομαι ότι δεν υπάρχει δωρεάν ακύρωση και ότι, αν ακυρώσω, χρεώνεται το 100% της κράτησης.",
    forArrival: (d) => `Για άφιξη ${d}:`,
    askDate: "Πείτε μου ημερομηνία άφιξης και σας λέω ακριβώς μέχρι πότε ακυρώνετε δωρεάν.",
  },
  en: {
    title: "Cancellation policy",
    rule: `You can cancel free of charge up to and including ${FREE_CANCELLATION_DAYS} days before your arrival date. After that, we charge 100% of the booking. If you book less than ${FREE_CANCELLATION_DAYS} days before arrival, there is no free cancellation.`,
    free: (d) => `Free cancellation up to and including ${d} (Greek time).`,
    after: "After that, we charge 100% of the booking.",
    none: `There is no free cancellation, because arrival is less than ${FREE_CANCELLATION_DAYS} days away. If you cancel, we charge 100% of the booking.`,
    agreeFree: (d) => `I accept the cancellation policy: free up to and including ${d}, then a 100% charge.`,
    agreeNone: "I accept that there is no free cancellation and that, if I cancel, 100% of the booking is charged.",
    forArrival: (d) => `For arrival on ${d}:`,
    askDate: "Tell me your arrival date and I’ll tell you exactly until when you can cancel for free.",
  },
  fr: {
    title: "Conditions d’annulation",
    rule: `Vous pouvez annuler gratuitement jusqu’à ${FREE_CANCELLATION_DAYS} jours inclus avant la date d’arrivée. Ensuite, 100 % de la réservation est facturé. Si vous réservez moins de ${FREE_CANCELLATION_DAYS} jours avant l’arrivée, il n’y a pas d’annulation gratuite.`,
    free: (d) => `Annulation gratuite jusqu’au ${d} inclus (heure grecque).`,
    after: "Ensuite, 100 % de la réservation est facturé.",
    none: `Il n’y a pas d’annulation gratuite, car l’arrivée est dans moins de ${FREE_CANCELLATION_DAYS} jours. Si vous annulez, 100 % de la réservation est facturé.`,
    agreeFree: (d) => `J’accepte les conditions d’annulation : gratuite jusqu’au ${d} inclus, puis 100 % facturé.`,
    agreeNone: "J’accepte qu’il n’y ait pas d’annulation gratuite et que, si j’annule, 100 % de la réservation soit facturé.",
    forArrival: (d) => `Pour une arrivée le ${d} :`,
    askDate: "Indiquez-moi votre date d’arrivée et je vous dirai exactement jusqu’à quand l’annulation est gratuite.",
  },
  de: {
    title: "Stornobedingungen",
    rule: `Sie können bis einschließlich ${FREE_CANCELLATION_DAYS} Tage vor dem Anreisetag kostenlos stornieren. Danach werden 100 % der Buchung berechnet. Bei Buchung weniger als ${FREE_CANCELLATION_DAYS} Tage vor der Anreise gibt es keine kostenlose Stornierung.`,
    free: (d) => `Kostenlose Stornierung bis einschließlich ${d} (griechische Zeit).`,
    after: "Danach werden 100 % der Buchung berechnet.",
    none: `Es gibt keine kostenlose Stornierung, da die Anreise in weniger als ${FREE_CANCELLATION_DAYS} Tagen ist. Bei Stornierung werden 100 % der Buchung berechnet.`,
    agreeFree: (d) => `Ich akzeptiere die Stornobedingungen: kostenlos bis einschließlich ${d}, danach 100 % Gebühr.`,
    agreeNone: "Ich akzeptiere, dass es keine kostenlose Stornierung gibt und bei Stornierung 100 % der Buchung berechnet werden.",
    forArrival: (d) => `Bei Anreise am ${d}:`,
    askDate: "Nennen Sie mir Ihr Anreisedatum, und ich sage Ihnen genau, bis wann Sie kostenlos stornieren können.",
  },
  it: {
    title: "Condizioni di cancellazione",
    rule: `Potete cancellare gratuitamente fino a ${FREE_CANCELLATION_DAYS} giorni inclusi prima della data di arrivo. Dopo viene addebitato il 100% della prenotazione. Se prenotate meno di ${FREE_CANCELLATION_DAYS} giorni prima dell’arrivo, non c’è cancellazione gratuita.`,
    free: (d) => `Cancellazione gratuita fino al giorno ${d} incluso (ora greca).`,
    after: "Dopo viene addebitato il 100% della prenotazione.",
    none: `Non c’è cancellazione gratuita, perché mancano meno di ${FREE_CANCELLATION_DAYS} giorni all’arrivo. In caso di cancellazione viene addebitato il 100% della prenotazione.`,
    agreeFree: (d) => `Accetto le condizioni di cancellazione: gratuita fino al giorno ${d} incluso, poi addebito del 100%.`,
    agreeNone: "Accetto che non ci sia cancellazione gratuita e che, se cancello, venga addebitato il 100% della prenotazione.",
    forArrival: (d) => `Per l’arrivo il giorno ${d}:`,
    askDate: "Ditemi la data di arrivo e vi dirò esattamente fino a quando potete cancellare gratuitamente.",
  },
  es: {
    title: "Política de cancelación",
    rule: `Pueden cancelar gratis hasta ${FREE_CANCELLATION_DAYS} días antes de la fecha de llegada, inclusive. Después se cobra el 100 % de la reserva. Si reservan con menos de ${FREE_CANCELLATION_DAYS} días de antelación, no hay cancelación gratuita.`,
    free: (d) => `Cancelación gratuita hasta el ${d} inclusive (hora de Grecia).`,
    after: "Después se cobra el 100 % de la reserva.",
    none: `No hay cancelación gratuita, porque faltan menos de ${FREE_CANCELLATION_DAYS} días para la llegada. En caso de cancelación se cobra el 100 % de la reserva.`,
    agreeFree: (d) => `Acepto la política de cancelación: gratuita hasta el ${d} inclusive, después se cobra el 100 %.`,
    agreeNone: "Acepto que no hay cancelación gratuita y que, si cancelo, se cobra el 100 % de la reserva.",
    forArrival: (d) => `Para la llegada el ${d}:`,
    askDate: "Díganme la fecha de llegada y les diré exactamente hasta cuándo pueden cancelar gratis.",
  },
  tr: {
    title: "İptal koşulları",
    rule: `Varış tarihinden ${FREE_CANCELLATION_DAYS} gün öncesine kadar (${FREE_CANCELLATION_DAYS}. gün dahil) ücretsiz iptal edebilirsiniz. Sonrasında rezervasyonun %100’ü tahsil edilir. Varışa ${FREE_CANCELLATION_DAYS} günden az kala yapılan rezervasyonlarda ücretsiz iptal yoktur.`,
    free: (d) => `Ücretsiz iptal için son gün: ${d} (bu gün dahil, Yunanistan saati).`,
    after: "Sonrasında rezervasyonun %100’ü tahsil edilir.",
    none: `Varışa ${FREE_CANCELLATION_DAYS} günden az kaldığı için ücretsiz iptal yoktur. İptal ederseniz rezervasyonun %100’ü tahsil edilir.`,
    agreeFree: (d) => `İptal koşullarını kabul ediyorum: ücretsiz iptal için son gün ${d}, sonrasında %100 ücret.`,
    agreeNone: "Ücretsiz iptal olmadığını ve iptal edersem rezervasyonun %100’ünün tahsil edileceğini kabul ediyorum.",
    forArrival: (d) => `Varış tarihi ${d} için:`,
    askDate: "Varış tarihinizi yazın, ücretsiz iptal için son günü tam olarak söyleyeyim.",
  },
  pl: {
    title: "Zasady anulowania",
    rule: `Rezerwację można bezpłatnie anulować najpóźniej ${FREE_CANCELLATION_DAYS} dni przed dniem przyjazdu (włącznie). Później pobieramy 100% wartości rezerwacji. Przy rezerwacji na mniej niż ${FREE_CANCELLATION_DAYS} dni przed przyjazdem nie ma bezpłatnego anulowania.`,
    free: (d) => `Bezpłatne anulowanie do ${d} włącznie (czas grecki).`,
    after: "Później pobieramy 100% wartości rezerwacji.",
    none: `Nie ma bezpłatnego anulowania, ponieważ do przyjazdu zostało mniej niż ${FREE_CANCELLATION_DAYS} dni. W razie anulowania pobieramy 100% wartości rezerwacji.`,
    agreeFree: (d) => `Akceptuję zasady anulowania: bezpłatnie do ${d} włącznie, później opłata 100%.`,
    agreeNone: "Akceptuję, że nie ma bezpłatnego anulowania i że w razie anulowania pobierane jest 100% wartości rezerwacji.",
    forArrival: (d) => `Przyjazd ${d}:`,
    askDate: "Podaj datę przyjazdu, a powiem dokładnie, do kiedy można bezpłatnie anulować.",
  },
};

/** With the year: the deadline can fall in the year before the stay. */
function longDate(iso: string, locale: CancellationLocale) {
  const text = new Intl.DateTimeFormat(INTL[locale], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));
  return locale === "fr" ? text.replace(/^1 /, "1er ") : text;
}

/** The policy for one stay; null when check-in is not a real date. */
export function cancellationForStay(locale: CancellationLocale, checkin: string, today: string) {
  const deadline = freeCancellationDeadline(checkin);
  if (!deadline) return null;
  const copy = COPY[locale];
  const free = canCancelFree(checkin, today);
  const date = longDate(deadline, locale);
  return {
    free,
    deadline,
    title: copy.title,
    text: free ? `${copy.free(date)} ${copy.after}` : copy.none,
    agree: free ? copy.agreeFree(date) : copy.agreeNone,
  };
}

/** The rule on its own, for when several arrival dates are on screen. */
export function cancellationRule(locale: CancellationLocale) {
  return { title: COPY[locale].title, text: COPY[locale].rule };
}

/** Chat answer to a cancellation question: the exact date when arrival is known, otherwise the rule. */
export function cancellationAnswer(locale: CancellationLocale, checkin: string, today: string) {
  const copy = COPY[locale];
  const stay = cancellationForStay(locale, checkin, today);
  return stay ? `${copy.forArrival(longDate(checkin, locale))} ${stay.text}` : `${copy.rule} ${copy.askDate}`;
}
