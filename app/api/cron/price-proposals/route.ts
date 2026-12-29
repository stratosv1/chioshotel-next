import { NextRequest, NextResponse } from "next/server";
import { recomputeProposals } from "@/lib/pricing/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Every Monday: rebuilds the proposals shown at /staff/pricing. Changes no price anywhere.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const result = await recomputeProposals();
    return NextResponse.json({ ok: true, ...(result ?? { skipped: "no limits yet" }) });
  } catch (error) {
    console.error("price proposals cron failed", error);
    return NextResponse.json({ ok: false, error: "Run failed" }, { status: 500 });
  }
}
