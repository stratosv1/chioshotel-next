import "server-only";
import { unstable_cache } from "next/cache";
import type { SocialPlan, SocialPost, SocialStatus } from "./types";

// Read-only view of the Buffer queue for the staff dashboard. The key lives in Vercel as
// BUFFER_API_KEY and never reaches the browser.
// Free plan: 600 calls a day, shared with every other use of the account, so Buffer is asked
// at most once an hour (https://developers.buffer.com/guides/api-limits.md).

const ENDPOINT = "https://api.buffer.com";
const ORGANIZATION_ID = "6b2fdc1e7343b90fe364c5ea";
const HOUR = 3_600_000;
const ERROR_DAYS = 7;

const QUERY = `query StaffSocialPlan($organizationId: OrganizationId!) {
  posts(first: 50, input: {
    organizationId: $organizationId,
    filter: { status: [scheduled, sending, needs_approval, draft, error] },
    sort: [{ field: dueAt, direction: asc }, { field: createdAt, direction: desc }]
  }) {
    edges { node {
      id text status dueAt channelService schedulingType
      error { message }
      assets { thumbnail mimeType }
    } }
  }
}`;

type BufferPost = {
  id: string;
  text: string | null;
  status: SocialStatus;
  dueAt: string | null;
  channelService: string;
  schedulingType: string | null;
  error: { message: string } | null;
  assets: { thumbnail: string | null; mimeType: string | null }[];
};

export class BufferKeyError extends Error {}

const toPost = (post: BufferPost): SocialPost => ({
  id: post.id,
  channel: post.channelService,
  status: post.status,
  reminder: post.schedulingType === "notification",
  text: post.text ?? "",
  dueAt: post.dueAt,
  thumbnail: post.assets[0]?.thumbnail ?? null,
  images: post.assets.length,
  video: post.assets.some((asset) => asset.mimeType?.startsWith("video/")),
  error: post.error?.message ?? null,
});

async function loadPlan(): Promise<SocialPlan> {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.BUFFER_API_KEY}` },
    body: JSON.stringify({ query: QUERY, variables: { organizationId: ORGANIZATION_ID } }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (response.status === 401 || response.status === 403) throw new BufferKeyError("rejected");
  const json = await response.json().catch(() => null);
  const edges = json?.data?.posts?.edges;
  if (!response.ok || !Array.isArray(edges)) {
    throw new Error(`Buffer ${response.status}: ${json?.errors?.[0]?.message ?? "unexpected answer"}`);
  }
  const oldest = Date.now() - ERROR_DAYS * 24 * HOUR;
  const posts = edges
    .map((edge: { node: BufferPost }) => toPost(edge.node))
    .filter((post: SocialPost) => post.status !== "error" || !post.dueAt || Date.parse(post.dueAt) > oldest);
  return { posts, fetchedAt: new Date().toISOString() };
}

// The hour is part of the cache key: the first visit of an hour waits for fresh posts instead of
// getting the previous visit's list, which could be days old. Failures are not cached.
const planOfHour = unstable_cache((_hour: number) => loadPlan(), ["staff-social-plan-v1"], { revalidate: 3600 });

export async function getSocialPlan(): Promise<SocialPlan> {
  if (!process.env.BUFFER_API_KEY) throw new BufferKeyError("missing");
  return planOfHour(Math.floor(Date.now() / HOUR));
}
