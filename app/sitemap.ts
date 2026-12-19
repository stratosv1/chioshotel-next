import type { MetadataRoute } from "next";
import { getBeachSlugs } from "@/content/beach-details";
import { familyBeachPaths } from "@/content/family-beaches";
import { elintaBeachPaths, karfasBeachPaths } from "@/content/karfas-elinta-paths";
import { organizedBeachPaths } from "@/content/organized-beaches";
import { shelteredBeachPaths } from "@/content/sheltered-beaches";
import { quietBeachPaths } from "@/content/quiet-beaches";
import { nearbyBeachPaths } from "@/content/nearby-beaches";
import { sandyBeachPaths } from "@/content/sandy-beaches";
import { romanticStayPaths } from "@/content/romantic-stay";
import { kamposChiosPaths } from "@/content/kampos-chios";
import { villageCategoryPaths } from "@/content/village-categories";
import { getVillageSlugs } from "@/content/village-details";
import { getMuseumSlugs } from "@/content/museum-details";
import { chiosMapIsPublic, chiosMapPaths } from "@/content/chios-map/launch";
import { propertyFaqPaths } from "@/content/property-faq";
import { agentRoomGuidePaths } from "@/content/agent-room-guide";
import { CHIOS_HOTELS_GUIDE_PATHS } from "@/lib/chios-hotels-guide-i18n";
import { AI_ASSISTANT_LANGUAGES } from "@/lib/ai-assistant/page-localization";
import { ROOM_FINDER_HREFS } from "@/lib/room-finder-cta-routing";
import { routeMap } from "@/lib/url-map";
import { absoluteUrl } from "@/lib/seo";
import { getImageSitemapEntries } from "@/lib/image-sitemap";
import { getContentLastModified } from "@/lib/content-freshness";

type SitemapEntry = MetadataRoute.Sitemap[number];

const VERIFIED_LAST_MODIFIED = {
  villageCategories: "2026-07-10T12:17:11Z",
  sandyBeaches: "2026-07-10T14:21:54Z",
  spanishAccommodation: "2026-07-27T05:02:55Z",
  romanticStay: "2026-08-04T17:43:25Z",
  contact: "2026-09-30T11:33:11Z",
  agentRoomGuide: "2026-10-15T16:30:00Z",
} as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const accommodationLandingRoutes: SitemapEntry[] = [
    ...Object.values(CHIOS_HOTELS_GUIDE_PATHS),
    "/chios-accommodation/",
    "/el/diamoni-sti-xio/",
    "/fr/hebergement-chios/",
    "/de/chios-unterkunft/",
    "/it/alloggio-chios/",
    "/es/alojamiento-chios/",
    "/tr/sakiz-adasi-konaklama/",
  ].map((path) => ({
    url: absoluteUrl(path),
    ...(path === "/es/alojamiento-chios/"
      ? { lastModified: VERIFIED_LAST_MODIFIED.spanishAccommodation }
      : {}),
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const romanticStayRoutes: SitemapEntry[] = Object.values(romanticStayPaths).map(
    (path) => ({
      url: absoluteUrl(path),
      lastModified: VERIFIED_LAST_MODIFIED.romanticStay,
      changeFrequency: "monthly",
      priority: 0.8,
    }),
  );

  const faqRoutes: SitemapEntry[] = Object.values(propertyFaqPaths).map((path) => ({
    url: absoluteUrl(path),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const aiAssistantRoutes: SitemapEntry[] = AI_ASSISTANT_LANGUAGES.map(
    (language) => ({
      url: absoluteUrl(ROOM_FINDER_HREFS[language]),
      changeFrequency: "weekly",
      priority: 0.7,
    }),
  );

  const agentRoomRoutes: SitemapEntry[] = Object.values(agentRoomGuidePaths).map(
    (path) => ({
      url: absoluteUrl(path),
      lastModified: VERIFIED_LAST_MODIFIED.agentRoomGuide,
      changeFrequency: "monthly",
      priority: 0.7,
    }),
  );

  const kamposRoutes: SitemapEntry[] = Object.values(kamposChiosPaths).map(
    (pathname) => ({
      url: absoluteUrl(pathname),
      changeFrequency: "monthly",
      priority: 0.8,
    }),
  );

  const polishRoutes: SitemapEntry[] = [
    "/pl/",
    "/pl/noclegi-chios/",
    "/pl/hotele-chios/",
    "/pl/pokoje-na-chios/",
    "/pl/pokoje-na-chios/pokoj-dwuosobowy-economy/",
    "/pl/pokoje-na-chios/pokoje-standardowe/",
    "/pl/apartamenty-na-chios/",
    "/pl/kambos-chios/",
    "/pl/rezerwacja/",
  ].map((path) => ({
    url: absoluteUrl(path),
    changeFrequency: "weekly",
    priority: path === "/pl/" ? 1 : 0.9,
  }));

  const routes: SitemapEntry[] = routeMap
    .filter((route) => route.action === "KEEP")
    .filter((route) => route.itemId !== "find-your-room")
    .filter((route) => !isOldBeachDetailRoute(route.path))
    .filter((route) => !isOldVillageDetailRoute(route.path))
    .filter((route) => !isOldMuseumDetailRoute(route.path))
    .map((route) => ({
      url: absoluteUrl(route.path),
      ...(route.itemId === "contact"
        ? { lastModified: VERIFIED_LAST_MODIFIED.contact }
        : {}),
      changeFrequency: getChangeFrequency(route.priority),
      priority: getPriority(route.priority),
    }));

  const familyBeachRoutes: SitemapEntry[] = Object.values(familyBeachPaths).map(
    (path) => ({
      url: absoluteUrl(path),
      changeFrequency: "monthly",
      priority: 0.8,
    }),
  );

  const organizedBeachRoutes: SitemapEntry[] = Object.values(
    organizedBeachPaths,
  ).map((path) => ({
    url: absoluteUrl(path),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const shelteredBeachRoutes: SitemapEntry[] = Object.values(
    shelteredBeachPaths,
  ).map((path) => ({
    url: absoluteUrl(path),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const quietBeachRoutes: SitemapEntry[] = Object.values(quietBeachPaths).map(
    (path) => ({
      url: absoluteUrl(path),
      changeFrequency: "monthly",
      priority: 0.8,
    }),
  );

  const nearbyBeachRoutes: SitemapEntry[] = Object.values(nearbyBeachPaths).map(
    (path) => ({
      url: absoluteUrl(path),
      changeFrequency: "monthly",
      priority: 0.8,
    }),
  );

  const sandyBeachRoutes: SitemapEntry[] = Object.values(sandyBeachPaths).map(
    (path) => ({
      url: absoluteUrl(path),
      lastModified: VERIFIED_LAST_MODIFIED.sandyBeaches,
      changeFrequency: "monthly",
      priority: 0.8,
    }),
  );

  const villageCategoryRoutes: SitemapEntry[] = Object.values(
    villageCategoryPaths,
  )
    .flatMap((paths) => Object.values(paths))
    .map((path) => ({
      url: absoluteUrl(path),
      lastModified: VERIFIED_LAST_MODIFIED.villageCategories,
      changeFrequency: "monthly",
      priority: 0.8,
    }));

  const beachDetailRoutes: SitemapEntry[] = getBeachSlugs().map((slug) => ({
    url: absoluteUrl(`/chios/chios-beaches/${slug}/`),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const karfasElintaBeachRoutes: SitemapEntry[] = [
    ...Object.values(karfasBeachPaths),
    ...Object.values(elintaBeachPaths),
  ].map((path) => ({
    url: absoluteUrl(path),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const villageDetailRoutes: SitemapEntry[] = getVillageSlugs().map((slug) => ({
    url: absoluteUrl(`/chios/chios-villages/${slug}/`),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const museumDetailRoutes: SitemapEntry[] = getMuseumSlugs().map((slug) => ({
    url: absoluteUrl(`/chios/chios-museums/${slug}/`),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const chiosMapRoutes: SitemapEntry[] = chiosMapIsPublic
    ? Object.values(chiosMapPaths).map((path) => ({ url: absoluteUrl(path), changeFrequency: "weekly" as const, priority: 0.8 }))
    : [];

  return withContentDates(withImages(deduplicateByCanonicalUrl([
    ...chiosMapRoutes,
    ...accommodationLandingRoutes,
    ...romanticStayRoutes,
    ...kamposRoutes,
    ...polishRoutes,
    ...faqRoutes,
    ...agentRoomRoutes,
    ...aiAssistantRoutes,
    ...routes,
    ...familyBeachRoutes,
    ...organizedBeachRoutes,
    ...shelteredBeachRoutes,
    ...quietBeachRoutes,
    ...nearbyBeachRoutes,
    ...sandyBeachRoutes,
    ...villageCategoryRoutes,
    ...beachDetailRoutes,
    ...karfasElintaBeachRoutes,
    ...villageDetailRoutes,
    ...museumDetailRoutes,
  ])));
}

// <lastmod> comes from data/content-freshness.json (the day the page's visible
// text last changed). Pages not yet recorded keep any hand-verified date.
function withContentDates(entries: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
  return entries.map((entry) => {
    const modified = getContentLastModified(entry.url);
    return modified ? { ...entry, lastModified: modified } : entry;
  });
}

// Page images live inside each page's own <url> entry (image:image), so every
// page is listed in exactly one sitemap instead of also in a separate image sitemap.
function withImages(entries: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
  const imagesByUrl = new Map(
    getImageSitemapEntries().map((entry) => [
      absoluteUrl(entry.path),
      entry.images.map((image) => absoluteUrl(image)),
    ]),
  );

  return entries.map((entry) => {
    const images = imagesByUrl.get(entry.url);
    return images?.length ? { ...entry, images } : entry;
  });
}

function deduplicateByCanonicalUrl(entries: SitemapEntry[]): MetadataRoute.Sitemap {
  const byUrl = new Map<string, SitemapEntry>();

  for (const entry of entries) {
    const existing = byUrl.get(entry.url);

    if (!existing || (entry.priority ?? 0) > (existing.priority ?? 0)) {
      byUrl.set(entry.url, entry);
    }
  }

  return Array.from(byUrl.values());
}

function isOldBeachDetailRoute(path: string) {
  return (
    path.startsWith("/chios/chios-beaches/") &&
    path !== "/chios/chios-beaches/"
  );
}

function isOldVillageDetailRoute(path: string) {
  return (
    path.startsWith("/chios/chios-villages/") &&
    path !== "/chios/chios-villages/"
  );
}

function isOldMuseumDetailRoute(path: string) {
  return (
    path.startsWith("/chios/chios-museums/") &&
    path !== "/chios/chios-museums/"
  );
}

function getPriority(priority: "Critical" | "High" | "Medium" | "Low") {
  switch (priority) {
    case "Critical":
      return 1;
    case "High":
      return 0.8;
    case "Medium":
      return 0.6;
    case "Low":
      return 0.3;
    default:
      return 0.5;
  }
}

function getChangeFrequency(
  priority: "Critical" | "High" | "Medium" | "Low",
): MetadataRoute.Sitemap[number]["changeFrequency"] {
  switch (priority) {
    case "Critical":
      return "weekly";
    case "High":
      return "monthly";
    case "Medium":
      return "monthly";
    case "Low":
      return "yearly";
    default:
      return "monthly";
  }
}
