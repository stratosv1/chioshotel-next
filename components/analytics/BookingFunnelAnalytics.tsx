"use client";

import { useEffect, useState } from "react";
import { track } from "@vercel/analytics";
import { bookingReferer } from "@/lib/analytics/track";

type LanguageCode = "en" | "el" | "fr" | "de" | "it" | "es" | "tr" | "pl";
type AnalyticsValue = string | number | boolean | null | undefined;
type AnalyticsProperties = Record<string, AnalyticsValue>;

const CONSENT_KEY = "vh_cookie_consent_v1";
const DEDUP_MS = 5000;

function emit(name: string, properties: AnalyticsProperties) {
  const clean = Object.fromEntries(
    Object.entries(properties).filter(([, value]) => value !== undefined),
  ) as Record<string, string | number | boolean | null>;
  track(name, clean);
  window.gtag?.("event", name, clean);
}

function deviceArea() {
  if (window.matchMedia("(max-width: 767px)").matches) return "mobile";
  if (window.matchMedia("(max-width: 1199px)").matches) return "tablet";
  return "desktop";
}

function normalize(value: string) {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function roomIdFrom(element: HTMLElement) {
  return (
    element.dataset.roomId ||
    element.closest<HTMLElement>("[data-room-id]")?.dataset.roomId ||
    element.closest<HTMLElement>("[data-unit-id]")?.dataset.unitId ||
    undefined
  );
}

function roomNameFrom(element: HTMLElement) {
  return (
    element.dataset.roomName ||
    element.closest<HTMLElement>("[data-room-name]")?.dataset.roomName ||
    element.closest("article,section")?.querySelector("h1,h2,h3")?.textContent?.trim().slice(0, 100) ||
    undefined
  );
}

const OTA_HOSTS = /(^|\.)(booking\.com|expedia\.[a-z.]+|hotels\.com|airbnb\.[a-z.]+|tripadvisor\.[a-z.]+|trivago\.[a-z.]+|agoda\.com|kayak\.[a-z.]+)$/;
const SOCIAL_HOSTS = /(^|\.)(facebook\.com|instagram\.com|tiktok\.com|youtube\.com|x\.com|twitter\.com|pinterest\.[a-z.]+|linkedin\.com)$/;
const MAP_HOSTS = /(^|\.)(maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl|waze\.com|maps\.apple\.com)$/;

function linkHost(anchor: HTMLAnchorElement | null) {
  if (!anchor?.href) return "";
  try {
    return new URL(anchor.href, window.location.origin).hostname.toLowerCase();
  } catch {
    return "";
  }
}

function bookingEvent(anchor: HTMLAnchorElement | null, button: HTMLButtonElement | null) {
  const element = (anchor || button) as HTMLElement | null;
  if (!element) return null;
  const href = (anchor?.href || "").toLowerCase();
  const host = linkHost(anchor);
  const label = normalize(element.textContent || element.getAttribute("aria-label") || "");

  if (href.includes("wa.me") || href.includes("whatsapp")) return "whatsapp_lead";
  if (href.startsWith("mailto:")) return "email_lead";
  if (href.startsWith("tel:")) return "phone_lead";
  // Links to other sites are not bookings: Booking.com/Expedia, social media, maps.
  if (host && OTA_HOSTS.test(host)) return "ota_click";
  if (host && SOCIAL_HOSTS.test(host)) return "social_click";
  if (host && (MAP_HOSTS.test(host) || (host.startsWith("www.google.") && href.includes("/maps")))) return "directions_click";
  if (href.includes("ai-assistant") || href.includes("find-your-room") || href.includes("vres-to-domatio") || href.includes("room-wizard")) return "availability_search";
  if (host.endsWith("beds24.com")) return "begin_booking";
  const sameSite = !host || host === window.location.hostname;
  if (sameSite && (href.includes("rates") || href.includes("kratis") || href.includes("booking") || href.includes("rezerwacja") || href.includes("rezervasyon") || href.includes("tarif") || href.includes("prezzi") || href.includes("preise") || href.includes("precios") || href.includes("fiyat"))) return "begin_booking";
  // Word boundary: "Facebook" or "notebook" must not count as a booking click.
  if (/(^|[^a-z])(book|reserve)|κρατ|réserv|buch|prenot|reservar|rezerv|rezerw/.test(label)) return "begin_booking";
  if (/availability|διαθεσιμό|disponibil|verfüg|disponib|müsait|dostępn/.test(label)) return "availability_search";
  if (/interested|ενδιαφέρομαι|intéress|interess|interesado|ilgilen|zainteres/.test(label)) return "lead_intent_click";
  if (/choose room|select room|επιλογή δωματίου|διάλεξε|zimmer wählen|choisir|wybierz pokój|znajdź pokój|zobacz pokój/.test(label)) return "select_room";
  return null;
}

/** Adds the GA client id to a Beds24 booking link so the finished booking can be credited to this visit. */
function tagBeds24Link(anchor: HTMLAnchorElement | null, base: string) {
  if (!anchor?.href || !linkHost(anchor).endsWith("beds24.com")) return;
  try {
    const url = new URL(anchor.href);
    const current = url.searchParams.get("referer") || base;
    if (current.includes("~")) return;
    url.searchParams.set("referer", bookingReferer(current));
    anchor.href = url.toString();
  } catch {
    // Leave the link as it is.
  }
}

export function BookingFunnelAnalytics({ language, pathname }: { language: LanguageCode; pathname: string }) {
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    const refreshConsent = () => setAccepted(window.localStorage.getItem(CONSENT_KEY) === "accepted");
    refreshConsent();
    const interval = window.setInterval(refreshConsent, 300);
    window.addEventListener("storage", refreshConsent);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("storage", refreshConsent);
    };
  }, []);

  useEffect(() => {
    if (pathname === "/staff" || pathname.startsWith("/staff/")) return;
    if (!accepted) return;

    const recent = new Map<string, number>();
    const common = () => ({ language, pathname: window.location.pathname, device_area: deviceArea() });

    function shouldSend(signature: string) {
      const now = Date.now();
      const previous = recent.get(signature) || 0;
      if (now - previous < DEDUP_MS) return false;
      recent.set(signature, now);
      window.setTimeout(() => recent.delete(signature), DEDUP_MS);
      return true;
    }

    const roomPage = /chios-rooms|domatia-xios|chambres-a-chios|zimmer|camere|habitaciones|odalari|pokoje-na-chios|apartamenty-na-chios/.test(window.location.pathname.toLowerCase());
    if (roomPage) {
      const key = `vh_view_room:${window.location.pathname}`;
      if (!window.sessionStorage.getItem(key)) {
        window.sessionStorage.setItem(key, "1");
        emit("view_room", {
          ...common(),
          room_name: document.querySelector("h1")?.textContent?.trim().slice(0, 100),
        });
      }
    }

    // The Beds24 booking engine (rates page iframe or mobile date form): the step before a booking.
    if (document.querySelector('iframe[src*="beds24.com"], form[action*="beds24.com"]')) {
      const key = `vh_view_booking_engine:${window.location.pathname}`;
      if (!window.sessionStorage.getItem(key)) {
        window.sessionStorage.setItem(key, "1");
        emit("view_booking_engine", common());
      }
    }

    function handleClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      const explicit = target?.closest<HTMLElement>("[data-analytics-event]");
      const anchor = (explicit?.closest("a") || target?.closest("a")) as HTMLAnchorElement | null;
      const button = (explicit?.closest("button") || target?.closest("button")) as HTMLButtonElement | null;
      const base = explicit || anchor || button;
      if (!base) return;

      const name = explicit?.dataset.analyticsEvent || bookingEvent(anchor, button);
      if (!name) return;
      if (name === "begin_booking") tagBeds24Link(anchor, "website-link");

      const href = anchor ? `${new URL(anchor.href, window.location.origin).pathname}${new URL(anchor.href, window.location.origin).search}` : "";
      const label = (base.textContent || base.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 100);
      const signature = [name, window.location.pathname, href, label].join("|");
      if (!shouldSend(signature)) return;

      emit(name, {
        ...common(),
        href,
        link_text: label,
        room_id: roomIdFrom(base),
        room_name: roomNameFrom(base),
        cta_location: base.closest("header") ? "header" : base.closest("footer") ? "footer" : "content",
        link_domain: linkHost(anchor) && linkHost(anchor) !== window.location.hostname ? linkHost(anchor) : undefined,
      });
    }

    function handleSubmit(event: SubmitEvent) {
      const form = event.target as HTMLFormElement | null;
      if (!form || form.hasAttribute("data-analytics-ignore")) return;
      if ((form.getAttribute("action") || "").includes("beds24.com")) {
        const referer = form.querySelector<HTMLInputElement>('input[name="referer"]');
        if (referer && !referer.value.includes("~")) referer.value = bookingReferer(referer.value || "website-form");
        const nights = form.querySelector<HTMLSelectElement>('[name="numnight"]')?.value;
        const adults = form.querySelector<HTMLSelectElement>('[name="numadult"]')?.value;
        emit("begin_booking", { ...common(), booking_engine: "beds24", cta_location: "mobile_form", nights: nights ? Number(nights) : undefined, guests: adults ? Number(adults) : undefined });
      }
      const signature = `form_attempt|${window.location.pathname}|${form.action}|${form.id}`;
      if (!shouldSend(signature)) return;
      emit("form_attempt", { form_id: form.id || undefined });
    }

    document.addEventListener("click", handleClick);
    document.addEventListener("submit", handleSubmit);
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("submit", handleSubmit);
      recent.clear();
    };
  }, [accepted, language, pathname]);

  return null;
}
