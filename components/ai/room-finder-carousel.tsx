"use client";

import Image from "next/image";
import { BedDouble, Info, Tag, TriangleAlert } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { RoomFinderCopy, RoomFinderLanguage } from "./room-finder-copy";
import { groupOffersByRoom, roomOfferKey } from "./room-finder-offer-plan";
import { splitStayNarrative } from "./room-finder-split-narrative";
import {
  BED_FEATURE_PATTERN,
  ONLY_ONE_LABEL,
  RIBBON_LABELS,
  RIBBON_STYLES,
  YOU_SAVE_LABEL,
  bedLabel,
  computeCardBadges,
  guestsLabel,
  perPersonLabel,
  roomCategory,
  type RoomCategoryKey,
  factsCategoryId,
  upToGuestsLabel,
} from "./room-finder-card-badges";
import { RibbonIcon } from "./room-finder-ribbon-icon";
import { AmenityIcon, GuestsIcon } from "@/components/rooms/RoomCard";
import { amenityLabels, roomCategoryFacts, type RoomCategoryFacts } from "@/lib/room-category-facts";

// Cards show the first few amenities plus a "+N" chip so every card stays
// short; the info (i) button lists them all.
const CARD_AMENITY_LIMIT = 4;

// Fridge / A/C already appear as amenity chips, so the room-specific line skips them.
export const AMENITY_FEATURE_PATTERN = /ψυγ|κλιματ|fridge|air cond|kühlschrank|klima|réfrig|climatis|frigo|aria condiz|nevera|frigor|aire acond|buzdolab/iu;

// Popular category is fetched once per page load (the API itself is cached for a day).
let popularCategoryPromise: Promise<RoomCategoryKey | null> | null = null;
function loadPopularCategory() {
  popularCategoryPromise ??= fetch("/api/ai-room-finder/popular-category/")
    .then(response => response.ok ? response.json() : null)
    .then(data => {
      const value = data?.category;
      return value === "economy" || value === "ground" || value === "upper" || value === "family" ? value : null;
    })
    .catch(() => null);
  return popularCategoryPromise;
}

export type RoomOffer = {
  roomId:string;
  unitId:string;
  roomNumber:number;
  name:string;
  category:string;
  floor:string;
  maxGuests:number;
  features:string[];
  image:string;
  gallery?:string[];
  detailsUrl?:string;
  nights:number;
  originalTotal:number;
  directTotal:number;
  saving:number;
  breakfastTotalIfAdded?:number;
  recommended?:boolean;
  requested?:boolean;
  categoryBadge?:string;
  alternativeCheckin?:string;
  alternativeCheckout?:string;
  alternativeShiftDays?:number;
  alternativeNightsLess?:number;
  recoveryType?:"consolidated"|"split";
  recoveryRoomCount?:number;
  recoverySummary?:string;
  /** Owner's offer applied to this price (weekend / weekday / room deal), already localized. */
  promoLabel?:string;
  promoPercent?:number;
};

const SELECTING_LABEL: Record<RoomFinderLanguage,string> = {
  el:"Επιλέγεται…",
  en:"Selecting…",
  de:"Wird ausgewählt…",
  fr:"Sélection…",
  it:"Selezione…",
  es:"Seleccionando…",
  tr:"Seçiliyor…",
};

const PREVIOUS_LABEL: Record<RoomFinderLanguage,string> = {
  el:"Προηγούμενο δωμάτιο",
  en:"Previous room",
  de:"Vorheriges Zimmer",
  fr:"Chambre précédente",
  it:"Camera precedente",
  es:"Habitación anterior",
  tr:"Önceki oda",
};

const NEXT_LABEL: Record<RoomFinderLanguage,string> = {
  el:"Επόμενο δωμάτιο",
  en:"Next room",
  de:"Nächstes Zimmer",
  fr:"Chambre suivante",
  it:"Camera successiva",
  es:"Habitación siguiente",
  tr:"Sonraki oda",
};

// The room the guest came for (from its page or by name).
const REQUESTED_LABEL: Record<RoomFinderLanguage,string> = {
  el:"Το δωμάτιό σας",
  en:"Your room",
  de:"Ihr Zimmer",
  fr:"Votre chambre",
  it:"La vostra camera",
  es:"Su habitación",
  tr:"Odanız",
};

const RECOMMENDED_LABEL: Record<RoomFinderLanguage,string> = {
  el:"Προτεινόμενο για εσάς",
  en:"Recommended for you",
  de:"Für Sie empfohlen",
  fr:"Recommandé pour vous",
  it:"Consigliato per voi",
  es:"Recomendado para ustedes",
  tr:"Size önerilen",
};

const ALTERNATIVE_LABEL: Record<RoomFinderLanguage,string> = {
  el:"Κοντινές διαθέσιμες ημερομηνίες",
  en:"Nearby available dates",
  de:"Nahe verfügbare Reisedaten",
  fr:"Dates disponibles proches",
  it:"Date disponibili vicine",
  es:"Fechas disponibles cercanas",
  tr:"Yakın müsait tarihler",
};

// What a nearby period changes compared with the dates the guest asked for.
const PERIOD_CHANGE: Record<RoomFinderLanguage,{ nightsLess:(n:number)=>string; earlier:(n:number)=>string; later:(n:number)=>string }> = {
  el:{ nightsLess:n=>`${n} ${n===1?"βραδιά λιγότερη":"βραδιές λιγότερες"}`, earlier:n=>`${n} ${n===1?"μέρα":"μέρες"} νωρίτερα`, later:n=>`${n} ${n===1?"μέρα":"μέρες"} αργότερα` },
  en:{ nightsLess:n=>`${n} ${n===1?"night":"nights"} less`, earlier:n=>`${n} ${n===1?"day":"days"} earlier`, later:n=>`${n} ${n===1?"day":"days"} later` },
  de:{ nightsLess:n=>`${n} ${n===1?"Nacht":"Nächte"} weniger`, earlier:n=>`${n} ${n===1?"Tag":"Tage"} früher`, later:n=>`${n} ${n===1?"Tag":"Tage"} später` },
  fr:{ nightsLess:n=>`${n} ${n===1?"nuit":"nuits"} de moins`, earlier:n=>`${n} ${n===1?"jour":"jours"} plus tôt`, later:n=>`${n} ${n===1?"jour":"jours"} plus tard` },
  it:{ nightsLess:n=>`${n} ${n===1?"notte":"notti"} in meno`, earlier:n=>`${n} ${n===1?"giorno":"giorni"} prima`, later:n=>`${n} ${n===1?"giorno":"giorni"} dopo` },
  es:{ nightsLess:n=>`${n} ${n===1?"noche":"noches"} menos`, earlier:n=>`${n} ${n===1?"día":"días"} antes`, later:n=>`${n} ${n===1?"día":"días"} después` },
  tr:{ nightsLess:n=>`${n} gece daha az`, earlier:n=>`${n} gün önce`, later:n=>`${n} gün sonra` },
};

const SPLIT_SOLUTION_LABEL: Record<RoomFinderLanguage,string> = {
  el:"Λύση με 1 αλλαγή",
  en:"Solution with 1 change",
  de:"Lösung mit 1 Wechsel",
  fr:"Solution avec 1 changement",
  it:"Soluzione con 1 cambio",
  es:"Solución con 1 cambio",
  tr:"1 değişiklikli çözüm",
};

const ROOMS_IN_SOLUTION_LABEL: Record<RoomFinderLanguage,string> = {
  el:"Δωμάτια της λύσης",
  en:"Rooms in this solution",
  de:"Zimmer in dieser Lösung",
  fr:"Chambres de cette solution",
  it:"Camere della soluzione",
  es:"Habitaciones de la solución",
  tr:"Bu çözümdeki odalar",
};

const SELECT_SOLUTION_LABEL: Record<RoomFinderLanguage,string> = {
  el:"Επιλογή λύσης",
  en:"Choose solution",
  de:"Lösung wählen",
  fr:"Choisir la solution",
  it:"Scegli soluzione",
  es:"Elegir solución",
  tr:"Çözümü seç",
};

export const PER_NIGHT_LABEL: Record<RoomFinderLanguage,string> = {
  el:"/βράδυ",
  en:"/night",
  de:"/Nacht",
  fr:"/nuit",
  it:"/notte",
  es:"/noche",
  tr:"/gece",
};

function dateLocale(language:RoomFinderLanguage) {
  return { el:"el-GR", en:"en-GB", de:"de-DE", fr:"fr-FR", it:"it-IT", es:"es-ES", tr:"tr-TR" }[language];
}

function utcDate(value:string) {
  const [year,month,day] = value.split("-").map(Number);
  return year && month && day ? new Date(Date.UTC(year,month-1,day)) : null;
}

export function periodLabel(offer:RoomOffer,language:RoomFinderLanguage) {
  const from = utcDate(offer.alternativeCheckin||"");
  const to = utcDate(offer.alternativeCheckout||"");
  if (!from || !to) return "";
  return new Intl.DateTimeFormat(dateLocale(language),{ day:"numeric", month:"short", timeZone:"UTC" }).formatRange(from,to);
}

function periodChange(offer:RoomOffer,language:RoomFinderLanguage) {
  const copy = PERIOD_CHANGE[language];
  if (offer.alternativeNightsLess) return copy.nightsLess(offer.alternativeNightsLess);
  const shift = offer.alternativeShiftDays||0;
  return shift < 0 ? copy.earlier(-shift) : shift > 0 ? copy.later(shift) : "";
}

export function roomSizeLabel(facts:RoomCategoryFacts|null) {
  if (!facts?.sizeM2) return null;
  const { min,max }=facts.sizeM2;
  return min===max ? `${min} m²` : `${min}–${max} m²`;
}

export function splitRoomVisuals(offer:RoomOffer) {
  if (offer.recoveryType !== "split") return [] as Array<{name:string;image:string}>;

  const names = offer.name
    .split(/[→+]/)
    .map(value => value.trim())
    .filter(Boolean);
  const uniqueNames = [...new Set(names)];
  const images = (offer.gallery || []).filter(Boolean);

  return uniqueNames.map((name,index) => ({
    name,
    image: images[index] || offer.image,
  }));
}

export function RoomCarousel({ offers, copy, language, money, onDetails, onSelect, selectingOfferKey, selectionGuests, layout="carousel" }:{ offers:RoomOffer[]; copy:RoomFinderCopy; language:RoomFinderLanguage; money:(v:number,l:RoomFinderLanguage)=>string; onDetails:(offer:RoomOffer)=>void; onSelect:(offer:RoomOffer)=>void; selectingOfferKey?:string|null; selectionGuests?:number;
  /** "carousel": inside the chat column (staff booker). "chat": the same, using the full phone width. "grid": all rooms at once, wider screens. */
  layout?:"carousel"|"chat"|"grid" }) {
  const isGrid = layout === "grid";
  const scrollerRef = useRef<HTMLDivElement>(null);
  const autoSelectedOfferRef = useRef<string|null>(null);
  const [canScrollLeft,setCanScrollLeft] = useState(false);
  const [canScrollRight,setCanScrollRight] = useState(offers.length > 1);
  const [staffRequestedUnavailable,setStaffRequestedUnavailable] = useState<number|null>(null);
  const [popularCategory,setPopularCategory] = useState<RoomCategoryKey|null>(null);

  useEffect(() => {
    let active = true;
    loadPopularCategory().then(category => { if (active) setPopularCategory(category); });
    return () => { active = false; };
  },[]);

  const badges = computeCardBadges(offers,popularCategory,(offer:RoomOffer) => roomOfferKey(offer));
  // One card per room: nearby periods of the same room are choices inside its card.
  const cards = groupOffersByRoom(offers);
  // Three or more rooms break out of the narrow chat column on desktop, up to
  // four per row, so the guest compares them without extra scrolling.
  const gridColumns = cards.length === 5 || cards.length === 6 ? 3 : Math.min(cards.length,4);
  const gridWidth = isGrid && gridColumns > 2 ? `min(100vw - 64px, ${gridColumns*300+(gridColumns-1)*16}px)` : null;
  const periodGroupId = useId();
  const [pickedPeriods,setPickedPeriods] = useState<Record<string,string>>({});

  const updateNavigation = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    setCanScrollLeft(scroller.scrollLeft > 8);
    setCanScrollRight(scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 8);
  },[]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const frame = window.requestAnimationFrame(updateNavigation);
    scroller.addEventListener("scroll",updateNavigation,{ passive:true });
    window.addEventListener("resize",updateNavigation);
    return () => {
      window.cancelAnimationFrame(frame);
      scroller.removeEventListener("scroll",updateNavigation);
      window.removeEventListener("resize",updateNavigation);
    };
  },[cards.length,updateNavigation]);

  useEffect(() => {
    if (typeof document === "undefined" || offers.length === 0) return;
    const match = document.cookie.match(/(?:^|;\s*)staff_requested_room=(10|[1-9])(?:;|$)/);
    if (!match) return;

    const requestedRoom = Number(match[1]);
    const signature = `${requestedRoom}:${offers.map((offer) => `${offer.roomId}:${offer.unitId}:${offer.roomNumber}`).join("|")}`;
    if (autoSelectedOfferRef.current === signature) return;
    autoSelectedOfferRef.current = signature;

    document.cookie = "staff_requested_room=; Max-Age=0; Path=/staff; SameSite=Strict";
    const requestedOffer = offers.find((offer) => offer.roomNumber === requestedRoom && offer.recoveryType !== "split");
    if (!requestedOffer) {
      setStaffRequestedUnavailable(requestedRoom);
      return;
    }

    setStaffRequestedUnavailable(null);
    onSelect(requestedOffer);
  },[offers,onSelect]);

  const move = (direction:-1|1) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const card = scroller.querySelector<HTMLElement>("[data-room-card]");
    const distance = card ? card.offsetWidth + 12 : scroller.clientWidth * 0.75;
    scroller.scrollBy({ left:direction*distance, behavior:"smooth" });
  };

  // Compact, chat-aligned cards: about three quarters of the chat column wide
  // so the next option peeks in (no arrows needed on phones), image on top,
  // what the guest compares (room type, price per night, total) up front.
  return <section className={`msg relative ${gridWidth ? "" : isGrid ? "sm:ml-10" : layout === "chat" ? "-mr-3.5 sm:ml-10 sm:mr-0" : "-mr-3.5 ml-10 sm:mr-0"}`} style={gridWidth ? { width:gridWidth, marginLeft:`calc(50% - ${gridWidth} / 2)` } : undefined}>
    {staffRequestedUnavailable && <div className="mb-3 mr-3.5 rounded-2xl border border-[#e3cda9] bg-[#fff8ea] px-4 py-3 text-sm font-semibold text-[#765d3b] sm:mr-0">Το Δωμάτιο {staffRequestedUnavailable} που ζήτησες δεν είναι διαθέσιμο για όλη τη διαμονή. Παρακάτω είναι οι διαθέσιμες επιλογές.</div>}
    <div ref={scrollerRef} data-room-finder-results-layout={isGrid ? "grid" : "carousel"} className={isGrid ? "grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4" : "-mb-4 -mt-2 flex items-start snap-x snap-mandatory gap-3 overflow-x-auto pb-6 pr-3.5 pt-2 [scrollbar-width:none] sm:pr-0 [&::-webkit-scrollbar]:hidden"}>
      {cards.map((periods) => {
        const cardKey=roomOfferKey(periods[0]);
        const offer=periods.find(period => roomOfferKey(period)===pickedPeriods[cardKey])||periods[0];
        const key=roomOfferKey(offer);
        const pending=selectingOfferKey===key;
        const splitVisuals=splitRoomVisuals(offer);
        const isSplit=splitVisuals.length>1;
        const narrative=isSplit?splitStayNarrative(offer,language):null;
        const nights=Math.max(1,Number(offer.nights)||1);
        const perNight=offer.directTotal/nights;
        const title=isSplit?SPLIT_SOLUTION_LABEL[language]:offer.category||offer.name;
        const subtitle=isSplit?splitVisuals.map(room => room.name).join(" + "):[offer.name,offer.floor].filter(Boolean).join(" · ");
        const bed=isSplit?null:bedLabel(offer.roomNumber,language);
        const highlights=(offer.features||[]).filter(feature => (!bed || !BED_FEATURE_PATTERN.test(feature)) && !AMENITY_FEATURE_PATTERN.test(feature)).slice(0,2).join(" · ");
        const cardBadges=badges.get(key)||{};
        const factsId=isSplit?null:factsCategoryId(offer.roomNumber);
        const facts=factsId?roomCategoryFacts[factsId]:null;
        const size=roomSizeLabel(facts);
        const saving=Math.max(0,Math.round((offer.originalTotal-offer.directTotal)*100)/100);
        const guests=Number(selectionGuests)||0;
        const perPerson=!isSplit && roomCategory(offer.roomNumber)==="family" && guests>=3 ? perNight/guests : 0;
        const ribbon = offer.requested
          ? { label:REQUESTED_LABEL[language], className:"bg-[#ad572a]", icon:<span aria-hidden="true">★</span> }
          : offer.categoryBadge
            ? { label:offer.categoryBadge, className:"bg-[#2f261f]", icon:<span aria-hidden="true">★</span> }
            : offer.recommended
              ? { label:RECOMMENDED_LABEL[language], className:"bg-[#66714f]", icon:<span aria-hidden="true">★</span> }
              : cardBadges.ribbon
                ? { label:RIBBON_LABELS[cardBadges.ribbon][language], className:RIBBON_STYLES[cardBadges.ribbon], icon:<RibbonIcon kind={cardBadges.ribbon} /> }
                : null;
        const selectLabel=pending ? SELECTING_LABEL[language] : isSplit ? SELECT_SOLUTION_LABEL[language] : periods.length>1 ? `${copy.select} · ${periodLabel(offer,language)}` : selectionGuests ? copy.selectForGuests(selectionGuests) : copy.select;
        return <article data-room-card key={cardKey} className={`flex flex-col overflow-hidden rounded-[22px] border border-[#eadfce] bg-white p-2 shadow-[0_8px_24px_rgba(70,55,35,.08)] ${isGrid ? "min-w-0" : "w-[80%] max-w-[300px] shrink-0 snap-start sm:w-[290px]"}`}>
          <button type="button" onClick={() => onDetails(offer)} aria-label={`${copy.details}: ${title}`} className="relative block aspect-[2/1] w-full shrink-0 overflow-hidden rounded-[16px] bg-[#efe8de] text-left">
            {isSplit ? <div className="grid h-full w-full" style={{gridTemplateColumns:`repeat(${Math.min(splitVisuals.length,3)},minmax(0,1fr))`}}>
              {splitVisuals.slice(0,3).map((roomVisual,visualIndex) => <div key={`${roomVisual.name}:${visualIndex}`} className="relative min-w-0 overflow-hidden border-r border-white/70 last:border-r-0">
                <Image src={roomVisual.image} alt="" fill sizes="(min-width: 640px) 140px, 38vw" className="object-cover"/>
              </div>)}
            </div> : <Image src={offer.image} alt="" fill sizes={isGrid ? "340px" : "(min-width: 640px) 290px, 78vw"} className="object-cover"/>}
            {/* One ribbon at most: the discount every card shares lives in the price area, not on the photo. */}
            {ribbon && <span className={`absolute left-0 top-3 max-w-[90%] truncate rounded-r-full py-1 pl-2.5 pr-3 text-[12px] font-bold text-white shadow-sm ${ribbon.className}`}>
              {ribbon.icon} {ribbon.label}
            </span>}
          </button>
          <div className="flex flex-1 flex-col px-1.5 pb-1 pt-2.5">
            {periods.length===1 && offer.alternativeCheckin && offer.alternativeCheckout && <p className="mb-2 w-fit rounded-full bg-[#fbf4e8] px-2.5 py-1 text-[11px] font-bold text-[#765d3b]">
              {ALTERNATIVE_LABEL[language]} · {periodLabel(offer,language)}
            </p>}
            <h2 className="line-clamp-2 text-[17px] font-bold leading-snug text-[#2f261f]">{title}</h2>
            <p className="mt-0.5 line-clamp-2 text-[13px] leading-[18px] text-[#746b60]">{subtitle}</p>
            {isSplit ? narrative && <p className="mt-1.5 text-[13px] leading-[18px] text-[#625b52]">{narrative}</p> : <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[13px] leading-tight">
              {bed && <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#fbeee0] px-2 py-1 font-semibold text-[#7c2d12]"><BedDouble className="h-4 w-4 shrink-0" aria-hidden="true" />{bed}</span>}
              {offer.maxGuests > 0 && <span className="inline-flex items-center gap-1 font-medium text-[#4a3b30]"><span className="text-[#9a3412]"><GuestsIcon /></span>{upToGuestsLabel(language,offer.maxGuests)}</span>}
              {size && <span className="font-medium text-[#4a3b30]">{size}</span>}
            </div>}
            {!isSplit && highlights && <p className="mt-1.5 line-clamp-1 text-[13px] leading-[18px] text-[#625b52]">{highlights}</p>}
            {facts && <ul className="mt-2 flex flex-wrap gap-1.5">
              {facts.amenities.slice(0,CARD_AMENITY_LIMIT).map(amenity => <li key={amenity} className="inline-flex min-h-6 items-center gap-1 rounded-full bg-[#f7f1e8] px-2 text-[11px] text-[#4a3b30]">
                <span className="text-[#7a5f4b]"><AmenityIcon amenity={amenity} /></span>
                {amenityLabels[amenity][language]}
              </li>)}
              {facts.amenities.length > CARD_AMENITY_LIMIT && <li className="inline-flex min-h-6 items-center rounded-full bg-[#f7f1e8] px-2 text-[11px] font-semibold text-[#4a3b30]">+{facts.amenities.length-CARD_AMENITY_LIMIT}</li>}
            </ul>}
            {perPerson > 0 && <p className="mt-1.5 text-[13px] font-semibold text-[#27500a]">{perPersonLabel(language,money(perPerson,language))}</p>}
            {cardBadges.onlyOne && <p className="mt-1.5 flex items-center gap-1 text-[13px] font-semibold text-[#a32d2d]"><TriangleAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{ONLY_ONE_LABEL[language]}</p>}
            {offer.promoLabel && <p className="mt-1.5 flex w-fit items-center gap-1 rounded-lg bg-[#fdecec] px-2 py-1 text-[13px] font-bold text-[#a32d2d]"><Tag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{offer.promoLabel}</p>}
            {periods.length>1 && <fieldset className="mt-3 min-w-0">
              <legend className="mb-1.5 text-[13px] font-bold text-[#2f261f]">{ALTERNATIVE_LABEL[language]}</legend>
              <div className="grid grid-cols-2 gap-1.5">
                {periods.map(period => {
                  const periodKey=roomOfferKey(period);
                  return <label key={periodKey} className={`relative block min-h-11 cursor-pointer rounded-xl border-[1.5px] px-2 py-1.5 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#ad572a] ${periodKey===key?"border-[#66714f] bg-[#eef1e6]":"border-[#d8cec1] bg-white"}`}>
                    <input
                      type="radio"
                      name={`${periodGroupId}:${cardKey}`}
                      checked={periodKey===key}
                      disabled={Boolean(selectingOfferKey)}
                      onChange={() => setPickedPeriods(current => ({ ...current,[cardKey]:periodKey }))}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                    <span className="block text-[14px] font-bold leading-5 text-[#2f261f]">{periodLabel(period,language)}</span>
                    <span className="block text-[12px] leading-4 text-[#625b52]">{periodChange(period,language)}</span>
                  </label>;
                })}
              </div>
            </fieldset>}
            <div className="mt-auto pt-2.5">
              <div className="flex items-center justify-between gap-2 border-t border-[#f0e7da] pt-2.5 [font-variant-numeric:tabular-nums]">
                {saving > 0 ? <span className="shrink-0 rounded-lg bg-[#3b6d11] px-2 py-1.5 text-[11px] font-semibold leading-tight text-white">
                  {YOU_SAVE_LABEL[language]}<span className="block text-[15px] font-bold">{money(saving,language)}</span>
                </span> : <span />}
                <div className="min-w-0 text-right">
                  <p className="text-[12px] leading-4 text-[#746b60]">{copy.nightLabel(nights)}{guests > 0 ? ` · ${guestsLabel(language,guests)}` : ""}</p>
                  <p className="mt-0.5 flex flex-wrap items-baseline justify-end gap-x-2">
                    {saving > 0 && <s className="text-[13px] text-[#a32d2d] decoration-[#e24b4a] decoration-2">{money(offer.originalTotal,language)}</s>}
                    <b className="whitespace-nowrap text-[19px] font-black text-[#2f261f]">{money(offer.directTotal,language)}</b>
                  </p>
                  <p className="text-[12px] leading-4 text-[#746b60]">{money(perNight,language)} {PER_NIGHT_LABEL[language]}</p>
                </div>
              </div>
              <div className="mt-2 flex gap-2">
                <button type="button" onClick={() => onDetails(offer)} aria-label={`${copy.details}: ${title}`} title={copy.details} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#d8cec1] text-[#514a42] transition hover:bg-[#fbf8f3] active:scale-[.97]"><Info className="h-5 w-5" aria-hidden="true" /></button>
                <button
                  type="button"
                  onClick={() => onSelect(offer)}
                  disabled={Boolean(selectingOfferKey)}
                  aria-busy={pending}
                  aria-label={selectLabel}
                  className="min-h-11 min-w-0 flex-1 rounded-full bg-[#66714f] px-3 text-[14px] font-bold leading-tight text-white transition hover:bg-[#5a6446] active:scale-[.97] disabled:cursor-wait disabled:opacity-70"
                >
                  {pending ? `✓ ${selectLabel}` : selectLabel}
                </button>
              </div>
            </div>
          </div>
        </article>;
      })}
    </div>
    {!isGrid && cards.length > 1 && <>
      <button type="button" aria-label={PREVIOUS_LABEL[language]} onClick={() => move(-1)} disabled={!canScrollLeft} className="absolute -left-5 top-[88px] z-20 hidden h-10 w-10 items-center justify-center rounded-full border border-[#d8cec1] bg-white text-2xl font-semibold leading-none text-[#4f473d] shadow-md transition hover:scale-105 disabled:pointer-events-none disabled:opacity-0 sm:flex">‹</button>
      <button type="button" aria-label={NEXT_LABEL[language]} onClick={() => move(1)} disabled={!canScrollRight} className="absolute -right-5 top-[88px] z-20 hidden h-10 w-10 items-center justify-center rounded-full border border-[#d8cec1] bg-white text-2xl font-semibold leading-none text-[#4f473d] shadow-md transition hover:scale-105 disabled:pointer-events-none disabled:opacity-0 sm:flex">›</button>
    </>}
  </section>;
}
