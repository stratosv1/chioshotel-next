"use client";

import Image from "next/image";
import { BedDouble, ExternalLink, Tag } from "lucide-react";
import { AmenityIcon, GuestsIcon } from "@/components/rooms/RoomCard";
import { amenityLabels, roomCategoryFacts } from "@/lib/room-category-facts";
import {
  AMENITY_FEATURE_PATTERN,
  PER_NIGHT_LABEL,
  periodLabel,
  roomSizeLabel,
  splitRoomVisuals,
  type RoomOffer,
} from "./room-finder-carousel";
import {
  BED_FEATURE_PATTERN,
  YOU_SAVE_LABEL,
  bedLabel,
  factsCategoryId,
  upToGuestsLabel,
} from "./room-finder-card-badges";
import type { RoomFinderCopy, RoomFinderLanguage } from "./room-finder-copy";

const ROOM_PAGE_LABEL: Record<RoomFinderLanguage, string> = {
  el: "Περισσότερες φωτογραφίες και περιγραφή",
  en: "More photos and description",
  de: "Weitere Fotos und Beschreibung",
  fr: "Plus de photos et description",
  it: "Altre foto e descrizione",
  es: "Más fotos y descripción",
  tr: "Daha fazla fotoğraf ve açıklama",
};

const AMENITIES_LABEL: Record<RoomFinderLanguage, string> = {
  el: "Παροχές",
  en: "Amenities",
  de: "Ausstattung",
  fr: "Équipements",
  it: "Servizi",
  es: "Servicios",
  tr: "Olanaklar",
};

/** All the photos we have for the room: swipe on a phone, side by side on larger screens. */
export function RoomDetailPhotos({ offer }: { offer: RoomOffer }) {
  const photos = Array.from(new Set([offer.image, ...(offer.gallery || [])].filter(Boolean)));
  const single = photos.length === 1;

  return (
    <div
      data-room-finder-detail-photos={photos.length}
      className="flex h-60 snap-x snap-mandatory gap-1 overflow-x-auto [scrollbar-width:none] sm:h-64 [&::-webkit-scrollbar]:hidden"
    >
      {photos.map((src, index) => (
        <div key={src} className={`relative h-full shrink-0 snap-start bg-[#efe8de] ${single ? "w-full" : "w-[86%] sm:w-auto sm:flex-1"}`}>
          <Image
            src={src}
            alt={`${offer.name} · ${offer.category} (${index + 1}/${photos.length})`}
            fill
            sizes={single ? "(min-width: 640px) 672px, 100vw" : "(min-width: 640px) 336px, 86vw"}
            className="object-cover"
          />
        </div>
      ))}
    </div>
  );
}

/** Everything the card shows, plus the full amenity list. */
export function RoomDetailFacts({ offer, language }: { offer: RoomOffer; language: RoomFinderLanguage }) {
  const isSplit = splitRoomVisuals(offer).length > 1;
  const bed = isSplit ? null : bedLabel(offer.roomNumber, language);
  const factsId = isSplit ? null : factsCategoryId(offer.roomNumber);
  const facts = factsId ? roomCategoryFacts[factsId] : null;
  const size = roomSizeLabel(facts);
  const features = (offer.features || []).filter(feature => !facts
    || ((!bed || !BED_FEATURE_PATTERN.test(feature)) && !AMENITY_FEATURE_PATTERN.test(feature)));

  return (
    <>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[14px] leading-tight text-[#4a3b30]">
        {bed && (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#fbeee0] px-2 py-1 font-semibold text-[#7c2d12]">
            <BedDouble className="h-4 w-4 shrink-0" aria-hidden="true" />{bed}
          </span>
        )}
        {!isSplit && offer.maxGuests > 0 && (
          <span className="inline-flex items-center gap-1 font-medium">
            <span className="text-[#9a3412]"><GuestsIcon /></span>{upToGuestsLabel(language, offer.maxGuests)}
          </span>
        )}
        {size && <span className="font-medium">{size}</span>}
      </div>
      {features.length > 0 && (
        <ul className="mt-3 space-y-1 text-[14px] leading-5 text-[#514a42]">
          {features.map(feature => (
            <li key={feature} className="flex gap-2"><span aria-hidden="true" className="text-[#9a3412]">•</span>{feature}</li>
          ))}
        </ul>
      )}
      {facts && (
        <>
          <h3 className="mt-4 text-[14px] font-bold text-[#2f261f]">{AMENITIES_LABEL[language]}</h3>
          <ul data-room-finder-detail-amenities="true" className="mt-2 flex flex-wrap gap-1.5">
            {facts.amenities.map(amenity => (
              <li key={amenity} className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-[#f7f1e8] px-3 text-[13px] text-[#4a3b30]">
                <span className="text-[#7a5f4b]"><AmenityIcon amenity={amenity} /></span>
                {amenityLabels[amenity][language]}
              </li>
            ))}
          </ul>
        </>
      )}
      {!isSplit && offer.detailsUrl && (
        <a
          href={offer.detailsUrl}
          target="_blank"
          rel="noopener"
          className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-[14px] font-bold text-[#8a4a24] underline underline-offset-4"
        >
          {ROOM_PAGE_LABEL[language]}
          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
        </a>
      )}
    </>
  );
}

/** Same price as on the card, so the guest can decide without closing the details. */
export function RoomDetailPrice({ offer, copy, language, money }: {
  offer: RoomOffer;
  copy: RoomFinderCopy;
  language: RoomFinderLanguage;
  money: (value: number, language: RoomFinderLanguage) => string;
}) {
  const nights = Math.max(1, Number(offer.nights) || 1);
  const saving = Math.max(0, Math.round((offer.originalTotal - offer.directTotal) * 100) / 100);
  const period = offer.alternativeCheckin ? periodLabel(offer, language) : "";

  return (
    <div data-room-finder-detail-price="true" className="min-w-0 [font-variant-numeric:tabular-nums]">
      {offer.promoLabel && (
        <p className="mb-1 flex w-fit items-center gap-1 rounded-lg bg-[#fdecec] px-2 py-0.5 text-[12px] font-bold text-[#a32d2d]">
          <Tag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{offer.promoLabel}
        </p>
      )}
      <p className="flex flex-wrap items-baseline gap-x-2">
        <b className="whitespace-nowrap text-[22px] font-black leading-7 text-[#2f261f]">{money(offer.directTotal, language)}</b>
        {saving > 0 && <s className="text-[13px] text-[#a32d2d]">{money(offer.originalTotal, language)}</s>}
      </p>
      <p className="text-[12px] leading-4 text-[#746b60]">
        {[period, copy.nightLabel(nights), `${money(offer.directTotal / nights, language)} ${PER_NIGHT_LABEL[language]}`].filter(Boolean).join(" · ")}
      </p>
      {saving > 0 && <p className="text-[12px] font-bold leading-4 text-[#3b6d11]">{YOU_SAVE_LABEL[language]} {money(saving, language)}</p>}
    </div>
  );
}
