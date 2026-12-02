import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { DEALS_PAGE_PATHS } from "@/lib/offers/catalog";
import { athensToday, deletePeriodOffer, listPeriodOffers, parsePeriodOffer, savePeriodOffer } from "@/lib/offers/period-offers";
import { upcomingMonths } from "@/lib/offers/offer-pricing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Weekend / weekday offers by month (owner, 2026-12-02).
// Access is protected by the staff Basic Auth in proxy.ts (/api/staff/*).

function noStore(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

async function payload() {
  const today = athensToday();
  const offers = (await listPeriodOffers()).map((offer) => ({
    ...offer,
    live: offer.active && upcomingMonths(offer.months, today).length > 0,
    over: upcomingMonths(offer.months, today).length === 0,
  }));
  return { ok: true, offers, today };
}

function refreshDealsPages() {
  for (const path of Object.values(DEALS_PAGE_PATHS)) revalidatePath(path);
}

export async function GET() {
  try {
    return noStore(await payload());
  } catch (error) {
    console.error("staff period offers GET failed", error);
    return noStore({ ok: false, error: "Δεν φορτώθηκαν οι προσφορές." }, 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const input = parsePeriodOffer(body);
    if (typeof input === "string") return noStore({ ok: false, error: input }, 400);
    const id = Number(body?.id);
    await savePeriodOffer(input, Number.isInteger(id) && id > 0 ? id : undefined);
    refreshDealsPages();
    return noStore(await payload());
  } catch (error) {
    console.error("staff period offers POST failed", error);
    return noStore({ ok: false, error: "Η αποθήκευση απέτυχε." }, 500);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const id = Number(request.nextUrl.searchParams.get("id"));
    if (!Number.isInteger(id) || id <= 0) return noStore({ ok: false, error: "Μη έγκυρο id." }, 400);
    await deletePeriodOffer(id);
    refreshDealsPages();
    return noStore(await payload());
  } catch (error) {
    console.error("staff period offers DELETE failed", error);
    return noStore({ ok: false, error: "Η διαγραφή απέτυχε." }, 500);
  }
}
