"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const GA_ID = "G-844GGQ1TC7";

export function RoutePageViewAnalytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastPageLocation = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname === "/staff" || pathname.startsWith("/staff/")) return;

    const query = searchParams.toString();
    const pagePath = query ? `${pathname}?${query}` : pathname;
    const pageLocation = `${window.location.origin}${pagePath}`;

    if (lastPageLocation.current === pageLocation) return;
    lastPageLocation.current = pageLocation;

    const sendPageView = () => {
      window.gtag?.("event", "page_view", {
        send_to: GA_ID,
        page_title: document.title,
        page_location: pageLocation,
        page_path: pagePath,
      });
      // Next.js' built-in 404 page: report broken links so they can be fixed or redirected.
      if (/^404\b/.test(document.title) || document.querySelector("h1.next-error-h1")?.textContent?.trim() === "404") {
        window.gtag?.("event", "page_not_found", {
          send_to: GA_ID,
          page_path: pagePath,
          page_referrer: document.referrer || undefined,
        });
      }
    };

    // Let Next.js finish updating the document metadata before reading title.
    const animationFrame = window.requestAnimationFrame(sendPageView);
    return () => window.cancelAnimationFrame(animationFrame);
  }, [pathname, searchParams]);

  return null;
}
