"use client";

import { useEffect } from "react";
import { bookingReferer, gaClientId } from "@/lib/analytics/track";

/**
 * Adds the visitor's GA client id to the Beds24 booking iframe ("referer=iframe~<cid>").
 * Beds24 stores the referer on the booking, so when the booking webhook arrives the server
 * can report the purchase to GA4 and credit it to the visit (Google, ads, newsletter…).
 *
 * The iframe is only re-pointed when that cannot disturb the guest: right after the page
 * loads, or while the booking engine is out of view. Once the guest has clicked into it,
 * it is never touched.
 */
export function Beds24IframeAttribution() {
  useEffect(() => {
    const iframe = document.querySelector<HTMLIFrameElement>('iframe[src*="beds24.com"]');
    if (!iframe) return;

    const mountedAt = Date.now();
    let inView = false;
    let interacted = false;
    let done = false;

    const observer = new IntersectionObserver((entries) => {
      inView = entries.some((entry) => entry.isIntersecting);
    });
    observer.observe(iframe);

    const onBlur = () => {
      if (document.activeElement === iframe) interacted = true;
    };
    window.addEventListener("blur", onBlur);

    const tryTag = () => {
      if (done) return;
      if (interacted) {
        done = true;
        return;
      }
      const cid = gaClientId();
      if (!cid) return;
      const justLoaded = Date.now() - mountedAt < 1500;
      if (inView && !justLoaded) return;
      try {
        const url = new URL(iframe.src);
        const base = (url.searchParams.get("referer") || "iframe").split("~")[0];
        url.searchParams.set("referer", bookingReferer(base));
        if (url.toString() !== iframe.src) iframe.src = url.toString();
      } catch {
        // Leave the booking engine as it is.
      }
      done = true;
    };

    tryTag();
    const timer = window.setInterval(() => {
      tryTag();
      if (done || Date.now() - mountedAt > 10 * 60 * 1000) window.clearInterval(timer);
    }, 1000);

    return () => {
      window.clearInterval(timer);
      observer.disconnect();
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  return null;
}
