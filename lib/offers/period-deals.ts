import "server-only";
import type { PeriodDeal } from "@/content/deals";
import { roomDefaults } from "@/lib/offers/catalog";
import { categoriesLabel, kindNights, kindTitle, monthLabel, percentOff } from "@/lib/offers/offer-labels";
import type { OfferCategory, PeriodOffer } from "@/lib/offers/offer-pricing";
import { listLivePeriodOffers } from "@/lib/offers/period-offers";
import type { OfferLanguage, OfferRoomKey } from "@/lib/offers/types";
import { ROOM_FINDER_HREFS } from "@/lib/room-finder-cta-routing";

// Weekend / weekday offers (owner, 2026-12-02) → cards on the deals pages. The card sends the
// guest to the AI Room Finder, which already quotes the reduced price for those nights.

const ROOM_KEY: Record<OfferCategory, OfferRoomKey> = {
  economy: "economy-double",
  first_floor: "first-floor-double",
  ground_floor: "ground-floor-double",
  apartment: "family-apartment",
};

const HERO_IMAGE = "/images/rooms/double-triple-room.jpg";

export function toPeriodDeals(offers: PeriodOffer[], language: OfferLanguage): PeriodDeal[] {
  return offers.map((offer) => {
    const single = offer.categories.length === 1 ? roomDefaults(ROOM_KEY[offer.categories[0]], language) : null;
    const title = kindTitle(offer.kind, language);
    return {
      id: `period-${offer.id}`,
      kind: offer.kind,
      title,
      nights: kindNights(offer.kind, language),
      months: offer.months.map((month) => monthLabel(month, language)),
      rooms: categoriesLabel(offer.categories, language),
      discount: offer.discount,
      discountLabel: percentOff(offer.discount, language),
      image: single?.image ?? HERO_IMAGE,
      imageAlt: single?.imageAlt || title,
      roomFinderHref: ROOM_FINDER_HREFS[language],
    };
  });
}

/** Live weekend / weekday offers for one language; never breaks the page (empty list on any error). */
export async function getPeriodDeals(language: OfferLanguage): Promise<PeriodDeal[]> {
  try {
    return toPeriodDeals(await listLivePeriodOffers(), language);
  } catch (error) {
    console.error("Period offers: could not load", error);
    return [];
  }
}
