import { chiosMapFaq, chiosMapLists } from "@/content/chios-map/seo";

/** Server-rendered list of the places on the Chios map, so every guide is a real link. */
export function ChiosMapGuide() {
  return (
    <div className="bg-[#F1E8D8] px-5 pb-14 pt-4 text-[#33392A]">
      <div className="mx-auto max-w-[1720px]">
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
                </li>
              ))}
            </ul>
            <p className="mt-6">
              <a className="font-bold text-[#9A4A2C] underline underline-offset-4" href={list.hub.href}>
                {list.hub.label}
              </a>
            </p>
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
          <p className="mt-8 leading-7">
            Want to wake up in the middle of this map?{" "}
            <a className="font-bold text-[#9A4A2C] underline underline-offset-4" href="/chios-rooms/">
              See our rooms and apartments in Kampos
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
