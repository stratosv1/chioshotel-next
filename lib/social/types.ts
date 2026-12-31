export type SocialStatus = "scheduled" | "sending" | "needs_approval" | "draft" | "error";

export type SocialPost = {
  id: string;
  /** instagram, facebook, tiktok, ... as Buffer names them. */
  channel: string;
  status: SocialStatus;
  /** Buffer only sends a reminder to the phone and a person publishes (Stories with a link). */
  reminder: boolean;
  text: string;
  dueAt: string | null;
  thumbnail: string | null;
  images: number;
  video: boolean;
  error: string | null;
};

export type SocialPlan = { posts: SocialPost[]; fetchedAt: string };
