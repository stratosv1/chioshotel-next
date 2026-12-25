import "server-only";
import { getDealsIntentData } from "@/content/deals-intent";
import type { DealsPageData } from "@/content/deals";
import { homePageDe, homePageEl, homePageEn, homePageEs, homePageFr, homePageIt, homePageTr } from "@/content/home";
import type { HomePageData } from "@/content/home";
import { toDealsOffers } from "@/lib/offers/catalog";
import { hasOffersDatabase, listLiveOffers } from "@/lib/offers/store";
import { getPlanDeals } from "@/lib/offers/plan-deals";
import { getPeriodDeals } from "@/lib/offers/period-deals";
import type { OfferLanguage } from "@/lib/offers/types";
import { getDirectDiscounts } from "@/lib/ai-assistant/room-type-cards";

const homeByLanguage: Record<OfferLanguage, HomePageData> = {
  en: homePageEn,
  el: homePageEl,
  fr: homePageFr,
  de: homePageDe,
  it: homePageIt,
  es: homePageEs,
  tr: homePageTr,
};

export type LiveDealsPageProps = {
  data: DealsPageData;
  lastMinute: HomePageData["lastMinute"];
};

/**
 * Deals page data with offers managed from /staff/offers.
 * The common direct-booking policy is always shown; if the database is unreachable
 * the page simply has no offer cards.
 */
export async function getLiveDealsPage(language: OfferLanguage): Promise<LiveDealsPageProps> {
  const base = getDealsIntentData(language);
  let offers: DealsPageData["offers"] = [];
  let directPolicy: DealsPageData["directPolicy"] = [];

  let planDeals: DealsPageData["planDeals"] = [];
  let periodDeals: DealsPageData["periodDeals"] = [];
  if (hasOffersDatabase()) {
    const [stored, fromPlan, fromPeriods, discounts] = await Promise.all([
      listLiveOffers().catch((error) => {
        console.error("Offers: showing no offer cards", error);
        return null;
      }),
      getPlanDeals(language),
      getPeriodDeals(language),
      getDirectDiscounts(),
    ]);
    if (stored) offers = toDealsOffers(stored, language);
    planDeals = fromPlan;
    periodDeals = fromPeriods;
    if (discounts) {
      directPolicy = [
        { nights: "1–2", percent: discounts.nights1to2 },
        { nights: "3–4", percent: discounts.nights3to4 },
        { nights: "5–6", percent: discounts.nights5to6 },
        { nights: "7+", percent: discounts.nights7plus },
      ];
    }
  }

  const nextExpiry =
    offers
      .map((offer) => offer.validUntil)
      .filter((value): value is string => Boolean(value))
      .sort()[0] ?? "";

  return {
    data: { ...base, offers, directPolicy, planDeals, periodDeals, countdown: { ...base.countdown, targetIso: nextExpiry } },
    lastMinute: homeByLanguage[language].lastMinute,
  };
}
