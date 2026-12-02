import { NextRequest, NextResponse } from "next/server";
import { DEALS_PAGE_PATHS, toDealsOffers } from "@/lib/offers/catalog";
import { periodOfferLine, percentOff, pickLang, type OfferLang } from "@/lib/offers/offer-labels";
import { listLivePeriodOffers } from "@/lib/offers/period-offers";
import { getPlanDeals } from "@/lib/offers/plan-deals";
import { hasOffersDatabase, listLiveOffers } from "@/lib/offers/store";

export const runtime = "nodejs";

// Every live offer the owner created (weekend / weekday by month, room deals from the plan,
// offers on the deals page), as short lines for the AI Room Finder chat (owner, 2026-12-02).

const LOCALE: Record<OfferLang, string> = { el: "el-GR", en: "en-GB", fr: "fr-FR", de: "de-DE", it: "it-IT", es: "es-ES", tr: "tr-TR" };
const ROOM_WORD: Record<OfferLang, string> = { el: "Δωμάτιο", en: "Room", fr: "Chambre", de: "Zimmer", it: "Camera", es: "Habitación", tr: "Oda" };
const CODE_WORD: Record<OfferLang, string> = { el: "κωδικός", en: "code", fr: "code", de: "Code", it: "codice", es: "código", tr: "kod" };

function day(iso: string, lang: OfferLang) {
  return new Intl.DateTimeFormat(LOCALE[lang], { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));
}

async function safe<T>(work: Promise<T>, fallback: T, label: string) {
  try {
    return await work;
  } catch (error) {
    console.error(`Room Finder offers: ${label} unavailable`, error);
    return fallback;
  }
}

export async function GET(request: NextRequest) {
  const lang = pickLang((request.nextUrl.searchParams.get("lang") || "en").toLowerCase());
  if (!hasOffersDatabase()) return NextResponse.json({ ok: true, lines: [], dealsUrl: DEALS_PAGE_PATHS[lang] });

  const [period, roomDeals, pageOffers] = await Promise.all([
    safe(listLivePeriodOffers(), [], "period offers"),
    safe(getPlanDeals(lang), [], "room deals"),
    safe(listLiveOffers(), [], "page offers"),
  ]);

  const lines = [
    ...period.map((offer) => periodOfferLine(offer, lang)),
    ...roomDeals.map(
      (deal) => `${ROOM_WORD[lang]} ${deal.room} (${deal.title}) · ${day(deal.from, lang)} – ${day(deal.to, lang)} · ${percentOff(deal.discount, lang)}`,
    ),
    ...toDealsOffers(pageOffers, lang).map((offer) =>
      [offer.title, offer.discountLabel, offer.couponCode ? `${CODE_WORD[lang]} ${offer.couponCode}` : ""].filter(Boolean).join(" · "),
    ),
  ].slice(0, 12);

  return NextResponse.json(
    { ok: true, lines, dealsUrl: DEALS_PAGE_PATHS[lang] },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
  );
}
