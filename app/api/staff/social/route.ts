import { NextResponse } from "next/server";
import { BufferKeyError, getSocialPlan } from "@/lib/social/buffer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Access is protected by the staff Basic Auth in proxy.ts (/api/staff/*).

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

export async function GET() {
  try {
    return NextResponse.json({ ok: true, data: await getSocialPlan() }, { headers });
  } catch (error) {
    if (error instanceof BufferKeyError) {
      const text = error.message === "missing" ? "Λείπει το κλειδί του Buffer από το Vercel (BUFFER_API_KEY)." : "Το Buffer δεν δέχτηκε το κλειδί. Χρειάζεται νέο στο Vercel (BUFFER_API_KEY).";
      return NextResponse.json({ ok: false, error: text }, { status: 503, headers });
    }
    console.error("[social] Buffer load failed", error);
    return NextResponse.json({ ok: false, error: "Δεν φόρτωσαν οι αναρτήσεις από το Buffer." }, { status: 502, headers });
  }
}
