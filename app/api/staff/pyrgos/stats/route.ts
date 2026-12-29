import { NextRequest, NextResponse } from "next/server";
import { financeLocked } from "@/lib/pyrgos/finance-pin";
import { getSeasonStats } from "@/lib/pyrgos/stats";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Access is protected by the staff Basic Auth in proxy.ts (/api/staff/*). Read-only.

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

export async function GET(request: NextRequest) {
  const locked = await financeLocked(request);
  if (locked) return locked;
  try {
    const season = Number(request.nextUrl.searchParams.get("season")) || undefined;
    return NextResponse.json({ ok: true, ...(await getSeasonStats(season)) }, { headers });
  } catch (error) {
    console.error("[pyrgos] stats failed", error);
    return NextResponse.json({ ok: false, error: "Τα στατιστικά δεν φόρτωσαν." }, { status: 500, headers });
  }
}
