import type { Metadata } from "next";
import Script from "next/script";
import { chiosMapMarkup, chiosMapVersion } from "@/content/chios-map/markup";
import { getChiosMapSea } from "@/lib/chios-map/sea";
import { buildPageMetadata } from "@/lib/seo";
import "./chios-map.css";

// Preview: kept out of search results until Stratos approves the page and its translations.
export const metadata: Metadata = buildPageMetadata({
  path: "/chios/chios-map/",
  title: "Chios map: beaches, villages, food, drinks & sights",
  description:
    "Interactive map of Chios: pick beaches, villages, tavernas, museums, sights and places for a drink, and we line them up into one day out from Kampos, with drive times and the sea forecast.",
  image: "/images/chios-map/karfas.webp",
  noIndex: true,
});

export default async function Page() {
  const sea = await getChiosMapSea();
  // JSON inside <script type="application/json">: escape "<" so the data can never close the tag.
  const seaJson = JSON.stringify(sea).replace(/</g, "\\u003c");

  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: chiosMapMarkup }} />
      <script id="chios-map-sea" type="application/json" dangerouslySetInnerHTML={{ __html: seaJson }} />
      <Script src={`/chios-map/map.js?v=${chiosMapVersion}`} strategy="afterInteractive" />
    </>
  );
}
