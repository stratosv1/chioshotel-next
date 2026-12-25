import type { DirectPolicyTier } from "@/content/deals";
import { ROOM_FINDER_HREFS } from "@/lib/room-finder-cta-routing";

// The one direct-booking discount of the whole site (owner, 2026-12-25). The percentages come from
// the booking engine settings, so this page always says what the AI Room Finder charges.

type Locale = "en" | "el" | "fr" | "de" | "it" | "es" | "tr";

type Copy = { nights: string; percent: (value: number) => string; cta: string; note: string };

const pct = (value: number) => `${value}%`;
const pctSpaced = (value: number) => `${value} %`;

const copy: Record<Locale, Copy> = {
  en: {
    nights: "nights",
    percent: pct,
    cta: "See prices for your dates",
    note: "Total discount on our room price. It does not add up with special offers; the bigger one always applies. Breakfast and municipal tax are extra.",
  },
  el: {
    nights: "νύχτες",
    percent: pct,
    cta: "Δείτε τιμές για τις ημερομηνίες σας",
    note: "Συνολική έκπτωση στην τιμή του δωματίου. Δεν προστίθεται σε ειδικές προσφορές· ισχύει πάντα η μεγαλύτερη. Πρωινό και δημοτικός φόρος χρεώνονται επιπλέον.",
  },
  fr: {
    nights: "nuits",
    percent: pctSpaced,
    cta: "Voir les prix pour vos dates",
    note: "Remise totale sur le prix de la chambre. Elle ne se cumule pas avec les offres spéciales ; la plus forte s’applique toujours. Petit-déjeuner et taxe municipale en sus.",
  },
  de: {
    nights: "Nächte",
    percent: pctSpaced,
    cta: "Preise für Ihre Daten ansehen",
    note: "Gesamtrabatt auf den Zimmerpreis. Nicht mit Sonderangeboten kombinierbar; es gilt immer der höhere Rabatt. Frühstück und Gemeindesteuer kommen hinzu.",
  },
  it: {
    nights: "notti",
    percent: pct,
    cta: "Vedi i prezzi per le tue date",
    note: "Sconto totale sul prezzo della camera. Non si somma alle offerte speciali; vale sempre il maggiore. Colazione e tassa comunale escluse.",
  },
  es: {
    nights: "noches",
    percent: pctSpaced,
    cta: "Ver precios para sus fechas",
    note: "Descuento total sobre el precio de la habitación. No se suma a las ofertas especiales; siempre se aplica el mayor. Desayuno y tasa municipal no incluidos.",
  },
  tr: {
    nights: "gece",
    percent: (value) => `%${value}`,
    cta: "Tarihleriniz için fiyatları görün",
    note: "Oda fiyatı üzerinden toplam indirimdir. Özel fırsatlarla birleşmez; her zaman büyük olan uygulanır. Kahvaltı ve belediye vergisi ayrıca ücretlendirilir.",
  },
};

export function DirectPolicySection({
  tiers,
  locale,
  onTrack,
}: {
  tiers: DirectPolicyTier[];
  locale: Locale;
  onTrack: (name: string, properties: Record<string, string | number | undefined>) => void;
}) {
  if (!tiers.length) return null;
  const t = copy[locale];

  return (
    <div className="mx-auto max-w-[980px] rounded-[2rem] border border-amber-800/15 bg-white p-5 text-center shadow-xl shadow-stone-900/5 sm:p-8 md:p-10">
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {tiers.map((tier) => (
          <li key={tier.nights} className="rounded-[1.5rem] bg-[#f8f1e6] px-3 py-6 sm:py-7">
            <strong className="block text-[clamp(38px,5vw,56px)] font-black leading-none tracking-[-0.04em] text-amber-800">{t.percent(tier.percent)}</strong>
            <span className="mt-3 block text-[15px] font-bold text-stone-700">
              {tier.nights} {t.nights}
            </span>
          </li>
        ))}
      </ul>
      <a
        href={ROOM_FINDER_HREFS[locale]}
        onClick={() => onTrack("direct_policy_room_finder_click", { language: locale })}
        className="mt-7 inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-amber-800 px-7 text-center text-[13px] font-black uppercase tracking-[0.08em] !text-white shadow-lg shadow-amber-900/15 sm:w-auto"
      >
        {t.cta}
      </a>
      <p className="mx-auto mt-5 max-w-[720px] text-[13px] leading-6 text-stone-600">{t.note}</p>
    </div>
  );
}
