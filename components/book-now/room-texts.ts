import type { RoomCardCatalogEntry, RoomCardCopy } from "@/lib/ai-assistant/room-card-catalog";
import { ROOM_FINDER_HREFS } from "@/lib/room-finder-cta-routing";
import { bedLabel, factsCategoryId, upToGuestsLabel } from "@/components/ai/room-finder-card-badges";
import { MAX_ONLINE_GUESTS } from "@/lib/direct-booking/limits";
import { roomCategoryFacts } from "@/lib/room-category-facts";
import type { BookNowLocale } from "./book-now-copy";

// The room catalogue belongs to the AI Room Finder, which has no Polish. Polish lives here.
const STAIRS = "Piętro · 14 stopni";
const GROUND = "Parter · bez schodów";
const APARTMENT = "Parter · 4–5 stopni przy wejściu";

const POLISH: Record<number, RoomCardCopy> = {
  1: { name: "Pokój 1", category: "Pokój dwu-/trzyosobowy", floor: STAIRS, features: ["Dostęp do wspólnego tarasu", "1 łóżko podwójne i 2 pojedyncze", "Lodówka", "Klimatyzacja"] },
  2: { name: "Pokój 2", category: "Ekonomiczny pokój dwuosobowy", floor: STAIRS, features: ["1 łóżko podwójne", "Wspólny taras", "Lodówka", "Klimatyzacja"] },
  3: { name: "Pokój 3", category: "Pokój trzyosobowy", floor: "Piętro · dostęp po schodach", features: ["Aneks kuchenny", "1 łóżko podwójne i sofa rozkładana", "Lodówka", "Klimatyzacja"] },
  4: { name: "Pokój 4", category: "Pokój trzyosobowy", floor: "Piętro · dostęp po schodach", features: ["Aneks kuchenny", "Prywatny balkon", "Lodówka", "Klimatyzacja"] },
  5: { name: "Pokój 5", category: "Pokój trzyosobowy na parterze", floor: GROUND, features: ["Bezpośrednie wyjście na dziedziniec", "1 łóżko podwójne i sofa rozkładana", "Lodówka", "Klimatyzacja"] },
  6: { name: "Pokój 6", category: "Ekonomiczny pokój dwuosobowy na parterze", floor: GROUND, features: ["1 łóżko podwójne", "Dostęp do ogrodu", "Lodówka", "Klimatyzacja"] },
  7: { name: "Pokój 7", category: "Pokój trzyosobowy na parterze", floor: GROUND, features: ["Dostęp do ogrodu", "1 łóżko podwójne i sofa rozkładana", "Lodówka", "Klimatyzacja"] },
  8: { name: "Apartament 8", category: "Apartament rodzinny", floor: APARTMENT, features: ["Pełna kuchnia", "1 łóżko podwójne i 2 pojedyncze", "Prywatny balkon z widokiem na sad", "Klimatyzacja"] },
  9: { name: "Apartament 9", category: "Apartament rodzinny", floor: APARTMENT, features: ["Pełna kuchnia", "1 łóżko podwójne i 2 pojedyncze", "Prywatny balkon z widokiem na sad", "Klimatyzacja"] },
  10: { name: "Apartament 10", category: "Duży apartament rodzinny", floor: APARTMENT, features: ["Pełna kuchnia", "1 łóżko podwójne i 1 podwójna sofa rozkładana", "Standardowo do 4 osób", "Klimatyzacja"] },
};

const polishDetails = (room: number) =>
  room >= 8 ? "/pl/apartamenty-na-chios/" : room === 2 || room === 6 ? "/pl/pokoje-na-chios/pokoj-dwuosobowy-economy/" : "/pl/pokoje-na-chios/pokoje-standardowe/";

export function roomCopy(room: RoomCardCatalogEntry, locale: BookNowLocale): RoomCardCopy {
  return locale === "pl" ? POLISH[room.roomNumber] : room.copy[locale];
}

const POLISH_BEDS: Record<number, string> = {
  1: "1 podwójne + 2 pojedyncze", 2: "1 łóżko podwójne", 3: "1 podwójne + sofa rozkładana", 4: "1 podwójne + sofa rozkładana", 5: "1 podwójne + sofa rozkładana",
  6: "1 łóżko podwójne", 7: "1 podwójne + sofa rozkładana", 8: "1 podwójne + 2 pojedyncze", 9: "1 podwójne + 2 pojedyncze", 10: "1 podwójne + podwójna sofa rozkładana",
};

/** Which catalogue features are worth their own line: the rest repeat the beds, the guests or the amenity chips. */
const HIGHLIGHTS: Record<number, number[]> = { 1: [0], 2: [1], 3: [0], 4: [0, 1], 5: [0], 6: [1], 7: [0], 8: [2], 9: [2], 10: [] };

const UPSTAIRS: Record<BookNowLocale, string> = { en: "First floor", el: "Όροφος", fr: "Étage", de: "Obergeschoss", it: "Primo piano", es: "Primera planta", tr: "Üst kat", pl: "Piętro" };
const GROUND_FLOOR: Record<BookNowLocale, string> = { en: "Ground floor", el: "Ισόγειο", fr: "Rez-de-chaussée", de: "Erdgeschoss", it: "Piano terra", es: "Planta baja", tr: "Zemin kat", pl: "Parter" };

/** Badge on the photo: the floor of a room, nothing for the family apartments (owner, 2026-12-25). */
function floorBadge(room: number, locale: BookNowLocale) {
  if (room >= 8) return null;
  return (room >= 5 ? GROUND_FLOOR : UPSTAIRS)[locale];
}

/** What the homepage room card shows, for one exact room. */
export function roomCardFacts(room: RoomCardCatalogEntry, locale: BookNowLocale) {
  const categoryId = factsCategoryId(room.roomNumber);
  const facts = categoryId ? roomCategoryFacts[categoryId] : null;
  const copy = roomCopy(room, locale);
  const guests = Math.min(room.maxGuests, MAX_ONLINE_GUESTS);
  const size = facts?.sizeM2;
  return {
    categoryId,
    floorBadge: floorBadge(room.roomNumber, locale),
    bed: locale === "pl" ? POLISH_BEDS[room.roomNumber] : bedLabel(room.roomNumber, locale),
    guests: locale === "pl" ? `Do ${guests} osób` : upToGuestsLabel(locale, guests),
    meta: [
      ...(size ? [size.min === size.max ? `${size.min} m²` : `${size.min}–${size.max} m²`] : []),
      copy.floor,
      ...(HIGHLIGHTS[room.roomNumber] ?? []).map((index) => copy.features[index]).filter(Boolean),
    ],
    amenities: facts?.amenities ?? [],
  };
}

export function roomDetailsUrl(room: RoomCardCatalogEntry, locale: BookNowLocale) {
  return locale === "pl" ? polishDetails(room.roomNumber) : room.detailsUrl[locale];
}

/** Where a guest goes when the page cannot book the stay: the Room Finder, or WhatsApp in Polish. */
export function helpUrl(locale: BookNowLocale) {
  return locale === "pl" ? "https://wa.me/306944474226" : ROOM_FINDER_HREFS[locale];
}
