// Cookie choice of the visitor. Nothing optional may load before a choice is stored here.
export const CONSENT_CHOICE_KEY = "vh_cookie_choice_v2";
/** Read by the analytics components. Until January 2027 the site set it to "accepted" for everyone,
 *  so on its own it proves nothing: it is always rewritten from the real choice above. */
export const LEGACY_ANALYTICS_KEY = "vh_cookie_consent_v1";
/** Ask again after 12 months. */
const CHOICE_MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;
export const OPEN_CONSENT_EVENT = "vh-consent-open";
export const ANALYTICS_READY_EVENT = "vh-analytics-ready";

/** `ads` is only ever true together with `stats`: both run through the same Google tag. */
export type ConsentChoice = { stats: boolean; ads: boolean };

export function readConsentChoice(): ConsentChoice | null {
  try {
    const stored = JSON.parse(window.localStorage.getItem(CONSENT_CHOICE_KEY) || "null");
    if (!stored || typeof stored.at !== "number" || Date.now() - stored.at > CHOICE_MAX_AGE_MS) return null;
    return { stats: stored.stats === true, ads: stored.stats === true && stored.ads === true };
  } catch {
    return null;
  }
}

function syncAnalyticsGate(choice: ConsentChoice | null) {
  try {
    if (choice?.stats) window.localStorage.setItem(LEGACY_ANALYTICS_KEY, "accepted");
    else window.localStorage.removeItem(LEGACY_ANALYTICS_KEY);
  } catch {
    // Storage blocked: the analytics components stay off.
  }
}

/** Removes Google cookies left by an older visit or by a choice that was withdrawn. */
function clearGoogleStorage(prefixes: string[]) {
  const host = window.location.hostname.replace(/^www\./, "");
  for (const part of document.cookie.split(";")) {
    const name = part.split("=")[0].trim();
    if (!prefixes.some((prefix) => name.startsWith(prefix))) continue;
    for (const domain of ["", `; domain=${host}`, `; domain=.${host}`]) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
    }
  }
  try {
    for (const key of Object.keys(window.localStorage)) {
      if (prefixes.some((prefix) => key.startsWith(prefix))) window.localStorage.removeItem(key);
    }
  } catch {
    // Nothing stored.
  }
}

/** Brings cookies and the analytics gate in line with the stored choice (or with no choice). */
export function applyConsentChoice(choice: ConsentChoice | null) {
  syncAnalyticsGate(choice);
  if (!choice?.stats) clearGoogleStorage(["_ga", "_gid", "_gcl"]);
  else if (!choice.ads) clearGoogleStorage(["_gcl"]);
}

export function saveConsentChoice(choice: ConsentChoice) {
  try {
    window.localStorage.setItem(CONSENT_CHOICE_KEY, JSON.stringify({ ...choice, at: Date.now() }));
  } catch {
    // Storage blocked: the choice holds for this page only.
  }
  applyConsentChoice(choice);
}
