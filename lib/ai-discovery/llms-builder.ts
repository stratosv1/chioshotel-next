import type { LanguageCode } from "@/lib/languages";
import { getPropertyFaqItems } from "@/content/property-faq";
import {
  ROOM_CATEGORY_ROOMS,
  type CategoryFromPrices,
  type RoomCategoryId,
} from "@/lib/booking-core/category-from-prices";
import {
  AI_DISCOVERY_COPY,
  AI_DISCOVERY_ITEM_IDS,
  AI_DISCOVERY_LANGUAGES,
  type AiDiscoveryItemId,
} from "@/lib/ai-discovery/config";
import {
  localizedLlmsUrl,
  resolveDiscoveryUrl,
  SITE_ORIGIN,
} from "@/lib/ai-discovery/route-resolver";

const SECTION_ORDER = ["accommodation", "booking", "property"] as const;

const FULL_INDEX_HEADINGS: Record<LanguageCode, string> = {
  en: "Complete AI-readable site index",
  el: "Πλήρες ευρετήριο του site για AI",
  fr: "Index complet du site pour les agents AI",
  de: "Vollständiger AI-lesbarer Website-Index",
  it: "Indice completo del sito per agenti AI",
  es: "Índice completo del sitio para agentes AI",
  tr: "AI ajanları için tam site dizini",
};

const FACTS_HEADINGS: Record<LanguageCode, string> = {
  en: "Practical facts confirmed by the owner",
  el: "Πρακτικές πληροφορίες επιβεβαιωμένες από τον ιδιοκτήτη",
  fr: "Informations pratiques confirmées par le propriétaire",
  de: "Praktische Fakten, vom Eigentümer bestätigt",
  it: "Informazioni pratiche confermate dal proprietario",
  es: "Información práctica confirmada por el propietario",
  tr: "Tesis sahibi tarafından onaylanan pratik bilgiler",
};

/** What a traveller asks an assistant before booking; the full set is in llms-full.txt. */
const KEY_FACT_IDS = [
  "property-contact",
  "season-reception",
  "arrival-departure",
  "breakfast",
  "parking-rentals",
  "house-rules",
  "payment-confirmation",
  "direct-booking",
  "distances-transfer",
  "accessibility",
] as const;

const ROOM_PRICE_LABELS: Record<RoomCategoryId, string> = {
  "economy-double": "Economy double rooms",
  "ground-floor": "Ground-floor rooms",
  "first-floor": "First-floor rooms",
  "family-apartments": "Family apartments",
};

/** Owner-confirmed answers from the property knowledge seed, as Markdown. */
export function buildOwnerFacts(language: LanguageCode, ids?: readonly string[]) {
  const items = getPropertyFaqItems(language);
  const selected = ids
    ? ids.flatMap((id) => items.find((item) => item.id === id) ?? [])
    : items;
  return selected.map((item) => `### ${item.question}\n\n${item.answer}`).join("\n\n");
}

/** Lowest current direct price per category; empty when Booking Core has no prices. */
export function buildFromPriceFacts(prices: CategoryFromPrices | null) {
  const lines = (Object.keys(ROOM_PRICE_LABELS) as RoomCategoryId[]).flatMap((id) => {
    const price = prices?.[id];
    return price
      ? [`- ${ROOM_PRICE_LABELS[id]} (${ROOM_CATEGORY_ROOMS[id].join(", ")}): from €${price} per night`]
      : [];
  });
  if (!lines.length) return "";
  return [
    "## Lowest current direct prices",
    "",
    "For 2 guests, direct-booking discount included. Prices depend on dates; check the booking page for a final price.",
    "",
    ...lines,
  ].join("\n");
}

type DiscoverySection = (typeof SECTION_ORDER)[number];

function markdownLink(label: string, url: string, description: string) {
  return `- [${label}](${url}): ${description}`;
}

function sectionLinks(language: LanguageCode, section: DiscoverySection) {
  const copy = AI_DISCOVERY_COPY[language];

  return AI_DISCOVERY_ITEM_IDS
    .filter((itemId) => copy.links[itemId].section === section)
    .map((itemId) => {
      const item = copy.links[itemId];
      return markdownLink(
        item.label,
        resolveDiscoveryUrl(itemId, language),
        item.description,
      );
    })
    .join("\n");
}

function buildLanguageGuide(
  language: LanguageCode,
  includeLocalizedIndex: boolean,
  priceFacts = "",
) {
  const copy = AI_DISCOVERY_COPY[language];
  const sections = SECTION_ORDER.map((section) =>
    [
      `## ${copy.sections[section]}`,
      "",
      sectionLinks(language, section),
    ].join("\n"),
  );

  const localizedIndex = includeLocalizedIndex
    ? [
        "## Localized AI guides",
        "",
        ...AI_DISCOVERY_LANGUAGES.filter((candidate) => candidate !== "en").map(
          (candidate) =>
            markdownLink(
              AI_DISCOVERY_COPY[candidate].title,
              localizedLlmsUrl(candidate),
              AI_DISCOVERY_COPY[candidate].summary,
            ),
        ),
      ].join("\n")
    : "";

  return [
    `# ${copy.title}`,
    "",
    `> ${copy.summary}`,
    "",
    copy.info,
    "",
    copy.classification,
    "",
    `## ${FACTS_HEADINGS[language]}`,
    buildOwnerFacts(language, KEY_FACT_IDS),
    priceFacts,
    ...sections,
    localizedIndex,
    `## ${FULL_INDEX_HEADINGS[language]}`,
    "",
    markdownLink(
      copy.fullGuideLabel,
      `${SITE_ORIGIN}/llms-full.txt`,
      copy.fullGuideDescription,
    ),
  ]
    .filter(Boolean)
    .join("\n\n")
    .concat("\n");
}

export function buildRootLlmsGuide(prices: CategoryFromPrices | null = null) {
  return buildLanguageGuide("en", true, buildFromPriceFacts(prices));
}

export function buildLocalizedLlmsGuide(language: Exclude<LanguageCode, "en">) {
  return buildLanguageGuide(language, false);
}

export function getDiscoveryItemIds(): readonly AiDiscoveryItemId[] {
  return AI_DISCOVERY_ITEM_IDS;
}
