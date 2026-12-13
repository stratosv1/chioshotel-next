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
          // and proxy IPs, mostly "Singapore") load a page without any input.
          // Hold every GA hit in a local queue and only hand it to gtag.js
          // once the visitor shows a human signal (mouse, touch, wheel, key).
          // There is deliberately no "visible for N seconds" release: headless
          // browsers keep the tab visible, so a timer let them all through.
          var vhGaHuman = false;
          var vhGaQueue = [];
          // No 'scroll': scripts scroll pages too. Only trusted (real) input counts.
          var vhGaEvents = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'keydown'];
          function gtag(){
            if (vhGaHuman) { dataLayer.push(arguments); } else { vhGaQueue.push(arguments); }
          }
          window.gtag = window.gtag || gtag;
          function vhGaRelease(event){
            if (vhGaHuman) return;
            if (event && event.isTrusted === false) return;
            vhGaHuman = true;
            for (var i = 0; i < vhGaQueue.length; i++) dataLayer.push(vhGaQueue[i]);
            vhGaQueue = [];
            vhGaEvents.forEach(function (name) { window.removeEventListener(name, vhGaRelease, true); });
          }
          vhGaEvents.forEach(function (name) {
            window.addEventListener(name, vhGaRelease, { capture: true, passive: true });
          });
          gtag('js', new Date());
          gtag('config', '${GA_ID}', { send_page_view: false });
        `}
      </Script>
      <Analytics />
      <SpeedInsights />
    </>
  );
}
