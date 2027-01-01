import { GOOGLE_REVIEW_COUNT } from "@/lib/google-reviews";
import {
  absoluteUrl,
  getCanonicalUrl,
  getLanguageForPath,
  siteUrl,
} from "./seo";
import {
  propertyHighlightImageAssets,
  propertyShowcaseImageAssets,
  siteImageAssets,
} from "./site-assets";

type SchemaPrimitive = string | number | boolean | null;
type SchemaValue = SchemaPrimitive | SchemaObject | SchemaValue[];

export type SchemaObject = {
  [key: string]: SchemaValue | undefined;
};

export type AmenityInput = {
  name: string;
  description?: string;
};

export const businessData = {
  name: "Voulamandis House",
  url: siteUrl,
  telephone: "+302271031733",
  email: "chioshotel@gmail.com",
  // Live "from" prices are in the room offers; a fixed euro range here goes stale.
  priceRange: "€€",
  aggregateRating: {
    ratingValue: 4.8,
    bestRating: 5,
    reviewCount: GOOGLE_REVIEW_COUNT,
  },
  address: {
    streetAddress: "Dimarchou Kalvokoressi 117",
    addressLocality: "Chios",
    addressRegion: "North Aegean",
    postalCode: "82100",
    addressCountry: "GR",
  },
  geo: {
    latitude: 38.3436,
    longitude: 26.1374,
  },
  images: [
    absoluteUrl(siteImageAssets.homepageHeroJpeg.src),
    absoluteUrl(siteImageAssets.homepageHero.src),
    ...propertyHighlightImageAssets.map((image) => absoluteUrl(image.src)),
    ...propertyShowcaseImageAssets.map((image) => absoluteUrl(image.src)),
  ],
  socialProfiles: [
    "https://www.facebook.com/people/Voulamandis-House/100063584320703/",
    "https://www.instagram.com/chioshotels/",
  ],
  amenities: [
    {
      name: "Free WiFi",
      description: "Wireless internet access for guests",
    },
    {
      name: "Air conditioning",
      description: "Air conditioning in the accommodation",
    },
    {
      name: "Private bathroom",
      description: "Private bathroom facilities",
    },
    {
      name: "Flat-screen TV",
      description: "Television in the accommodation",
    },
    {
      name: "Garden and terrace",
      description: "Outdoor garden and terrace areas",
    },
    {
      name: "Free private parking",
      description: "Free private parking at the property, no reservation needed",
    },
    {
      name: "Cleaning service",
      description: "Cleaning service during the stay",
    },
  ] as AmenityInput[],
};

export type BreadcrumbItemInput = {
  name: string;
  path: string;
};

export type WebPageSchemaInput = {
  path: string;
  title: string;
  description: string;
  image?: string;
  breadcrumbs?: BreadcrumbItemInput[];
  pageType?:
    | "WebPage"
    | "AboutPage"
    | "ContactPage"
    | "CollectionPage"
    | "SearchResultsPage";
};

export type ImageSchemaInput = {
  url: string;
  caption?: string;
  alt?: string;
  width?: number;
  height?: number;
};

export type ItemListInput = {
  path: string;
  name: string;
  description?: string;
  items: {
    name: string;
    url: string;
    image?: string;
    description?: string;
  }[];
};

export type FaqInput = {
  path: string;
  questions: {
    question: string;
    answer: string;
  }[];
};

export type OfferInput = {
  name: string;
  url: string;
  price?: number;
  priceCurrency?: string;
  availability?: "InStock" | "LimitedAvailability" | "SoldOut" | "PreOrder";
  validFrom?: string;
  validThrough?: string;
};

export type AccommodationInput = {
  path: string;
  name: string;
  description: string;
  image?: string;
  occupancy?: number;
  bedDescription?: string;
  amenities?: string[];
  offers?: OfferInput[];
};

export type TouristPlaceInput = {
  path: string;
  name: string;
  description: string;
  image?: string;
  addressLocality?: string;
  addressRegion?: string;
  addressCountry?: string;
  latitude?: number;
  longitude?: number;
};

export function schemaId(path: string, id: string): string {
  const cleanId = id.startsWith("#") ? id.slice(1) : id;
  return `${absoluteUrl(path)}#${cleanId}`;
}

export function hotelId(): string {
  return `${siteUrl}/#lodging-business`;
}

export function organizationId(): string {
  return `${siteUrl}/#organization`;
}

export function websiteId(): string {
  return `${siteUrl}/#website`;
}

export function webPageId(path: string): string {
  return schemaId(path, "webpage");
}

export function primaryImageId(path: string): string {
  return schemaId(path, "primaryimage");
}

export function breadcrumbId(path: string): string {
  return schemaId(path, "breadcrumb");
}

export function itemListId(path: string): string {
  return schemaId(path, "itemlist");
}

export function faqId(path: string): string {
  return schemaId(path, "faq");
}

export function buildOrganizationSchema(): SchemaObject {
  return {
    "@type": "Organization",
    "@id": organizationId(),
    name: businessData.name,
    url: businessData.url,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(siteImageAssets.organizationLogo.src),
      width: siteImageAssets.organizationLogo.width,
      height: siteImageAssets.organizationLogo.height,
    },
    sameAs: businessData.socialProfiles,
  };
}

type GlobalSchemaLanguage = "en" | "el" | "de" | "fr" | "it" | "es" | "tr";

type LocalizedSchemaLabels = {
  description: string;
  addressLocality: string;
  addressRegion: string;
  homeName: string;
  homePath: string;
  touristTypes: string[];
};

const schemaLabelsByLanguage: Record<
  GlobalSchemaLanguage,
  LocalizedSchemaLabels
> = {
  en: {
    description:
      "Voulamandis House is a family-run accommodation in Kambos, Chios, offering rooms and apartments close to Chios Town, the airport and the beaches of southern Chios.",
    addressLocality: "Chios",
    addressRegion: "North Aegean",
    homeName: "Home",
    homePath: "/",
    touristTypes: [
      "Leisure travelers",
      "Couples",
      "Families",
      "Cultural travelers",
    ],
  },
  el: {
    description:
      "Το Voulamandis House είναι οικογενειακό κατάλυμα στον Κάμπο της Χίου, με δωμάτια και διαμερίσματα κοντά στην πόλη της Χίου, το αεροδρόμιο και τις παραλίες της νότιας Χίου.",
    addressLocality: "Χίος",
    addressRegion: "Βόρειο Αιγαίο",
    homeName: "Αρχική",
    homePath: "/el/",
    touristTypes: [
      "Ταξιδιώτες αναψυχής",
      "Ζευγάρια",
      "Οικογένειες",
      "Ταξιδιώτες πολιτισμού",
    ],
  },
  de: {
    description:
      "Voulamandis House ist eine familiengeführte Unterkunft in Kambos auf Chios mit Zimmern und Apartments nahe der Stadt Chios, dem Flughafen und den Stränden im Süden der Insel.",
    addressLocality: "Chios",
    addressRegion: "Nördliche Ägäis",
    homeName: "Startseite",
    homePath: "/de/",
    touristTypes: [
      "Freizeitreisende",
      "Paare",
      "Familien",
      "Kulturreisende",
    ],
  },
  fr: {
    description:
      "Voulamandis House est un hébergement familial situé à Kambos, à Chios, avec des chambres et des appartements proches de la ville de Chios, de l’aéroport et des plages du sud de l’île.",
    addressLocality: "Chios",
    addressRegion: "Égée du Nord",
    homeName: "Accueil",
    homePath: "/fr/",
    touristTypes: [
      "Voyageurs de loisirs",
      "Couples",
      "Familles",
      "Voyageurs culturels",
    ],
  },
  it: {
    description:
      "Voulamandis House è una struttura ricettiva a conduzione familiare a Kambos, Chios, con camere e appartamenti vicino alla città di Chios, all’aeroporto e alle spiagge del sud dell’isola.",
    addressLocality: "Chios",
    addressRegion: "Egeo Settentrionale",
    homeName: "Home",
    homePath: "/it/",
    touristTypes: [
      "Viaggiatori per svago",
      "Coppie",
      "Famiglie",
      "Viaggiatori culturali",
    ],
  },
  es: {
    description:
      "Voulamandis House es un alojamiento familiar en Kambos, Quíos, con habitaciones y apartamentos cerca de la ciudad de Quíos, del aeropuerto y de las playas del sur de la isla.",
    addressLocality: "Quíos",
    addressRegion: "Egeo Septentrional",
    homeName: "Inicio",
    homePath: "/es/",
    touristTypes: [
      "Viajeros de ocio",
      "Parejas",
      "Familias",
      "Viajeros culturales",
    ],
  },
  tr: {
    description:
      "Voulamandis House, Sakız Adası Kambos bölgesinde yer alan, Sakız şehrine, havaalanına ve adanın güney plajlarına yakın oda ve daireler sunan aile işletmesi bir konaklama tesisidir.",
    addressLocality: "Sakız",
    addressRegion: "Kuzey Ege",
    homeName: "Ana sayfa",
    homePath: "/tr/",
    touristTypes: [
      "Tatil amaçlı gezginler",
      "Çiftler",
      "Aileler",
      "Kültür gezginleri",
    ],
  },
};

function getGlobalSchemaLanguage(path?: string): GlobalSchemaLanguage {
  const language = path ? getLanguageForPath(path) : "en";
  return ["en", "el", "de", "fr", "it", "es", "tr"].includes(language)
    ? (language as GlobalSchemaLanguage)
    : "en";
}

export function getLocalizedSchemaLabels(
  path?: string,
): LocalizedSchemaLabels {
  return schemaLabelsByLanguage[getGlobalSchemaLanguage(path)];
}

const lodgingBusinessAmenitiesByLanguage: Record<
  GlobalSchemaLanguage,
  AmenityInput[]
> = {
  en: [
    { name: "Free WiFi", description: "Wireless internet access for guests" },
    { name: "Air conditioning", description: "Air conditioning in the accommodation" },
    { name: "Private bathroom", description: "Private bathroom facilities" },
    { name: "Flat-screen TV", description: "Television in the accommodation" },
    { name: "Garden and terrace", description: "Outdoor garden and terrace areas" },
    { name: "Free private parking", description: "Free private parking at the property, no reservation needed" },
    { name: "Cleaning service", description: "Cleaning service during the stay" },
  ],
  el: [
    {
      name: "Δωρεάν WiFi",
      description: "Ασύρματη πρόσβαση στο διαδίκτυο για τους επισκέπτες",
    },
    {
      name: "Κλιματισμός",
      description: "Κλιματισμός στα καταλύματα",
    },
    {
      name: "Ιδιωτικό μπάνιο",
      description: "Ιδιωτικές εγκαταστάσεις μπάνιου",
    },
    {
      name: "Τηλεόραση επίπεδης οθόνης",
      description: "Τηλεόραση στο κατάλυμα",
    },
    {
      name: "Κήπος και βεράντα",
      description: "Εξωτερικοί χώροι κήπου και βεράντας",
    },
    {
      name: "Δωρεάν ιδιωτικό πάρκινγκ",
      description: "Δωρεάν ιδιωτικός χώρος στάθμευσης στο κατάλυμα, χωρίς κράτηση",
    },
    {
      name: "Υπηρεσία καθαριότητας",
      description: "Υπηρεσία καθαριότητας κατά τη διάρκεια της διαμονής",
    },
  ],
  de: [
    { name: "Kostenloses WLAN", description: "Drahtloser Internetzugang für Gäste" },
    { name: "Klimaanlage", description: "Klimaanlage in der Unterkunft" },
    { name: "Eigenes Bad", description: "Private Badezimmereinrichtungen" },
    { name: "Flachbildfernseher", description: "Fernseher in der Unterkunft" },
    { name: "Garten und Terrasse", description: "Außenbereiche mit Garten und Terrasse" },
    { name: "Kostenlose Privatparkplätze", description: "Kostenlose Privatparkplätze am Haus, ohne Reservierung" },
    { name: "Reinigungsservice", description: "Reinigungsservice während des Aufenthalts" },
  ],
  fr: [
    { name: "Wi-Fi gratuit", description: "Accès Internet sans fil pour les hôtes" },
    { name: "Climatisation", description: "Climatisation dans l’hébergement" },
    { name: "Salle de bain privée", description: "Équipements de salle de bain privée" },
    { name: "Télévision à écran plat", description: "Télévision dans l’hébergement" },
    { name: "Jardin et terrasse", description: "Espaces extérieurs avec jardin et terrasse" },
    { name: "Parking privé gratuit", description: "Parking privé gratuit sur place, sans réservation" },
    { name: "Service de nettoyage", description: "Service de nettoyage pendant le séjour" },
  ],
  it: [
    { name: "Wi-Fi gratuito", description: "Accesso Internet wireless per gli ospiti" },
    { name: "Aria condizionata", description: "Aria condizionata nell’alloggio" },
    { name: "Bagno privato", description: "Servizi bagno privati" },
    { name: "TV a schermo piatto", description: "Televisione nell’alloggio" },
    { name: "Giardino e terrazza", description: "Spazi esterni con giardino e terrazza" },
    { name: "Parcheggio privato gratuito", description: "Parcheggio privato gratuito in struttura, senza prenotazione" },
    { name: "Servizio di pulizia", description: "Servizio di pulizia durante il soggiorno" },
  ],
  es: [
    { name: "WiFi gratuito", description: "Acceso inalámbrico a Internet para los huéspedes" },
    { name: "Aire acondicionado", description: "Aire acondicionado en el alojamiento" },
    { name: "Baño privado", description: "Instalaciones de baño privado" },
    { name: "Televisión de pantalla plana", description: "Televisión en el alojamiento" },
    { name: "Jardín y terraza", description: "Zonas exteriores con jardín y terraza" },
    { name: "Aparcamiento privado gratuito", description: "Aparcamiento privado gratuito en el alojamiento, sin reserva" },
    { name: "Servicio de limpieza", description: "Servicio de limpieza durante la estancia" },
  ],
  tr: [
    { name: "Ücretsiz WiFi", description: "Misafirler için kablosuz internet erişimi" },
    { name: "Klima", description: "Konaklama birimlerinde klima" },
    { name: "Özel banyo", description: "Özel banyo olanakları" },
    { name: "Düz ekran TV", description: "Konaklama biriminde televizyon" },
    { name: "Bahçe ve teras", description: "Bahçe ve teras alanları" },
    { name: "Ücretsiz özel otopark", description: "Tesiste ücretsiz özel otopark, rezervasyon gerekmez" },
    { name: "Temizlik hizmeti", description: "Konaklama sırasında temizlik hizmeti" },
  ],
};

function getLodgingBusinessAmenities(path?: string) {
  return lodgingBusinessAmenitiesByLanguage[getGlobalSchemaLanguage(path)];
}

export function getLocalizedSchemaAddress(path?: string) {
  const labels = getLocalizedSchemaLabels(path);

  return {
    addressLocality: labels.addressLocality,
    addressRegion: labels.addressRegion,
  };
}

export function buildHotelSchema(
  options: {
    description?: string;
    path?: string;
    includeAggregateRating?: boolean;
  } = {},
): SchemaObject {
  const labels = getLocalizedSchemaLabels(options.path);

  return {
    "@type": "LodgingBusiness",
    "@id": hotelId(),
    name: businessData.name,
    url: businessData.url,
    image: businessData.images,
    description: options.description ?? labels.description,
    telephone: businessData.telephone,
    email: businessData.email,
    priceRange: businessData.priceRange,
    checkinTime: "14:00",
    checkoutTime: "11:00",
    petsAllowed: false,
    aggregateRating: options.includeAggregateRating
      ? {
          "@type": "AggregateRating",
          ...businessData.aggregateRating,
        }
      : undefined,
    address: {
      "@type": "PostalAddress",
      ...businessData.address,
      addressLocality: labels.addressLocality,
      addressRegion: labels.addressRegion,
    },
    geo: {
      "@type": "GeoCoordinates",
      ...businessData.geo,
    },
    parentOrganization: {
      "@id": organizationId(),
    },
    amenityFeature: getLodgingBusinessAmenities(options.path).map((amenity) => ({
      "@type": "LocationFeatureSpecification",
      name: amenity.name,
      description: amenity.description,
      value: true,
    })),
  };
}

export function buildWebsiteSchema(): SchemaObject {
  return {
    "@type": "WebSite",
    "@id": websiteId(),
    url: businessData.url,
    name: businessData.name,
    publisher: {
      "@id": organizationId(),
    },
    inLanguage: ["en", "el", "fr", "de", "it", "es", "tr", "pl"],
  };
}

export function buildImageSchema(
  input: ImageSchemaInput,
  pagePath: string,
): SchemaObject {
  const dimensions =
    typeof input.width === "number" &&
    input.width > 0 &&
    typeof input.height === "number" &&
    input.height > 0
      ? { width: input.width, height: input.height }
      : {};

  return {
    "@type": "ImageObject",
    "@id": primaryImageId(pagePath),
    url: absoluteUrl(input.url),
    contentUrl: absoluteUrl(input.url),
    ...dimensions,
    caption: input.caption || input.alt,
    inLanguage: getLanguageForPath(pagePath),
  };
}

export function buildBreadcrumbSchema(
  path: string,
  items: BreadcrumbItemInput[],
): SchemaObject {
  const labels = getLocalizedSchemaLabels(path);
  const normalizedItems: BreadcrumbItemInput[] = [
    {
      name: labels.homeName,
      path: labels.homePath,
    },
    ...items,
  ];

  return {
    "@type": "BreadcrumbList",
    "@id": breadcrumbId(path),
    inLanguage: getLanguageForPath(path),
    itemListElement: normalizedItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildWebPageSchema(input: WebPageSchemaInput): SchemaObject {
  const canonicalUrl = getCanonicalUrl(input.path);
  const language = getLanguageForPath(input.path);

  return {
    "@type": input.pageType || "WebPage",
    "@id": webPageId(input.path),
    url: canonicalUrl,
    name: input.title,
    headline: input.title,
    description: input.description,
    inLanguage: language,
    isPartOf: {
      "@id": websiteId(),
    },
    about: {
      "@id": hotelId(),
    },
    primaryImageOfPage: input.image
      ? {
          "@id": primaryImageId(input.path),
        }
      : undefined,
    breadcrumb: input.breadcrumbs
      ? {
          "@id": breadcrumbId(input.path),
        }
      : undefined,
  };
}

export function buildItemListSchema(input: ItemListInput): SchemaObject {
  return {
    "@type": "ItemList",
    "@id": itemListId(input.path),
    name: input.name,
    description: input.description,
    inLanguage: getLanguageForPath(input.path),
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    numberOfItems: input.items.length,
    itemListElement: input.items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(item.url),
      name: item.name,
      image: item.image ? absoluteUrl(item.image) : undefined,
      description: item.description,
    })),
  };
}

export function buildFaqSchema(input: FaqInput): SchemaObject | null {
  const validQuestions = input.questions.filter(
    (item) => item.question.trim() && item.answer.trim(),
  );

  if (!validQuestions.length) {
    return null;
  }

  return {
    "@type": "FAQPage",
    "@id": faqId(input.path),
    inLanguage: getLanguageForPath(input.path),
    mainEntity: validQuestions.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildOfferSchema(input: OfferInput): SchemaObject {
  return {
    "@type": "Offer",
    name: input.name,
    url: absoluteUrl(input.url),
    price: input.price,
    priceCurrency: input.priceCurrency || "EUR",
    availability: input.availability
      ? `https://schema.org/${input.availability}`
      : "https://schema.org/InStock",
    validFrom: input.validFrom,
    validThrough: input.validThrough,
    seller: {
      "@id": hotelId(),
    },
  };
}

export function buildAccommodationSchema(
  input: AccommodationInput,
): SchemaObject {
  return {
    "@type": "Accommodation",
    "@id": schemaId(input.path, "room"),
    name: input.name,
    url: getCanonicalUrl(input.path),
    description: input.description,
    image: input.image ? absoluteUrl(input.image) : undefined,
    inLanguage: getLanguageForPath(input.path),
    containedInPlace: {
      "@id": hotelId(),
    },
    occupancy: input.occupancy
      ? {
          "@type": "QuantitativeValue",
          maxValue: input.occupancy,
        }
      : undefined,
    bed: input.bedDescription,
    amenityFeature: input.amenities?.map((amenity) => ({
      "@type": "LocationFeatureSpecification",
      name: amenity,
      value: true,
    })),
    offers: input.offers?.map(buildOfferSchema),
  };
}

export function buildTouristPlaceSchema(
  input: TouristPlaceInput,
): SchemaObject {
  const labels = getLocalizedSchemaLabels(input.path);

  return {
    "@type": "TouristAttraction",
    "@id": schemaId(input.path, "place"),
    name: input.name,
    url: getCanonicalUrl(input.path),
    description: input.description,
    image: input.image ? absoluteUrl(input.image) : undefined,
    inLanguage: getLanguageForPath(input.path),
    address: {
      "@type": "PostalAddress",
      addressLocality: input.addressLocality || labels.addressLocality,
      addressRegion: input.addressRegion || labels.addressRegion,
      addressCountry: input.addressCountry || "GR",
    },
    geo:
      typeof input.latitude === "number" && typeof input.longitude === "number"
        ? {
            "@type": "GeoCoordinates",
            latitude: input.latitude,
            longitude: input.longitude,
          }
        : undefined,
    touristType: labels.touristTypes,
  };
}

export function buildSchemaGraph(
  items: Array<SchemaObject | null | undefined>,
): SchemaObject {
  return {
    "@context": "https://schema.org",
    "@graph": items.filter(Boolean) as SchemaObject[],
  };
}

const ARTICLE_TYPES = new Set([
  "Article",
  "BlogPosting",
  "NewsArticle",
  "Report",
  "TechArticle",
]);

function hasType(node: SchemaObject, types: Set<string>): boolean {
  const type = node["@type"];
  const list = Array.isArray(type) ? type : [type];
  return list.some((t) => typeof t === "string" && types.has(t));
}

/**
 * Builds an Article node for an editorial guide page, derived from the
 * page's own `#webpage` node so headline, description, image and language
 * always match what the page already declares.
 */
export function buildGuideArticleSchema(
  graph: SchemaObject[],
): SchemaObject | null {
  const page = graph.find(
    (node) =>
      typeof node["@id"] === "string" &&
      (node["@id"] as string).endsWith("#webpage"),
  );

  if (!page || typeof page.url !== "string") {
    return null;
  }

  const pageId = page["@id"] as string;
  const articleId = pageId.replace(/#webpage$/, "#article");
  const primaryImage = graph.find(
    (node) =>
      typeof node["@id"] === "string" &&
      (node["@id"] as string).endsWith("#primaryimage"),
  );
  const image =
    page.primaryImageOfPage ||
    (primaryImage ? { "@id": primaryImage["@id"] as string } : page.image);

  return {
    "@type": "Article",
    "@id": articleId,
    url: page.url,
    headline: page.headline || page.name,
    name: page.name,
    description: page.description,
    inLanguage: page.inLanguage,
    image,
    author: {
      "@id": organizationId(),
    },
    publisher: {
      "@id": organizationId(),
    },
    mainEntityOfPage: {
      "@id": pageId,
    },
    isPartOf: {
      "@id": pageId,
    },
    about: page.about,
  };
}

/**
 * Same as buildSchemaGraph, plus an Article node for editorial guide pages
 * (beaches, villages, museums, activities, island guides, travel landings).
 * Skipped when the graph already contains an Article-type node.
 */
export function buildGuideSchemaGraph(
  items: Array<SchemaObject | null | undefined>,
): SchemaObject {
  const graph = items.filter(Boolean) as SchemaObject[];

  if (!graph.some((node) => hasType(node, ARTICLE_TYPES))) {
    const article = buildGuideArticleSchema(graph);
    if (article) {
      graph.push(article);
    }
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export function buildBasePageSchema(input: WebPageSchemaInput): SchemaObject {
  return buildSchemaGraph([
    buildOrganizationSchema(),
    buildHotelSchema({ path: input.path }),
    buildWebsiteSchema(),
    input.image
      ? buildImageSchema(
          {
            url: input.image,
            alt: input.title,
          },
          input.path,
        )
      : null,
    input.breadcrumbs ? buildBreadcrumbSchema(input.path, input.breadcrumbs) : null,
    buildWebPageSchema(input),
  ]);
}
