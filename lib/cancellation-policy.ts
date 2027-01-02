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
  /** Why: the direct booking discount (owner, 2027-01-02). Never say the stay is paid in full at booking. */
  why: string;
  /** The rule on its own, when the arrival date is not known. */
  rule: string;
  free: (deadline: string) => string;
  after: string;
  none: string;
  agreeFree: (deadline: string) => string;
  agreeNone: string;
  /** Book now only: nobody is charged at booking (owner, 2027-01-02). */
  noChargeNow: string;
  forArrival: (arrival: string) => string;
  askDate: string;
};

const INTL: Record<CancellationLocale, string> = { en: "en-GB", el: "el-GR", fr: "fr-FR", de: "de-DE", it: "it-IT", es: "es-ES", tr: "tr-TR", pl: "pl-PL" };

const COPY: Record<CancellationLocale, Copy> = {
  el: {
    title: "Αν αλλάξουν τα σχέδιά σας",
    why: "Οι όροι αυτοί συνοδεύουν την ειδική εκπτωτική τιμή που έχετε με την απευθείας κράτηση.",
    rule: `Μπορείτε να ακυρώσετε δωρεάν έως και ${FREE_CANCELLATION_DAYS} ημέρες πριν από την ημέρα άφιξης. Μετά χρεώνεται το 100% της κράτησης. Αν κάνετε κράτηση λιγότερο από ${FREE_CANCELLATION_DAYS} ημέρες πριν από την άφιξη, δεν υπάρχει δωρεάν ακύρωση.`,
    free: (d) => `Μπορείτε να ακυρώσετε δωρεάν έως και ${d} (ώρα Ελλάδας).`,
    after: "Μετά από αυτή την ημερομηνία, η ακύρωση χρεώνεται με το 100% της κράτησης.",
    none: `Η άφιξή σας είναι σε λιγότερες από ${FREE_CANCELLATION_DAYS} ημέρες, οπότε η δωρεάν ακύρωση δεν είναι πια διαθέσιμη. Σε περίπτωση ακύρωσης χρεώνεται το 100% της κράτησης.`,
    agreeFree: (d) => `Διάβασα και αποδέχομαι τους όρους της ειδικής εκπτωτικής τιμής (δωρεάν ακύρωση έως και ${d}, μετά χρέωση 100%).`,
    agreeNone: "Διάβασα και αποδέχομαι τους όρους της ειδικής εκπτωτικής τιμής (χωρίς δωρεάν ακύρωση, χρέωση 100% αν ακυρώσω).",
    forArrival: (d) => `Για άφιξη ${d}:`,
    askDate: "Πείτε μου ημερομηνία άφιξης και σας λέω ακριβώς μέχρι πότε ακυρώνετε δωρεάν.",
    noChargeNow: "Τώρα δεν σας χρεώνουμε τίποτα.",
  },
  en: {
    title: "If your plans change",
    why: "These terms come with the special discounted rate you get by booking direct.",
    rule: `You can cancel free of charge up to and including ${FREE_CANCELLATION_DAYS} days before your arrival date. After that, we charge 100% of the booking. If you book less than ${FREE_CANCELLATION_DAYS} days before arrival, there is no free cancellation.`,
    free: (d) => `You can cancel free of charge up to and including ${d} (Greek time).`,
    after: "After that date, a cancellation is charged at 100% of the booking.",
    none: `Your arrival is less than ${FREE_CANCELLATION_DAYS} days away, so free cancellation is no longer available. If you cancel, 100% of the booking is charged.`,
    agreeFree: (d) => `I have read and accept the terms of the special discounted rate (free cancellation up to and including ${d}, then a 100% charge).`,
    agreeNone: "I have read and accept the terms of the special discounted rate (no free cancellation, 100% charge if I cancel).",
    forArrival: (d) => `For arrival on ${d}:`,
    askDate: "Tell me your arrival date and I’ll tell you exactly until when you can cancel for free.",
    noChargeNow: "We do not charge you anything now.",
  },
  fr: {
    title: "Si vos projets changent",
    why: "Ces conditions accompagnent le tarif spécial réduit dont vous bénéficiez en réservant en direct.",
    rule: `Vous pouvez annuler gratuitement jusqu’à ${FREE_CANCELLATION_DAYS} jours inclus avant la date d’arrivée. Ensuite, 100 % de la réservation est facturé. Si vous réservez moins de ${FREE_CANCELLATION_DAYS} jours avant l’arrivée, il n’y a pas d’annulation gratuite.`,
    free: (d) => `Vous pouvez annuler gratuitement jusqu’au ${d} inclus (heure grecque).`,
    after: "Après cette date, l’annulation est facturée à 100 % de la réservation.",
    none: `Votre arrivée est dans moins de ${FREE_CANCELLATION_DAYS} jours : l’annulation gratuite n’est donc plus disponible. En cas d’annulation, 100 % de la réservation est facturé.`,
    agreeFree: (d) => `J’ai lu et j’accepte les conditions du tarif spécial réduit (annulation gratuite jusqu’au ${d} inclus, puis 100 % facturé).`,
    agreeNone: "J’ai lu et j’accepte les conditions du tarif spécial réduit (pas d’annulation gratuite, 100 % facturé si j’annule).",
    forArrival: (d) => `Pour une arrivée le ${d} :`,
    askDate: "Indiquez-moi votre date d’arrivée et je vous dirai exactement jusqu’à quand l’annulation est gratuite.",
    noChargeNow: "Nous ne vous facturons rien maintenant.",
  },
  de: {
    title: "Falls sich Ihre Pläne ändern",
    why: "Diese Bedingungen gehören zum ermäßigten Sonderpreis, den Sie bei Direktbuchung erhalten.",
    rule: `Sie können bis einschließlich ${FREE_CANCELLATION_DAYS} Tage vor dem Anreisetag kostenlos stornieren. Danach werden 100 % der Buchung berechnet. Bei Buchung weniger als ${FREE_CANCELLATION_DAYS} Tage vor der Anreise gibt es keine kostenlose Stornierung.`,
    free: (d) => `Sie können bis einschließlich ${d} kostenlos stornieren (griechische Zeit).`,
    after: "Nach diesem Datum werden bei einer Stornierung 100 % der Buchung berechnet.",
    none: `Ihre Anreise ist in weniger als ${FREE_CANCELLATION_DAYS} Tagen, daher ist eine kostenlose Stornierung nicht mehr möglich. Bei einer Stornierung werden 100 % der Buchung berechnet.`,
    agreeFree: (d) => `Ich habe die Bedingungen des ermäßigten Sonderpreises gelesen und akzeptiere sie (kostenlose Stornierung bis einschließlich ${d}, danach 100 %).`,
    agreeNone: "Ich habe die Bedingungen des ermäßigten Sonderpreises gelesen und akzeptiere sie (keine kostenlose Stornierung, 100 % bei Stornierung).",
    forArrival: (d) => `Bei Anreise am ${d}:`,
    askDate: "Nennen Sie mir Ihr Anreisedatum, und ich sage Ihnen genau, bis wann Sie kostenlos stornieren können.",
    noChargeNow: "Wir berechnen Ihnen jetzt nichts.",
  },
  it: {
    title: "Se i vostri programmi cambiano",
    why: "Queste condizioni accompagnano la tariffa speciale scontata che avete prenotando direttamente.",
    rule: `Potete cancellare gratuitamente fino a ${FREE_CANCELLATION_DAYS} giorni inclusi prima della data di arrivo. Dopo viene addebitato il 100% della prenotazione. Se prenotate meno di ${FREE_CANCELLATION_DAYS} giorni prima dell’arrivo, non c’è cancellazione gratuita.`,
    free: (d) => `Potete cancellare gratuitamente fino al giorno ${d} incluso (ora greca).`,
    after: "Dopo questa data, in caso di cancellazione viene addebitato il 100% della prenotazione.",
    none: `Mancano meno di ${FREE_CANCELLATION_DAYS} giorni al vostro arrivo, quindi la cancellazione gratuita non è più disponibile. In caso di cancellazione viene addebitato il 100% della prenotazione.`,
    agreeFree: (d) => `Ho letto e accetto le condizioni della tariffa speciale scontata (cancellazione gratuita fino al giorno ${d} incluso, poi addebito del 100%).`,
    agreeNone: "Ho letto e accetto le condizioni della tariffa speciale scontata (senza cancellazione gratuita, addebito del 100% se cancello).",
    forArrival: (d) => `Per l’arrivo il giorno ${d}:`,
    askDate: "Ditemi la data di arrivo e vi dirò esattamente fino a quando potete cancellare gratuitamente.",
    noChargeNow: "Ora non vi addebitiamo nulla.",
  },
  es: {
    title: "Si cambian sus planes",
    why: "Estas condiciones acompañan a la tarifa especial con descuento que obtienen al reservar directamente.",
    rule: `Pueden cancelar gratis hasta ${FREE_CANCELLATION_DAYS} días antes de la fecha de llegada, inclusive. Después se cobra el 100 % de la reserva. Si reservan con menos de ${FREE_CANCELLATION_DAYS} días de antelación, no hay cancelación gratuita.`,
    free: (d) => `Pueden cancelar gratis hasta el ${d} inclusive (hora de Grecia).`,
    after: "Después de esa fecha, la cancelación se cobra al 100 % de la reserva.",
    none: `Faltan menos de ${FREE_CANCELLATION_DAYS} días para su llegada, por lo que la cancelación gratuita ya no está disponible. En caso de cancelación se cobra el 100 % de la reserva.`,
    agreeFree: (d) => `He leído y acepto las condiciones de la tarifa especial con descuento (cancelación gratuita hasta el ${d} inclusive, después se cobra el 100 %).`,
    agreeNone: "He leído y acepto las condiciones de la tarifa especial con descuento (sin cancelación gratuita, se cobra el 100 % si cancelo).",
    forArrival: (d) => `Para la llegada el ${d}:`,
    askDate: "Díganme la fecha de llegada y les diré exactamente hasta cuándo pueden cancelar gratis.",
    noChargeNow: "Ahora no les cobramos nada.",
  },
  tr: {
    title: "Planlarınız değişirse",
    why: "Bu koşullar, doğrudan rezervasyonla aldığınız özel indirimli fiyat için geçerlidir.",
    rule: `Varış tarihinden ${FREE_CANCELLATION_DAYS} gün öncesine kadar (${FREE_CANCELLATION_DAYS}. gün dahil) ücretsiz iptal edebilirsiniz. Sonrasında rezervasyonun %100’ü tahsil edilir. Varışa ${FREE_CANCELLATION_DAYS} günden az kala yapılan rezervasyonlarda ücretsiz iptal yoktur.`,
    free: (d) => `Ücretsiz iptal için son gün ${d} (bu gün dahil, Yunanistan saati).`,
    after: "Bu tarihten sonra iptal edilirse rezervasyonun %100’ü tahsil edilir.",
    none: `Varışınıza ${FREE_CANCELLATION_DAYS} günden az kaldığı için ücretsiz iptal artık mümkün değil. İptal durumunda rezervasyonun %100’ü tahsil edilir.`,
    agreeFree: (d) => `Özel indirimli fiyatın koşullarını okudum ve kabul ediyorum (ücretsiz iptal için son gün ${d}, sonrasında %100 ücret).`,
    agreeNone: "Özel indirimli fiyatın koşullarını okudum ve kabul ediyorum (ücretsiz iptal yok, iptal edersem %100 ücret).",
    forArrival: (d) => `Varış tarihi ${d} için:`,
    askDate: "Varış tarihinizi yazın, ücretsiz iptal için son günü tam olarak söyleyeyim.",
    noChargeNow: "Şimdi sizden hiçbir ücret almıyoruz.",
  },
  pl: {
    title: "Jeśli zmienią się Państwa plany",
    why: "Te zasady dotyczą specjalnej ceny promocyjnej, którą otrzymują Państwo przy rezerwacji bezpośredniej.",
    rule: `Rezerwację można bezpłatnie anulować najpóźniej ${FREE_CANCELLATION_DAYS} dni przed dniem przyjazdu (włącznie). Później pobieramy 100% wartości rezerwacji. Przy rezerwacji na mniej niż ${FREE_CANCELLATION_DAYS} dni przed przyjazdem nie ma bezpłatnego anulowania.`,
    free: (d) => `Rezerwację można bezpłatnie anulować do ${d} włącznie (czas grecki).`,
    after: "Po tej dacie anulowanie kosztuje 100% wartości rezerwacji.",
    none: `Do Państwa przyjazdu zostało mniej niż ${FREE_CANCELLATION_DAYS} dni, dlatego bezpłatne anulowanie nie jest już dostępne. W razie anulowania pobieramy 100% wartości rezerwacji.`,
    agreeFree: (d) => `Znam i akceptuję zasady specjalnej ceny promocyjnej (bezpłatne anulowanie do ${d} włącznie, później opłata 100%).`,
    agreeNone: "Znam i akceptuję zasady specjalnej ceny promocyjnej (bez bezpłatnego anulowania, opłata 100% w razie anulowania).",
    forArrival: (d) => `Przyjazd ${d}:`,
    askDate: "Podaj datę przyjazdu, a powiem dokładnie, do kiedy można bezpłatnie anulować.",
    noChargeNow: "Teraz nie pobieramy żadnej opłaty.",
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
  const short = free ? `${copy.free(date)} ${copy.after}` : copy.none;
  return {
    free,
    deadline,
    /** The deadline as written in the texts, to highlight it; "" when there is no free cancellation. */
    date: free ? date : "",
    title: copy.title,
    short,
    text: `${short} ${copy.why}`,
    noChargeNow: copy.noChargeNow,
    agree: free ? copy.agreeFree(date) : copy.agreeNone,
  };
}

/** The rule on its own, for when several arrival dates are on screen. */
export function cancellationRule(locale: CancellationLocale) {
  return { title: COPY[locale].title, date: "", text: `${COPY[locale].rule} ${COPY[locale].why}` };
}

/** Chat answer to a cancellation question: the exact date when arrival is known, otherwise the rule. */
export function cancellationAnswer(locale: CancellationLocale, checkin: string, today: string) {
  const copy = COPY[locale];
  const stay = cancellationForStay(locale, checkin, today);
  return stay ? `${copy.forArrival(longDate(checkin, locale))} ${stay.text}` : `${copy.rule} ${copy.why} ${copy.askDate}`;
}
