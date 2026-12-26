import { PhotoCredits } from "@/components/common/PhotoCredits";
import Image from "next/image";
import type { BeachDetailData } from "@/content/beach-details";
import { BeachSeaConditionsDetail } from "@/components/chios/BeachSeaConditions";
import { beachIdFromPath, beachName as seaBeachName, greekInBeachPhrase } from "@/lib/beach-conditions/beach-meta";
import { beachRoutingById } from "@/content/trip-planner/beach-routing";
import { getBeachGuide } from "@/content/beach-guide-faq";
import { getBeachWhyVisit } from "@/content/beach-why-visit";
import {
  chiosBeachesPageDe,
  chiosBeachesPageEl,
  chiosBeachesPageEn,
  chiosBeachesPageEs,
  chiosBeachesPageFr,
  chiosBeachesPageIt,
  chiosBeachesPageTr,
  type ChiosBeachesPageData,
} from "@/content/chios-beaches";

type BeachDetailPageProps = {
  beach: BeachDetailData;
};

const beachUiCopy = {
  en: {
    tagsLabel: "Beach tags",
    answerKicker: "Quick answer",
    answerTitlePrefix: "Why visit",
    detailsLabel: "Beach details",
    mediaLabel: "Beach video and route",
    videoTitle: "Video",
    routeMapTitle: "Route map",
    distance: "Distance",
    time: "Time",
    openGps: "Open in GPS",
    relatedKicker: "Chios beach guide",
    exploreBeach: "Explore beach",
    watchVideo: "Watch video",
    viewRooms: "View rooms",
    checkRates: "Check rates",
    stayKicker: "Stay at Voulamandis House",
    stayTitle: "Your beach base in Kambos",
    routeFrom: "Route from Voulamandis House",
    swipeHint: "Swipe to explore more beaches",
  },
  el: {
    tagsLabel: "Χαρακτηριστικά παραλίας",
    answerKicker: "Γρήγορη απάντηση",
    answerTitlePrefix: "Γιατί να δείτε",
    detailsLabel: "Πληροφορίες παραλίας",
    mediaLabel: "Βίντεο και διαδρομή παραλίας",
    videoTitle: "Βίντεο",
    routeMapTitle: "Χάρτης διαδρομής",
    distance: "Απόσταση",
    time: "Χρόνος",
    openGps: "Άνοιγμα στο GPS",
    relatedKicker: "Οδηγός παραλιών Χίου",
    exploreBeach: "Δείτε την παραλία",
    watchVideo: "Δείτε βίντεο",
    viewRooms: "Δείτε δωμάτια",
    checkRates: "Δείτε τιμές",
    stayKicker: "Διαμονή στο Voulamandis House",
    stayTitle: "Η βάση σας στον Κάμπο",
    routeFrom: "Διαδρομή από το Voulamandis House",
    swipeHint: "Σύρετε για περισσότερες παραλίες",
  },
  fr: {
    tagsLabel: "Caractéristiques de la plage",
    answerKicker: "Réponse rapide",
    answerTitlePrefix: "Pourquoi visiter",
    detailsLabel: "Détails de la plage",
    mediaLabel: "Vidéo et itinéraire",
    videoTitle: "Vidéo",
    routeMapTitle: "Carte d’itinéraire",
    distance: "Distance",
    time: "Temps",
    openGps: "Ouvrir dans le GPS",
    relatedKicker: "Guide des plages de Chios",
    exploreBeach: "Explorer la plage",
    watchVideo: "Voir la vidéo",
    viewRooms: "Voir les chambres",
    checkRates: "Voir les tarifs",
    stayKicker: "Séjourner à Voulamandis House",
    stayTitle: "Votre base à Kambos",
    routeFrom: "Itinéraire depuis Voulamandis House",
    swipeHint: "Faites glisser pour voir plus de plages",
  },
  de: {
    tagsLabel: "Strandmerkmale",
    answerKicker: "Kurze Antwort",
    answerTitlePrefix: "Warum besuchen",
    detailsLabel: "Stranddetails",
    mediaLabel: "Strandvideo und Route",
    videoTitle: "Video",
    routeMapTitle: "Routenkarte",
    distance: "Entfernung",
    time: "Zeit",
    openGps: "Im GPS öffnen",
    relatedKicker: "Strandführer für Chios",
    exploreBeach: "Strand ansehen",
    watchVideo: "Video ansehen",
    viewRooms: "Zimmer ansehen",
    checkRates: "Preise ansehen",
    stayKicker: "Aufenthalt im Voulamandis House",
    stayTitle: "Ihre Basis in Kambos",
    routeFrom: "Route vom Voulamandis House",
    swipeHint: "Wischen Sie für weitere Strände",
  },
  it: {
    tagsLabel: "Caratteristiche della spiaggia",
    answerKicker: "Risposta rapida",
    answerTitlePrefix: "Perché visitare",
    detailsLabel: "Dettagli della spiaggia",
    mediaLabel: "Video e percorso",
    videoTitle: "Video",
    routeMapTitle: "Mappa del percorso",
    distance: "Distanza",
    time: "Tempo",
    openGps: "Apri nel GPS",
    relatedKicker: "Guida alle spiagge di Chios",
    exploreBeach: "Esplora la spiaggia",
    watchVideo: "Guarda il video",
    viewRooms: "Vedi camere",
    checkRates: "Vedi tariffe",
    stayKicker: "Soggiorna al Voulamandis House",
    stayTitle: "La tua base a Kambos",
    routeFrom: "Percorso da Voulamandis House",
    swipeHint: "Scorri per altre spiagge",
  },
  es: {
    tagsLabel: "Características de la playa",
    answerKicker: "Respuesta rápida",
    answerTitlePrefix: "Por qué visitar",
    detailsLabel: "Detalles de la playa",
    mediaLabel: "Vídeo y ruta",
    videoTitle: "Vídeo",
    routeMapTitle: "Mapa de ruta",
    distance: "Distancia",
    time: "Tiempo",
    openGps: "Abrir en GPS",
    relatedKicker: "Guía de playas de Chios",
    exploreBeach: "Explorar playa",
    watchVideo: "Ver vídeo",
    viewRooms: "Ver habitaciones",
    checkRates: "Ver tarifas",
    stayKicker: "Estancia en Voulamandis House",
    stayTitle: "Tu base en Kambos",
    routeFrom: "Ruta desde Voulamandis House",
    swipeHint: "Desliza para ver más playas",
  },
  tr: {
    tagsLabel: "Plaj özellikleri",
    answerKicker: "Kısa cevap",
    answerTitlePrefix: "Neden ziyaret etmeli",
    detailsLabel: "Plaj detayları",
    mediaLabel: "Plaj videosu ve rota",
    videoTitle: "Video",
    routeMapTitle: "Rota haritası",
    distance: "Mesafe",
    time: "Süre",
    openGps: "GPS’te aç",
    relatedKicker: "Sakız Adası plaj rehberi",
    exploreBeach: "Plajı keşfet",
    watchVideo: "Videoyu izle",
    viewRooms: "Odaları gör",
    checkRates: "Fiyatları gör",
    stayKicker: "Voulamandis House’ta konaklayın",
    stayTitle: "Kambos’taki üssünüz",
    routeFrom: "Voulamandis House’tan rota",
    swipeHint: "Daha fazla plaj için kaydır",
  },
} as const;

type BeachUiLanguage = keyof typeof beachUiCopy;

const bookingPageByLanguage: Record<BeachUiLanguage, string> = {
  en: "/chios-hotels-rates/",
  el: "/el/amesi-kratisi-voulamandis-house/",
  fr: "/fr/tarifs-des-hotels-a-chios/",
  de: "/de/hotelpreise-auf-der-insel-chios/",
  it: "/it/prezzi-hotel-chios/",
  es: "/es/los-mejores-precios-de-hotel-en-la-isla-chios/",
  tr: "/tr/sakiz-adasi-rezervasyon/",
};

function getBeachLanguage(beach: BeachDetailData): BeachUiLanguage {
  const path = beach.seo.canonicalPath;

  if (path.startsWith("/el/")) return "el";
  if (path.startsWith("/fr/")) return "fr";
  if (path.startsWith("/de/")) return "de";
  if (path.startsWith("/it/")) return "it";
  if (path.startsWith("/es/")) return "es";
  if (path.startsWith("/tr/")) return "tr";

  return "en";
}

function getChiosBeachesPageForLanguage(language: BeachUiLanguage): ChiosBeachesPageData {
  switch (language) {
    case "el":
      return chiosBeachesPageEl;
    case "fr":
      return chiosBeachesPageFr;
    case "de":
      return chiosBeachesPageDe;
    case "it":
      return chiosBeachesPageIt;
    case "es":
      return chiosBeachesPageEs;
    case "tr":
      return chiosBeachesPageTr;
    case "en":
    default:
      return chiosBeachesPageEn;
  }
}

function getYouTubeWatchUrl(embedUrl: string) {
  const match = embedUrl.match(/\/embed\/([^?&/]+)/);
  return match?.[1] ? `https://www.youtube.com/watch?v=${match[1]}` : embedUrl;
}

function getYouTubeThumbnail(embedUrl: string, fallbackImage: string) {
  const match = embedUrl.match(/\/embed\/([^?&/]+)/);
  return match?.[1]
    ? `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`
    : fallbackImage;
}

function whyVisitTitle(language: BeachUiLanguage, beachId: string | null) {
  if (!beachId) return "";
  const name = seaBeachName(beachId, language);
  switch (language) {
    case "el":
      return `Γιατί αξίζει να πάτε ${greekInBeachPhrase(beachId)}; 4 λόγοι`;
    case "fr":
      return `Pourquoi aller à la plage ${/^[AEIOUÉ]/i.test(name) ? "d’" : "de "}${name} ? 4 bonnes raisons`;
    case "de":
      return `Warum lohnt sich der Strand ${name}? 4 gute Gründe`;
    case "it":
      return `Perché andare alla spiaggia di ${name}? 4 ottimi motivi`;
    case "es":
      return `¿Por qué ir a la playa de ${name}? 4 buenas razones`;
    case "tr":
      return `${name} plajına neden gitmeli? 4 güçlü neden`;
    case "en":
    default:
      return `Why visit ${name} beach? 4 reasons it’s worth it`;
  }
}

/** Nearest beaches first, so every page links to real alternatives on the same coast. */
function sortByDistance(items: ChiosBeachesPageData["beaches"], fromId: string | null) {
  const from = fromId ? beachRoutingById[fromId]?.coordinates : undefined;
  if (!from) return items;
  const distance = (href: string) => {
    const id = beachIdFromPath(href);
    const to = id ? beachRoutingById[id]?.coordinates : undefined;
    if (!to) return Number.POSITIVE_INFINITY;
    // Longitude degrees are ~0.78 of a latitude degree at Chios.
    return Math.hypot(to.lat - from.lat, (to.lng - from.lng) * 0.78);
  };
  return [...items].sort((a, b) => distance(a.href) - distance(b.href));
}

function getBeachDisplayName(title: string) {
  return title.split(":")[0].trim();
}

export function BeachDetailPageTailwind({ beach }: BeachDetailPageProps) {
  const language = getBeachLanguage(beach);
  const copy = beachUiCopy[language];
  const chiosBeachesPage = getChiosBeachesPageForLanguage(language);
  const beachId = beachIdFromPath(beach.seo.canonicalPath);
  const relatedBeaches = sortByDistance(
    chiosBeachesPage.beaches.filter((related) => related.href !== beach.seo.canonicalPath),
    beachId,
  );
  const card = chiosBeachesPage.beaches.find((item) => item.href === beach.seo.canonicalPath);
  const heroImageAlt = card?.imageAlt ?? beach.hero.title;
  const hasVideo = /\/embed\/[^?&/]+/.test(beach.media.video.embedUrl);
  const videoHref = getYouTubeWatchUrl(beach.media.video.embedUrl);
  const videoImage = getYouTubeThumbnail(beach.media.video.embedUrl, beach.hero.image);
  const roomsLabel = copy.viewRooms;
  const beachName = getBeachDisplayName(beach.hero.title);
  const whyVisit = getBeachWhyVisit(beachId, language);
  const guide = getBeachGuide(beachId, language);

  return (
    <main className="overflow-hidden bg-[#f7fbfc] text-slate-950">
      <section
        className="bg-cyan-950 text-white"
        aria-labelledby="bd-hero-title"
      >
        <div className="mx-auto grid max-w-[1180px] md:grid-cols-2 md:items-center md:gap-10 md:px-5 md:py-12">
          <div className="relative aspect-[4/3] w-full overflow-hidden md:order-2 md:rounded-[32px]">
            <Image
              src={beach.hero.image}
              alt={heroImageAlt}
              fill
              priority
              sizes="(min-width: 1180px) 550px, (min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>

          <div className="px-5 pb-9 pt-6 md:order-1 md:p-0">
            <a
              className="inline-flex min-h-11 items-center gap-2 text-sm font-bold !text-cyan-100 underline-offset-4 hover:underline"
              href={chiosBeachesPage.seo.canonicalPath}
            >
              <span aria-hidden="true">←</span> {copy.relatedKicker}
            </a>
            <span className="mt-2 block text-xs font-black uppercase tracking-[0.14em] text-cyan-300">
              {beach.hero.kicker}
            </span>
            <h1
              id="bd-hero-title"
              className="mt-3 text-[2.1rem] font-black leading-[1.08] tracking-[-0.035em] md:text-[2.9rem] lg:text-5xl"
            >
              {beach.hero.title}
            </h1>
            <p className="mt-4 text-base leading-7 text-cyan-50/90 md:text-lg md:leading-8">
              {beach.hero.description}
            </p>
            <ul className="m-0 mt-5 flex list-none flex-wrap gap-2 p-0" aria-label={copy.tagsLabel}>
              {(card?.badges ?? []).map((tag) => (
                <li
                  className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white"
                  key={tag}
                >
                  {tag}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="px-3 py-8 md:px-5 md:py-10" aria-label={copy.answerKicker}>
        <div className="mx-auto max-w-[1180px] rounded-[28px] bg-white p-5 shadow-xl shadow-black/5 ring-1 ring-cyan-900/10 md:rounded-[32px] md:p-8">
          <span className="text-[10px] font-black uppercase tracking-[0.16em] text-cyan-800 md:text-xs">
            {copy.answerKicker}
          </span>
          <h2 className="mt-3 tracking-[-0.02em] text-[2rem] font-extrabold leading-tight text-slate-950 md:text-5xl">
            {whyVisit ? whyVisitTitle(language, beachId) : `${copy.answerTitlePrefix} ${beachName}${language === "el" ? ";" : "?"}`}
          </h2>
          <p className="mt-4 text-sm font-semibold leading-7 text-slate-700 md:text-lg md:leading-8">
            {whyVisit ? whyVisit.answer : beach.hero.description}
          </p>
          {whyVisit ? (
            <ol className="mt-5 grid gap-2 md:grid-cols-2 md:gap-3">
              {whyVisit.reasons.map((reason, index) => (
                <li
                  className="flex items-start gap-3 rounded-2xl bg-cyan-50 px-4 py-3 text-sm font-bold leading-6 text-slate-800 ring-1 ring-cyan-900/10"
                  key={reason}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-800 text-xs font-black text-white" aria-hidden="true">
                    {index + 1}
                  </span>
                  <span>{reason}</span>
                </li>
              ))}
            </ol>
          ) : (
            <ul className="mt-5 grid gap-2 md:grid-cols-2 md:gap-3">
              {beach.details.slice(0, 3).map((detail) => (
                <li
                  className="rounded-2xl bg-cyan-50 px-4 py-3 text-sm font-bold leading-6 text-slate-800 ring-1 ring-cyan-900/10"
                  key={detail.title}
                >
                  {detail.title}: <span className="font-semibold">{detail.text}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <BeachSeaConditionsDetail
        language={language}
        beachId={beachId}
      />

      <section className="px-3 py-8 md:px-5 md:py-10" aria-label={copy.detailsLabel}>
        <div className="mx-auto grid max-w-[1180px] gap-4 md:grid-cols-3">
          {beach.details.map((detail) => (
            <article
              className="rounded-[32px] bg-white p-6 shadow-xl ring-1 ring-slate-900/5 md:p-8"
              key={detail.title}
            >
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-50 text-2xl">
                {detail.icon}
              </div>
              <h2 className="text-2xl font-black tracking-[-0.04em]">{detail.title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-700">{detail.text}</p>
            </article>
          ))}
        </div>
      </section>

      {guide ? (
        <section className="px-3 pb-8 md:px-5 md:pb-10" aria-labelledby="bd-guide-title">
          <div className="mx-auto max-w-[1180px] rounded-[28px] bg-white p-5 shadow-xl shadow-black/5 ring-1 ring-cyan-900/10 md:rounded-[32px] md:p-8">
            <h2 id="bd-guide-title" className="text-2xl font-extrabold leading-tight tracking-[-0.02em] text-slate-950 md:text-4xl">
              {guide.title}
            </h2>
            <div className="mt-4 grid gap-4 md:mt-5 md:grid-cols-2 md:gap-10">
              {guide.paragraphs.map((paragraph) => (
                <p className="text-base leading-8 text-slate-700" key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="px-3 py-8 md:px-5 md:py-10" aria-label={hasVideo ? copy.mediaLabel : copy.routeMapTitle}>
        <div className={`mx-auto grid max-w-[1180px] gap-5 ${hasVideo ? "md:grid-cols-2" : ""}`}>
          {hasVideo ? (
          <article className="overflow-hidden rounded-[34px] bg-slate-950 text-white shadow-2xl">
            <a
              className="group relative block min-h-[330px] overflow-hidden p-6 text-white md:min-h-[390px] md:p-8"
              href={videoHref}
              target="_blank"
              rel="noopener nofollow"
            >
              <div
                className="absolute inset-0 bg-cover bg-center opacity-75 transition duration-700 group-hover:scale-105"
                style={{ backgroundImage: `url(${videoImage})` }}
                aria-hidden="true"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-slate-950/10" />
              <div className="relative z-10 flex min-h-[282px] flex-col justify-between md:min-h-[326px]">
                <div>
                  <span className="text-xs font-black uppercase tracking-[0.16em] text-cyan-200">
                    {copy.videoTitle}
                  </span>
                  <h2 className="mt-3 max-w-[520px] text-3xl font-black tracking-[-0.05em] md:text-4xl">
                    {beach.media.video.title}
                  </h2>
                </div>
                <div>
                  <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-white text-2xl text-slate-950 shadow-2xl transition group-hover:scale-105">
                    ▶
                  </div>
                  <p className="max-w-[480px] text-sm leading-7 text-white/78">
                    {beach.media.video.creditText} <strong>{beach.media.video.creditLabel}</strong>
                  </p>
                  <span className="mt-5 inline-flex rounded-full bg-white px-6 py-3 text-sm font-black !text-slate-950 shadow-lg">
                    {copy.watchVideo}
                  </span>
                </div>
              </div>
            </a>
          </article>
          ) : null}

          <article className="overflow-hidden rounded-[34px] bg-white shadow-2xl ring-1 ring-slate-900/5">
            <div className={`relative overflow-hidden p-6 md:p-8 ${hasVideo ? "md:min-h-[390px]" : ""}`}>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(14,165,233,0.20),transparent_34%),linear-gradient(135deg,#ffffff_0%,#ecfeff_52%,#e2e8f0_100%)]" />
              <div className={`relative z-10 flex flex-col justify-between gap-6 ${hasVideo ? "md:min-h-[326px]" : ""}`}>
                <div>
                  <span className="text-xs font-black uppercase tracking-[0.16em] text-cyan-800">
                    {copy.routeMapTitle}
                  </span>
                  <h2 className="mt-3 max-w-[520px] text-3xl font-black tracking-[-0.05em] text-slate-950 md:text-4xl">
                    {copy.routeFrom}
                  </h2>
                </div>
                <div className="rounded-[28px] border border-slate-900/10 bg-white/70 p-5 shadow-xl backdrop-blur">
                  <div className="mb-5 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-slate-950 px-4 py-3 text-white">
                      <span className="block text-[11px] font-black uppercase tracking-[0.12em] text-cyan-200">
                        {copy.distance}
                      </span>
                      <strong className="mt-1 block text-xl">{beach.media.map.distance}</strong>
                    </div>
                    <div className="rounded-2xl bg-cyan-50 px-4 py-3 text-slate-950 ring-1 ring-cyan-900/10">
                      <span className="block text-[11px] font-black uppercase tracking-[0.12em] text-cyan-800">
                        {copy.time}
                      </span>
                      <strong className="mt-1 block text-xl">{beach.media.map.time}</strong>
                    </div>
                  </div>
                  <a
                    className="inline-flex w-full items-center justify-center rounded-full bg-slate-950 px-6 py-3 text-sm font-black !text-white shadow-lg transition hover:-translate-y-0.5 sm:w-auto"
                    href={beach.media.map.gpsHref}
                    target="_blank"
                    rel="noopener"
                  >
                    {copy.openGps}
                  </a>
                </div>
              </div>
            </div>
          </article>
        </div>
      </section>

      {guide ? (
        <section className="px-3 pb-8 md:px-5 md:pb-10" aria-labelledby="bd-faq-title">
          <div className="mx-auto max-w-[1180px] rounded-[28px] bg-white p-5 shadow-xl shadow-black/5 ring-1 ring-cyan-900/10 md:rounded-[32px] md:p-8">
            <h2 id="bd-faq-title" className="text-2xl font-extrabold leading-tight tracking-[-0.02em] text-slate-950 md:text-4xl">
              {guide.faqTitle}
            </h2>
            <div className="mt-5 grid gap-2.5">
              {guide.faq.map((item, index) => (
                <details className="group rounded-2xl bg-cyan-50 px-4 py-3.5 ring-1 ring-cyan-900/10 md:px-5" key={item.question} open={index === 0}>
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 [&::-webkit-details-marker]:hidden">
                    <h3 className="text-base font-extrabold leading-7 text-slate-950">{item.question}</h3>
                    <span className="shrink-0 text-xl leading-7 text-cyan-800 transition group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <p className="mt-2 max-w-[860px] text-sm leading-7 text-slate-700 md:text-base">{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="px-3 pb-8 md:px-5 md:pb-10" aria-label={copy.stayKicker}>
        <div className="mx-auto flex max-w-[1180px] flex-col gap-5 rounded-[28px] bg-white p-6 shadow-xl shadow-black/5 ring-1 ring-cyan-900/10 md:flex-row md:items-center md:justify-between md:gap-10 md:p-8">
          <div className="max-w-[680px]">
            <h2 className="text-xl font-extrabold tracking-[-0.02em] text-slate-950 md:text-2xl">
              {copy.stayTitle}
            </h2>
            <p className="mt-2 text-sm leading-7 text-slate-700 md:text-base">{beach.baseTip.text}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3" data-gcu-contextual-stay-links>
            <a
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-cyan-900 px-6 text-sm font-black !text-white transition hover:bg-cyan-800"
              href={beach.baseTip.href}
            >
              {roomsLabel}
            </a>
            <a
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-cyan-900/25 px-6 text-sm font-black !text-cyan-900 transition hover:bg-cyan-50"
              href={bookingPageByLanguage[language]}
            >
              {copy.checkRates}
            </a>
          </div>
        </div>
      </section>

      <section className="px-3 py-10 md:px-5 md:py-16" aria-labelledby="bd-related-title">
        <div className="mx-auto max-w-7xl">
          <header className="mb-8 max-w-[780px] md:mb-12">
            <span className="text-xs font-black uppercase tracking-[0.16em] text-cyan-800">
              {copy.relatedKicker}
            </span>
            <h2
              id="bd-related-title"
              className="mt-3 tracking-[-0.02em] text-[2rem] font-extrabold leading-tight text-slate-950 md:text-5xl"
            >
              {beach.relatedTitle}
            </h2>
            <p className="mt-4 text-base leading-8 text-slate-700">{beach.relatedText}</p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.1em] text-cyan-800 shadow-sm ring-1 ring-cyan-900/10 md:hidden">
              {copy.swipeHint} <span aria-hidden="true">→</span>
            </p>
          </header>

          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-2 top-[38%] z-20 flex h-10 w-10 items-center justify-center rounded-full bg-cyan-950/95 text-xl font-black text-white shadow-xl md:hidden"
            >
              →
            </div>
            <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-5 pr-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-2 md:overflow-visible md:pr-0 xl:grid-cols-4">
              {relatedBeaches.map((related) => (
                <a
                  className="group w-[84vw] max-w-[380px] flex-none snap-start overflow-hidden rounded-[1.5rem] bg-white shadow-lg shadow-stone-900/5 ring-1 ring-cyan-900/10 transition hover:shadow-xl md:w-auto md:max-w-none md:rounded-[2rem]"
                  href={related.href}
                  key={related.href}
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={related.image}
                      alt={related.imageAlt}
                      fill
                      sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 84vw"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-emerald-700 px-3 py-1.5 text-xs font-black text-white">
                      {related.badges[0]}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="break-words tracking-[-0.02em] text-xl font-extrabold leading-tight text-cyan-900">
                      {related.title}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      {related.description}
                    </p>
                    <span className="mt-5 inline-flex rounded-full border border-cyan-800/20 px-4 py-2 text-xs font-black uppercase text-cyan-800">
                      {copy.exploreBeach}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
      <PhotoCredits images={[beach.hero.image, ...relatedBeaches.map((related) => related.image)]} path={beach.seo.canonicalPath} />
    </main>
  );
}
