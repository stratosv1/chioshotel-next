import type { CompareLocale } from "@/components/rooms/RoomsCompareSection";

/**
 * Practical facts every traveller (and every AI assistant reading the page) looks for.
 * Owner-confirmed 2026-12-16; keep in step with db/seeds/property-knowledge.json.
 */
const stayFacts: Record<CompareLocale, { kicker: string; title: string; facts: [label: string, value: string][] }> = {
  en: {
    kicker: "Before you book",
    title: "Good to know",
    facts: [
      ["Check-in / check-out", "From 14:00 / by 11:00"],
      ["Breakfast", "Optional, €12 per adult per day"],
      ["Parking", "Free, private, at the property"],
      ["Chios Airport", "About 3 km away"],
      ["Pets", "Not allowed"],
      ["Cancellation", "Direct bookings are non-refundable"],
    ],
  },
  el: {
    kicker: "Πριν την κράτηση",
    title: "Χρήσιμα να γνωρίζετε",
    facts: [
      ["Check-in / check-out", "Από 14:00 / έως 11:00"],
      ["Πρωινό", "Προαιρετικό, 12 € ανά ενήλικα την ημέρα"],
      ["Πάρκινγκ", "Δωρεάν, ιδιωτικό, στο κατάλυμα"],
      ["Αεροδρόμιο Χίου", "Περίπου 3 χλμ."],
      ["Κατοικίδια", "Δεν επιτρέπονται"],
      ["Ακύρωση", "Χωρίς επιστροφή χρημάτων στις απευθείας κρατήσεις"],
    ],
  },
  fr: {
    kicker: "Avant de réserver",
    title: "Bon à savoir",
    facts: [
      ["Arrivée / départ", "Dès 14h00 / avant 11h00"],
      ["Petit-déjeuner", "En option, 12 € par adulte et par jour"],
      ["Parking", "Gratuit, privé, sur place"],
      ["Aéroport de Chios", "À environ 3 km"],
      ["Animaux", "Non admis"],
      ["Annulation", "Les réservations directes ne sont pas remboursables"],
    ],
  },
  de: {
    kicker: "Vor der Buchung",
    title: "Gut zu wissen",
    facts: [
      ["Check-in / Check-out", "Ab 14:00 Uhr / bis 11:00 Uhr"],
      ["Frühstück", "Optional, 12 € pro Erwachsenem und Tag"],
      ["Parken", "Kostenlos, privat, am Haus"],
      ["Flughafen Chios", "Etwa 3 km entfernt"],
      ["Haustiere", "Nicht erlaubt"],
      ["Stornierung", "Direktbuchungen sind nicht erstattbar"],
    ],
  },
  it: {
    kicker: "Prima di prenotare",
    title: "Buono a sapersi",
    facts: [
      ["Check-in / check-out", "Dalle 14:00 / entro le 11:00"],
      ["Colazione", "Facoltativa, 12 € per adulto al giorno"],
      ["Parcheggio", "Gratuito, privato, in struttura"],
      ["Aeroporto di Chios", "A circa 3 km"],
      ["Animali", "Non ammessi"],
      ["Cancellazione", "Le prenotazioni dirette non sono rimborsabili"],
    ],
  },
  es: {
    kicker: "Antes de reservar",
    title: "Información útil",
    facts: [
      ["Check-in / check-out", "Desde las 14:00 / hasta las 11:00"],
      ["Desayuno", "Opcional, 12 € por adulto y día"],
      ["Aparcamiento", "Gratuito, privado, en el alojamiento"],
      ["Aeropuerto de Quíos", "A unos 3 km"],
      ["Mascotas", "No se admiten"],
      ["Cancelación", "Las reservas directas no son reembolsables"],
    ],
  },
  tr: {
    kicker: "Rezervasyondan önce",
    title: "Bilmeniz gerekenler",
    facts: [
      ["Giriş / çıkış", "14:00’ten itibaren / en geç 11:00"],
      ["Kahvaltı", "İsteğe bağlı, yetişkin başına günlük 12 €"],
      ["Otopark", "Ücretsiz, özel, tesiste"],
      ["Sakız Adası Havalimanı", "Yaklaşık 3 km"],
      ["Evcil hayvan", "Kabul edilmez"],
      ["İptal", "Doğrudan rezervasyonlar iade edilmez"],
    ],
  },
  pl: {
    kicker: "Przed rezerwacją",
    title: "Warto wiedzieć",
    facts: [
      ["Zameldowanie / wymeldowanie", "Od 14:00 / do 11:00"],
      ["Śniadanie", "Opcjonalne, 12 € za osobę dorosłą dziennie"],
      ["Parking", "Bezpłatny, prywatny, na miejscu"],
      ["Lotnisko na Chios", "Około 3 km"],
      ["Zwierzęta", "Niedozwolone"],
      ["Anulowanie", "Rezerwacje bezpośrednie są bezzwrotne"],
    ],
  },
};

export function StayFactsSection({ locale }: { locale: CompareLocale }) {
  const copy = stayFacts[locale];

  return (
    <section className="px-4 pt-8 sm:px-6 md:pt-10 lg:px-8" aria-labelledby="stay-facts-title">
      <div className="mx-auto max-w-5xl">
        <p className="text-center text-xs font-black uppercase tracking-[0.2em] text-amber-700">{copy.kicker}</p>
        <h2
          id="stay-facts-title"
          className="mt-3 text-center text-3xl font-extrabold leading-tight tracking-[-0.02em] text-stone-900 md:text-[2.625rem]"
        >
          {copy.title}
        </h2>
        <dl className="mt-6 grid gap-x-10 border-t border-amber-900/10 md:grid-cols-2">
          {copy.facts.map(([label, value]) => (
            <div className="flex items-baseline justify-between gap-5 border-b border-amber-900/10 py-3.5" key={label}>
              <dt className="text-sm text-stone-600 md:text-base">{label}</dt>
              <dd className="m-0 max-w-[60%] text-right text-sm font-bold text-stone-900 md:text-base">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
