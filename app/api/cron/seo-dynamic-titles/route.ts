import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { seoCtrRefreshOverrides, seoCtrRefreshPaths } from "@/lib/seo-ctr-refresh";
import { resolveSeoDynamicTokens } from "@/lib/seo-dynamic-tokens";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

// Daily: re-render the pages whose titles carry {{seasonYear}}, {{easterYear}}
// or {{currentMonth}} so the year/month in <title> follows the calendar instead
// of freezing at the last deploy. Only these ~26 paths are revalidated (cheap
// on the Hobby plan). Add ?dry=1 to see the resolved titles without revalidating.
export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (!cronSecret) {
    console.error("[seo-dynamic-titles] CRON_SECRET is not configured.");
    return json({ ok: false, error: "Cron security is not configured." }, 503);
  }

  if (request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    return json({ ok: false, error: "Unauthorized." }, 401);
  }

  const dryRun = request.nextUrl.searchParams.get("dry") === "1";
  const titles = seoCtrRefreshPaths.map((path) => ({
    path,
    title: resolveSeoDynamicTokens(seoCtrRefreshOverrides.get(path)!.title, path),
  }));

  if (!dryRun) {
    for (const { path } of titles) {
      revalidatePath(path);
    }
  }

  return json({ ok: true, dryRun, revalidated: dryRun ? 0 : titles.length, titles });
}
