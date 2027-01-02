"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ANALYTICS_READY_EVENT } from "@/lib/consent";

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
    };

    // Let Next.js finish updating the document metadata before reading title.
    // Without consent there is no gtag: the view is sent if the visitor accepts on this page.
    const animationFrame = window.requestAnimationFrame(() => {
      if (typeof window.gtag === "function") sendPageView();
      else window.addEventListener(ANALYTICS_READY_EVENT, sendPageView, { once: true });
    });
    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener(ANALYTICS_READY_EVENT, sendPageView);
    };
  }, [pathname, searchParams]);

  return null;
}
