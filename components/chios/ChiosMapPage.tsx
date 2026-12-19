import type { Metadata } from "next";
import Script from "next/script";
import { ChiosMapGuide } from "@/components/chios/ChiosMapGuide";
import { JsonLd } from "@/components/seo/JsonLd";
import { chiosMapIsPublic, chiosMapPaths, type ChiosMapLocale } from "@/content/chios-map/launch";
import { chiosMapMarkup, chiosMapVersion } from "@/content/chios-map/markup";
import { chiosMapMarkupEl, chiosMapVersionEl } from "@/content/chios-map/markup-el";
import * as mapDe from "@/content/chios-map/markup-de";
import * as mapEs from "@/content/chios-map/markup-es";
import * as mapFr from "@/content/chios-map/markup-fr";
import * as mapIt from "@/content/chios-map/markup-it";
import * as mapTr from "@/content/chios-map/markup-tr";
import { chiosMapContent } from "@/content/chios-map/seo";
import { getChiosMapSea } from "@/lib/chios-map/sea";
import { absoluteUrl, buildPageMetadata } from "@/lib/seo";
import { resolveSeoDynamicTokens } from "@/lib/seo-dynamic-tokens";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildImageSchema,
  buildItemListSchema,
  buildOrganizationSchema,
  buildSchemaGraph,
  buildWebPageSchema,
  buildWebsiteSchema,
} from "@/lib/structured-data";

const maps = {
  en: { markup: chiosMapMarkup, script: `/chios-map/map.js?v=${chiosMapVersion}` },
  el: { markup: chiosMapMarkupEl, script: `/chios-map/map.el.js?v=${chiosMapVersionEl}` },
  fr: { markup: mapFr.markup, script: `/chios-map/map.fr.js?v=${mapFr.version}` },
  de: { markup: mapDe.markup, script: `/chios-map/map.de.js?v=${mapDe.version}` },
  it: { markup: mapIt.markup, script: `/chios-map/map.it.js?v=${mapIt.version}` },
  es: { markup: mapEs.markup, script: `/chios-map/map.es.js?v=${mapEs.version}` },
  tr: { markup: mapTr.markup, script: `/chios-map/map.tr.js?v=${mapTr.version}` },
} satisfies Record<ChiosMapLocale, unknown>;

// Stays out of search results until chiosMapIsPublic is switched on (content/chios-map/launch.ts).
export function buildChiosMapMetadata(locale: ChiosMapLocale): Metadata {
  const { path, seo, imageAlt } = chiosMapContent[locale];

  return {
    ...buildPageMetadata({
      path,
      title: seo.title,
      description: seo.description,
      image: seo.image,
      imageAlt,
      noIndex: !chiosMapIsPublic,
    }),
    alternates: {
      canonical: absoluteUrl(path),
      languages: {
        ...Object.fromEntries(
          Object.entries(chiosMapPaths).map(([language, localizedPath]) => [language, absoluteUrl(localizedPath)]),
        ),
        "x-default": absoluteUrl(chiosMapPaths.en),
      },
    },
  };
}

function buildChiosMapSchema(locale: ChiosMapLocale) {
  const { path, seo, lists, faq, breadcrumbs, photoAlt, listName } = chiosMapContent[locale];

  return buildSchemaGraph([
    buildOrganizationSchema(),
    buildWebsiteSchema(),
    buildImageSchema({ url: seo.image, alt: photoAlt }, path),
    buildBreadcrumbSchema(path, breadcrumbs),
    buildWebPageSchema({
      path,
      title: resolveSeoDynamicTokens(seo.title, path),
      description: seo.description,
      image: seo.image,
      pageType: "CollectionPage",
      breadcrumbs,
    }),
    buildItemListSchema({
      path,
      name: listName,
      items: lists.flatMap((list) =>
        list.items.flatMap((item) =>
          item.href ? [{ name: item.name, url: item.href, description: item.text }] : [],
        ),
      ),
    }),
    buildFaqSchema({ path, questions: faq }),
  ]);
}

export async function ChiosMapPage({ locale }: { locale: ChiosMapLocale }) {
  const { seo } = chiosMapContent[locale];
  const sea = await getChiosMapSea(locale);
  // JSON inside <script type="application/json">: escape "<" so the data can never close the tag.
  const seaJson = JSON.stringify(sea).replace(/</g, "\\u003c");
  const markup = maps[locale].markup.replace(
    /<h1>[\s\S]*?<\/h1>\s*<p>[\s\S]*?<\/p>/,
    seo.headingHtml + seo.introHtml,
  );

  return (
    <>
      <JsonLd data={buildChiosMapSchema(locale)} />
      <div dangerouslySetInnerHTML={{ __html: markup }} />
      <ChiosMapGuide locale={locale} />
      <script id="chios-map-sea" type="application/json" dangerouslySetInnerHTML={{ __html: seaJson }} />
      <Script src={maps[locale].script} strategy="afterInteractive" />
    </>
  );
}
