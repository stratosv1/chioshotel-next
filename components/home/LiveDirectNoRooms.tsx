import { MarkerText } from "@/components/effects/MarkerText";
import {
  LIVE_CARD_CLASS,
  LIVE_FOOTER_COPY,
  LIVE_SECTION_CLASS,
  type LiveRequestLocale,
} from "@/components/home/LiveDirectRequestFrame";
import { roomFinderHrefForLanguage } from "@/lib/room-finder-cta-routing";

type NoRoomsCopy = {
  springTitle: (year: number) => string;
  springText: string;
  springLink: string;
  fullTitle: string;
  fullText: string;
};

export const NO_ROOMS_COPY: Record<LiveRequestLocale, NoRoomsCopy> = {
  en: {
    springTitle: (year) => `Planning Chios for spring ${year}?`,
    springText: "Choose your dates and see which rooms are free, with the direct booking price.",
    springLink: "See rooms and prices.",
    fullTitle: "No rooms free in the next 7 days",
    fullText: "Choose other dates and see which rooms are free, with the direct booking price.",
  },
  el: {
    springTitle: (year) => `Σχεδιάζετε Χίο για την άνοιξη του ${year};`,
    springText: "Διαλέξτε ημερομηνίες και δείτε ποια δωμάτια είναι ελεύθερα, με την τιμή απευθείας κράτησης.",
    springLink: "Δείτε δωμάτια και τιμές.",
    fullTitle: "Δεν υπάρχουν ελεύθερα δωμάτια τις επόμενες 7 ημέρες",
    fullText: "Διαλέξτε άλλες ημερομηνίες και δείτε ποια δωμάτια είναι ελεύθερα, με την τιμή απευθείας κράτησης.",
  },
  fr: {
    springTitle: (year) => `Vous prévoyez Chios au printemps ${year} ?`,
    springText: "Choisissez vos dates et voyez les chambres libres, au tarif de réservation directe.",
    springLink: "Voir les chambres et les prix.",
    fullTitle: "Aucune chambre libre dans les 7 prochains jours",
    fullText: "Choisissez d’autres dates et voyez les chambres libres, au tarif de réservation directe.",
  },
  de: {
    springTitle: (year) => `Planen Sie Chios für den Frühling ${year}?`,
    springText: "Wählen Sie Ihre Reisedaten und sehen Sie, welche Zimmer frei sind – zum Direktbuchungspreis.",
    springLink: "Zimmer und Preise ansehen.",
    fullTitle: "In den nächsten 7 Tagen ist kein Zimmer frei",
    fullText: "Wählen Sie andere Reisedaten und sehen Sie, welche Zimmer frei sind – zum Direktbuchungspreis.",
  },
  it: {
    springTitle: (year) => `Pensi a Chios per la primavera ${year}?`,
    springText: "Scegli le date e scopri quali camere sono libere, al prezzo della prenotazione diretta.",
    springLink: "Vedi camere e prezzi.",
    fullTitle: "Nessuna camera libera nei prossimi 7 giorni",
    fullText: "Scegli altre date e scopri quali camere sono libere, al prezzo della prenotazione diretta.",
  },
  es: {
    springTitle: (year) => `¿Planeas viajar a Quíos en la primavera de ${year}?`,
    springText: "Elige tus fechas y mira qué habitaciones están libres, al precio de reserva directa.",
    springLink: "Ver habitaciones y precios.",
    fullTitle: "No hay habitaciones libres en los próximos 7 días",
    fullText: "Elige otras fechas y mira qué habitaciones están libres, al precio de reserva directa.",
  },
  tr: {
    springTitle: (year) => `${year} baharında Sakız Adası'na mı geliyorsunuz?`,
    springText: "Tarihlerinizi seçin, boş odaları doğrudan rezervasyon fiyatıyla görün.",
    springLink: "Odaları ve fiyatları görün.",
    fullTitle: "Önümüzdeki 7 gün için boş oda yok",
    fullText: "Başka tarihler seçin, boş odaları doğrudan rezervasyon fiyatıyla görün.",
  },
  pl: {
    springTitle: (year) => `Planujesz Chios na wiosnę ${year}?`,
    springText: "Wybierz daty i sprawdź, które pokoje są wolne, w cenie rezerwacji bezpośredniej.",
    springLink: "Zobacz pokoje i ceny.",
    fullTitle: "Brak wolnych pokoi w ciągu najbliższych 7 dni",
    fullText: "Wybierz inne daty i sprawdź, które pokoje są wolne, w cenie rezerwacji bezpośredniej.",
  },
};

/** Shown instead of the live widget when no room at all is free this week. */
export function LiveDirectNoRooms({ locale, springYear }: { locale: LiveRequestLocale; springYear: number | null }) {
  const copy = NO_ROOMS_COPY[locale];
  return (
    <section className={LIVE_SECTION_CLASS} aria-labelledby="live-direct-title" data-freshness="ignore">
      <div className={LIVE_CARD_CLASS}>
        <div className="p-6 md:flex md:items-center md:justify-between md:gap-10 md:p-10">
          <div className="min-w-0">
            <h2 id="live-direct-title" className="max-w-[640px] text-balance text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#17351f] md:text-5xl">
              <MarkerText>{springYear ? copy.springTitle(springYear) : copy.fullTitle}</MarkerText>
            </h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-7 text-stone-700 md:text-lg md:leading-8">{springYear ? copy.springText : copy.fullText}</p>
          </div>
          <a
            href={roomFinderHrefForLanguage(locale)}
            className="mt-5 inline-flex min-h-14 w-full items-center justify-center rounded-2xl bg-amber-700 px-6 py-3 text-center text-sm font-semibold leading-5 text-white shadow-lg shadow-amber-900/20 transition hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 md:mt-0 md:w-auto md:max-w-[300px] md:shrink-0 md:rounded-full"
          >
            {LIVE_FOOTER_COPY[locale].checkAvailability}
          </a>
        </div>
      </div>
    </section>
  );
}
