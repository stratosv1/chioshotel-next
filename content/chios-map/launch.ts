/**
 * Launch switch for the Chios map pages (all languages). While false they stay noindex,
 * out of the sitemap and unlinked. Set to true to publish: index + sitemap + hub links.
 */
export const chiosMapIsPublic: boolean = false;

export const chiosMapPaths = {
  en: "/chios/chios-map/",
  el: "/el/xartis-xios/",
} as const;

export type ChiosMapLocale = keyof typeof chiosMapPaths;
