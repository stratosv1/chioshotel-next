"use client";

import Image from "next/image";
import type { PeriodDeal } from "@/content/deals";

// Weekend / weekday offers by month (owner, 2026-12-02). The button opens the AI Room Finder,
// which quotes the reduced price for the guest's dates.

type Locale = "en" | "el" | "fr" | "de" | "it" | "es" | "tr";

type Copy = { kicker: string; title: string; text: string; rooms: string; cta: string; note: string };

const copy: Record<Locale, Copy> = {
  el: {
    kicker: "Προσφορές μήνα",
    title: "Σαββατοκύριακα & καθημερινές με έκπτωση",
    text: "Διαλέξτε ημερομηνίες μέσα στους μήνες της προσφοράς και το AI Room Finder σας δείχνει αμέσως την τελική, μειωμένη τιμή.",
    rooms: "Δωμάτια",
    cta: "Δείτε τιμές για τις ημερομηνίες σας",
    note: "Η έκπτωση ισχύει για τις νύχτες της προσφοράς. Δεν προστίθεται σε άλλη έκπτωση· ισχύει πάντα η μεγαλύτερη.",
  },
  en: {
    kicker: "Monthly offers",
    title: "Weekends & weekdays at a lower price",
    text: "Pick dates within the offer months and the AI Room Finder shows you the final, discounted price straight away.",
    rooms: "Rooms",
    cta: "See prices for your dates",
    note: "The discount applies to the offer nights. It does not add up with other discounts; the bigger one always applies.",
  },
  fr: {
    kicker: "Offres du mois",
    title: "Week-ends et semaine à prix réduit",
    text: "Choisissez vos dates pendant les mois de l’offre et l’AI Room Finder vous montre aussitôt le prix final remisé.",
    rooms: "Chambres",
    cta: "Voir les prix pour vos dates",
    note: "La remise s’applique aux nuits de l’offre. Elle ne se cumule pas avec d’autres remises ; la plus forte s’applique toujours.",
  },
  de: {
    kicker: "Monatsangebote",
    title: "Wochenenden & Wochentage günstiger",
    text: "Wählen Sie Daten innerhalb der Angebotsmonate und der AI Room Finder zeigt Ihnen sofort den reduzierten Endpreis.",
    rooms: "Zimmer",
    cta: "Preise für Ihre Daten ansehen",
    note: "Der Rabatt gilt für die Angebotsnächte. Er wird nicht mit anderen Rabatten kombiniert; es gilt immer der höhere.",
  },
  it: {
    kicker: "Offerte del mese",
    title: "Weekend e giorni feriali a prezzo ridotto",
    text: "Scegliete le date nei mesi dell’offerta e l’AI Room Finder vi mostra subito il prezzo finale scontato.",
    rooms: "Camere",
    cta: "Vedi i prezzi per le tue date",
    note: "Lo sconto vale per le notti dell’offerta. Non si somma ad altri sconti; vale sempre il maggiore.",
  },
  es: {
    kicker: "Ofertas del mes",
    title: "Fines de semana y entre semana con descuento",
    text: "Elijan fechas dentro de los meses de la oferta y el AI Room Finder les muestra al momento el precio final rebajado.",
    rooms: "Habitaciones",
    cta: "Ver precios para sus fechas",
    note: "El descuento se aplica a las noches de la oferta. No se suma a otros descuentos; siempre se aplica el mayor.",
  },
  tr: {
    kicker: "Aylık fırsatlar",
    title: "İndirimli hafta sonları ve hafta içi",
    text: "Fırsat aylarında tarih seçin, AI Room Finder size hemen indirimli son fiyatı göstersin.",
    rooms: "Odalar",
    cta: "Tarihleriniz için fiyatları görün",
    note: "İndirim fırsat gecelerinde geçerlidir. Diğer indirimlerle toplanmaz; her zaman büyük olan uygulanır.",
  },
};

export function PeriodDealsSection({
  deals,
  locale,
  onTrack,
}: {
  deals: PeriodDeal[];
  locale: Locale;
  onTrack: (name: string, properties: Record<string, string | number | undefined>) => void;
}) {
  if (!deals.length) return null;
  const t = copy[locale];

  return (
    <section id="period-deals" className="scroll-mt-24 px-0 pt-16 md:pt-20" aria-labelledby="period-deals-title">
      <div className="mx-auto w-[min(1240px,calc(100%-40px))] max-md:w-[calc(100%-24px)]">
        <header className="mx-auto mb-8 max-w-[840px] text-center">
          <span className="inline-flex min-h-8 items-center rounded-full bg-emerald-50 px-4 text-[11px] font-black uppercase tracking-[0.12em] text-emerald-800">
            {t.kicker}
          </span>
          <h2 id="period-deals-title" className="mt-4 text-[clamp(30px,4.5vw,54px)] font-black leading-none tracking-[-0.05em] text-amber-800">
            {t.title}
          </h2>
          <p className="mx-auto mt-4 max-w-[720px] text-base leading-7 text-stone-600">{t.text}</p>
        </header>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {deals.map((deal) => (
            <article
              id={`offer-${deal.id}`}
              key={deal.id}
              className="flex flex-col overflow-hidden rounded-[1.75rem] border border-amber-800/15 bg-white shadow-xl shadow-stone-900/5"
            >
              <div className="relative h-[170px] bg-stone-200">
                <Image src={deal.image} alt={deal.imageAlt} fill sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 380px" className="object-cover" />
                <span className="absolute left-4 top-4 inline-flex min-h-9 items-center rounded-full bg-red-700 px-3.5 text-sm font-black text-white shadow-lg">
                  {deal.discountLabel}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-[22px] font-black leading-tight tracking-[-0.02em] text-amber-800">{deal.title}</p>
                <p className="mt-1 text-sm font-bold text-stone-600">{deal.nights}</p>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {deal.months.map((month) => (
                    <li key={month} className="rounded-full bg-[#f8f1e6] px-3 py-1 text-[13px] font-bold text-amber-900">
                      {month}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-stone-600">
                  <span className="font-bold text-stone-700">{t.rooms}:</span> {deal.rooms}
                </p>
                <div className="mt-auto pt-5">
                  <a
                    href={deal.roomFinderHref}
                    onClick={() => onTrack("period_deal_room_finder_click", { offer_id: deal.id, kind: deal.kind, discount: deal.discount, language: locale })}
                    className="inline-flex min-h-[50px] w-full items-center justify-center rounded-full bg-amber-800 px-4 text-center text-[12px] font-black uppercase tracking-[0.08em] !text-white shadow-lg shadow-amber-900/15"
                  >
                    {t.cta}
                  </a>
                  <p className="mt-3 text-center text-[12px] text-stone-500">{t.note}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
