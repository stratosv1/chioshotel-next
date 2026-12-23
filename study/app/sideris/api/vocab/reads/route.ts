import { NextRequest, NextResponse } from "next/server";
import { getSiderisSession } from "@/lib/sideris/auth";
import { addDeckRead } from "@/lib/sideris/deck-reads";
import { LRN_GLOSSARIES } from "@/lib/sideris/lrn";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (!(await getSiderisSession())) {
    return NextResponse.json({ error: "Δεν είσαι συνδεδεμένος." }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const topic = LRN_GLOSSARIES.find((g) => g.slug === body?.slug);
  if (!topic) {
    return NextResponse.json({ error: "Άγνωστο πακέτο καρτών." }, { status: 400 });
  }
  try {
    await addDeckRead(topic.slug);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("sideris deck reads:", error);
    return NextResponse.json({ error: "Η καταγραφή απέτυχε." }, { status: 500 });
  }
}
