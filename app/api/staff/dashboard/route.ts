import { NextRequest, NextResponse } from "next/server";
import { ActionError } from "@/lib/pyrgos/actions";
import { getDashboardDay, getDashboardNumbers, markPaid } from "@/lib/pyrgos/dashboard";
import { financeLocked } from "@/lib/pyrgos/finance-pin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Access is protected by the staff Basic Auth in proxy.ts (/api/staff/*).

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

export async function GET(request: NextRequest) {
  const day = request.nextUrl.searchParams.get("day");
  if (day !== null && !/^\d{4}-\d{2}-\d{2}$/.test(day)) return NextResponse.json({ ok: false, error: "Μη έγκυρη ημέρα." }, { status: 400, headers });
  // The day is open; the season's numbers need the PIN.
  if (day === null) {
    const locked = await financeLocked(request);
    if (locked) return locked;
  }
  try {
    return NextResponse.json({ ok: true, data: day ? await getDashboardDay(day) : await getDashboardNumbers() }, { headers });
  } catch (error) {
    console.error("[dashboard] load failed", error);
    return NextResponse.json({ ok: false, error: day ? "Δεν φόρτωσε η ημέρα." : "Δεν φόρτωσαν τα νούμερα." }, { status: 500, headers });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const id = String(body.bookingId ?? "").trim();
    if (body.action !== "paid" || typeof body.paid !== "boolean" || !/^\d{1,12}$/.test(id)) {
      return NextResponse.json({ ok: false, error: "Μη έγκυρα στοιχεία." }, { status: 400, headers });
    }
    const saved = await markPaid(id, body.paid);
    if (!saved) return NextResponse.json({ ok: false, error: "Η κράτηση δεν βρέθηκε." }, { status: 404, headers });
    return NextResponse.json({ ok: true, beds24: saved.beds24 }, { headers });
  } catch (error) {
    if (error instanceof ActionError) return NextResponse.json({ ok: false, error: error.message }, { status: error.status, headers });
    console.error("[dashboard] action failed", error);
    return NextResponse.json({ ok: false, error: "Η αποθήκευση απέτυχε." }, { status: 500, headers });
  }
}
