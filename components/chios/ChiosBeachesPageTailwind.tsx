import { PhotoCredits } from "@/components/common/PhotoCredits";
import { beachThumb } from "@/content/beach-thumbs";
import { chiosMapBeachLinkLabels, chiosMapIsPublic, chiosMapPaths } from "@/content/chios-map/launch";
import Image from "next/image";
import type { ChiosBeachesPageData } from "@/content/chios-beaches";
import { ChiosCollectionImageGallery } from "@/components/chios/ChiosCollectionImageGallery";
import { AnswerFirstSeoBlock } from "@/components/seo/AnswerFirstSeoBlock";
import {
  BeachSeaConditionsHub,
  BeachSeaHeroStrip,
  BeachSeaTodayBadge,
} from "@/components/chios/BeachSeaConditions";
import { beachIdFromPath, greekBeachAccusative } from "@/lib/beach-conditions/beach-meta";

type ChiosBeachesPageProps = {
  data: ChiosBeachesPageData;
};

const beachesPageUiCopy = {
  en: {
    beachesKicker: "Top Chios beaches",
    beachesTitle: "A visual guide to the island’s coast",
    beachesText:
      "From volcanic black pebbles to golden sand and hidden emerald coves, these are the Chios beaches worth planning your days around.",
  },
  el: {
    beachesKicker: "Κορυφαίες παραλίες της Χίου",
    beachesTitle: "Οπτικός οδηγός στις ακτές του νησιού",
    beachesText:
      "Από ηφαιστειακά μαύρα βότσαλα μέχρι χρυσαφένια άμμο και κρυφούς σμαραγδένιους όρμους, αυτές είναι οι παραλίες της Χίου που αξίζει να βάλετε στο πρόγραμμά σας.",
  },
  fr: {
    beachesKicker: "Plus belles plages de Chios",
    beachesTitle: "Un guide visuel du littoral de l’île",
    beachesText:
      "Des galets noirs volcaniques au sable doré et aux criques émeraude cachées, voici les plages de Chios autour desquelles organiser vos journées.",
  },
  de: {
    beachesKicker: "Top-Strände auf Chios",
    beachesTitle: "Ein visueller Guide zur Küste der Insel",
    beachesText:
      "Von vulkanischen schwarzen Kieseln bis zu goldenem Sand und versteckten smaragdgrünen Buchten: Diese Strände auf Chios lohnen sich für Ihre Tagesplanung.",
  },
  it: {
    beachesKicker: "Le migliori spiagge di Chios",
    beachesTitle: "Una guida visiva alla costa dell’isola",
    beachesText:
      "Dai ciottoli neri vulcanici alla sabbia dorata e alle calette color smeraldo nascoste, queste sono le spiagge di Chios da inserire nel vostro itinerario.",
  },
  es: {
    beachesKicker: "Mejores playas de Chios",
    beachesTitle: "Una guía visual de la costa de la isla",
    beachesText:
      "Desde guijarros negros volcánicos hasta arena dorada y calas escondidas de color esmeralda, estas son las playas de Chios que merece la pena planificar.",
  },
  tr: {
    beachesKicker: "Sakız Adası’nın öne çıkan plajları",
    beachesTitle: "Adanın kıyıları için görsel bir rehber",
    beachesText:
      "Volkanik siyah çakıllardan altın kumlara ve gizli zümrüt koylara kadar, günlerinizi planlamaya değer Sakız Adası plajları burada.",
  },
} as const;

const beachCategoryGuideCopy = {
  en: {
    kicker: "Beach finder",
    title: "Find the right Chios beach for your day",
    text: "Choose by beach style, distance from Voulamandis House or the kind of sea day you want.",
    items: [
      { label: "Organized beaches", href: "/chios-organized-beaches/", icon: "☕" },
      { label: "Family beaches", href: "/chios-family-beaches/", icon: "👨‍👩‍👧" },
      { label: "Sheltered beaches", href: "/chios-sheltered-beaches/", icon: "🌤️" },
      { label: "Sandy beaches", href: "/chios-sandy-beaches/", icon: "🏖️" },
      { label: "Quiet beaches", href: "/chios-quiet-beaches/", icon: "🧘" },
      { label: "Near Voulamandis House", href: "/beaches-near-voulamandis-house/", icon: "📍" },
    ],
  },
  el: {
    kicker: "Οδηγός επιλογής",
    title: "Βρείτε την κατάλληλη παραλία στη Χίο",
    text: "Επιλέξτε ανάλογα με το στυλ παραλίας, την απόσταση από το Voulamandis House ή τη μέρα που θέλετε να οργανώσετε.",
    items: [
      { label: "Οργανωμένες παραλίες", href: "/el/organomenes-paralies-xios/", icon: "☕" },
      { label: "Παραλίες για παιδιά", href: "/el/paralies-xios-gia-paidia/", icon: "👨‍👩‍👧" },
      { label: "Απάνεμες παραλίες", href: "/el/apanemes-paralies-xios/", icon: "🌤️" },
      { label: "Παραλίες με άμμο", href: "/el/paralies-me-ammo-xios/", icon: "🏖️" },
      { label: "Ήσυχες παραλίες", href: "/el/isixes-paralies-xios/", icon: "🧘" },
      { label: "Κοντινές στο Voulamandis", href: "/el/kontines-paralies-voulamandis-house/", icon: "📍" },
    ],
  },
  fr: {
    kicker: "Guide de choix",
    title: "Trouvez la plage de Chios adaptée à votre journée",
    text: "Choisissez selon le style de plage, la distance depuis Voulamandis House ou l’ambiance souhaitée.",
    items: [
      { label: "Plages organisées", href: "/fr/plages-organisees-chios/", icon: "☕" },
      { label: "Plages pour enfants", href: "/fr/plages-de-chios-pour-enfants/", icon: "👨‍👩‍👧" },
      { label: "Plages abritées", href: "/fr/plages-abritees-chios/", icon: "🌤️" },
      { label: "Plages de sable", href: "/fr/plages-de-sable-chios/", icon: "🏖️" },
      { label: "Plages calmes", href: "/fr/plages-calmes-chios/", icon: "🧘" },
      { label: "Près de Voulamandis", href: "/fr/plages-proches-voulamandis-house/", icon: "📍" },
    ],
  },
  de: {
    kicker: "Strandfinder",
    title: "Finden Sie den passenden Strand auf Chios",
    text: "Wählen Sie nach Strandtyp, Entfernung von Voulamandis House oder gewünschter Tagesstimmung.",
    items: [
      { label: "Organisierte Strände", href: "/de/organisierte-straende-chios/", icon: "☕" },
      { label: "Strände für Kinder", href: "/de/chios-straende-fuer-kinder/", icon: "👨‍👩‍👧" },
      { label: "Geschützte Strände", href: "/de/geschuetzte-straende-chios/", icon: "🌤️" },
      { label: "Sandstrände", href: "/de/sandstraende-chios/", icon: "🏖️" },
      { label: "Ruhige Strände", href: "/de/ruhige-straende-chios/", icon: "🧘" },
      { label: "Nahe Voulamandis", href: "/de/straende-nahe-voulamandis-house/", icon: "📍" },
    ],
  },
  it: {
    kicker: "Guida alla scelta",
    title: "Trova la spiaggia di Chios giusta per la tua giornata",
    text: "Scegli in base al tipo di spiaggia, alla distanza da Voulamandis House o all’atmosfera che cerchi.",
    items: [
      { label: "Spiagge attrezzate", href: "/it/spiagge-attrezzate-chios/", icon: "☕" },
      { label: "Spiagge per bambini", href: "/it/spiagge-chios-per-bambini/", icon: "👨‍👩‍👧" },
      { label: "Spiagge riparate", href: "/it/spiagge-riparate-chios/", icon: "🌤️" },
      { label: "Spiagge di sabbia", href: "/it/spiagge-di-sabbia-chios/", icon: "🏖️" },
      { label: "Spiagge tranquille", href: "/it/spiagge-tranquille-chios/", icon: "🧘" },
      { label: "Vicino a Voulamandis", href: "/it/spiagge-vicine-voulamandis-house/", icon: "📍" },
    ],
  },
  es: {
    kicker: "Guía de elección",
    title: "Encuentra la playa de Chios adecuada para tu día",
    text: "Elige por tipo de playa, distancia desde Voulamandis House o el ambiente que buscas.",
    items: [
      { label: "Playas organizadas", href: "/es/playas-organizadas-quios/", icon: "☕" },
      { label: "Playas para niños", href: "/es/playas-de-quios-para-ninos/", icon: "👨‍👩‍👧" },
      { label: "Playas resguardadas", href: "/es/playas-resguardadas-quios/", icon: "🌤️" },
      { label: "Playas de arena", href: "/es/playas-de-arena-quios/", icon: "🏖️" },
      { label: "Playas tranquilas", href: "/es/playas-tranquilas-quios/", icon: "🧘" },
      { label: "Cerca de Voulamandis", href: "/es/playas-cerca-voulamandis-house/", icon: "📍" },
    ],
  },
  tr: {
    kicker: "Plaj seçimi",
    title: "Gününüz için doğru Sakız Adası plajını bulun",
    text: "Plaj tipine, Voulamandis House’a yakınlığa veya istediğiniz deniz günü atmosferine göre seçin.",
    items: [
      { label: "Düzenli plajlar", href: "/tr/sakiz-adasi-duzenli-plajlar/", icon: "☕" },
      { label: "Çocuklar için plajlar", href: "/tr/cocuklar-icin-sakiz-adasi-plajlari/", icon: "👨‍👩‍👧" },
      { label: "Korunaklı plajlar", href: "/tr/sakiz-adasi-korunakli-plajlar/", icon: "🌤️" },
      { label: "Kumlu plajlar", href: "/tr/sakiz-adasi-kumlu-plajlar/", icon: "🏖️" },
      { label: "Sakin plajlar", href: "/tr/sakiz-adasi-sakin-plajlar/", icon: "🧘" },
      { label: "Voulamandis yakınında", href: "/tr/voulamandis-house-yakin-plajlar/", icon: "📍" },
    ],
  },
} as const;

type BeachesPageUiLanguage = keyof typeof beachesPageUiCopy;

function getBeachesPageLanguage(data: ChiosBeachesPageData): BeachesPageUiLanguage {
  const path = data.seo.canonicalPath;

  if (path.startsWith("/el/")) return "el";
  if (path.startsWith("/fr/")) return "fr";
  if (path.startsWith("/de/")) return "de";
  if (path.startsWith("/it/")) return "it";
  if (path.startsWith("/es/")) return "es";
  if (path.startsWith("/tr/")) return "tr";

  return "en";
}

function getExploreBeachLabel(language: BeachesPageUiLanguage, title: string, href: string) {
  const beachName = title.split(":")[0].trim();

  if (language === "el") return `Δείτε ${greekBeachAccusative(beachIdFromPath(href) ?? "")}`;
  if (language === "fr") return `Voir ${beachName}`;
  if (language === "de") return `${beachName} ansehen`;
  if (language === "it") return `Scopri ${beachName}`;
  if (language === "es") return `Ver ${beachName}`;
  if (language === "tr") return `${beachName} plajını keşfet`;

  return `Explore ${beachName}`;
}

/** Compact photo card: two per row on phones, four on desktop; the first one is a large tile. */
function BeachHubCard({
  beach,
  featured,
  language,
}: {
  beach: ChiosBeachesPageData["beaches"][number];
  featured: boolean;
  language: BeachesPageUiLanguage;
}) {
  const separator = beach.title.indexOf(":");
  const name = separator > 0 ? beach.title.slice(0, separator) : beach.title;
  const tagline = separator > 0 ? beach.title.slice(separator + 1).trim() : "";

  return (
    <li className={featured ? "col-span-2 lg:row-span-2" : ""}>
      <a
        className="group flex h-full flex-col overflow-hidden rounded-[22px] bg-white ring-1 ring-teal-900/10 transition hover:shadow-xl hover:shadow-black/10 focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal-700/40"
        href={beach.href}
      >
        <div className={`relative w-full overflow-hidden ${featured ? "aspect-[16/10] lg:aspect-auto lg:min-h-0 lg:flex-1" : "aspect-[4/3]"}`}>
          <Image
            src={beach.image}
            alt={beach.imageAlt}
            fill
            sizes={
              featured
                ? "(min-width: 1180px) 580px, (min-width: 1024px) 50vw, 100vw"
                : "(min-width: 1180px) 280px, (min-width: 1024px) 25vw, 50vw"
            }
            className="object-cover transition duration-500 motion-safe:group-hover:scale-[1.03]"
          />
        </div>
        <div className={`flex flex-col ${featured ? "p-4 md:p-6" : "flex-1 p-3 md:p-4"}`}>
          <p className="text-xs font-semibold text-slate-500">{beach.region}</p>
          <h3 className={`mt-0.5 font-extrabold leading-tight tracking-[-0.015em] text-[#102b2d] ${featured ? "text-2xl md:text-3xl" : "text-base md:text-lg"}`}>
            {name}
            {tagline ? (
              <>
                <span className="sr-only">: </span>
                <span className={`mt-1 block font-medium tracking-normal text-slate-600 ${featured ? "text-base" : "text-[13px] leading-[1.35] md:text-sm"}`}>
                  {tagline}
                </span>
              </>
            ) : null}
          </h3>
          <p className={`mt-2 text-slate-600 ${featured ? "text-sm leading-6" : "line-clamp-2 text-[13px] leading-[1.45] md:line-clamp-3 md:text-sm md:leading-6"}`}>
            {beach.description}
          </p>
          <ul className={`m-0 mt-2 list-none flex-wrap gap-x-3 gap-y-1 p-0 text-xs font-semibold text-teal-900 ${featured ? "flex" : "hidden md:flex"}`}>
            {[beach.mood, ...beach.badges].map((tag, index) => (
              <li key={`${tag}-${index}`}>{tag}</li>
            ))}
          </ul>
          <div className="mt-auto pt-2.5 empty:hidden">
            <BeachSeaTodayBadge beachId={beachIdFromPath(beach.href)} compact language={language} />
          </div>
          <span className="sr-only">{getExploreBeachLabel(language, beach.title, beach.href)}</span>
        </div>
      </a>
    </li>
  );
}

export function ChiosBeachesPageTailwind({ data }: ChiosBeachesPageProps) {
  const language = getBeachesPageLanguage(data);
  const copy = beachesPageUiCopy[language];
  const categoryGuide = beachCategoryGuideCopy[language];
  const categoryLinks = chiosMapIsPublic
    ? [...categoryGuide.items, { label: chiosMapBeachLinkLabels[language], href: chiosMapPaths[language], icon: "🗺️" }]
    : categoryGuide.items;
  const heroImageAlt =
    data.beaches.find((beach) => beach.image === data.hero.image)?.imageAlt ??
    data.hero.title;

  // The hero already shows the first beach, so the large card opens with another one.
  const featured =
    data.beaches.find((beach) => beachIdFromPath(beach.href) === "mavra-volia") ?? data.beaches[0];
  const orderedBeaches = [featured, ...data.beaches.filter((beach) => beach !== featured)];
  const galleryBeaches = ["komi", "nagos", "lefkathia"].flatMap(
    (id) => data.beaches.find((beach) => beachIdFromPath(beach.href) === id) ?? [],
  );

  return (
    <main className="overflow-hidden bg-[#eaf5f3] text-[#102b2d]">
      <section className="bg-cyan-950 text-white" aria-labelledby="beaches-hero-title">
        <div className="mx-auto grid max-w-[1180px] md:grid-cols-2 md:items-center md:gap-10 md:px-6 md:py-12">
          <div className="relative aspect-[4/3] w-full overflow-hidden md:order-2 md:rounded-[32px]">
            <Image
              src={data.hero.image}
              alt={heroImageAlt}
              fill
              priority
              sizes="(min-width: 1180px) 550px, (min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>

          <div className="px-5 pb-8 pt-6 md:order-1 md:p-0">
            <span className="block text-xs font-black uppercase tracking-[0.14em] text-cyan-300">
              {data.hero.kicker}
            </span>
            <h1
              id="beaches-hero-title"
              className="mt-3 text-[2.1rem] font-black leading-[1.08] tracking-[-0.035em] md:text-[2.9rem] lg:text-[3.4rem]"
            >
              {data.hero.title}
            </h1>
            <p className="mt-4 text-base leading-7 text-cyan-50/90 md:text-lg md:leading-8">
              {data.hero.description}
            </p>
            <BeachSeaHeroStrip language={language} />
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-white px-6 text-sm font-black !text-cyan-950 transition hover:-translate-y-0.5"
                href={data.hero.primaryCta.href}
              >
                {data.hero.primaryCta.label}
              </a>
              <a
                className="inline-flex min-h-11 items-center text-sm font-bold !text-cyan-100 underline underline-offset-4"
                href={data.hero.secondaryCta.href}
              >
                {data.hero.secondaryCta.label}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="px-3 pb-10 pt-9 md:px-6 md:pb-14 md:pt-14" id="beaches" aria-labelledby="beaches-list-title">
        <div className="mx-auto max-w-[1180px]">
          <header className="max-w-[820px] px-1 md:px-0">
            <span className="text-xs font-black uppercase tracking-[0.16em] text-teal-800">
              {copy.beachesKicker}
            </span>
            <h2
              id="beaches-list-title"
              className="mt-2 text-[1.7rem] font-extrabold leading-tight tracking-[-0.02em] text-slate-950 md:mt-3 md:text-[2.6rem]"
            >
              {copy.beachesTitle}
            </h2>
            <p className="mt-3 max-w-[760px] text-[15px] leading-7 text-slate-700 md:text-lg md:leading-8">
              {copy.beachesText}
            </p>
          </header>

          <ul className="mt-6 grid list-none grid-cols-2 gap-x-3 gap-y-5 p-0 md:gap-5 lg:grid-cols-4" id="beaches-list">
            {orderedBeaches.map((beach, index) => (
              <BeachHubCard beach={beach} featured={index === 0} key={beach.href} language={language} />
            ))}
          </ul>
        </div>
      </section>

      <section className="px-3 pb-4 md:px-6" aria-labelledby="beach-category-guide-title">
        <div className="mx-auto max-w-[1180px] rounded-[28px] bg-white p-5 ring-1 ring-teal-900/10 md:p-8">
          <span className="text-[11px] font-black uppercase tracking-[0.16em] text-teal-800">
            {categoryGuide.kicker}
          </span>
          <h2 id="beach-category-guide-title" className="mt-2 text-2xl font-black leading-tight tracking-[-0.03em] text-[#102b2d] md:text-3xl">
            {categoryGuide.title}
          </h2>
          <p className="mt-2 max-w-[720px] text-sm leading-6 text-slate-600 md:text-base">{categoryGuide.text}</p>
          <nav aria-label={categoryGuide.title} className="mt-5 grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3">
            {categoryLinks.map((item) => (
              <a
                className="flex min-h-14 items-center gap-2 rounded-2xl bg-teal-50 px-2.5 py-2 text-xs min-[380px]:text-[13px] font-bold leading-tight text-[#102b2d] ring-1 ring-teal-900/10 transition hover:bg-teal-100 md:px-5 md:text-base"
                href={item.href}
                key={item.href}
              >
                <span aria-hidden="true" className="text-lg">{item.icon}</span>
                <span className="min-w-0">{item.label}</span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      <BeachSeaConditionsHub language={language} />

      <AnswerFirstSeoBlock kind="beaches" language={language} />

      <ChiosCollectionImageGallery items={galleryBeaches} kind="beaches" language={language} />

      <section className="px-4 pb-10 pt-5 md:px-6 md:pb-14" aria-labelledby="beaches-intro-title">
        <div className="mx-auto grid max-w-[1180px] gap-5 md:grid-cols-[1.05fr_0.95fr]">
          <article className="rounded-[32px] border border-teal-900/10 bg-white p-6 shadow-xl shadow-black/5 md:p-9">
            <span className="text-xs font-black uppercase tracking-[0.16em] text-teal-800">
              {data.intro.kicker}
            </span>
            <h2
              id="beaches-intro-title"
              className="mt-4 text-3xl font-black leading-none tracking-[-0.05em] text-[#102b2d] md:text-5xl"
            >
              {data.intro.title}
            </h2>
            <p className="mt-5 text-base leading-8 text-slate-700 md:text-lg">
              {data.intro.description}
            </p>
          </article>

          <aside className="flex gap-5 rounded-[32px] border border-teal-900/10 bg-white p-6 shadow-xl shadow-black/5 md:p-9">
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-3xl shadow"
              aria-hidden="true"
            >
              {data.intro.tip.icon}
            </div>
            <div>
              <h3 className="text-2xl font-black leading-tight tracking-[-0.04em] text-[#102b2d]">
                {data.intro.tip.title}
              </h3>
              <p className="mt-3 text-base leading-7 text-slate-700">
                {data.intro.tip.text}
              </p>
              <a
                className="mt-4 inline-flex text-sm font-black uppercase tracking-[0.1em] text-teal-800"
                href={data.intro.tip.href}
              >
                {data.intro.tip.linkLabel}
              </a>
            </div>
          </aside>
        </div>
      </section>

      <section className="px-4 py-12 md:px-6 md:py-18" aria-labelledby="beaches-planning-title">
        <div className="mx-auto grid max-w-[1180px] gap-6 rounded-[34px] border border-teal-900/10 bg-white p-6 shadow-xl shadow-black/5 md:grid-cols-[0.9fr_1.1fr] md:p-10">
          <article>
            <span className="text-xs font-black uppercase tracking-[0.16em] text-teal-800">
              {data.planning.kicker}
            </span>
            <h2
              id="beaches-planning-title"
              className="mt-4 text-3xl font-black leading-none tracking-[-0.05em] text-[#102b2d] md:text-5xl"
            >
              {data.planning.title}
            </h2>
            <p className="mt-5 text-base leading-8 text-slate-700 md:text-lg">
              {data.planning.description}
            </p>
          </article>
          <div className="grid gap-4 sm:grid-cols-2">
            {data.planning.items.map((item) => (
              <article className="rounded-[26px] bg-teal-50 p-5 ring-1 ring-teal-900/10" key={item.title}>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow" aria-hidden="true">
                  {item.icon}
                </div>
                <h3 className="text-lg font-black text-[#102b2d]">{item.title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-700">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {data.faq ? (
        <section className="px-4 pb-12 md:px-6 md:pb-18" aria-labelledby="beaches-faq-title">
          <div className="mx-auto max-w-[1180px] rounded-[34px] border border-teal-900/10 bg-white p-6 shadow-xl shadow-black/5 md:p-10">
            <span className="text-xs font-black uppercase tracking-[0.16em] text-teal-800">
              {data.faq.kicker}
            </span>
            <h2
              id="beaches-faq-title"
              className="mt-4 text-3xl font-black leading-none tracking-[-0.05em] text-[#102b2d] md:text-5xl"
            >
              {data.faq.title}
            </h2>
            <div className="mt-6 grid gap-3">
              {data.faq.items.map((item, index) => (
                <details
                  className="group rounded-[22px] bg-teal-50 px-5 py-4 ring-1 ring-teal-900/10"
                  key={item.question}
                  open={index === 0}
                >
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-base font-black leading-7 text-[#102b2d] md:text-lg [&::-webkit-details-marker]:hidden">
                    <h3 className="text-base font-black leading-7 md:text-lg">{item.question}</h3>
                    <span
                      className="mt-1 shrink-0 text-xl leading-none text-teal-800 transition group-open:rotate-45"
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-7 text-slate-700 md:text-base md:leading-8">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      ) : null}
      <PhotoCredits images={[data.hero.image, ...data.beaches.map((beach) => beach.image), beachThumb("elinta")]} path={data.seo.canonicalPath} />
    </main>
  );
}
