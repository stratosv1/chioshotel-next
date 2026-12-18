import type { NextFetchEvent, NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getRouteByPath } from "@/lib/url-map";
import { getRuntimeSeoRule, observeGooglebotSeoUrl } from "@/lib/seo-health/runtime";

const wordpressGonePrefixes = [
  "/wp-admin",
  "/wp-login.php",
  "/wp-comments-post.php",
  "/xmlrpc.php",
  "/wp-json",
  "/wp-content/plugins",
  "/wp-content/themes",
  "/wp-includes",
  "/wp-sitemap.xml",
  "/.cloud/rum",
  // Retired Cloudflare challenge artifacts retained in Google's historical crawl set.
  "/cdn-cgi/content",
  "/web-stories",
  // Explicitly retired legacy/test resources from GSC Full Audit run 44
  "/post-sitemap.xml",
  "/flio-box",
  "/platform-voulamandis",
  "/test-2",
];

const wordpressArchiveGonePrefixes = [
  "/topics",
  "/tag",
  "/comments",

  "/el/topics",
  "/el/tag",
  "/el/comments",

  "/fr/topics",
  "/fr/tag",
  "/fr/comments",

  "/de/topics",
  "/de/tag",
  "/de/comments",

  "/it/topics",
  "/it/tag",
  "/it/comments",

  "/es/topics",
  "/es/tag",
  "/es/comments",

  "/tr/topics",
  "/tr/tag",
  "/tr/comments",
];

const legacyRedirects: Record<string, string> = {
  "/en": "/",
  "/book the room you like": "/ai-assistant/",
  // Old Elementor landing page "Chios Rooms at Voulamandis House" (WP post 4251),
  // ~65k hits in Rank Math — likely an old ad/link destination. Send to rooms.
  "/elementor-landing-page-4251": "/chios-rooms/",

  // GA4 404 report (Jan 1 – Dec 3, 2026): URLs still returning 404 when
  // re-checked live on 2026-12-03. Each points straight at its final page.
  "/en/chios/chios-beaches/agia-fotia-beach": "/chios/chios-beaches/agia-fotia-beach/",
  "/en/chios/chios-beaches/salagona-beach": "/chios/chios-beaches/salagona-beach/",
  "/en/chios/chios-beaches/lefkathia-beach": "/chios/chios-beaches/lefkathia-beach/",
  "/en/chios/chios-villages/chios-pyrgi": "/chios/chios-villages/chios-pyrgi/",
  "/en/chios/chios-villages/armolia-chios": "/chios/chios-villages/armolia-chios/",
  "/en/chios/chios-villages/olympi-chios": "/chios/chios-villages/olympoi-chios/",
  "/en/chios/chios-museums/chios-byzantine-museum": "/chios/chios-museums/chios-byzantine-museum/",
  "/en/chios/chios-activities/greek-language": "/greek-language-courses-chios/",
  "/en/chios/chios-activities/the-ignitable-chios-hiking": "/chios-hiking/",
  "/en/chios/rocket-war-of-chios": "/rocket-war-chios/",
  "/en/chios-rooms/standard-double-room": "/chios-rooms/standard-double-room/",
  "/en/contact": "/voulamandis-house-contact-us-form-fill-in-the-form/",
  "/es/habitaciones-en-chios/playa-de-agia-dynami-el-tesoro-escondido-de-la-isla-de-quios":
    "/es/playas-chios/playa-agia-dynami/",
  "/tr/sakiz-adasi-plaji": "/tr/sakiz-adasi-plajlari/",
  "/tr/sakiz-adasi-plaji/agia-dynami-plaji": "/tr/sakiz-adasi-plajlari/agia-dynami-plaji/",
  "/tr/chios-odalari/lefkathia": "/tr/sakiz-adasi-plajlari/lefkathia-plaji/",
  "/tr/welcome-tr": "/tr/welcome/",
  "/el/chios/chios-kampos": "/el/chios/kampos-chios/",
  "/el/el-2": "/el/",
  "/kambos-history": "/chios/kampos-chios/",
  "/about": "/",
  "/about-us": "/",
  "/spiti": "/el/",
  "/epikoinwnia": "/el/epikoinonia-voulamandis-house/",
  "/kontakt": "/de/kontaktieren-voulamandis-house/",
  "/contatti": "/it/contattaci-voulamandis-house/",
  "/contacto": "/es/contacta-con-voulamandis-house/",
  // Typed-by-hand typos of internal/tool pages
  "/STAFF": "/staff/",
  "/ataff": "/staff/",
  "/sraff": "/staff/",
  "/TRIP-PLANNER": "/trip-planner/",
  "/trip-plannet": "/trip-planner/",
  "/ai assistant": "/ai-assistant/",
  "/mixaliss": "/mixalis/",
  "/ormi": "/mixalis/ormi/",

  // GA4 404 report (Sep 19 – Oct 16, 2026): old WP-era URLs still receiving visits
  "/en/chios-hotels-voulamandis-house": "/",
  "/chios-hotels-voulamandis-house": "/",
  "/en/chios/chios-museums/koraes-library": "/chios/chios-museums/koraes-library-chios/",
  "/en/chios/chios-beaches/agia-dynami-beach": "/chios/chios-beaches/agia-dynami-beach-chios/",
  "/en/chios/chios-beaches/nagos-beach": "/chios/chios-beaches/nagos-beach/",
  "/tr/sakiz-adasi-plaji/mavra-volia-plaji": "/tr/sakiz-adasi-plajlari/mavra-volia-plaji/",

  // Rooms / booking / contact / deals
  "/fr/chios-rooms": "/fr/chambres-a-chios/",
  "/our-rooms": "/chios-rooms/",
  "/chios-rooms/economy-double-room": "/chios-rooms/economy-double-rooms/",
  "/chios-rooms/double-triple-rooms": "/chios-rooms/standard-double-room/",
  "/de/uncategorized-de/economy-zimmer-auf-chios":
    "/de/zimmer-chios/economy-zimmer-auf-chios/",
  "/de/uncategorized-de/standard-doppelzimmer-auf-chios":
    "/de/zimmer-chios/standard-doppelzimmer-auf-chios/",
  "/de/uncategorized-de/familienapartments-in-chios":
    "/de/zimmer-chios/familienapartments-in-chios/",
  "/de/zimmer-chios": "/de/chios-zimmer/",
  "/domatia-xios/oikogeneiako-diamerisma":
    "/el/domatia-xios/oikogeneiako-diamerisma/",
  "/el/domatia-xios/chios-family-apartments":
    "/el/domatia-xios/oikogeneiako-diamerisma/",
  "/en/contact-voulamandis-house":
    "/voulamandis-house-contact-us-form-fill-in-the-form/",
  "/el/epikoinonia": "/el/epikoinonia-voulamandis-house/",
  "/erotisis-voulamandis-house-2": "/el/syxnes-erotiseis/",
  "/best-room-selection-wizard": "/ai-assistant/",
  "/language/el/κρατηση": "/el/amesi-kratisi-voulamandis-house/",
  "/el/amesi-kratisi-voulamandis-house":
    "/el/amesi-kratisi-voulamandis-house/",
  "/el/direct-booking-to-voulamandis-house":
    "/el/amesi-kratisi-voulamandis-house/",
  "/best-travel-deals-for-chios-hotels":
    "/best-chios-travel-deals-for-chios-hotels/",
  "/tr/sakiz-adasindaki-otel-firsatlari":
    "/tr/sakiz-adasi-otel-firsatlari/",

  // Beaches
  "/chios/chios-beaches/agia-dynami":
    "/chios/chios-beaches/agia-dynami-beach-chios/",
  "/chios/chios-beaches/agia-dynami-beach":
    "/chios/chios-beaches/agia-dynami-beach-chios/",
  "/chios/chios-beaches/agia-dynami-beach-voulamandis-house-chios-hotels":
    "/chios/chios-beaches/agia-dynami-beach-chios/",
  "/language/el/παραλίες-χίου/παραλία-αγία-δύναμη":
    "/el/paralies-xios/paralia-agia-dynami/",

  "/chios/chios-beaches/avlonia-beach2":
    "/chios/chios-beaches/avlonia-beach/",
  "/de/chios-insel/παραλίες-χίος/avlonia-strand":
    "/de/straende-chios/avlonia-strand/",

  "/chios/chios-beaches/the-authentic-beach-agia-fotini":
    "/chios/chios-beaches/agia-fotia-beach/",
  "/chios-el/chios-beaches-el/chios-beach-agia-fotia":
    "/el/paralies-xios/paralia-agia-fotia/",

  "/chios/chios-beaches/komi-beach-voulamandis-house-chios-hotels":
    "/chios/chios-beaches/komi-beach/",

  "/chios/chios-beaches/lefkathia-beach-voulamandis-house-chios-hotels":
    "/chios/chios-beaches/lefkathia-beach/",
  "/chios/chios-beaches/the-promising-lefkathia-beach":
    "/chios/chios-beaches/lefkathia-beach/",
  "/language/el/παραλίες-χίου/λευκάθια":
    "/el/paralies-xios/paralia-lefkathia/",

  "/chios/chios-beaches/mavra-volia":
    "/chios/chios-beaches/mavra-volia-beach/",
  "/chios/chios-beaches/emporios-beach":
    "/chios/chios-beaches/mavra-volia-beach/",
  "/chios/chios-beaches/mavra-volia-voulamandis-house-chios-hotels":
    "/chios/chios-beaches/mavra-volia-beach/",

  // Villages hubs
  "/language/el/χωρια-χιος": "/el/xoria-xios/",
  "/chios/the-eye-caching-chios-villages": "/chios/chios-villages/",
  "/fr/chios/villages-de-chios": "/fr/villages-de-chios/",
  "/de/uncategorized-de/dorfer-von-chios": "/de/doerfer-chios/",
  "/tr/uncategorized-tr/sakiz-adasi-koylerini":
    "/tr/sakiz-adasi-koyleri/",

  // Pyrgi
  "/chios/chios-villages/the-village-of-pyrgi":
    "/chios/chios-villages/chios-pyrgi/",
  "/chios/chios-villages/pyrgi-voulamandis-house-chios-hotels":
    "/chios/chios-villages/chios-pyrgi/",
  "/language/el/χίος/χωριά-χίος/πυργί": "/el/xoria-xios/pyrgi-xios/",
  "/el/chios-el/chios-pyrgi-village": "/el/xoria-xios/pyrgi-xios/",
  "/de/chios-insel/pyrgi-chios": "/de/doerfer-chios/pyrgi-dorf/",
  "/tr/chios-odalari/pyrgi-sakiz-adasi-koyu":
    "/tr/sakiz-adasi-koyleri/pyrgi-koyu/",

  // Mesta
  "/el/chios-el/chios-mesta-village": "/el/xoria-xios/mesta-xios/",
  "/de/chios-insel/mesta-chios-2": "/de/doerfer-chios/mesta-dorf/",
  "/tr/chios-odalari/mesta-koyu-chios":
    "/tr/sakiz-adasi-koyleri/mesta-koyu/",

  // Vessa
  "/chios/chios-villages/vessa-voulamandis-house-chios-hotels":
    "/chios/chios-villages/vessa-chios/",
  "/chios/chios-villages/vessa-vilage":
    "/chios/chios-villages/vessa-chios/",
  "/el/chios-el/chios-vessa-village": "/el/xoria-xios/vessa-xios/",
  "/de/chios-insel/vessa-chios-2": "/de/doerfer-chios/vessa-dorf/",
  "/tr/chios-odalari/vessa-koyu-chios":
    "/tr/sakiz-adasi-koyleri/vessa-koyu/",

  // Olympoi
  "/el/chios-el/chios-olympoi-village": "/el/xoria-xios/olympoi-xios/",
  "/de/chios-insel/olympi-chios-2": "/de/doerfer-chios/olympoi-dorf/",
  "/tr/chios-odalari/olympoi-koyu-chios":
    "/tr/sakiz-adasi-koyleri/olympoi-koyu/",

  // Volissos
  "/chios/chios-villages/the-village-of-volissos":
    "/chios/chios-villages/volissos-chios/",
  "/tr/chios-odalari/volissos-koyu-chios":
    "/tr/sakiz-adasi-koyleri/volissos-koyu/",

  // Armolia
  "/chios/chios-villages/the-village-of-armolia":
    "/chios/chios-villages/armolia-chios/",
  "/language/el/χίος/χωριά-χίος/αρμόλια":
    "/el/xoria-xios/armolia-xios/",
  "/el/chios-el/chios-armolia-village": "/el/xoria-xios/armolia-xios/",
  "/el/chios-el/chios-villages-el/armolia-xios/αρμόλια χίος":
    "/el/xoria-xios/armolia-xios/",
  "/chios-el/chios-villages-el/chios-armolia-village":
    "/el/xoria-xios/armolia-xios/",
  "/tr/chios-el/chios-villages-el/chios-armolia-village":
    "/tr/sakiz-adasi-koyleri/armolia-koyu/",
  "/it/chios-it/chios-villages-it/chios-armolia-village":
    "/it/villaggi-chios/villaggio-armolia/",

  // Lagada
  "/chios-el/chios-villages-el/lagada-chios":
    "/el/xoria-xios/lagada-xios/",
  "/el/chios-el/lagada-chios": "/el/xoria-xios/lagada-xios/",
  "/de/chios-insel/lagada-chios-3": "/de/doerfer-chios/lagada-dorf/",
  "/fr/ile-de-chios/lagada-chios-2":
    "/fr/villages-de-chios/village-lagada/",

  // Museums hubs
  "/fr/chios/musees-de-chios": "/fr/musees-de-chios/",
  "/chios-el/chios-museums-2": "/el/mouseia-xios/",
  "/tr/chios-el/chios-museums-2": "/tr/sakiz-adasi-muzeleri/",
  "/tr/uncategorized-tr/heyecan-verici-sakiz-adasi-muzeleri":
    "/tr/sakiz-adasi-muzeleri/",

  // Museums detail
  "/chios/mastic-gum": "/chios/chios-museums/the-mastic-museum-chios/",
  "/language/el/χίος/μουσεία-χίος/μουσείο-μαστίχας":
    "/el/mouseia-xios/mouseio-mastichas-xios/",
  "/language/el/chios-el/chios-museums-el/chios-archaeological-museum":
    "/el/mouseia-xios/arxaiologiko-mouseio-xios/",
  "/language/el/chios-el/chios-museums-el/chios-byzantine-museum-2":
    "/el/mouseia-xios/vyzantino-mouseio-xios/",
  "/chios/chios-museums/archaeological-museum-chios-voulamandis-house-chios-hotels":
    "/chios/chios-museums/archaeological-museum-chios/",
  "/chios/chios-museums/the-kallimasia-folklore-museum":
    "/chios/chios-museums/kallimasia-folklore-museum/",
  "/tr/chios-el/chios-museums-el/chios-folklore-museum":
    "/tr/sakiz-adasi-muzeleri/kallimasia-folklor-muzesi/",

  // Activities
  "/chios/chios-activities/the-chios-thermal-baths/chios":
    "/chios-thermal-baths/",
  "/chios/chios-activities/chios-thermal-baths": "/chios-thermal-baths/",
  "/fr/chios/activites/les-thermes-de-chios":
    "/fr/sources-thermales-de-chios/",
  "/chios/chios-activities/rocket-war-of-chios": "/rocket-war-chios/",
  "/chios/chios-orchids-voulamandis-house-chios-hotels": "/chios-orchids/",
  "/fr/chios/orchidees-de-chios": "/fr/orchidees-de-chios/",

  // Final safe legacy redirects from last GSC sample - museums
  "/chios/chios-museums/koraes-library-voulamandis-house-chios-hotels":
    "/chios/chios-museums/koraes-library-chios/",
  "/chios/chios-museums/chios-mastic-museum-voulamandis-house-chios-hotels":
    "/chios/chios-museums/the-mastic-museum-chios/",
  "/chios/chios-museums/chios-byzantine-museum-voulamandis-house-chios-hotels":
    "/chios/chios-museums/chios-byzantine-museum/",
  "/chios/chios-museums/chios-maritime-museum-voulamandis-house-chios-hotels":
    "/chios/chios-museums/chios-maritime-museum/",
  "/language/en/chios/chios-museums": "/chios/chios-museums/",
  "/en/chios/chios-museums/the-mastic-museum-chios":
    "/chios/chios-museums/the-mastic-museum-chios/",
  "/el/chios-el/chios-mastic-museum-2":
    "/el/mouseia-xios/mouseio-mastichas-xios/",
  "/language/el/χίος/μουσείο-μαστίχας":
    "/el/mouseia-xios/mouseio-mastichas-xios/",
  "/language/el/χίος/αρχαιολογικό-μουσείο":
    "/el/mouseia-xios/arxaiologiko-mouseio-xios/",
  "/el/chios-el/chios-archaeological":
    "/el/mouseia-xios/arxaiologiko-mouseio-xios/",
  "/el/chios-el/chios-byzantine":
    "/el/mouseia-xios/vyzantino-mouseio-xios/",
  "/chios-el/chios-museums-el/chios-byzantine":
    "/el/mouseia-xios/vyzantino-mouseio-xios/",
  "/el/chios-el/chios-korais-library":
    "/el/mouseia-xios/vivliothiki-korai-xios/",
  "/chios-el/chios-museums-el/chios-korais-library":
    "/el/mouseia-xios/vivliothiki-korai-xios/",
  "/el/chios-el/chios-nautical-museum":
    "/el/mouseia-xios/naftiko-mouseio-xios/",
  "/chios-el/chios-museums-el/chios-nautical-museum":
    "/el/mouseia-xios/naftiko-mouseio-xios/",
  "/el/chios-el/chios-folklore-museum":
    "/el/mouseia-xios/laografiko-mouseio-kallimasias/",
  "/chios-el/chios-museums-el/chios-folklore-museum":
    "/el/mouseia-xios/laografiko-mouseio-kallimasias/",

  // Final safe legacy redirects from last GSC sample - activities
  "/chios/chios-activities/the-chios-thermal-baths":
    "/chios-thermal-baths/",
  "/chios/chios-activities/chios-greek-language-courses":
    "/greek-language-courses-chios/",
  "/chios/chios-activities/chios-hiking-voulamandis-house-chios-hotels":
    "/chios-hiking/",
  "/en/chios/chios-activities/mostra-carnival-fiesta-chios":
    "/chios-festival-mostra/",
  "/chios-el/chios-activities-el/chios-hiking-2": "/chios-hiking/",
  "/chios-el/chios-activities-el/greek-language-2":
    "/greek-language-courses-chios/",
  "/el/chios-el/greek-language-2": "/greek-language-courses-chios/",
  "/chios-el/chios-activities-el/chios-orchids-2": "/el/orchidees-xiou/",
  "/el/chios-el/chios-orchids-2": "/el/orchidees-xiou/",
  "/fr/uncategorized-fr/orchidees-de-chios": "/fr/orchidees-de-chios/",
  "/es/uncategorized-es/las-orquideas-de-chios": "/es/orquideas-de-quios/",

  // Final safe legacy redirects from last GSC sample - villages
  "/language/el/χίος/χωριά-χίος/βολισσός":
    "/el/xoria-xios/volissos-xios/",
  "/el/chios-el/chios-volissos": "/el/xoria-xios/volissos-xios/",
  "/chios/chios-villages/volissos-voulamandis-house-chios-hotels":
    "/chios/chios-villages/volissos-chios/",
  "/de/chios-insel/volissos-chios-2": "/de/doerfer-chios/volissos-dorf/",
  "/language/el/χίος/χωριά-χίος/ολύμποι":
    "/el/xoria-xios/olympoi-xios/",
  "/chios/chios-villages/olympoi-voulamandis-house-chios-hotels":
    "/chios/chios-villages/olympoi-chios/",
  "/chios/chios-villages/the-hospitable-village-olympoi":
    "/chios/chios-villages/olympoi-chios/",
  "/language/el/χίος/χωριά-χίος/μεστά": "/el/xoria-xios/mesta-xios/",
  "/chios/chios-villages/mesta-voulamandis-house-chios-hotels":
    "/chios/chios-villages/mesta-chios/",
  "/chios/chios-villages/the-village-of-mesta":
    "/chios/chios-villages/mesta-chios/",
  "/language/el/χίος/χωριά-χίος/βέσσα": "/el/xoria-xios/vessa-xios/",
  "/chios/chios-villages/the-village-of-lagada":
    "/chios/chios-villages/lagada-chios/",
  "/tr/chios-el/chios-villages-el/lagada-chios":
    "/tr/sakiz-adasi-koyleri/lagada-koyu/",
  "/en/chios/chios-villages": "/chios/chios-villages/",
  "/language/en/chios/chios-villages": "/chios/chios-villages/",
  "/chios/chios-villages/chios-villages": "/chios/chios-villages/",
  "/de/chios-insel/armolia-chios-2": "/de/doerfer-chios/armolia-dorf/",
  "/fr/ile-de-chios/pyrgi-chios": "/fr/villages-de-chios/village-pyrgi/",
  "/it/uncategorized-it/di-villaggi-di-chios": "/it/villaggi-chios/",
  "/es/uncategorized-es/pueblos-de-chios": "/es/pueblos-chios/",

  // Final safe legacy redirects from last GSC sample - beaches
  "/language/en/chios/chios-beaches": "/chios/chios-beaches/",
  "/chios-el/chios-beaches-el/agia-dynami-beach-2":
    "/el/paralies-xios/paralia-agia-dynami/",
  "/language/el/παραλίες-χίου/λιθί": "/el/paralies-xios/paralia-lithi/",
  "/language/el/παραλίες-χίου/ναγός": "/el/paralies-xios/paralia-nagos/",
  "/chios-el/chios-beaches-el/chios-beach-nagos":
    "/el/paralies-xios/paralia-nagos/",
  "/el/chios-el/chios-beaches-el/chios-beach-komi":
    "/el/paralies-xios/paralia-komi/",
  "/chios-el/chios-beaches-el/komi-beach-2":
    "/el/paralies-xios/paralia-komi/",
  "/el/chios-el/chios-beaches-el/chios-beach-avlonia":
    "/el/paralies-xios/paralia-avlonia/",
  "/chios-el/chios-beaches-el/mavra-volia-2":
    "/el/paralies-xios/paralia-mavra-volia/",
  "/language/en/chios/mavra-volia": "/chios/chios-beaches/mavra-volia-beach/",
  "/chios/chios-beaches/nagos-beach-voulamandis-house-chios-hotels":
    "/chios/chios-beaches/nagos-beach/",
  "/chios/chios-beaches/salagona-voulamandis-house-chios-hotels":
    "/chios/chios-beaches/salagona-beach/",
  "/chios/chios-beaches/the-attractive-salagona-beach":
    "/chios/chios-beaches/salagona-beach/",
  "/chios/chios-beaches/lithi-beach-voulamandis-house-chios-hotels":
    "/chios/chios-beaches/lithi-beach/",
  "/chios/chios-beaches/agia-fotini-voulamandis-house-chios-hotels":
    "/chios/chios-beaches/agia-fotia-beach/",
  "/chios/chios-beaches/avlonia-beach-voulamandis-house-chios-hotels":
    "/chios/chios-beaches/avlonia-beach/",

  // Final safe legacy redirects from last GSC sample - rooms / rates / contact
  "/chios-rooms/family-chios-apartments-voulamandis-house-chios-hotels":
    "/chios-rooms/family-chios-apartments/",
  "/chios-rooms/double-trible-rooms-voulamandis-house-chios-hotels":
    "/chios-rooms/standard-double-room/",
  "/domatia-xios": "/el/domatia-xios/",
  "/el/chios-rooms-2": "/el/domatia-xios/",
  "/domatia-xios/diklina-triklina-domatia":
    "/el/domatia-xios/diklina-triklina-domatia/",
  "/domatia-xios/oikonomiko-diklino-domatio":
    "/el/domatia-xios/oikonomiko-diklino-domatio/",
  "/el/domatia-xios/chios-rooms-double-trible-rooms":
    "/el/domatia-xios/diklina-triklina-domatia/",
  "/el/domatia-xios/chios-rooms-economy-double":
    "/el/domatia-xios/oikonomiko-diklino-domatio/",
  "/best-rates-chios-hotels-voulamandis-house": "/chios-hotels-rates/",
  "/en/chios-hotels-rates": "/chios-hotels-rates/",
  "/en/best-chios-travel-deals-for-chios-hotels":
    "/best-chios-travel-deals-for-chios-hotels/",
  "/crazy-travel-deals-for-chios-hotels":
    "/best-chios-travel-deals-for-chios-hotels/",
  "/reservations": "/ai-assistant/",
  "/voulamandis-house-contact-form":
    "/voulamandis-house-contact-us-form-fill-in-the-form/",
  "/el/επικοινωνία": "/el/epikoinonia-voulamandis-house/",

  // Final safe legacy redirects from last GSC sample - island / Kampos / home
  "/chios": "/chios-island/",
  "/chios/chios-kambos-voulamandis-house-chios-hotels":
    "/chios/kampos-chios/",
  "/es/uncategorized-es/kambos-en-chios": "/es/chios/kampos-chios/",
  "/tr/uncategorized-tr/kambos-sakiz-adasi": "/tr/chios/kampos-chios/",
  "/language/el/αρχική": "/el/",

  // Old static URLs
  "/de/chios-ist-die-beste-insel-griechenlands": "/de/chios-insel/",
  "/de/chios.html": "/de/chios-insel/",
  "/voulamandis-house.html": "/",

  // Italian old special route
  "/it/esplorare-chio": "/it/esplora-chios/",
  // GSC Full Audit run 44: exact, independently matched legacy replacements
  "/de/uncategorized-de/museen-von-chios": "/de/museen-chios/",
  "/de/uncategorized-de/orchideen-von-chios": "/de/orchideen-auf-chios/",
  "/es/uncategorized-es/apartamentos-familiares-en-chios": "/es/habitaciones-en-chios/apartamentos-familiares-en-chios/",
  "/es/uncategorized-es/habitaciones-dobles-en-la-isla-de-chios": "/es/habitaciones-en-chios/habitaciones-dobles-estandar/",
  "/es/uncategorized-es/museos-en-la-isla-de-chios": "/es/museos-chios/",
  "/es/uncategorized-es/playas-de-chios-2": "/es/playas-chios/",
  "/fr/uncategorized-fr/appartements-familiaux-de-chios": "/fr/chambres-a-chios/appartements-familiaux-de-chios/",
  "/fr/uncategorized-fr/chambres-doubles-economiques": "/fr/chambres-a-chios/chambres-doubles-economiques/",
  "/fr/uncategorized-fr/chambres-doubles-standard": "/fr/chambres-a-chios/chambres-doubles-standard/",
  "/fr/uncategorized-fr/fr-chios-kambos": "/fr/chios/kampos-chios/",
  "/it/uncategorized-it/appartamenti-familiari-a-chios": "/it/stanze-a-chios/appartamenti-familiari-a-chios/",
  "/it/uncategorized-it/camera-doppia-economica-chios": "/it/stanze-a-chios/camera-doppia-economica-chios/",
  "/it/uncategorized-it/camere-doppie-standard-chios": "/it/stanze-a-chios/camere-doppie-standard-chios/",
  "/it/uncategorized-it/la-bellezza-delle-orchidee-di-chios": "/it/orchidee-di-chios/",
  "/it/uncategorized-it/spiagge-di-chios": "/it/spiagge-chios/",
  "/tr/uncategorized-tr/chiosun-orkidelerinin-guzelligi": "/tr/sakiz-adasi-orkideleri/",
  "/tr/uncategorized-tr/sakiz-adasinda-buyuk-aile-daireleri": "/tr/chios-odalari/sakiz-adasinda-buyuk-aile-daireleri/",
  "/tr/uncategorized-tr/sakiz-adasindaki-ekonomi-cift-kisilik-oda": "/tr/chios-odalari/sakiz-adasindaki-ekonomi-cift-kisilik-oda/",
  "/tr/uncategorized-tr/sakiz-adasinin-plajlari": "/tr/sakiz-adasi-plajlari/",
  "/tr/uncategorized-tr/standart-cift-kisilik-odalar-sakiz-adasi": "/tr/chios-odalari/standart-cift-kisilik-odalar/",
  "/el/chios-el/paralies-tis-xiou": "/el/paralies-xios/",
  "/chios-el/chios-activities-el/chios-springs": "/el/iamatika-loutra-xiou/",
  "/el/chios-el/chios-beaches-2": "/el/paralies-xios/",
  "/el/chios-el/chios-hiking-2": "/el/pezoporia-sti-xio/",
  "/el/chios-el/chios-springs": "/el/iamatika-loutra-xiou/",
  "/el/chios-el/chios-villages-2": "/el/xoria-xios/",
  "/tr/chios-el/chios-activities-el/chios-hiking-2": "/tr/sakiz-adasi-yuruyus-rotalari/",
  "/tr/chios-el/chios-activities-el/chios-orchids-2": "/tr/sakiz-adasi-orkideleri/",
  "/tr/chios-el/chios-activities-el/chios-springs": "/tr/sakiz-adasi-termal-kaplicalari/",
  "/tr/chios-el/chios-activities-el/greek-language-2": "/tr/sakiz-adasi-yunanca-kurslari/",
  "/tr/chios-el/chios-beaches-el/chios-beach-agia-fotia": "/tr/sakiz-adasi-plajlari/agia-fotia-plaji/",
  "/tr/chios-el/chios-beaches-el/chios-beach-nagos": "/tr/sakiz-adasi-plajlari/nagos-plaji/",
  "/tr/chios-el/chios-beaches-el/komi-beach-2": "/tr/sakiz-adasi-plajlari/komi-plaji/",
  "/tr/chios-el/chios-beaches-el/mavra-volia-2": "/tr/sakiz-adasi-plajlari/mavra-volia-plaji/",
  "/tr/chios-el/chios-museums-el/chios-byzantine": "/tr/sakiz-adasi-muzeleri/bizans-muzesi-sakiz/",
  "/tr/chios-el/chios-museums-el/chios-korais-library": "/tr/sakiz-adasi-muzeleri/korais-kutuphanesi-sakiz/",
  "/de/chios-zimmer-preise": "/de/hotelpreise-auf-der-insel-chios/",
  "/el/times-domation-xios": "/el/amesi-kratisi-voulamandis-house/",
  "/fr/tarifs-chambres-chios": "/fr/tarifs-des-hotels-a-chios/",
  "/it/prezzi-camere-chios": "/it/prezzi-hotel-chios/",
  "/tr/sakiz-adasi-oda-fiyatlari": "/tr/sakiz-adasi-rezervasyon/",
  "/es/chios-holidays-quiz": "/es/quiz-vacaciones-en-quios/",
  "/fr/chios-holidays-quiz": "/fr/quiz-vacances-a-chios/",
  "/it/quanto-conosci-chio-quiz": "/it/quiz-vacanze-a-chios/",
  "/tr/chios-adasini-ne-kadar-iyi-taniyorsun": "/tr/sakiz-adasi-tatil-testi/",
  "/el/taste-lover-el-gastronomiko-taxidi-xios": "/el/geuseis-tis-xiou/",
  "/it/esperienza-per-amanti-del-gusto-a-chio-sapori-autentici-dellisola": "/it/sapori-di-chios/",
  "/el/xenodoxeio-chios-diamoni-kampos": "/el/chios/kampos-chios/",
  "/fr/chios/chios-kambos": "/fr/chios/kampos-chios/",
  "/es/habitaciones-en-chios/olympi-quios": "/es/pueblos-chios/pueblo-olympoi/",
  "/it/chios-it/chios-villages-it/chios-pyrgi-village": "/it/villaggi-chios/villaggio-pyrgi/",
  "/it/le-migliori-spiagge-di-chio": "/it/spiagge-chios/",
  "/es/chios-hotels-rates": "/es/los-mejores-precios-de-hotel-en-la-isla-chios/",
  "/fr/chios/plages-de-chios": "/fr/plages-de-chios/",
  "/it/isola-di-chios": "/it/chios-lisola-in-grecia/",
  "/it/le-migliori-camere-a-chios-hotel-a-chios-camere-a-chios": "/it/camere-a-chios/",
  "/tr/chios-odalari": "/tr/sakiz-adasi-odalari/",
  "/tr/crazy-travel-deals-for-chios-hotels": "/tr/sakiz-adasi-otel-firsatlari/",
  // GA4/Vercel 404 audit 2026-08-16: verified one-hop replacements
  "/contact": "/voulamandis-house-contact-us-form-fill-in-the-form/",
  "/contact-us": "/voulamandis-house-contact-us-form-fill-in-the-form/",
  "/epikoinonia": "/el/epikoinonia-voulamandis-house/",
  "/el/erotisis-voulamandis-house": "/el/syxnes-erotiseis/",
  "/el/faq-2": "/el/syxnes-erotiseis/",
  "/el/faq-apories-voulamandis-house": "/el/syxnes-erotiseis/",
  "/fr/faq-fr-voulamandis": "/fr/questions-frequentes/",
  "/de/faq-de-voulamandis": "/de/haeufige-fragen/",
  "/voulamandis-house-photos": "/",
  "/photo-gallery.html": "/",
  "/vh-photos/voulamandis-seating-area/voulamandis-house-seating-area-voulamandis-house-chios-hotels": "/",
  "/el/vh-φωτογραφίες/voulamandis-house-farm": "/el/",
  "/el/vh-φωτογραφίες/chios-garden": "/el/",
  "/el/vh-φωτογραφίες/vh-seating-room": "/el/",
  "/el/albums": "/el/",
  "/el/domatia-xios/chios-2": "/el/domatia-xios/",
  "/el/domatia-xios/chios-mastic-2": "/el/domatia-xios/",
  "/el/1voulamandis-house-logo4-2": "/el/",
  "/fr/chios-videos": "/fr/chios-en-grece/",
  "/fr/chios.html": "/fr/chios-en-grece/",
  "/fr/ile-de-chios": "/fr/chios-en-grece/",
  "/fr/connaissez-vous-vraiment-chios-relevez-le-defi-du-quiz-insider": "/fr/quiz-vacances-a-chios/",
  "/it/stanze-a-chios/italiaagia-fotia-beachthe-captivating-beach-of-chios": "/it/spiagge-chios/spiaggia-agia-fotia/",
  "/tr/voulamandis-house-photos": "/tr/",
  "/tr/chios-videos-2": "/tr/sakiz-adasi/",
  "/en/chios/chios-orchids": "/chios-orchids/",
  "/el/paralies-xios/paralia-karfas/null": "/el/paralies-xios/paralia-karfas/",
  "/images/family/ChatGPT-Image-Feb-13-2026-08_32_22-PM.png": "/images/family/ChatGPT-Image-Feb-13-2026-08_32_22-PM.webp",
  "/apple-touch-icon.png": "/favicon/v2/apple-touch-icon.png",
  "/apple-touch-icon-precomposed.png": "/favicon/v2/apple-touch-icon.png",
  "/sitemap_index.xml": "/sitemap.xml",
  "/page-sitemap.xml": "/sitemap.xml",
  "/category-sitemap.xml": "/sitemap.xml",
  "/local-sitemap.xml": "/sitemap.xml",
  "/video-sitemap.xml": "/sitemap.xml",
  // Legacy malformed URL: /pre%20arrival/ -> canonical private pre-arrival page
  "/pre arrival": "/pre-arrival/",

  // Rank Math redirect list check (Nov 2026): old WP URLs that returned 404/410
  // although a matching page exists on the new site.
  "/chios-rooms-voulamandis-house-chios-hotels": "/chios-rooms/",
  "/chios-rooms/chios-voulamandis-house-chios-hotels": "/chios-rooms/",
  "/chios-rooms/economy-double-chios-rooms-voulamandis-house-chios-hotels": "/chios-rooms/economy-double-rooms/",
  "/chios-rooms/family-chios-apartments/chios-rooms/economy-double-chios-rooms-voulamandis-house-chios-hotels": "/chios-rooms/economy-double-rooms/",
  "/chios-rooms/standard-double-room/chios-rooms/economy-double-chios-rooms-voulamandis-house-chios-hotels": "/chios-rooms/economy-double-rooms/",
  "/chios-rooms/double-trible-rooms-voulamandis-house-chios-hotels/chios-rooms/economy-double-chios-rooms-voulamandis-house-chios-hotels": "/chios-rooms/economy-double-rooms/",
  "/chios-rooms/double-trible-rooms/chios-rooms/economy-double-chios-rooms-voulamandis-house-chios-hotels": "/chios-rooms/standard-double-room/",
  "/our-rooms/chios-rooms/economy-double-chios-rooms-voulamandis-house-chios-hotels": "/chios-rooms/economy-double-rooms/",
  "/topics/chios-rooms": "/chios-rooms/",
  "/topics/chios-rooms/chios-rooms/economy-double-chios-rooms-voulamandis-house-chios-hotels": "/chios-rooms/economy-double-rooms/",
  "/language/en/rooms/economy-double-chios-rooms": "/chios-rooms/economy-double-rooms/",
  "/book-now": "/chios-hotels-rates/",
  "/chios-booking": "/chios-hotels-rates/",
  "/en/posts/120": "/",
  "/en/albums": "/",
  "/en/post/197": "/chios-rooms/family-chios-apartments/",
  "/en/post/699": "/chios-island/",
  "/en/article/188": "/chios-island/",
  "/en/articles/55": "/chios-island/",
  "/en/article/189": "/chios-orchids/",
  "/en/article/193": "/chios-activities/",
  "/language/en/chios-map": "/chios-island/",
  "/sitemap.xml.gz": "/sitemap.xml",
  "/sitemapindex.xml": "/sitemap.xml",
  "/chios/chios-villages/lagada-chios-village": "/chios/chios-villages/lagada-chios/",
  "/chios/chios-villages/pyrgi": "/chios/chios-villages/chios-pyrgi/",
  "/chios-villages/pyrgi": "/chios/chios-villages/chios-pyrgi/",
  "/language/en/chios/chios-villages/pyrgi": "/chios/chios-villages/chios-pyrgi/",
  "/language/en/chios-villages/pyrgi": "/chios/chios-villages/chios-pyrgi/",
  "/language/en/chios-villages/mesta-chios": "/chios/chios-villages/mesta-chios/",
  "/chios/chios-villages/olympoi": "/chios/chios-villages/olympoi-chios/",
  "/chios/chios-villages-voulamandis-house-chios-hotels": "/chios/chios-villages/",
  "/chios/chios-museums-voulamandis-house-chios-hotels": "/chios/chios-museums/",
  "/chios/chios-museums/kallimasia-folklore-museum-voulamandis-house-chios-hotels": "/chios/chios-museums/kallimasia-folklore-museum/",
  "/chios/chios-mastic-voulamandis-house-chios-hotels": "/chios/chios-museums/the-mastic-museum-chios/",
  "/chios/chios-activities/chios-thermal-baths-voulamandis-house-chios-hotels": "/chios-thermal-baths/",
  "/chios/chios-activities/chios-greek-language-courses-voulamandis-house-chios-hotels": "/greek-language-courses-chios/",
  "/chios/exciting-mostra-the-carnival-fiesta-of-chios": "/chios-festival-mostra/",
  "/chios-rooms/the-unique-event-of-rocket-war-in-chios-island": "/rocket-war-chios/",
  "/el/chios-booking": "/el/amesi-kratisi-voulamandis-house/",
  "/el/voulamandis-house-2": "/el/",
  "/el/chios-el/chios-beaches-el/chios-beach-agia-dynami": "/el/paralies-xios/paralia-agia-dynami/",
  "/el/chios-el/chios-beaches-el/chios-black-stone-beach": "/el/paralies-xios/paralia-mavra-volia/",
  "/el/chios-el/chios-museums-el/chios-archaeological-museum": "/el/mouseia-xios/arxaiologiko-mouseio-xios/",
  "/el/chios-el/chios-museums-el/chios-byzantine-museum-2": "/el/mouseia-xios/vyzantino-mouseio-xios/",
  "/el/chios-el/chios-villages-el/chios-volissos-village": "/el/xoria-xios/volissos-xios/",
  "/el/chios-el/chios-villages-el/chios-lagkada-village": "/el/xoria-xios/lagada-xios/",
  "/el/chios-el/chios-volissos-village": "/el/xoria-xios/volissos-xios/",
  "/el/chios-el/chios-lagkada-village": "/el/xoria-xios/lagada-xios/",
  "/el/chios-el/chios-activities-el/chios-thermal-springs": "/el/iamatika-loutra-xiou/",
  "/el/chios-el/chios-thermal-springs": "/el/iamatika-loutra-xiou/",
  "/el/chios-el/chios-activities-el/chios-learn-greek-language": "/el/mathimata-ellinikon-sti-xio/",
  "/el/chios-el/chios-learn-greek-language": "/el/mathimata-ellinikon-sti-xio/",
  "/el/chios-2/el/chios-el/chios-villages-2": "/el/xoria-xios/",
  "/el/domatia-xios/chios-2/el/chios-el/chios-villages-2": "/el/xoria-xios/",
  "/el/voulamandis-houses/el/chios-el/chios-villages-2": "/el/xoria-xios/",
  "/language/el/δωματια-χιος": "/el/domatia-xios/",
  "/language/el/δωμάτια-χίος/δίκλινα-τρίκλινα-δωμάτια": "/el/domatia-xios/diklina-triklina-domatia/",
  "/language/el/δωμάτια-χίος/δίκλινα-τρίκλινα-δωμάτια-χίος": "/el/domatia-xios/diklina-triklina-domatia/",
  "/language/el/δωμάτια-χίος/οικογενειακό-διαμέρισμα": "/el/domatia-xios/oikogeneiako-diamerisma/",
  "/language/el/δωμάτια-χίος/oικονομικό-δίκλινο-δωμάτιο": "/el/domatia-xios/oikonomiko-diklino-domatio/",
  "/language/el/δωμάτια-χίος/οικονομικό-δίκλινο-δωμάτιο": "/el/domatia-xios/oikonomiko-diklino-domatio/",
  "/language/el/domatia-xios/chios-rooms-economy-double": "/el/domatia-xios/oikonomiko-diklino-domatio/",
  "/language/el/topics/domatia-xios": "/el/domatia-xios/",
  "/language/el/topics/chios-el/chios-villages-el": "/el/xoria-xios/",
  "/language/el/κάμπος-χίος": "/el/chios/kampos-chios/",
  "/language/el/χιος-video": "/el/ti-na-do-sti-xio/",
  "/language/el/vh-φωτογραφίες/vh-περιβόλι": "/el/",
  "/language/el/εικόνες": "/el/",
  "/language/el/παραλίες-χίου/σαλάγωνα": "/el/paralies-xios/paralia-salagona/",
  "/language/el/χίος/χωριά-χίος/λαγκάδα": "/el/xoria-xios/lagada-xios/",
  "/language/el/χίος/μουσεία-χίος/βυζαντινό-μουσείο": "/el/mouseia-xios/vyzantino-mouseio-xios/",
  "/language/el/χίος/παραλίες-χίου/παραλία-λιθί": "/el/paralies-xios/paralia-lithi/",
  "/language/el/χίος/παραλίες-χίου/παραλία-σαλάγωνα": "/el/paralies-xios/paralia-salagona/",
  "/language/el/χίος/παραλίες-χίου/παραλία-αγία-φωτιά": "/el/paralies-xios/paralia-agia-fotia/",
  "/language/el/χίος/παραλίες-χίου/παραλία-λευκάθια": "/el/paralies-xios/paralia-lefkathia/",
  "/language/el/χίος/παραλίες-χίου/παραλία-ναγός": "/el/paralies-xios/paralia-nagos/",
  "/language/el/χίος/παραλίες-χίου/παραλία-μαύρα-βόλια": "/el/paralies-xios/paralia-mavra-volia/",
  "/language/el/chios-el/chios-beaches-el/chios-beach-komi": "/el/paralies-xios/paralia-komi/",
};

function normalizeLegacyPathname(pathname: string) {
  const withoutDuplicateSlashes = pathname.replace(/\/{2,}/g, "/");

  try {
    return decodeURIComponent(withoutDuplicateSlashes).replace(/\/+$/, "") || "/";
  } catch {
    return withoutDuplicateSlashes.replace(/\/+$/, "") || "/";
  }
}

function getLegacyRedirectTarget(pathname: string) {
  const normalizedPathname = normalizeLegacyPathname(pathname);
  const exactTarget = legacyRedirects[normalizedPathname] || null;

  // GSC_RUN44_PATTERN_REDIRECTS: malformed/double-encoded legacy paths where
  // the content identity is still deterministic from the final slug.
  let patternTarget: string | null = null;
  if (normalizedPathname.startsWith("/de/chios-insel/")) {
    if (normalizedPathname.endsWith("/agia-dynami-strand")) {
      patternTarget = "/de/straende-chios/agia-dynami-strand/";
    } else if (normalizedPathname.endsWith("/agia-fotia-strand")) {
      patternTarget = "/de/straende-chios/agia-fotia-strand/";
    } else if (normalizedPathname.endsWith("/avlonia-strand")) {
      patternTarget = "/de/straende-chios/avlonia-strand/";
    }
  } else if (normalizedPathname.startsWith("/el/chios-el/chios-villages-el/armolia-xios/")) {
    patternTarget = "/el/xoria-xios/armolia-xios/";
  }

  // GA4_RSC_FOOTER_ARTIFACT_REDIRECT: some crawlers treated React Server
  // Component list keys such as "Soggiorno-/it/camere-a-chios/" as relative URLs.
  // Redirect only when the nested suffix resolves to a real KEEP route.
  let rscFooterArtifactTarget: string | null = null;
  const nestedRouteMarker = normalizedPathname.indexOf("-/");
  if (nestedRouteMarker !== -1) {
    const nestedPath = normalizedPathname.slice(nestedRouteMarker + 1);
    const nestedRoute = getRouteByPath(nestedPath);
    if (nestedRoute?.action === "KEEP") {
      rscFooterArtifactTarget = nestedRoute.path;
    }
  }

  // GA4_SAFE_PARENT_ARTIFACT_REDIRECT: crawlers occasionally promote serialized
  // RSC tokens or null data values into child URLs. Only collapse them when the
  // parent is a known KEEP route, so arbitrary unknown paths still remain 404.
  let safeParentArtifactTarget: string | null = null;
  const artifactSuffixes = ["/null", "/Next.Metadata", "/Next.MetadataOutlet"];
  const artifactSuffix = artifactSuffixes.find((suffix) =>
    normalizedPathname.endsWith(suffix),
  );
  if (artifactSuffix) {
    const parentPath = normalizedPathname.slice(0, -artifactSuffix.length) || "/";
    const parentRoute = getRouteByPath(parentPath);
    if (parentRoute?.action === "KEEP") {
      safeParentArtifactTarget = parentRoute.path;
    }
  }

  const target =
    exactTarget ||
    patternTarget ||
    rscFooterArtifactTarget ||
    safeParentArtifactTarget;
  if (!target) {
    return null;
  }

  if (normalizeLegacyPathname(target) === normalizedPathname) {
    return null;
  }

  return target;
}

function shouldReturnGone(pathname: string) {
  const normalizedPathname = normalizeLegacyPathname(pathname);

  return wordpressGonePrefixes.some((prefix) => {
    return (
      normalizedPathname === prefix ||
      normalizedPathname.startsWith(`${prefix}/`)
    );
  });
}

function isWordPressArchivePath(pathname: string) {
  const normalizedPathname = normalizeLegacyPathname(pathname);

  return wordpressArchiveGonePrefixes.some((prefix) => {
    return (
      normalizedPathname === prefix ||
      normalizedPathname.startsWith(`${prefix}/`)
    );
  });
}

function isWordPressFeedPath(pathname: string) {
  const normalizedPathname = normalizeLegacyPathname(pathname);

  return normalizedPathname === "/feed" || normalizedPathname.endsWith("/feed");
}

function isStaffPath(pathname: string) {
  return (
    pathname === "/staff" ||
    pathname.startsWith("/staff/") ||
    pathname === "/api/staff" ||
    pathname.startsWith("/api/staff/")
  );
}

// Partner calendar for Andreas (Alexandria Institute). Own login (ANDREAS_USERNAME /
// ANDREAS_PASSWORD env vars); the staff login also works so Stratos can open it.
function isAndreasPath(pathname: string) {
  return (
    pathname === "/andreas" ||
    pathname.startsWith("/andreas/") ||
    pathname === "/api/andreas" ||
    pathname.startsWith("/api/andreas/")
  );
}

function readBasicCredentials(request: NextRequest) {
  const authorization = request.headers.get("authorization");
  if (!authorization || !authorization.startsWith("Basic ")) return null;
  try {
    const decoded = atob(authorization.slice("Basic ".length));
    const separatorIndex = decoded.indexOf(":");
    if (separatorIndex === -1) return null;
    return { username: decoded.slice(0, separatorIndex), password: decoded.slice(separatorIndex + 1) };
  } catch {
    return null;
  }
}

function isAuthorizedAndreasRequest(request: NextRequest) {
  if (isAuthorizedStaffRequest(request)) return true;
  const username = process.env.ANDREAS_USERNAME;
  const password = process.env.ANDREAS_PASSWORD;
  if (!username || !password) return false;
  const provided = readBasicCredentials(request);
  return Boolean(
    provided &&
      provided.username.toLowerCase() === username.toLowerCase() &&
      provided.password === password,
  );
}

function unauthorizedAndreasResponse() {
  return new NextResponse("Authentication required", {
    status: 401,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "www-authenticate": 'Basic realm="Alexandria Institute", charset="UTF-8"',
      "x-robots-tag": "noindex, nofollow",
      "cache-control": "no-store",
    },
  });
}

// Cross-site request guard for the staff and partner areas (audit 2026-11-27). The browser sends
// Basic Auth credentials on its own, so without this a foreign page could post to /api/staff/*
// (create/cancel bookings, send SMS/email) while Stratos is logged in. Requests that change things
// must come from the site itself; server-to-server calls (no Origin, no Sec-Fetch-Site) still pass.
function isCrossSiteWrite(request: NextRequest) {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return false;
  if (request.headers.get("sec-fetch-site") === "cross-site") return true;
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const bare = (host: string) => host.toLowerCase().replace(/^www\./, "");
  try {
    const host = request.headers.get("host") || request.nextUrl.host;
    return bare(new URL(origin).host) !== bare(host);
  } catch {
    return true;
  }
}

function forbiddenCrossSiteResponse() {
  return new NextResponse("Forbidden", {
    status: 403,
    headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex, nofollow", "cache-control": "no-store" },
  });
}

// Slows down password guessing on the staff/partner login: after 10 wrong passwords from one
// address within 15 minutes, further attempts get 429 for the rest of that window. Kept per
// server instance (no database writes), so it is a brake, not a wall — a strong password still matters.
const failedLogins = new Map<string, { count: number; since: number }>();
const LOGIN_WINDOW_MS = 15 * 60_000;
const LOGIN_MAX_FAILS = 10;

function clientAddress(request: NextRequest) {
  return (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
}

function isLoginLocked(request: NextRequest) {
  const entry = failedLogins.get(clientAddress(request));
  if (!entry) return false;
  if (Date.now() - entry.since > LOGIN_WINDOW_MS) {
    failedLogins.delete(clientAddress(request));
    return false;
  }
  return entry.count >= LOGIN_MAX_FAILS;
}

function noteFailedLogin(request: NextRequest) {
  // Only a request that actually tried a password counts (the first visit has no Authorization header).
  if (!request.headers.get("authorization")) return;
  const key = clientAddress(request);
  const now = Date.now();
  const entry = failedLogins.get(key);
  if (!entry || now - entry.since > LOGIN_WINDOW_MS) failedLogins.set(key, { count: 1, since: now });
  else entry.count += 1;
  if (failedLogins.size > 5000) failedLogins.clear();
}

function tooManyLoginsResponse() {
  return new NextResponse("Too many attempts. Try again in 15 minutes.", {
    status: 429,
    headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex, nofollow", "cache-control": "no-store", "retry-after": "900" },
  });
}

function unauthorizedStaffResponse() {
  return new NextResponse("Authentication required", {
    status: 401,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "www-authenticate": 'Basic realm="Staff Area", charset="UTF-8"',
      "x-robots-tag": "noindex, nofollow",
      "cache-control": "no-store",
    },
  });
}

function isAuthorizedStaffRequest(request: NextRequest) {
  const username = process.env.STAFF_USERNAME;
  const password = process.env.STAFF_PASSWORD;

  if (!username || !password) {
    return false;
  }

  const authorization = request.headers.get("authorization");

  if (!authorization || !authorization.startsWith("Basic ")) {
    return false;
  }

  try {
    const encodedCredentials = authorization.slice("Basic ".length);
    const decodedCredentials = atob(encodedCredentials);
    const separatorIndex = decodedCredentials.indexOf(":");

    if (separatorIndex === -1) {
      return false;
    }

    const providedUsername = decodedCredentials.slice(0, separatorIndex);
    const providedPassword = decodedCredentials.slice(separatorIndex + 1);

    return providedUsername === username && providedPassword === password;
  } catch {
    return false;
  }
}

const seoRuntimeExemptPrefixes = [
  "/welcome",
  "/pre-arrival",
  "/trip-planner",
  "/ai-assistant",
  "/ai-room-finder",
  "/andreas",
];

function isGoogleCrawler(request: NextRequest) {
  return /Googlebot|Google-InspectionTool/i.test(request.headers.get("user-agent") || "");
}

function shouldCheckSeoRuntimeRule(pathname: string) {
  const normalized = normalizeLegacyPathname(pathname);
  if (normalized === "/") return false;
  if (isStaffPath(normalized) || normalized.startsWith("/api/")) return false;
  if (/^\/(?:el|fr|de|it|es|tr)\/ai-assistant(?:\/|$)/.test(normalized)) return false;
  if (seoRuntimeExemptPrefixes.some((prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`))) return false;
  if (/\.[a-z0-9]{2,8}$/i.test(normalized)) return false;

  const directRoute = getRouteByPath(normalized);
  const slashRoute = getRouteByPath(normalized.endsWith("/") ? normalized : `${normalized}/`);
  if (directRoute?.action === "KEEP" || slashRoute?.action === "KEEP") return false;

  return true;
}

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const host = request.headers.get("host");
  const { pathname } = request.nextUrl;
  const normalizedPathname = normalizeLegacyPathname(pathname);

  // Private study spaces moved to their own Vercel project (study/ in this repo):
  // /mixalis/... → mixalis.chioshotel.gr/mixalis/..., /sideris/... → sideris.chioshotel.gr/sideris/...
  const studySpace = /^\/(mixalis|sideris)(?:\/|$)/.exec(pathname)?.[1];
  if (studySpace) {
    const target = new URL(`${pathname}${request.nextUrl.search}`, `https://${studySpace}.chioshotel.gr`);
    return NextResponse.redirect(target, 308);
  }

  // These historical URLs have exact, verified final destinations. Resolve them
  // before route handlers so Google never has to traverse an intermediate alias.
  const directLegacyTarget: Record<string, string> = {
    "/gr": "/el/",
    "/tr/chios-odalari/armolia-koyu-chios":
      "/tr/sakiz-adasi-koyleri/armolia-koyu/",
    "/tr/chios-odalari/kambos-sakiz-adasi": "/tr/sakiz-adasi/",
    "/tr/chios-odalari/lagada-koyu-chios":
      "/tr/sakiz-adasi-koyleri/lagada-koyu/",
    "/tr/chios-odalari/mesta-koyu-chios":
      "/tr/sakiz-adasi-koyleri/mesta-koyu/",
    "/tr/chios-odalari/olympoi-koyu-chios":
      "/tr/sakiz-adasi-koyleri/olympoi-koyu/",
    "/tr/chios-odalari/pyrgi-sakiz-adasi-koyu":
      "/tr/sakiz-adasi-koyleri/pyrgi-koyu/",
    "/tr/chios-odalari/vessa-koyu-chios":
      "/tr/sakiz-adasi-koyleri/vessa-koyu/",
  };

  const directTarget = directLegacyTarget[normalizedPathname];
  if (directTarget) {
    const url = request.nextUrl.clone();
    url.protocol = "https:";
    url.hostname = "chioshotel.gr";
    url.pathname = directTarget;
    url.search = "";
    return NextResponse.redirect(url, 301);
  }

  const directAiLanguage: Record<string, string> = {
    "/best-room-selection-wizard": "en",
    "/reservations": "en",
    "/de/uncategorized-de/zimmer-suchassistent": "de",
    "/el/best room selection wizard": "el",
    "/en/chios-ai-chatbox": "en",
    // GA4 404 audit: obsolete room-finder aliases go directly to AI in one hop
    "/el/βρες-τον-κατάλληλο-τύπου-δωματίου-για": "el",
    "/de/room-finder-de": "de",
    "/fr/room-wizard-fr": "fr",
    "/it/room-finder-it": "it",
    "/tr/voulamandis-house-find-the-best-room-tr": "tr",
  };
  const aiLanguage = directAiLanguage[normalizedPathname];
  if (aiLanguage) {
    const url = request.nextUrl.clone();
    url.protocol = "https:";
    url.hostname = "chioshotel.gr";
    url.pathname = aiLanguage === "en" ? "/ai-assistant/" : `/${aiLanguage}/ai-assistant/`;
    url.search = "";
    return NextResponse.redirect(url, 301);
  }

  // This encoded historical GSC URL used to traverse /find-your-room/ first.
  // Keep the downstream patch anchor above stable, but flatten this source
  // directly to the final AI Room Finder destination.
  if (normalizedPathname === "/book the room you like") {
    const url = request.nextUrl.clone();
    url.protocol = "https:";
    url.hostname = "chioshotel.gr";
    url.pathname = "/ai-assistant/";
    url.search = "";
    return NextResponse.redirect(url, 301);
  }

  const legacyRedirectTarget = getLegacyRedirectTarget(pathname);

  if (legacyRedirectTarget) {
    const url = request.nextUrl.clone();
    url.protocol = "https:";
    if (host === "www.chioshotel.gr") url.hostname = "chioshotel.gr";
    url.pathname = legacyRedirectTarget;
    url.search = "";
    return NextResponse.redirect(url, 301);
  }

  if (host === "www.chioshotel.gr") {
    const url = request.nextUrl.clone();
    url.hostname = "chioshotel.gr";
    return NextResponse.redirect(url, 308);
  }

  if (
    shouldReturnGone(pathname) ||
    isWordPressFeedPath(pathname) ||
    isWordPressArchivePath(pathname)
  ) {
    return new NextResponse("Gone", {
      status: 410,
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "x-robots-tag": "noindex, nofollow",
      },
    });
  }

  const shouldCheckRuntime = shouldCheckSeoRuntimeRule(pathname);
  if (shouldCheckRuntime && isGoogleCrawler(request)) {
    event.waitUntil(observeGooglebotSeoUrl(request.url));
  }

  if (shouldCheckRuntime) {
    const runtimeRule = await getRuntimeSeoRule(pathname);
    if (runtimeRule?.ruleType === "redirect" && runtimeRule.destination) {
      const url = new URL(runtimeRule.destination, request.url);
      url.search = "";
      return NextResponse.redirect(url, runtimeRule.statusCode === 308 ? 308 : 301);
    }
    if (runtimeRule?.ruleType === "gone") {
      return new NextResponse("Gone", {
        status: 410,
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "x-robots-tag": "noindex, nofollow",
          "x-seo-remediation": "runtime-410",
        },
      });
    }
  }

  if ((isStaffPath(pathname) || isAndreasPath(pathname)) && isLoginLocked(request)) {
    return tooManyLoginsResponse();
  }

  if (isStaffPath(pathname) && !isAuthorizedStaffRequest(request)) {
    noteFailedLogin(request);
    return unauthorizedStaffResponse();
  }

  if ((isStaffPath(pathname) || isAndreasPath(pathname)) && isCrossSiteWrite(request)) {
    return forbiddenCrossSiteResponse();
  }

  if (pathname === "/Andreas" || pathname === "/Andreas/" || pathname === "/ANDREAS") {
    const url = request.nextUrl.clone();
    url.pathname = "/andreas";
    return NextResponse.redirect(url, 307);
  }

  if (isAndreasPath(pathname) && !isAuthorizedAndreasRequest(request)) {
    noteFailedLogin(request);
    return unauthorizedAndreasResponse();
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-current-pathname", pathname);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  if (isStaffPath(pathname) || isAndreasPath(pathname)) {
    response.headers.set("x-robots-tag", "noindex, nofollow");
    response.headers.set("cache-control", "no-store");
  }

  return response;
}

export const config = {
  matcher: [
    "/wp-admin/:path*",
    "/wp-login.php",
    "/wp-comments-post.php",
    "/xmlrpc.php",
    "/wp-json/:path*",
    "/wp-content/plugins/:path*",
    "/wp-content/themes/:path*",
    "/wp-includes/:path*",
    "/wp-sitemap.xml",
    "/elementor-landing-page-4251/:path*",
    "/.cloud/rum/:path*",
    "/web-stories/:path*",
    "/staff/:path*",
    "/api/staff/:path*",
    "/andreas",
    "/andreas/:path*",
    "/Andreas",
    "/ANDREAS",
    "/Andreas/:path*",
    "/api/andreas/:path*",
    // Static images in /public/images are served straight from the CDN; the
    // proxy only needs them for the www -> apex redirect and the one legacy
    // .png -> .webp alias in legacyRedirects.
    {
      source: "/images/:path*",
      has: [{ type: "header", key: "host", value: "www.chioshotel.gr" }],
    },
    "/images/family/ChatGPT-Image-Feb-13-2026-08_32_22-PM.png",
    "/((?!api|_next/static|_next/image|images/|favicon|favicon.ico|robots.txt|sitemap.xml).*)",
  ],
};
