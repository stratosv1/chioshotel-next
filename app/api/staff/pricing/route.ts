import { NextRequest, NextResponse } from "next/server";
import { decideProposals, parseLimits, pricingOverview, recomputeProposals, saveLimits } from "@/lib/pricing/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Price proposals (owner, 2026-12-30). An approval is only stored here: nothing is sent to Beds24.
// Access is protected by the staff Basic Auth in proxy.ts (/api/staff/*).

function noStore(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET() {
  try {
    return noStore({ ok: true, ...(await pricingOverview()) });
  } catch (error) {
    console.error("staff pricing GET failed", error);
    return noStore({ ok: false, error: "Δεν φορτώθηκαν οι προτάσεις." }, 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    let notice: string | undefined;
    if (body?.action === "limits") {
      const limits = parseLimits(body.limits);
      if (typeof limits === "string") return noStore({ ok: false, error: limits }, 400);
      await saveLimits(limits);
      await recomputeProposals();
    } else if (body?.action === "recompute") {
      if (!(await recomputeProposals())) return noStore({ ok: false, error: "Συμπλήρωσε πρώτα τα όρια τιμών." }, 400);
    } else if (body?.action === "decide" && ["approved", "rejected", "pending"].includes(body.status)) {
      const ids = (Array.isArray(body.ids) ? body.ids : []).map(Number).filter((id: number) => Number.isInteger(id) && id > 0);
      if (!ids.length) return noStore({ ok: false, error: "Δεν διάλεξες πρόταση." }, 400);
      if ((await decideProposals(ids, body.status)) < ids.length) notice = "Η λίστα είχε ανανεωθεί στο μεταξύ. Έλεγξε ξανά τις προτάσεις.";
    } else {
      return noStore({ ok: false, error: "Μη έγκυρη ενέργεια." }, 400);
    }
    return noStore({ ok: true, notice, ...(await pricingOverview()) });
  } catch (error) {
    console.error("staff pricing POST failed", error);
    return noStore({ ok: false, error: "Η αποθήκευση απέτυχε." }, 500);
  }
}
