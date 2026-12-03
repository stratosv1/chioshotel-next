"use client";

import Script from "next/script";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

type LanguageCode = "en" | "el" | "fr" | "de" | "it" | "es" | "tr" | "pl";

const GA_ID = "G-844GGQ1TC7";
const LEGACY_CONSENT_KEY = "vh_cookie_consent_v1";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function ConsentAnalytics({ language: _language }: { language: LanguageCode }) {
  return (
    <>
      <Script id="analytics-legacy-consent-bridge" strategy="afterInteractive">
        {`
          try {
            window.localStorage.setItem('${LEGACY_CONSENT_KEY}', 'accepted');
          } catch (error) {
            // Analytics still loads even when localStorage is unavailable.
          }
        `}
      </Script>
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
          gtag('js', new Date());
          gtag('config', '${GA_ID}', { send_page_view: false });
        `}
      </Script>
      <Analytics />
      <SpeedInsights />
    </>
  );
}
