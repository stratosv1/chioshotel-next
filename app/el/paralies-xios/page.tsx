import type { Metadata } from "next";
import { ChiosBeachesPageTailwind } from "@/components/chios/ChiosBeachesPageTailwind";
import { JsonLd } from "@/components/seo/JsonLd";
import { getLocalizedChiosBeachesPageByPath } from "@/content/chios-beaches";
import { buildChiosBeachesSchema } from "@/content/chios-beaches-schema";
import { buildPageMetadata } from "@/lib/seo";

const PATH = "/el/paralies-xios/";

function getPageData() {
  const data = getLocalizedChiosBeachesPageByPath(PATH);
  if (!data) throw new Error(`Missing Chios beaches content for ${PATH}`);
  return data;
}

export function generateMetadata(): Metadata {
  const data = getPageData();
  // Title/description come from lib/seo-ctr-refresh.ts ({{seasonYear}}).
  return buildPageMetadata({
    path: data.seo.canonicalPath,
    title: data.seo.title,
    description: data.seo.description,
    image: data.seo.ogImage,
  });
}

export default function GreekChiosBeachesPage() {
  const data = getPageData();

  return (
    <>
      <JsonLd data={buildChiosBeachesSchema(data)} />
      <ChiosBeachesPageTailwind data={data} />
    </>
  );
}
