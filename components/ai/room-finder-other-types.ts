import type { RoomFinderRoomType } from "@/lib/ai-assistant/room-finder-types";
import type { RoomFinderLanguage } from "./room-finder-copy";

/**
 * The guest asked for a type of room that is booked for their dates (owner,
 * 2026-12-24): say which other types are free for the same dates, with the
 * price, and ask whether one would suit. Only after a "no" does the chat try
 * the requested type on slightly different dates.
 */

export const ROOM_TYPE_ROOMS: Record<RoomFinderRoomType, number[]> = {
  economy: [2, 6],
  first_floor: [1, 3, 4],
  ground_floor: [5, 7],
  apartment: [8, 9, 10],
};

type OtherTypesCopy = {
  free: string;
  /** One line per free type, with the lowest total for the whole stay. */
  line: (type: string, total: string) => string;
  booked: (type: string, stay: string) => string;
  question: string;
};

const OTHER_TYPES: Record<RoomFinderLanguage, OtherTypesCopy> = {
  el: {
    free: "Έχουμε διαθέσιμα δωμάτια για τις ημερομηνίες σας, σε άλλο τύπο από αυτόν που ζητήσατε:",
    line: (type, total) => `${type}, από ${total} για όλη τη διαμονή`,
    booked: (type, stay) => `Τα ${type} είναι κλεισμένα για ${stay}.`,
    question: "Θα σας εξυπηρετούσε κάποιο από αυτά;",
  },
  en: {
    free: "We have rooms available for your dates, of a different type from the one you asked for:",
    line: (type, total) => `${type}, from ${total} for the whole stay`,
    booked: (type, stay) => `The ${type} are booked for ${stay}.`,
    question: "Would one of these suit you?",
  },
  de: {
    free: "Für Ihre Reisedaten haben wir freie Zimmer in einer anderen Kategorie als gewünscht:",
    line: (type, total) => `${type}, ab ${total} für den gesamten Aufenthalt`,
    booked: (type, stay) => `Die ${type} sind für ${stay} belegt.`,
    question: "Wäre eines davon für Sie passend?",
  },
  fr: {
    free: "Nous avons des chambres disponibles à vos dates, d’un autre type que celui demandé :",
    line: (type, total) => `${type}, à partir de ${total} pour tout le séjour`,
    booked: (type, stay) => `Pour ${stay}, il ne reste plus de ${type}.`,
    question: "L’une d’elles vous conviendrait-elle ?",
  },
  it: {
    free: "Abbiamo camere disponibili per le vostre date, di un tipo diverso da quello richiesto:",
    line: (type, total) => `${type}, da ${total} per tutto il soggiorno`,
    booked: (type, stay) => `Per ${stay} non ci sono più ${type}.`,
    question: "Una di queste potrebbe andarvi bene?",
  },
  es: {
    free: "Tenemos habitaciones disponibles para sus fechas, de un tipo distinto al que pidieron:",
    line: (type, total) => `${type}, desde ${total} por toda la estancia`,
    booked: (type, stay) => `Para ${stay} ya no quedan ${type}.`,
    question: "¿Les vendría bien alguna de estas?",
  },
  tr: {
    free: "Tarihleriniz için istediğinizden farklı tipte müsait odalarımız var:",
    line: (type, total) => `${type}, tüm konaklama için ${total} fiyatından başlayan`,
    booked: (type, stay) => `İstediğiniz tip (${type}) ${stay} için dolu.`,
    question: "Bunlardan biri size uyar mı?",
  },
};

export function otherTypesQuestion(
  language: RoomFinderLanguage,
  requested: string,
  stay: string,
  free: { name: string; total: string }[],
) {
  const copy = OTHER_TYPES[language];
  return [
    copy.free,
    free.map(type => `• ${copy.line(type.name, type.total)}`).join("\n"),
    `${copy.booked(requested, stay)} ${copy.question}`,
  ].join("\n\n");
}

const SAME_TYPE_DATES: Record<RoomFinderLanguage, (type: string) => string> = {
  el: type => `Κανένα πρόβλημα. Για ${type} υπάρχει διαθεσιμότητα με μια μικρή αλλαγή στις ημερομηνίες.\n\nΘα μπορούσατε να αλλάξετε λίγο τις ημερομηνίες σας;`,
  en: type => `No problem. There is availability for ${type} with a small change of dates.\n\nCould you change your dates slightly?`,
  de: type => `Kein Problem. Mit einer kleinen Änderung der Reisedaten gibt es freie ${type}.\n\nKönnten Sie Ihre Reisedaten ein wenig ändern?`,
  fr: type => `Aucun problème. Avec un petit changement de dates, il y a des ${type} disponibles.\n\nPourriez-vous modifier légèrement vos dates ?`,
  it: type => `Nessun problema. Con un piccolo cambio di date ci sono ${type} disponibili.\n\nPotreste modificare leggermente le vostre date?`,
  es: type => `Sin problema. Con un pequeño cambio de fechas hay ${type} disponibles.\n\n¿Podrían cambiar un poco sus fechas?`,
  tr: type => `Sorun değil. Tarihlerde küçük bir değişiklikle ${type} için müsaitlik var.\n\nTarihlerinizi biraz değiştirebilir misiniz?`,
};

export function sameTypeDatesQuestion(language: RoomFinderLanguage, requested: string) {
  return SAME_TYPE_DATES[language](requested);
}

export const ROOM_TYPE_NOTED: Record<RoomFinderLanguage, (type: string) => string> = {
  el: type => `Σημείωσα ότι ψάχνετε ${type}. Θα δω πρώτα αν είναι διαθέσιμα για τις ημερομηνίες σας.`,
  en: type => `Noted, you are looking for ${type}. I’ll check those first for your dates.`,
  de: type => `Vermerkt: Sie suchen ${type}. Diese prüfe ich zuerst für Ihre Reisedaten.`,
  fr: type => `C’est noté, vous cherchez des ${type}. Je vérifierai d’abord leur disponibilité à vos dates.`,
  it: type => `Annotato: cercate ${type}. Controllerò prima quelle per le vostre date.`,
  es: type => `Anotado: buscan ${type}. Comprobaré primero su disponibilidad para sus fechas.`,
  tr: type => `Not ettim: ${type} arıyorsunuz. Tarihleriniz için önce bunları kontrol edeceğim.`,
};
