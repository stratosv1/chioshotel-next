import { NextRequest, NextResponse } from "next/server";
import { athensDate } from "@/lib/crm/bulk-email";
import { sendGreetingBatch } from "@/lib/crm/greetings";
import type { EmailLanguage } from "@/lib/crm/email-design";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

// Sends what is left of the Christmas 2026 greetings, up to the daily limit,
// without anyone pressing the button (owner, 2026-12-20). Only for these dates:
// next year's greetings need a new decision. The ?run=morning call picks up
// whatever the evening run could not fit inside the 24-hour limit.
const FIRST_DAY = "2026-12-21";
const LAST_DAY = "2026-12-31";
const LAST_CHRISTMAS_DAY = "2026-12-26";
const BUDGET_MS = 230_000;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const today = athensDate();
  if (today < FIRST_DAY || today > LAST_DAY) return NextResponse.json({ ok: true, skipped: "outside dates" });

  // After Boxing Day nobody gets "Merry Christmas"; the Turkish email is a New Year wish.
  const languages: EmailLanguage[] = today <= LAST_CHRISTMAS_DAY ? ["el", "en", "tr"] : ["tr"];
  const canWait = request.nextUrl.searchParams.get("run") !== "morning";
  const started = Date.now();
  let sent = 0;
  let failed = 0;
  let remaining = 0;
  try {
    while (Date.now() - started < BUDGET_MS) {
      const result = await sendGreetingBatch("christmas", languages, false);
      sent += result.sent;
      failed += result.failed;
      remaining = result.remaining;
      // A failing batch usually means a quota or key problem: stop, do not burn through the list.
      if (remaining <= 0 || result.failed > 1) break;
      if (result.limitReached) {
        // Yesterday's emails leave the 24-hour window one by one.
        if (!canWait) break;
        await sleep(20_000);
      } else {
        await sleep(1_000);
      }
    }
    console.log("christmas greetings run", { today, sent, failed, remaining });
    return NextResponse.json({ ok: true, sent, failed, remaining });
  } catch (error) {
    console.error("christmas greetings cron failed", error);
    return NextResponse.json({ ok: false, sent, failed, error: "Run failed" }, { status: 500 });
  }
}
