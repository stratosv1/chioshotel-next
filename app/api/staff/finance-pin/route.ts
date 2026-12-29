import { NextRequest, NextResponse } from "next/server";
import { enterPin, getPinState, lockedResponse, setPin } from "@/lib/pyrgos/finance-pin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Access is protected by the staff Basic Auth in proxy.ts (/api/staff/*). See lib/pyrgos/finance-pin.ts.

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({ ok: true, ...(await getPinState(request)) }, { headers });
  } catch (error) {
    console.error("[finance-pin] state failed", error);
    return NextResponse.json({ ok: false, error: "Δεν φόρτωσε το κλείδωμα." }, { status: 500, headers });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const pin = typeof body.pin === "string" ? body.pin : "";
    if (body.action === "lock") return lockedResponse();
    if (body.action === "set") return await setPin(request, pin);
    if (body.action === "enter") return await enterPin(pin);
    return NextResponse.json({ ok: false, error: "Άγνωστη ενέργεια." }, { status: 400, headers });
  } catch (error) {
    console.error("[finance-pin] action failed", error);
    return NextResponse.json({ ok: false, error: "Κάτι πήγε στραβά. Δοκίμασε ξανά." }, { status: 500, headers });
  }
}
