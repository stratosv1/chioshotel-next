"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { CookieBanner } from "@/components/legal/CookieBanner";
import {
  ANALYTICS_READY_EVENT,
  applyConsentChoice,
  OPEN_CONSENT_EVENT,
  readConsentChoice,
  saveConsentChoice,
  type ConsentChoice,
} from "@/lib/consent";

type LanguageCode = "en" | "el" | "fr" | "de" | "it" | "es" | "tr" | "pl";

const GA_ID = "G-844GGQ1TC7";
/** Google Ads account linked to the GA4 property; gtag.js loads it by itself. */
const GOOGLE_ADS_ID = "AW-833609430";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Shows the cookie banner, and loads Google and Vercel measurement only after the visitor says yes. */
export function ConsentAnalytics({ language }: { language: LanguageCode }) {
  const [choice, setChoice] = useState<ConsentChoice | null>(null);
  const [bannerOpen, setBannerOpen] = useState(false);
  // The Room Finder chat fills the screen, so the banner would cover its buttons. Without a choice
  // nothing is measured there, and the next page asks.
  const inRoomFinder = /\/ai-assistant\/?$/.test(usePathname() ?? "");

  useEffect(() => {
    const stored = readConsentChoice();
    applyConsentChoice(stored);
    setChoice(stored);
    setBannerOpen(!stored);

    const open = () => setBannerOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, open);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, open);
  }, []);

  function choose(next: ConsentChoice) {
    saveConsentChoice(next);
    setBannerOpen(false);
    // Scripts that already run cannot be unloaded, so a changed choice starts with a fresh page.
    if (choice?.stats && (choice.stats !== next.stats || choice.ads !== next.ads)) {
      window.location.reload();
      return;
    }
    setChoice(next);
  }

  return (
    <>
      {bannerOpen && !inRoomFinder ? <CookieBanner language={language} current={choice} onChoose={choose} /> : null}
      {choice?.stats ? <Measurement ads={choice.ads} /> : null}
    </>
  );
}

function Measurement({ ads }: { ads: boolean }) {
  const adConsent = ads ? "granted" : "denied";

  return (
    <>
      {/*
        gtag.js loads after the page has finished loading so it never competes
        with the hero image (afterInteractive also preloads it in <head>). The
        inline queue below still runs right after hydration, so page views and
        events sent before gtag.js arrives wait in dataLayer and are delivered
        when it loads.
      */}
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="lazyOnload" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          if (window.location.hostname !== 'chioshotel.gr' || navigator.webdriver) {
            window['ga-disable-${GA_ID}'] = true;
          }
          window.dataLayer = window.dataLayer || [];
          // Bot filter: automated visits (thousands per day from data-centre
          // and proxy IPs) load "/" and leave within a second without any
          // input. Hold every GA hit in a local queue and only hand it to
          // gtag.js once the visitor shows a human signal (scroll, mouse,
          // touch, key) or keeps the tab visible for a few seconds.
          var vhGaHuman = false;
          var vhGaQueue = [];
          var vhGaEvents = ['pointerdown', 'pointermove', 'touchstart', 'scroll', 'wheel', 'keydown'];
          function gtag(){
            if (vhGaHuman) { dataLayer.push(arguments); } else { vhGaQueue.push(arguments); }
          }
          window.gtag = window.gtag || gtag;
          function vhGaRelease(){
            if (vhGaHuman) return;
            vhGaHuman = true;
            for (var i = 0; i < vhGaQueue.length; i++) dataLayer.push(vhGaQueue[i]);
            vhGaQueue = [];
            vhGaEvents.forEach(function (name) { window.removeEventListener(name, vhGaRelease, true); });
          }
          vhGaEvents.forEach(function (name) {
            window.addEventListener(name, vhGaRelease, { capture: true, passive: true });
          });
          var vhGaVisibleMs = 0;
          var vhGaTimer = window.setInterval(function () {
            if (vhGaHuman) { window.clearInterval(vhGaTimer); return; }
            if (document.visibilityState === 'visible') vhGaVisibleMs += 1000;
            if (vhGaVisibleMs >= 8000) { window.clearInterval(vhGaTimer); vhGaRelease(); }
          }, 1000);
          if (!${ads}) window['ga-disable-${GOOGLE_ADS_ID}'] = true;
          gtag('consent', 'default', {
            analytics_storage: 'granted',
            ad_storage: '${adConsent}',
            ad_user_data: '${adConsent}',
            ad_personalization: '${adConsent}'
          });
          gtag('set', 'ads_data_redaction', ${!ads});
          gtag('js', new Date());
          gtag('config', '${GA_ID}', { send_page_view: false, allow_google_signals: ${ads} });
          window.dispatchEvent(new Event('${ANALYTICS_READY_EVENT}'));
        `}
      </Script>
      <Analytics />
      <SpeedInsights />
    </>
  );
}
