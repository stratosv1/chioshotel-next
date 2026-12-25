import type { RoomCardCatalogEntry, RoomCardCopy } from "@/lib/ai-assistant/room-card-catalog";
import { ROOM_FINDER_HREFS } from "@/lib/room-finder-cta-routing";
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

export function roomDetailsUrl(room: RoomCardCatalogEntry, locale: BookNowLocale) {
  return locale === "pl" ? polishDetails(room.roomNumber) : room.detailsUrl[locale];
}

/** Where a guest goes when the page cannot book the stay: the Room Finder, or WhatsApp in Polish. */
export function helpUrl(locale: BookNowLocale) {
  return locale === "pl" ? "https://wa.me/306944474226" : ROOM_FINDER_HREFS[locale];
}
