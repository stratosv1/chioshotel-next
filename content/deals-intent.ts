import {
  dealsPageDe,
  dealsPageEl,
  dealsPageEn,
  dealsPageEs,
  dealsPageFr,
  dealsPageIt,
  dealsPageTr,
  type DealsPageData,
} from "@/content/deals";
import type { LanguageCode } from "@/lib/languages";
import { seasonYear } from "@/lib/season";

const baseData: Record<LanguageCode, DealsPageData> = {
  en: dealsPageEn,
  el: dealsPageEl,
  fr: dealsPageFr,
  de: dealsPageDe,
  it: dealsPageIt,
  es: dealsPageEs,
  tr: dealsPageTr,
};

type DealsIntentCopy = {
  seoTitle: string;
  seoDescription: string;
  heroTitle: string;
  heroDescription: string;
  introKicker: string;
  introTitle: string;
  introDescription: string;
  tagReplacements: Record<string, string | null>;
  imageAltReplacements: Array<[string, string]>;
};

const copy: Record<LanguageCode, DealsIntentCopy> = {
  en: {
    seoTitle: "Chios Accommodation Deals {{year}} | Voulamandis House",
    seoDescription:
      "Direct-booking discount at Voulamandis House in Kambos, Chios: 10% off from the first night, more for longer stays. See the live price for your dates.",
    heroTitle: "Accommodation deals in Chios",
    heroDescription:
      "Book directly and pay less from the first night. The longer you stay in Kambos, the bigger the discount.",
    introKicker: "Chios accommodation offers {{year}}",
    introTitle: "One discount for every direct booking",
    introDescription: "No codes to copy: choose your dates and the final price already includes the discount for your nights.",
    tagReplacements: {},
    imageAltReplacements: [],
  },
  el: {
    seoTitle: "Προσφορές Διαμονής στη Χίο {{year}} | Voulamandis House",
    seoDescription:
      "Έκπτωση απευθείας κράτησης στο Voulamandis House, Κάμπος Χίου: 10% από την πρώτη νύχτα και περισσότερο για μεγαλύτερη διαμονή. Δείτε τιμές τώρα.",
    heroTitle: "Προσφορές διαμονής στη Χίο",
    heroDescription:
      "Κλείστε απευθείας και πληρώστε λιγότερα από την πρώτη νύχτα. Όσο περισσότερο μείνετε, τόσο μεγαλύτερη η έκπτωση.",
    introKicker: "Προσφορές διαμονής στη Χίο {{year}}",
    introTitle: "Μία έκπτωση για κάθε απευθείας κράτηση",
    introDescription: "Χωρίς κωδικούς: διαλέξτε ημερομηνίες και η τελική τιμή έχει ήδη μέσα την έκπτωση για τις νύχτες σας.",
    tagReplacements: {
      "Δωμάτια Χίος": null,
    },
    imageAltReplacements: [["ξενοδοχείου", "διαμονής"], ["ξενοδοχείο", "κατάλυμα"]],
  },
  fr: {
    seoTitle: "Offres de séjour à Chios {{year}} | Voulamandis House",
    seoDescription:
      "Remise pour réservation directe au Voulamandis House à Kambos, Chios : 10 % dès la première nuit, davantage pour les longs séjours. Voir les prix.",
    heroTitle: "Offres de séjour à Chios",
    heroDescription:
      "Réservez en direct et payez moins dès la première nuit. Plus votre séjour à Kambos est long, plus la remise augmente.",
    introKicker: "Offres de séjour à Chios {{year}}",
    introTitle: "Une seule remise pour chaque réservation directe",
    introDescription: "Aucun code à copier : choisissez vos dates et le prix final comprend déjà la remise pour vos nuits.",
    tagReplacements: {
      "Hôtels Chios": "Séjour à Chios",
    },
    imageAltReplacements: [["Offre hôtel à Chios", "Offre de séjour à Chios"]],
  },
  de: {
    seoTitle: "Unterkunftsangebote auf Chios {{year}} | Voulamandis House",
    seoDescription:
      "Direktbucher-Rabatt im Voulamandis House in Kambos, Chios: 10 % ab der ersten Nacht, mehr bei längeren Aufenthalten. Jetzt Preise ansehen.",
    heroTitle: "Unterkunftsangebote auf Chios",
    heroDescription:
      "Buchen Sie direkt und zahlen Sie ab der ersten Nacht weniger. Je länger Sie in Kambos bleiben, desto höher der Rabatt.",
    introKicker: "Chios Unterkunftsangebote {{year}}",
    introTitle: "Ein Rabatt für jede Direktbuchung",
    introDescription: "Kein Code nötig: Wählen Sie Ihre Daten, der Endpreis enthält bereits den Rabatt für Ihre Nächte.",
    tagReplacements: {},
    imageAltReplacements: [],
  },
  it: {
    seoTitle: "Offerte di soggiorno a Chios {{year}} | Voulamandis House",
    seoDescription:
      "Sconto per chi prenota direttamente al Voulamandis House a Kambos, Chios: 10% dalla prima notte, di più per soggiorni lunghi. Scopri i prezzi.",
    heroTitle: "Offerte di soggiorno a Chios",
    heroDescription:
      "Prenotate direttamente e pagate meno dalla prima notte. Più a lungo restate a Kambos, maggiore è lo sconto.",
    introKicker: "Offerte di soggiorno a Chios {{year}}",
    introTitle: "Un solo sconto per ogni prenotazione diretta",
    introDescription: "Nessun codice da copiare: scegliete le date e il prezzo finale include già lo sconto per le vostre notti.",
    tagReplacements: {
      "Hotel Chios": "Soggiorno Chios",
    },
    imageAltReplacements: [["Offerta hotel a Chios", "Offerta di soggiorno a Chios"]],
  },
  es: {
    seoTitle: "Ofertas de alojamiento en Quíos {{year}} | Voulamandis House",
    seoDescription:
      "Descuento por reserva directa en Voulamandis House, Kambos, Quíos: 10 % desde la primera noche y más en estancias largas. Consulta los precios.",
    heroTitle: "Ofertas de alojamiento en Quíos",
    heroDescription:
      "Reserve directamente y pague menos desde la primera noche. Cuanto más larga sea su estancia en Kambos, mayor es el descuento.",
    introKicker: "Ofertas de alojamiento en Quíos {{year}}",
    introTitle: "Un solo descuento para cada reserva directa",
    introDescription: "Sin códigos que copiar: elija sus fechas y el precio final ya incluye el descuento de sus noches.",
    tagReplacements: {
      "Hoteles Chios": "Alojamiento Quíos",
    },
    imageAltReplacements: [["Oferta de hotel en Chios", "Oferta de alojamiento en Quíos"]],
  },
  tr: {
    seoTitle: "Sakız Adası Konaklama Fırsatları {{year}} | Voulamandis House",
    seoDescription:
      "Kambos, Sakız Adası’ndaki Voulamandis House’ta doğrudan rezervasyon indirimi: ilk geceden %10, uzun konaklamalarda daha fazlası. Fiyatları görün.",
    heroTitle: "Sakız Adası konaklama fırsatları",
    heroDescription:
      "Doğrudan rezervasyon yapın, ilk geceden itibaren daha az ödeyin. Kambos’ta ne kadar uzun kalırsanız indirim o kadar artar.",
    introKicker: "Sakız Adası konaklama fırsatları {{year}}",
    introTitle: "Her doğrudan rezervasyon için tek indirim",
    introDescription: "Kopyalanacak kod yok: tarihlerinizi seçin, son fiyat gecelerinize göre indirimi zaten içerir.",
    tagReplacements: {
      "Sakız otelleri": "Sakız konaklama",
    },
    imageAltReplacements: [["Sakız Adası otel fırsatı", "Sakız Adası konaklama fırsatı"]],
  },
};

function replaceAll(value: string, replacements: Array<[string, string]>) {
  return replacements.reduce(
    (result, [from, to]) => result.split(from).join(to),
    value,
  );
}

export function getDealsIntentData(locale: LanguageCode): DealsPageData {
  const base = baseData[locale];
  const text = copy[locale];
  const withYear = (value: string) => value.replace("{{year}}", String(seasonYear()));

  return {
    ...base,
    seo: {
      ...base.seo,
      title: withYear(text.seoTitle),
      description: text.seoDescription,
    },
    hero: {
      ...base.hero,
      title: text.heroTitle,
      description: text.heroDescription,
    },
    intro: {
      ...base.intro,
      kicker: withYear(text.introKicker),
      title: text.introTitle,
      description: text.introDescription,
    },
    offers: base.offers.map((offer) => ({
      ...offer,
      imageAlt: replaceAll(offer.imageAlt, text.imageAltReplacements),
      tags: offer.tags.flatMap((tag) => {
        if (!(tag in text.tagReplacements)) return [tag];
        const replacement = text.tagReplacements[tag];
        return replacement ? [replacement] : [];
      }),
    })),
  };
}
