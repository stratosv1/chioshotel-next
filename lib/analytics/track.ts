"use client";

import { track } from "@vercel/analytics";

/**
 * One place for site analytics: every event goes to GA4 (gtag) and to Vercel Analytics.
 * Values are trimmed so GA4 never rejects a parameter for length (max 100 chars).
 */

export const GA_MEASUREMENT_ID = "G-844GGQ1TC7";

export type TrackValue = string | number | boolean | null | undefined;
export type TrackParams = Record<string, TrackValue>;

function cleanParams(params: TrackParams) {
  return Object.fromEntries(
    Object.entries(params)
      .filter(([, value]) => value !== undefined && value !== null && value !== "")
      .map(([key, value]) => [key, typeof value === "string" ? value.slice(0, 100) : value]),
  ) as Record<string, string | number | boolean>;
}

export function trackEvent(name: string, params: TrackParams = {}) {
  if (typeof window === "undefined") return;
  const payload = cleanParams({
    language: document.documentElement.lang || undefined,
    pathname: window.location.pathname,
    ...params,
  });

  try {
    track(name, payload);
  } catch {
    // Vercel Analytics is optional.
  }

  sendToGa(name, payload);
}

type GtagWindow = Window & { gtag?: (...args: unknown[]) => void };

/** Events fired while the page is still starting (before the GA snippet defines gtag) wait up to 10 s. */
function sendToGa(name: string, payload: Record<string, string | number | boolean>, attempt = 0) {
  const gtag = (window as GtagWindow).gtag;
  if (typeof gtag === "function") {
    try {
      gtag("event", name, payload);
    } catch {
      // GA is optional.
    }
    return;
  }
  if (attempt < 40) window.setTimeout(() => sendToGa(name, payload, attempt + 1), 250);
}

/**
 * The GA4 client id ("1234567890.1234567890") from the _ga cookie, or null before gtag.js has set it.
 * It lets a booking made inside Beds24 be credited to the visit (Google, ads, newsletter…) that brought it.
 */
export function gaClientId(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)_ga=GA\d\.\d\.(\d+\.\d+)/);
  return match ? match[1] : null;
}

/** The GA4 session id from the _ga_<id> cookie (both the old "GS1" and the new "GS2" format). */
export function gaSessionId(): string | null {
  if (typeof document === "undefined") return null;
  const cookieName = `_ga_${GA_MEASUREMENT_ID.replace(/^G-/, "")}`;
  const raw = document.cookie.split(/;\s*/).find((part) => part.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
  if (!raw) return null;
  const gs2 = raw.match(/^GS2\.\d\.s(\d+)/);
  if (gs2) return gs2[1];
  const gs1 = raw.match(/^GS1\.\d\.(\d+)\./);
  return gs1 ? gs1[1] : null;
}

/** "iframe" → "iframe~<client_id>~<session_id>" (Beds24 stores the referer on the booking). */
export function bookingReferer(base: string): string {
  const cid = gaClientId();
  if (!cid) return base;
  const sid = gaSessionId();
  return sid ? `${base}~${cid}~${sid}` : `${base}~${cid}`;
}
