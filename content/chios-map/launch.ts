/**
 * Launch switch for the Chios map pages (all languages). While false they stay noindex,
 * out of the sitemap and unlinked. Set to true to publish: index + sitemap + hub links.
 */
export const chiosMapIsPublic: boolean = true;

export const chiosMapPaths = {
  en: "/chios/chios-map/",
  el: "/el/xartis-xios/",
  fr: "/fr/carte-chios/",
  de: "/de/chios-karte/",
  it: "/it/mappa-chios/",
  es: "/es/mapa-quios/",
  tr: "/tr/sakiz-adasi-haritasi/",
} as const;

export type ChiosMapLocale = keyof typeof chiosMapPaths;

/** Label of the link to the map on the beach guide of each language. */
export const chiosMapBeachLinkLabels: Record<ChiosMapLocale, string> = {
  en: "Chios map: plan your day",
  el: "Χάρτης Χίου: φτιάξε τη μέρα σου",
  fr: "Carte de Chios : votre journée",
  de: "Chios Karte: Tag planen",
  it: "Mappa di Chios: la tua giornata",
  es: "Mapa de Quíos: organiza tu día",
  tr: "Sakız Adası haritası: gününüzü planlayın",
};

/** Label and short note of the map link in the site menu and footer. */
export const chiosMapMenuLabels: Record<ChiosMapLocale, { label: string; text: string }> = {
  en: { label: "Chios Map", text: "Plan your day trip" },
  el: { label: "Χάρτης Χίου", text: "Φτιάξτε την εκδρομή σας" },
  fr: { label: "Carte de Chios", text: "Préparez votre excursion" },
  de: { label: "Chios Karte", text: "Tagesausflug planen" },
  it: { label: "Mappa di Chios", text: "Organizza la tua gita" },
  es: { label: "Mapa de Quíos", text: "Organiza tu excursión" },
  tr: { label: "Sakız Adası haritası", text: "Günlük gezinizi planlayın" },
};
