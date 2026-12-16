import sitemap from "@/app/sitemap";
import { buildLlmsFullGuide } from "@/lib/llms-full-guide";
import { getCategoryFromPrices } from "@/lib/booking-core/category-from-prices";

export const dynamic = "force-static";
// Once a day is enough for the "from" prices.
export const revalidate = 86400;

export async function GET() {
  const canonicalUrls = sitemap().map((entry) => entry.url);
  const body = buildLlmsFullGuide(canonicalUrls, await getCategoryFromPrices());

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control":
        "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
