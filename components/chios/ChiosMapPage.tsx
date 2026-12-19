import type { Metadata } from "next";
import Script from "next/script";
import { ChiosMapGuide } from "@/components/chios/ChiosMapGuide";
import { JsonLd } from "@/components/seo/JsonLd";
import { chiosMapIsPublic, chiosMapPaths, type ChiosMapLocale } from "@/content/chios-map/launch";
import { chiosMapMarkup, chiosMapVersion } from "@/content/chios-map/markup";
import { chiosMapMarkupEl, chiosMapVersionEl } from "@/content/chios-map/markup-el";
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
        en: absoluteUrl(chiosMapPaths.en),
        el: absoluteUrl(chiosMapPaths.el),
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
