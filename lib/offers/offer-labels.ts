import type { OfferCategory, OfferSource, PeriodKind, PeriodOffer } from "@/lib/offers/offer-pricing";

// Guest-facing wording for offers, in the 7 site languages (client-safe, no database).

export type OfferLang = "el" | "en" | "fr" | "de" | "it" | "es" | "tr";

const LOCALE: Record<OfferLang, string> = {
  el: "el-GR",
  en: "en-GB",
  fr: "fr-FR",
  de: "de-DE",
  it: "it-IT",
  es: "es-ES",
  tr: "tr-TR",
};

const KIND: Record<PeriodKind, Record<OfferLang, { title: string; nights: string }>> = {
  weekend: {
    el: { title: "Σαββατοκύριακα", nights: "νύχτες Παρασκευής & Σαββάτου" },
    en: { title: "Weekends", nights: "Friday & Saturday nights" },
    fr: { title: "Week-ends", nights: "nuits du vendredi et du samedi" },
    de: { title: "Wochenenden", nights: "Freitag- & Samstagnächte" },
    it: { title: "Weekend", nights: "notti di venerdì e sabato" },
    es: { title: "Fines de semana", nights: "noches de viernes y sábado" },
    tr: { title: "Hafta sonları", nights: "cuma ve cumartesi geceleri" },
  },
  weekdays: {
    el: { title: "Καθημερινές", nights: "νύχτες Κυριακής έως Πέμπτης" },
    en: { title: "Weekdays", nights: "Sunday to Thursday nights" },
    fr: { title: "En semaine", nights: "nuits du dimanche au jeudi" },
    de: { title: "Unter der Woche", nights: "Nächte von Sonntag bis Donnerstag" },
    it: { title: "Infrasettimanale", nights: "notti da domenica a giovedì" },
    es: { title: "Entre semana", nights: "noches de domingo a jueves" },
    tr: { title: "Hafta içi", nights: "pazar–perşembe geceleri" },
  },
};

const PROMO: Record<OfferSource, Record<OfferLang, string>> = {
  weekend: {
    el: "Προσφορά Σαββατοκύριακου",
    en: "Weekend offer",
    fr: "Offre week-end",
    de: "Wochenend-Angebot",
    it: "Offerta weekend",
    es: "Oferta de fin de semana",
    tr: "Hafta sonu fırsatı",
  },
  weekdays: {
    el: "Προσφορά καθημερινών",
    en: "Weekday offer",
    fr: "Offre en semaine",
    de: "Angebot unter der Woche",
    it: "Offerta infrasettimanale",
    es: "Oferta entre semana",
    tr: "Hafta içi fırsatı",
  },
  room: {
    el: "Προσφορά δωματίου",
    en: "Room deal",
    fr: "Offre chambre",
    de: "Zimmerangebot",
    it: "Offerta camera",
    es: "Oferta de habitación",
    tr: "Oda fırsatı",
  },
};

const CATEGORY: Record<OfferCategory, Record<OfferLang, string>> = {
  economy: { el: "Economy δίκλινα", en: "Economy double rooms", fr: "Chambres doubles économiques", de: "Economy-Doppelzimmer", it: "Camere doppie economy", es: "Habitaciones dobles económicas", tr: "Ekonomik çift kişilik odalar" },
  first_floor: { el: "Δωμάτια 1ου ορόφου", en: "First-floor rooms", fr: "Chambres à l’étage", de: "Zimmer im 1. Stock", it: "Camere al primo piano", es: "Habitaciones de la primera planta", tr: "Birinci kat odaları" },
  ground_floor: { el: "Δωμάτια ισογείου", en: "Ground-floor rooms", fr: "Chambres au rez-de-chaussée", de: "Zimmer im Erdgeschoss", it: "Camere al piano terra", es: "Habitaciones en planta baja", tr: "Zemin kat odaları" },
  apartment: { el: "Οικογενειακά διαμερίσματα", en: "Family apartments", fr: "Appartements familiaux", de: "Familienapartments", it: "Appartamenti familiari", es: "Apartamentos familiares", tr: "Aile daireleri" },
};

const ALL_ROOMS: Record<OfferLang, string> = {
  el: "Όλα τα δωμάτια",
  en: "All rooms",
  fr: "Toutes les chambres",
  de: "Alle Zimmer",
  it: "Tutte le camere",
  es: "Todas las habitaciones",
  tr: "Tüm odalar",
};

const NIGHTS_WORD: Record<OfferLang, (n: number) => string> = {
  el: (n) => (n === 1 ? "1 νύχτα" : `${n} νύχτες`),
  en: (n) => (n === 1 ? "1 night" : `${n} nights`),
  fr: (n) => (n === 1 ? "1 nuit" : `${n} nuits`),
  de: (n) => (n === 1 ? "1 Nacht" : `${n} Nächte`),
  it: (n) => (n === 1 ? "1 notte" : `${n} notti`),
  es: (n) => (n === 1 ? "1 noche" : `${n} noches`),
  tr: (n) => `${n} gece`,
};

export const pickLang = (value: string): OfferLang => (value in LOCALE ? (value as OfferLang) : "en");

export function percentOff(percent: number, lang: OfferLang) {
  if (lang === "tr") return `%${percent} indirim`;
  if (lang === "fr" || lang === "de") return `-${percent} %`;
  return `-${percent}%`;
}

export function kindTitle(kind: PeriodKind, lang: OfferLang) {
  return KIND[kind][lang].title;
}

export function kindNights(kind: PeriodKind, lang: OfferLang) {
  return KIND[kind][lang].nights;
}

export function monthLabel(month: string, lang: OfferLang) {
  const label = new Intl.DateTimeFormat(LOCALE[lang], { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${month}-15T12:00:00Z`),
  );
  return label.charAt(0).toLocaleUpperCase(LOCALE[lang]) + label.slice(1);
}

export function categoriesLabel(categories: OfferCategory[], lang: OfferLang) {
  return categories.length ? categories.map((c) => CATEGORY[c][lang]).join(", ") : ALL_ROOMS[lang];
}

/** Room Finder card line, e.g. "Weekend offer -20% (2 nights)". */
export function promoLabel(source: OfferSource, percent: number, offerNights: number, nights: number, lang: OfferLang) {
  const base = `${PROMO[source][lang]} ${percentOff(percent, lang)}`;
  return offerNights < nights ? `${base} (${NIGHTS_WORD[lang](offerNights)})` : base;
}

/** One line for chat answers, e.g. "Weekends (Friday & Saturday nights) · March 2027 · -20% · All rooms". */
export function periodOfferLine(offer: Pick<PeriodOffer, "kind" | "months" | "categories" | "discount">, lang: OfferLang) {
  return [
    `${kindTitle(offer.kind, lang)} (${kindNights(offer.kind, lang)})`,
    offer.months.map((m) => monthLabel(m, lang)).join(", "),
    percentOff(offer.discount, lang),
    categoriesLabel(offer.categories, lang),
  ].join(" · ");
}
