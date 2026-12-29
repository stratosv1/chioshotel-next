import { NextRequest, NextResponse } from "next/server";
import { financeLocked } from "@/lib/pyrgos/finance-pin";
import { getBreakdown } from "@/lib/pyrgos/breakdown";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Access is protected by the staff Basic Auth in proxy.ts (/api/staff/*). Read-only.

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

export async function GET(request: NextRequest) {
  const locked = await financeLocked(request);
  if (locked) return locked;
  try {
    const data = await getBreakdown(request.nextUrl.searchParams);
    if (!data) return NextResponse.json({ ok: false, error: "Μη έγκυρο αίτημα." }, { status: 400, headers });
    return NextResponse.json({ ok: true, data }, { headers });
  } catch (error) {
    console.error("[pyrgos] breakdown failed", error);
    return NextResponse.json({ ok: false, error: "Δεν φόρτωσε η ανάλυση." }, { status: 500, headers });
  }
}
