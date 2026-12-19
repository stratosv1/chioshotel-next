import { RoomCard } from "@/components/rooms/RoomCard";
import { roomsCategoryEn } from "@/content/rooms";
import { chiosMapFaq, chiosMapLists } from "@/content/chios-map/seo";

const linkClass = "font-bold text-[#9A4A2C] underline underline-offset-4";

/** Server-rendered list of the places on the Chios map, so every guide is a real link. */
export function ChiosMapGuide() {
  return (
    <div className="bg-[#F1E8D8] px-5 pb-14 pt-4 text-[#33392A]">
      <div className="mx-auto max-w-[1720px]">
        <section id="map-rooms" aria-labelledby="map-rooms-title" className="border-t border-[#DCCDB0] py-8">
          <h2 id="map-rooms-title" className="text-2xl font-bold leading-tight md:text-3xl">
            Stay where your day on the map starts
          </h2>
          <p className="mt-2 max-w-[75ch] leading-7 text-[#555C40]">
            Every drive time here starts from Voulamandis House, our citrus estate in{" "}
            <a className={linkClass} href="/chios/kampos-chios/">
              Kampos
            </a>
            . Karfas beach is 7 minutes away by car and Chios Town about a quarter of an hour.
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {roomsCategoryEn.cards.map((card) => (
              <RoomCard key={card.id} card={card} locale="en" ctaLabel={`${card.ctaLabel}: ${card.title}`} />
            ))}
          </div>
          <p className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            <a className={linkClass} href="/chios-rooms/">
              Compare all rooms and apartments
            </a>
            <a className={linkClass} href="/chios-hotels-rates/">
              Check rates and availability
            </a>
          </p>
        </section>

        {chiosMapLists.map((list) => (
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
                    {item.min} min by car, {item.km} km
                  </p>
                  <p className="mt-1 leading-6">{item.text}</p>
                  {item.tip ? (
                    <p className="mt-1 leading-6 text-[#555C40]">
                      <b className="text-[#33392A]">Local tip:</b> {item.tip}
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
            Chios map: common questions
          </h2>
          <dl className="mt-5 grid gap-x-10 gap-y-6 md:grid-cols-2">
            {chiosMapFaq.map((item) => (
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
