import "server-only";
import { pickLang, promoLabel } from "@/lib/offers/offer-labels";
import { quoteWithOffers, type NightPrice, type OfferRules, type OfferSource } from "@/lib/offers/offer-pricing";
import { loadOfferRules } from "@/lib/offers/period-offers";

// Prices the AI Room Finder quotes with the owner's offers (owner, 2026-12-02): per night the
// bigger of the direct-booking discount and the offer applies; the card is marked as an offer.

export { loadOfferRules };

export type OfferPricing = {
  directTotal: number;
  saving: number;
  promoLabel: string;
  promoPercent: number;
  promoSource: OfferSource;
};

/** A booking_core.search_availability row → offer price, or null when no offer beats the usual price. */
export function priceRowWithOffers(row: any, rules: OfferRules, language: string): OfferPricing | null {
  const nightly = (Array.isArray(row?.nightly_prices) ? row.nightly_prices : []) as NightPrice[];
  const quote = quoteWithOffers(
    rules,
    Number(row?.room_number),
    nightly,
    Number(row?.original_total) || 0,
    Number(row?.direct_discount_percent) || 0,
  );
  if (!quote) return null;
  // Only ever lower than the usual direct price.
  const usual = Number(row?.direct_total);
  if (Number.isFinite(usual) && quote.directTotal >= usual) return null;
  return {
    directTotal: quote.directTotal,
    saving: quote.saving,
    promoLabel: promoLabel(quote.source, quote.percent, quote.offerNights, quote.nights, pickLang(language)),
    promoPercent: quote.percent,
    promoSource: quote.source,
  };
}
