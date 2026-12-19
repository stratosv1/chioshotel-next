import type { Metadata } from "next";
import Script from "next/script";
import { chiosMapMarkup, chiosMapVersion } from "@/content/chios-map/markup";
import { chiosMapIsPublic, chiosMapPath } from "@/content/chios-map/launch";
import { chiosMapFaq, chiosMapLists, chiosMapSeo } from "@/content/chios-map/seo";
import { ChiosMapGuide } from "@/components/chios/ChiosMapGuide";
import { JsonLd } from "@/components/seo/JsonLd";
import { getChiosMapSea } from "@/lib/chios-map/sea";
import { buildPageMetadata } from "@/lib/seo";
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
import "./chios-map.css";

// Stays out of search results until chiosMapIsPublic is switched on (content/chios-map/launch.ts).
export function generateMetadata(): Metadata {
  return buildPageMetadata({
    path: chiosMapPath,
    title: chiosMapSeo.title,
    description: chiosMapSeo.description,
    image: chiosMapSeo.image,
    imageAlt: "Interactive map of Chios with beaches, villages and sights",
    noIndex: !chiosMapIsPublic,
  });
}

function buildChiosMapSchema() {
  const title = resolveSeoDynamicTokens(chiosMapSeo.title, chiosMapPath);

  return buildSchemaGraph([
    buildOrganizationSchema(),
    buildWebsiteSchema(),
    buildImageSchema({ url: chiosMapSeo.image, alt: "Karfas beach, Chios" }, chiosMapPath),
    buildBreadcrumbSchema(chiosMapPath, [
      { name: "Chios Island", path: "/chios-island/" },
      { name: "Chios map", path: chiosMapPath },
    ]),
    buildWebPageSchema({
      path: chiosMapPath,
      title,
      description: chiosMapSeo.description,
      image: chiosMapSeo.image,
      pageType: "CollectionPage",
      breadcrumbs: [{ name: "Chios map", path: chiosMapPath }],
    }),
    buildItemListSchema({
      path: chiosMapPath,
      name: "Places on the Chios map",
      items: chiosMapLists.flatMap((list) =>
        list.items.flatMap((item) =>
          item.href ? [{ name: item.name, url: item.href, description: item.text }] : [],
        ),
      ),
    }),
    buildFaqSchema({ path: chiosMapPath, questions: chiosMapFaq }),
  ]);
}

export default async function Page() {
  const sea = await getChiosMapSea();
  // JSON inside <script type="application/json">: escape "<" so the data can never close the tag.
  const seaJson = JSON.stringify(sea).replace(/</g, "\\u003c");

  const markup = chiosMapMarkup.replace(
    /<h1>[\s\S]*?<\/h1>\s*<p>[\s\S]*?<\/p>/,
    chiosMapSeo.headingHtml + chiosMapSeo.introHtml,
  );

  return (
    <>
      <JsonLd data={buildChiosMapSchema()} />
      <div dangerouslySetInnerHTML={{ __html: markup }} />
      <ChiosMapGuide />
      <script id="chios-map-sea" type="application/json" dangerouslySetInnerHTML={{ __html: seaJson }} />
      <Script src={`/chios-map/map.js?v=${chiosMapVersion}`} strategy="afterInteractive" />
    </>
  );
}
