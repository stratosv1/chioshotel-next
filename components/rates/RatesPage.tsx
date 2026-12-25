import type { ReactNode } from "react";
import Image from "next/image";
import { BookNow, type RoomDescriptions } from "@/components/book-now/BookNow";
import { bookNowCopy, type BookNowLocale } from "@/components/book-now/book-now-copy";
import { PropertyFaqSection } from "@/components/faq/PropertyFaqSection";
import { CommercialRoomGallery } from "@/components/landing/CommercialRoomGallery";
import { homePageDe, homePageEl, homePageEn, homePageEs, homePageFr, homePageIt, homePageTr, type HomePageData } from "@/content/home";
import { homePagePl } from "@/content/home-pl";
import type { RatesPageData } from "@/content/rates";
import { getDirectDiscounts } from "@/lib/ai-assistant/room-type-cards";
import { isLanguageCode } from "@/lib/languages";
import { heroImageAlt } from "@/lib/seo/hero-image-alt";

const HOME: Record<BookNowLocale, HomePageData> = { en: homePageEn, el: homePageEl, fr: homePageFr, de: homePageDe, it: homePageIt, es: homePageEs, tr: homePageTr, pl: homePagePl };

/** The free rooms are described with the same words as the homepage room cards. */
function roomDescriptions(locale: BookNowLocale): RoomDescriptions {
  const text = (id: string) => HOME[locale].roomsPreview.rooms.find((room) => room.id === id)?.description;
  return {
    "economy-double": text("economy-double"),
    "ground-floor": text("ground-floor-double-triple"),
    "first-floor": text("upper-floor-double-triple"),
    "family-apartments": text("family-apartment"),
  };
}

const NIGHTS: Record<BookNowLocale, string> = { en: "nights", el: "νύχτες", fr: "nuits", de: "Nächte", it: "notti", es: "noches", tr: "gece", pl: "nocy" };

const percent = (value: number, locale: BookNowLocale) => (locale === "tr" ? `%${value}` : ["fr", "de", "es"].includes(locale) ? `${value} %` : `${value}%`);

function getRatesLocale(path: string): BookNowLocale {
  const locale = path.split("/").filter(Boolean)[0];
  return locale && locale in bookNowCopy ? (locale as BookNowLocale) : "en";
}

function renderSeoParagraph(text: string, links: RatesPageData["seoCopy"]["links"]): ReactNode[] {
  const parts: ReactNode[] = [text];

  links.forEach((link) => {
    for (let index = 0; index < parts.length; index += 1) {
      const part = parts[index];

      if (typeof part !== "string" || !part.includes(link.label)) {
        continue;
      }

      const split = part.split(link.label);

      parts.splice(
        index,
        1,
        split[0],
        <a
          className="font-black text-amber-800 underline decoration-amber-800/30 underline-offset-4"
          href={link.href}
          key={`${link.href}-${index}`}
        >
          {link.label}
        </a>,
        split.slice(1).join(link.label),
      );

      break;
    }
  });

  return parts;
}

/** Book now: the guest books an exact room here; only the card is entered on Beds24 (owner, 2026-12-25). */
export async function RatesPage({ data }: { data: RatesPageData }) {
  const locale = getRatesLocale(data.seo.canonicalPath);
  const discounts = await getDirectDiscounts();
  const tiers: Array<[string, number]> = discounts
    ? [["1–2", discounts.nights1to2], ["3–4", discounts.nights3to4], ["5–6", discounts.nights5to6], ["7+", discounts.nights7plus]]
    : [];
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Athens" }).format(new Date());
  const card = "min-w-0 rounded-[2rem] border border-stone-200 bg-white p-[clamp(24px,4vw,38px)] shadow-xl shadow-stone-900/5";
  const kicker = "mb-4 inline-flex min-h-8 items-center rounded-full bg-[#efe6d8] px-4 text-[13px] font-bold text-[#8a4a24]";
  const heading = "m-0 text-[clamp(28px,4vw,42px)] font-black leading-[1.08] tracking-[-0.04em] text-stone-800";

  return (
    <main className="min-h-screen overflow-x-hidden bg-gradient-to-b from-[#fcfaf8] to-[#f5f0ea] text-stone-800">
      <section className="relative flex items-end overflow-hidden text-white" aria-labelledby="rates-hero-title">
        <Image
          src={data.hero.image}
          alt={heroImageAlt("room", data.seo.canonicalPath)}
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(46,35,27,.9)_0%,rgba(72,51,34,.72)_60%,rgba(46,35,27,.5)_100%)]" />
        <div className="relative mx-auto w-[min(1180px,calc(100%-32px))] pb-24 pt-10 md:pb-28 md:pt-16">
          <h1 id="rates-hero-title" className="m-0 max-w-[20ch] text-[clamp(32px,5vw,56px)] font-black leading-[1.04] tracking-[-0.04em] text-white">
            {data.hero.title}
          </h1>
          <p className="mt-4 max-w-[640px] text-base leading-7 text-white/95 md:text-lg md:leading-8">{data.hero.description}</p>
        </div>
      </section>

      <section id="booking" className="relative z-[2] -mt-14 scroll-mt-28 pb-14 md:pb-20" aria-label={data.booking.title}>
        <BookNow locale={locale} today={today} descriptions={roomDescriptions(locale)} />
      </section>

      <section className="pb-14 md:pb-20">
        <div className="mx-auto grid w-[min(1180px,calc(100%-32px))] gap-6 lg:grid-cols-2">
          <article className={card}>
            <span className={kicker}>{data.discount.kicker}</span>
            <h2 className={heading}>{data.discount.title}</h2>
            <p className="mt-4 text-base leading-7 text-stone-600">{data.discount.text}</p>
            {tiers.length ? (
              <ul className="mt-6 grid grid-cols-2 gap-3">
                {tiers.map(([nights, value]) => (
                  <li key={nights} className="rounded-2xl bg-[#f8f1e6] px-3 py-5 text-center">
                    <strong className="block text-4xl font-black leading-none tracking-[-0.03em] text-[#8a4a24]">{percent(value, locale)}</strong>
                    <span className="mt-2 block text-[15px] font-bold text-stone-700">{nights} {locale === "pl" && /[24]$/.test(nights) ? "noce" : NIGHTS[locale]}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="mt-5 text-sm leading-6 text-stone-600">{data.discount.note}</p>
          </article>

          <article className={card}>
            <span className={kicker}>{data.benefits.kicker}</span>
            <h2 className={heading}>{data.benefits.title}</h2>
            <p className="mt-4 text-base leading-7 text-stone-600">{data.benefits.text}</p>
            <ul className="mt-6 grid gap-3">
              {data.benefits.items.map((item) => (
                <li className="flex items-start gap-4 rounded-2xl border border-stone-200 bg-[#fcfaf8] p-4" key={item.title}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#c47646]/10 text-lg" aria-hidden="true">{item.icon}</span>
                  <div>
                    <strong className="block text-[15px] font-black text-stone-800">{item.title}</strong>
                    <p className="mt-1 text-sm leading-6 text-stone-600">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <CommercialRoomGallery path={data.seo.canonicalPath} />

      <article className="mx-auto max-w-[920px] px-5 py-10 text-base leading-7 text-stone-600 md:px-8">
        {data.seoCopy.paragraphs.map((paragraph) => (
          <p className="mt-4 first:mt-0" key={paragraph}>{renderSeoParagraph(paragraph, data.seoCopy.links)}</p>
        ))}
      </article>

      {isLanguageCode(locale) ? <PropertyFaqSection language={locale} context="rates" /> : null}
    </main>
  );
}
