import { FREE_CANCELLATION_DAYS } from "@/lib/cancellation-policy";
import type { CompareLocale } from "@/components/rooms/RoomsCompareSection";

/**
 * Practical facts every traveller (and every AI assistant reading the page) looks for.
 * Owner-confirmed 2026-12-16, cancellation 2027-01-02 (lib/cancellation-policy.ts); keep in step with db/seeds/property-knowledge.json.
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
      ["Cancellation", `Free up to ${FREE_CANCELLATION_DAYS} days before arrival, then 100% charge`],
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
      ["Ακύρωση", `Δωρεάν έως ${FREE_CANCELLATION_DAYS} ημέρες πριν από την άφιξη, μετά χρέωση 100%`],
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
      ["Annulation", `Gratuite jusqu’à ${FREE_CANCELLATION_DAYS} jours avant l’arrivée, puis 100 % facturé`],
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
      ["Stornierung", `Kostenlos bis ${FREE_CANCELLATION_DAYS} Tage vor Anreise, danach 100 % Gebühr`],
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
      ["Cancellazione", `Gratuita fino a ${FREE_CANCELLATION_DAYS} giorni prima dell’arrivo, poi addebito del 100%`],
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
      ["Cancelación", `Gratuita hasta ${FREE_CANCELLATION_DAYS} días antes de la llegada, después se cobra el 100 %`],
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
      ["İptal", `Varıştan ${FREE_CANCELLATION_DAYS} gün öncesine kadar ücretsiz, sonrasında %100 ücret`],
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
      ["Anulowanie", `Bezpłatne do ${FREE_CANCELLATION_DAYS} dni przed przyjazdem, później opłata 100%`],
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
