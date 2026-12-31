"use client";

import { useEffect, useState } from "react";
import { CLAUDE_ONCE, CLAUDE_TASKS_AS_OF, CLAUDE_WEEKLY } from "@/lib/social/claude-tasks";
import type { SocialPlan, SocialPost } from "@/lib/social/types";

const CHANNEL: Record<string, string> = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok" };
const muted = "text-xs text-[#6d5d4e]";
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5b3a29]";

const inAthens = (iso: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("el-GR", { ...options, timeZone: "Europe/Athens" }).format(new Date(iso));
const dayAndTime = (iso: string) => `${inAthens(iso, { weekday: "short", day: "numeric", month: "short" })}, ${inAthens(iso, { hour: "2-digit", minute: "2-digit", hour12: false })}`;

/** The same picture at the same minute on two channels is one post for the reader. */
function groupPosts(posts: SocialPost[]) {
  const groups = new Map<string, SocialPost[]>();
  for (const post of posts) {
    const key = post.dueAt && post.thumbnail ? `${post.dueAt}|${post.thumbnail}` : post.id;
    groups.set(key, [...(groups.get(key) ?? []), post]);
  }
  // Drafts without a date go last.
  return [...groups.values()].sort((a, b) => (a[0].dueAt ?? "9").localeCompare(b[0].dueAt ?? "9"));
}

/** First line of the caption, without a leading flag; Story reminders carry only a link. */
function titleOf(post: SocialPost) {
  const line = post.text.split("\n").find((part) => part.trim())?.replace(/^\p{Regional_Indicator}{2}\s*/u, "").trim() ?? "";
  if (!line || /^https?:\/\/\S+$/.test(line)) return post.reminder ? "Υπενθύμιση για Story" : "Χωρίς λεζάντα";
  return line;
}

function statusOf(post: SocialPost) {
  if (post.status === "error") return { label: "Δεν ανέβηκε", tone: "bg-[#fbe0d8] text-[#9b2c1a]" };
  if (post.status === "draft" || post.status === "needs_approval") return { label: "Πρόχειρο", tone: "bg-[#fdf0d0] text-[#7a4d00]" };
  if (post.status === "sending") return { label: "Ανεβαίνει τώρα", tone: "bg-[#e3efd5] text-[#355017]" };
  if (post.reminder) return { label: "Το ανεβάζεις εσύ", tone: "bg-[#f4eadb] text-[#5b3a29]" };
  return { label: "Προγραμματισμένη", tone: "bg-[#e3efd5] text-[#355017]" };
}

/** Dashboard «Social»: what Buffer will publish next, and Claude's own scheduled work. */
export default function SocialCard() {
  const [plan, setPlan] = useState<SocialPlan | null>(null);
  const [error, setError] = useState("");
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    fetch("/api/staff/social/", { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => (json.ok ? setPlan(json.data) : setError(json.error)))
      .catch(() => setError("Δεν φόρτωσαν οι αναρτήσεις από το Buffer."));
  }, []);

  const groups = plan ? groupPosts(plan.posts) : [];
  const checks = now === null ? [] : CLAUDE_ONCE.filter((task) => Date.parse(task.at) > now);

  return (
    <section id="social" aria-labelledby="social-title" className="scroll-mt-20 rounded-2xl border border-[#eadfce] bg-white p-3 shadow-[0_1px_4px_rgba(91,58,41,0.08)]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 id="social-title" className="text-lg font-black">
          Social {plan && <span className="ml-1 text-sm font-semibold text-[#6d5d4e]">· {groups.length} στο πρόγραμμα</span>}
        </h2>
        <span className={muted}>
          {plan && `Ενημέρωση ${inAthens(plan.fetchedAt, { hour: "2-digit", minute: "2-digit", hour12: false })}, κάθε ώρα · `}
          <a href="https://publish.buffer.com/" target="_blank" rel="noopener noreferrer" className={`font-bold text-[#5b3a29] underline underline-offset-2 ${focus}`}>Άνοιγμα Buffer</a>
        </span>
      </div>

      {error && <p role="alert" className="mt-2 rounded-xl bg-[#fbe6e0] px-3 py-2 text-sm font-semibold text-[#9b2c1a]">{error}</p>}
      {!plan && !error && <p className="mt-2 text-sm text-[#6d5d4e]">Φόρτωση…</p>}
      {plan && groups.length === 0 && <p className="mt-2 text-sm text-[#6d5d4e]">Δεν υπάρχει προγραμματισμένη ανάρτηση.</p>}

      {groups.length > 0 && (
        <ul className="mt-2 grid gap-x-6 gap-y-3 md:grid-cols-2 xl:grid-cols-3">
          {groups.map((group) => {
            const post = group[0];
            const failed = group.find((item) => item.status === "error");
            const status = statusOf(failed ?? post);
            return (
              <li key={post.id} className="flex min-w-0 gap-3">
                {post.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={post.thumbnail} alt="" loading="lazy" width={64} height={80} className="h-20 w-16 shrink-0 rounded-lg bg-[#f4eadb] object-cover" />
                ) : (
                  <span aria-hidden="true" className="h-20 w-16 shrink-0 rounded-lg bg-[#f4eadb]" />
                )}
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-black">{post.dueAt ? dayAndTime(post.dueAt) : "Χωρίς ημερομηνία"}</p>
                  <p className={muted}>
                    {group.map((item) => CHANNEL[item.channel] ?? item.channel).join(" · ")}
                    {post.video ? " · βίντεο" : post.images > 1 ? ` · ${post.images} εικόνες` : ""}
                  </p>
                  <p className="line-clamp-2 break-words">{titleOf(post)}</p>
                  <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-black ${status.tone}`}>
                    {status.label}
                    {failed && group.length > 1 && `: ${CHANNEL[failed.channel] ?? failed.channel}`}
                  </span>
                  {failed?.error && <p className="mt-1 break-words text-xs text-[#9b2c1a]">{failed.error}</p>}
                  <details className="mt-1">
                    <summary className={`cursor-pointer text-xs font-bold text-[#5b3a29] ${focus}`}>Κείμενο</summary>
                    {group.map((item) => (
                      <div key={item.id} className="mt-1 border-t border-[#f1e8da] pt-1">
                        {group.length > 1 && <p className="text-xs font-bold">{CHANNEL[item.channel] ?? item.channel}</p>}
                        <p className="whitespace-pre-line break-words text-xs">{item.text || "Χωρίς λεζάντα"}</p>
                      </div>
                    ))}
                  </details>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-3 border-t border-[#f1e8da] pt-2">
        <h3 className="text-sm font-black">Εργασίες του Claude</h3>
        <ul className="mt-1 grid gap-x-6 gap-y-1 text-sm md:grid-cols-2">
          {CLAUDE_WEEKLY.map((task) => <li key={task.when}><strong>{task.when}</strong> · {task.what}</li>)}
          {checks.map((task) => <li key={task.at}><strong>{dayAndTime(task.at)}</strong> · {task.what}</li>)}
        </ul>
        <p className={`${muted} mt-1`}>Η λίστα γράφτηκε στις {inAthens(`${CLAUDE_TASKS_AS_OF}T12:00:00Z`, { day: "numeric", month: "numeric", year: "numeric" })} και δεν ενημερώνεται μόνη της.</p>
      </div>
    </section>
  );
}
