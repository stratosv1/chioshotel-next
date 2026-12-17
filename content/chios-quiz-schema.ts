import {
  absoluteUrl,
  getCanonicalUrl,
} from "@/lib/seo";
import {
  breadcrumbId,
  buildOrganizationSchema,
  buildGuideSchemaGraph,
  buildWebsiteSchema,
  organizationId,
  schemaId,
  type SchemaObject,
  webPageId,
  websiteId,
} from "@/lib/structured-data";

export type ChiosQuizLocale = "en" | "el" | "de" | "fr" | "it" | "es" | "tr";

type ChiosQuizSchemaPage = {
  locale: ChiosQuizLocale;
  path: string;
  title: string;
  description: string;
  homeLabel: string;
  breadcrumbLabel: string;
};

export const chiosQuizSchemaPages: Record<ChiosQuizLocale, ChiosQuizSchemaPage> = {
  en: {
    locale: "en",
    path: "/chios-holidays-quiz/",
    title: "Chios Quiz: How Well Do You Know the Island? Get 10% Off",
    description:
      "10 questions on Chios beaches, villages and island secrets. Play for free and get an instant 10% discount code for your stay in Kambos.",
    homeLabel: "Home",
    breadcrumbLabel: "Chios Holiday Quiz",
  },
  el: {
    locale: "el",
    path: "/el/diakopes-sti-chio-quiz/",
    title: "Quiz Χίου: Πόσο καλά ξέρεις το νησί; Κέρδισε 10%",
    description:
      "10 ερωτήσεις για παραλίες, χωριά και μυστικά της Χίου. Παίξε δωρεάν και πάρε αμέσως κωδικό έκπτωσης 10% για τη διαμονή σου στον Κάμπο.",
    homeLabel: "Αρχική",
    breadcrumbLabel: "Quiz Διακοπών στη Χίο",
  },
  de: {
    locale: "de",
    path: "/de/chios-urlaubsquiz/",
    title: "Chios-Quiz: Wie gut kennen Sie die Insel? 10 % Rabatt",
    description:
      "10 Fragen zu Stränden, Dörfern und Geheimnissen von Chios. Kostenlos spielen und sofort 10 % Rabatt für Ihren Aufenthalt in Kambos erhalten.",
    homeLabel: "Startseite",
    breadcrumbLabel: "Chios Urlaubsquiz",
  },
  fr: {
    locale: "fr",
    path: "/fr/quiz-vacances-a-chios/",
    title: "Quiz Chios : connaissez-vous vraiment l’île ? −10 %",
    description:
      "10 questions sur les plages, les villages et les secrets de Chios. Jouez gratuitement et recevez aussitôt un code de 10 % pour votre séjour à Kambos.",
    homeLabel: "Accueil",
    breadcrumbLabel: "Quiz vacances à Chios",
  },
  it: {
    locale: "it",
    path: "/it/quiz-vacanze-a-chios/",
    title: "Quiz su Chios: quanto conosci l’isola? 10% di sconto",
    description:
      "10 domande su spiagge, villaggi e segreti di Chios. Gioca gratis e ricevi subito un codice sconto del 10% per il tuo soggiorno a Kambos.",
    homeLabel: "Home",
    breadcrumbLabel: "Quiz vacanze a Chios",
  },
  es: {
    locale: "es",
    path: "/es/quiz-vacaciones-en-quios/",
    title: "Quiz de Chios: ¿cuánto conoces la isla? Gana un 10 %",
    description:
      "10 preguntas sobre playas, pueblos y secretos de Chios. Juega gratis y consigue al instante un código del 10 % para tu estancia en Kambos.",
    homeLabel: "Inicio",
    breadcrumbLabel: "Quiz de vacaciones en Chios",
  },
  tr: {
    locale: "tr",
    path: "/tr/sakiz-adasi-tatil-testi/",
    title: "Sakız Adası testi: Adayı ne kadar tanıyorsunuz? %10",
    description:
      "Sakız Adası’nın plajları, köyleri ve sırları hakkında 10 soru. Ücretsiz oynayın, Kambos’taki konaklamanız için hemen %10 indirim kodu alın.",
    homeLabel: "Ana sayfa",
    breadcrumbLabel: "Sakız Adası tatil testi",
  },
};

export function getChiosQuizSchemaPage(locale: ChiosQuizLocale) {
  return chiosQuizSchemaPages[locale];
}

export function buildChiosQuizAlternates() {
  const languages = Object.fromEntries(
    Object.values(chiosQuizSchemaPages).map((page) => [
      page.locale,
      absoluteUrl(page.path),
    ]),
  );

  return {
    canonical: absoluteUrl(chiosQuizSchemaPages.en.path),
    languages: {
      ...languages,
      "x-default": absoluteUrl(chiosQuizSchemaPages.en.path),
    },
  };
}

function buildLocalizedQuizBreadcrumbSchema(page: ChiosQuizSchemaPage): SchemaObject {
  return {
    "@type": "BreadcrumbList",
    "@id": breadcrumbId(page.path),
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: page.homeLabel,
        item: absoluteUrl(page.locale === "en" ? "/" : `/${page.locale}/`),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: page.breadcrumbLabel,
        item: absoluteUrl(page.path),
      },
    ],
  };
}

function buildChiosQuizWebPageSchema(page: ChiosQuizSchemaPage): SchemaObject {
  return {
    "@type": "WebPage",
    "@id": webPageId(page.path),
    url: getCanonicalUrl(page.path),
    name: page.title,
    headline: page.breadcrumbLabel,
    description: page.description,
    inLanguage: page.locale,
    isPartOf: {
      "@id": websiteId(),
    },
    about: {
      "@id": organizationId(),
    },
    mainEntity: {
      "@id": schemaId(page.path, "chios-holiday-quiz"),
    },
    breadcrumb: {
      "@id": breadcrumbId(page.path),
    },
    publisher: {
      "@id": organizationId(),
    },
  };
}

function buildChiosQuizEntitySchema(page: ChiosQuizSchemaPage): SchemaObject {
  return {
    "@type": "CreativeWork",
    "@id": schemaId(page.path, "chios-holiday-quiz"),
    name: page.breadcrumbLabel,
    description: page.description,
    inLanguage: page.locale,
    isPartOf: {
      "@id": webPageId(page.path),
    },
    provider: {
      "@id": organizationId(),
    },
  };
}

export function buildChiosQuizSchema(locale: ChiosQuizLocale) {
  const page = getChiosQuizSchemaPage(locale);

  return buildGuideSchemaGraph([
    buildOrganizationSchema(),
    buildWebsiteSchema(),
    buildChiosQuizWebPageSchema(page),
    buildChiosQuizEntitySchema(page),
    buildLocalizedQuizBreadcrumbSchema(page),
  ]);
}
