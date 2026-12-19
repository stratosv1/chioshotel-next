import { RoomCard } from "@/components/rooms/RoomCard";
import {
  roomsCategoryDe,
  roomsCategoryEl,
  roomsCategoryEn,
  roomsCategoryEs,
  roomsCategoryFr,
  roomsCategoryIt,
  roomsCategoryTr,
} from "@/content/rooms";
import type { ChiosMapLocale } from "@/content/chios-map/launch";
import { chiosMapContent } from "@/content/chios-map/seo";

const roomPages = {
  en: roomsCategoryEn,
  el: roomsCategoryEl,
  fr: roomsCategoryFr,
  de: roomsCategoryDe,
  it: roomsCategoryIt,
  es: roomsCategoryEs,
  tr: roomsCategoryTr,
} satisfies Record<ChiosMapLocale, unknown>;

const linkClass = "font-bold text-[#9A4A2C] underline underline-offset-4";

/** Server-rendered list of the places on the Chios map, so every guide is a real link. */
export function ChiosMapGuide({ locale }: { locale: ChiosMapLocale }) {
  const { lists, faq, ui } = chiosMapContent[locale];
  const rooms = roomPages[locale];

  return (
    <div className="bg-[#F1E8D8] px-5 pb-14 pt-4 text-[#33392A]">
      <div className="mx-auto max-w-[1720px]">
        <section id="map-rooms" aria-labelledby="map-rooms-title" className="border-t border-[#DCCDB0] py-8">
          <h2 id="map-rooms-title" className="text-2xl font-bold leading-tight md:text-3xl">
            {ui.roomsTitle}
          </h2>
          <p className="mt-2 max-w-[75ch] leading-7 text-[#555C40]">
            {ui.roomsBefore}{" "}
            <a className={linkClass} href={ui.kampos.href}>
              {ui.kampos.label}
            </a>
            {ui.roomsAfter}
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {rooms.cards.map((card) => (
              <RoomCard key={card.id} card={card} locale={locale} ctaLabel={`${card.ctaLabel}: ${card.title}`} />
            ))}
          </div>
          <p className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            <a className={linkClass} href={ui.allRooms.href}>
              {ui.allRooms.label}
            </a>
            <a className={linkClass} href={ui.rates.href}>
              {ui.rates.label}
            </a>
          </p>
        </section>

        {lists.map((list) => (
          <section key={list.id} id={list.id} aria-labelledby={`${list.id}-title`} className="border-t border-[#DCCDB0] py-8">
            <h2 id={`${list.id}-title`} className="text-2xl font-bold leading-tight md:text-3xl">
              {list.title}
            </h2>
            <p className="mt-2 max-w-[75ch] leading-7 text-[#555C40]">{list.intro}</p>
            <ul className="mt-5 grid list-none gap-x-10 gap-y-5 p-0 md:grid-cols-2 xl:grid-cols-3">
              {list.items.map((item) => (
                <li key={item.id}>
                  <h3 className="text-lg font-bold leading-snug">
                    {item.href ? (
                      <a className="text-[#9A4A2C] underline underline-offset-4" href={item.href}>
                        {item.name}
                      </a>
                    ) : (
                      item.name
                    )}
                  </h3>
                  <p className="text-sm text-[#555C40]">
                    {item.region ? `${item.region} · ` : ""}
                    {ui.distance(item.min, item.km)}
                  </p>
                  <p className="mt-1 leading-6">{item.text}</p>
                  {item.tip ? (
                    <p className="mt-1 leading-6 text-[#555C40]">
                      <b className="text-[#33392A]">{ui.tip}</b> {item.tip}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
            <ul className="mt-6 flex list-none flex-wrap gap-x-8 gap-y-3 p-0">
              {[list.hub, ...list.related].map((link) => (
                <li key={link.href}>
                  <a className={linkClass} href={link.href}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section aria-labelledby="map-faq-title" className="border-t border-[#DCCDB0] py-8">
          <h2 id="map-faq-title" className="text-2xl font-bold leading-tight md:text-3xl">
            {ui.faqTitle}
          </h2>
          <dl className="mt-5 grid gap-x-10 gap-y-6 md:grid-cols-2">
            {faq.map((item) => (
              <div key={item.question}>
                <dt className="text-lg font-bold">{item.question}</dt>
                <dd className="m-0 mt-1 leading-7">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
