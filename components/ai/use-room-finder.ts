"use client";

import { FormEvent, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from "react";
import { roomCatalogForLanguage, localizeRoomOffer } from "@/lib/ai-assistant/room-card-catalog";
import {
  encodeRoomFinderOfferSnapshot,
  ROOM_FINDER_OFFER_SNAPSHOT_MARKER,
  type RoomFinderOfferSnapshot,
} from "@/lib/ai-assistant/room-finder-offer-tracking";
import type { RoomFinderCommand, RoomFinderPreference } from "@/lib/ai-assistant/room-finder-types";
import { plainDateAnswerCommand } from "@/lib/ai-assistant/room-finder-fallback";
import type { RoomFinderLanguage } from "./room-finder-copy";
import { ROOM_FINDER_COPY } from "./room-finder-copy";
import { ROOM_FINDER_TONE } from "./room-finder-tone";
import { REACTION_TIMING, TURN_TIMING, type TurnPace } from "./room-finder-flow-helpers";
import {
  bookingFlowReducer,
  createInitialBookingFlowState,
  minimumRoomsForGuests,
  nextMissingGuestRoom,
  nightsBetween,
  resolveAssistantTurn,
  type BookingDraft,
  type BookingFlowState,
  type FinderStep,
} from "./room-finder-booking-flow";
import {
  DATES_QUESTION,
  NEARBY_DATES_MESSAGE,
  NEARBY_STAY_ACCEPTED,
  NEARBY_STAY_DECLINED,
  ROOM_CHANGE_MESSAGE,
  STAY_ANSWERS,
  nearbyStayQuestion,
  nearbyStayStaffNote,
  roomChangeQuestion,
  saysDatesAreFixed,
  typedStayAnswer,
  type DeclinedQuestion,
  type MissingNights,
  type StayQuestion,
} from "./room-finder-fixed-dates";
import {
  CHOOSE_QUESTION,
  FOLLOW_UP_ANSWERS,
  FOLLOW_UP_CLOSED,
  FOLLOW_UP_LABELS,
  HOLD_QUESTION,
  LEAD_MODE_MESSAGE,
  LEAD_MODE_STAFF,
  NOT_READY_REPLY,
  OTHER_QUESTION,
  PROCEED_QUESTION,
  REASON_QUESTION,
  saysTooExpensive,
  saysUndecided,
  type FollowUpAnswer,
  type FollowUpStage,
  type LeadMode,
} from "./room-finder-follow-up";
import {
  feasibleOffersForGroup,
  groupOffersByRoom,
  hasDistinctOfferPlan,
  roomOfferKey,
} from "./room-finder-offer-plan";
import { rewindToAssistantPrompt } from "./room-finder-conversation-history";
import {
  answerRoomPriceQuestion,
  answerRoomQuestion,
  roomInterestPriority,
  roomPreferenceScore,
} from "./room-finder-sales-intelligence";
import {
  fetchLongStayDiscount,
  longStayDiscountMessage,
  stayExtensionButton,
  stayExtensionDecline,
  stayExtensionMessage,
  type StayExtensionSuggestion,
} from "./room-finder-long-stay";
import { daysBetweenIsoDates, todayInAthensIso } from "@/lib/ai-assistant/room-finder-date";
import {
  getRoomFinderSessionId,
  restoreRoomFinderTracking,
  setRoomFinderTrackingFacts,
  trackRoomFinderBack,
  type ChatItem,
  type MessageKind,
  type Reaction,
} from "./room-finder-chat-ui";
import { clearRoomFinderSnapshot, loadRoomFinderSnapshot, saveRoomFinderSnapshot } from "./room-finder-persist";
import type { RoomOffer } from "./room-finder-carousel";
import type { RoomChoice } from "./room-finder-selected-card";
import { fetchRoomTypes, roomTypeName, roomTypeOf, roomTypesMessage, type RoomTypeCard } from "./room-finder-room-types";
import { otherTypesQuestion, ROOM_TYPE_NOTED, ROOM_TYPE_ROOMS, sameTypeDatesQuestion } from "./room-finder-other-types";
import { detectRoomInfoRequest, noSuchRoomMessage, roomInfoMessage } from "./room-finder-room-info";
import { avoidRepeatedQuestion, type PromptType } from "./room-finder-repeat-guard";
import { mentionsEveryRoomAmenity, preferenceAckMessage } from "./room-finder-preference-ack";
import { formatPickedDate } from "./room-finder-date-pick";
import { asksRoomOverview, asksRoomPrice, mentionsBreakfast } from "@/lib/ai-assistant/room-finder-fallback";
import { mentionsEarlyMorningArrival, nightBefore } from "@/lib/ai-assistant/early-arrival";
import { earlyArrivalMessage } from "./room-finder-early-arrival";
import { extractArrivalTime } from "@/lib/ai-assistant/arrival-time";
import { arrivalTimeMessage } from "./room-finder-arrival-time";
import { homeHolidayMessage, homeHolidayNeedsCountry } from "./room-finder-home-holiday";
import { detectSupportIntent } from "@/lib/ai-assistant/support-intent";
import { fetchDirectDiscounts, fetchLiveOfferLines, supportMessage } from "./room-finder-support";
import { extractChildren, type ChildrenInfo } from "@/lib/ai-assistant/children";
import { detectSmallTalk, stripCorrectionNo } from "@/lib/ai-assistant/small-talk";
import { childrenMessage, childrenSummary, smallTalkMessage } from "./room-finder-guest-notes";
import { notedDetails, withNotedDetails } from "./room-finder-noted";

export type { FinderStep } from "./room-finder-booking-flow";

// Ref 15: confirming the suggested year.
const YES_WORDS = /^\s*(?:ναι|ναί|ναι\s+αυτό|σωστά|σωστα|ακριβώς|ακριβως|ok|οκ|οκει|οκέι|yes|yeah|yep|correct|exactly|ja|genau|richtig|oui|exactement|sì|si|esatto|sí|exacto|evet|doğru|aynen)\s*[.!👍]*\s*$/iu;

// Property-knowledge entries that describe rooms; the four room types answer
// general room questions instead (ref 10).
const ROOM_DESCRIPTION_KNOWLEDGE = new Set([
  "first-floor-rooms",
  "ground-floor-rooms",
  "apartments-8-10",
  "common-amenities",
]);

const wait = (ms: number) => new Promise<void>(resolve => window.setTimeout(resolve, ms));
const rid = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

// A normal availability answer takes well under a second; only an on-demand
// inventory refresh takes longer. The first attempt is cut at 30s and retried
// once (the retry finds the refresh already running and waits for it), so a
// stalled mobile connection can never leave the guest on "searching".
// Fallback lookups are lighter and get a shorter limit.
const AVAILABILITY_FIRST_TIMEOUT_MS = 30_000;
const AVAILABILITY_RETRY_TIMEOUT_MS = 45_000;
const FALLBACK_LOOKUP_TIMEOUT_MS = 20_000;
// After this long the guest gets a short "still checking" note.
const SLOW_SEARCH_NOTICE_MS = 8_000;
// A phone that left the page during a search often freezes the request; on
// return after this long the search is restarted instead of waiting on it.
const RESUME_RESTART_AFTER_HIDDEN_MS = 3_000;

// Fetches JSON (body included) with a timeout, and aborts early when the page
// comes back from the background after the request may have been frozen.
async function fetchJsonForSearch(url: string, timeoutMs: number) {
  const controller = new AbortController();
  let reason: "timeout" | "resume" | null = null;
  const timeout = window.setTimeout(() => {
    reason = "timeout";
    controller.abort();
  }, timeoutMs);
  let hiddenAt = document.visibilityState === "hidden" ? Date.now() : 0;
  const onVisibility = () => {
    if (document.visibilityState === "hidden") {
      hiddenAt = Date.now();
      return;
    }
    if (hiddenAt && Date.now() - hiddenAt >= RESUME_RESTART_AFTER_HIDDEN_MS) {
      reason = "resume";
      controller.abort();
    }
    hiddenAt = 0;
  };
  document.addEventListener("visibilitychange", onVisibility);
  try {
    const response = await fetch(url, { cache: "no-store", signal: controller.signal });
    const payload = await response.json().catch(() => null);
    return { response, payload };
  } catch (error) {
    if (reason) throw new AvailabilityError(reason === "resume" ? "PAGE_RESUMED" : "CLIENT_TIMEOUT");
    throw error;
  } finally {
    window.clearTimeout(timeout);
    document.removeEventListener("visibilitychange", onVisibility);
  }
}
const rank = (room: RoomOffer) => {
  const order = [2, 6, 5, 7, 1, 3, 4, 8, 9, 10];
  const index = order.indexOf(Number(room.roomNumber));
  return index < 0 ? 99 : index;
};

// Dates after the last synced inventory day: online booking is not open yet.
const OUTSIDE_WINDOW: Record<RoomFinderLanguage, string> = {
  el: "Για αυτές τις ημερομηνίες η online διαθεσιμότητα δεν έχει ανοίξει ακόμη. Στείλτε μας το αίτημά σας και η reception θα σας απαντήσει προσωπικά με διαθεσιμότητα και τιμή.",
  en: "Online availability for these dates has not opened yet. Send us your request and our reception will reply personally with availability and price.",
  de: "Die Online-Verfügbarkeit für diese Daten ist noch nicht freigeschaltet. Senden Sie uns Ihre Anfrage – unsere Rezeption antwortet Ihnen persönlich mit Verfügbarkeit und Preis.",
  fr: "Les disponibilités en ligne ne sont pas encore ouvertes pour ces dates. Envoyez-nous votre demande : notre réception vous répondra personnellement avec disponibilité et tarif.",
  it: "La disponibilità online per queste date non è ancora aperta. Inviateci la richiesta e la reception vi risponderà personalmente con disponibilità e prezzo.",
  es: "La disponibilidad online para estas fechas aún no está abierta. Envíenos su solicitud y la recepción le responderá personalmente con disponibilidad y precio.",
  tr: "Bu tarihler için çevrimiçi müsaitlik henüz açılmadı. Talebinizi gönderin, resepsiyonumuz müsaitlik ve fiyatla size kişisel olarak dönüş yapsın.",
};

const SLOW_SEARCH_NOTICE: Record<RoomFinderLanguage, string> = {
  el: "Ενημερώνω τη διαθεσιμότητα από το σύστημα κρατήσεων, λίγα δευτερόλεπτα ακόμα…",
  en: "I’m refreshing availability from our booking system, just a few more seconds…",
  de: "Ich aktualisiere die Verfügbarkeit aus unserem Buchungssystem, nur noch einen Moment…",
  fr: "Je mets à jour les disponibilités depuis notre système de réservation, encore quelques secondes…",
  it: "Sto aggiornando la disponibilità dal nostro sistema di prenotazione, ancora qualche secondo…",
  es: "Estoy actualizando la disponibilidad desde nuestro sistema de reservas, unos segundos más…",
  tr: "Müsaitliği rezervasyon sistemimizden güncelliyorum, birkaç saniye daha…",
};

const INVENTORY_UNAVAILABLE: Record<RoomFinderLanguage, string> = {
  el: "Η live διαθεσιμότητα δεν μπορεί να επιβεβαιωθεί αυτή τη στιγμή. Τα στοιχεία που μου δώσατε παραμένουν αποθηκευμένα στη ροή. Δοκιμάστε ξανά ή επικοινωνήστε μαζί μας μέσω WhatsApp.",
  en: "Live availability cannot be confirmed right now. The details you already entered are still kept in this flow. Please try again or contact us on WhatsApp.",
  de: "Die Live-Verfügbarkeit kann momentan nicht bestätigt werden. Ihre bereits eingegebenen Angaben bleiben in dieser Suche erhalten. Versuchen Sie es erneut oder kontaktieren Sie uns über WhatsApp.",
  fr: "La disponibilité en direct ne peut pas être confirmée pour le moment. Les informations déjà saisies restent conservées dans cette recherche. Réessayez ou contactez-nous via WhatsApp.",
  it: "Al momento non posso confermare la disponibilità in tempo reale. I dati già inseriti restano conservati in questa ricerca. Riprovate oppure contattateci su WhatsApp.",
  es: "Ahora mismo no puedo confirmar la disponibilidad en tiempo real. Los datos que ya introdujeron se mantienen en esta búsqueda. Inténtenlo de nuevo o contáctennos por WhatsApp.",
  tr: "Canlı müsaitlik şu anda doğrulanamıyor. Daha önce girdiğiniz bilgiler bu aramada korunuyor. Tekrar deneyin veya WhatsApp üzerinden bize ulaşın.",
};

// Shown only when neither the AI interpreter nor the deterministic fallback
// could process the message. The guest's text is restored in the composer and
// the lead form below the message lets reception reply personally.
const INTERPRETER_UNAVAILABLE: Record<RoomFinderLanguage, string> = {
  el: "Συγγνώμη, αυτή τη στιγμή δεν μπορώ να επεξεργαστώ το μήνυμά σας αυτόματα. Το κείμενό σας παραμένει στο πεδίο για να το στείλετε ξανά. Αν προτιμάτε, αφήστε μας τα στοιχεία σας παρακάτω και η reception θα σας απαντήσει προσωπικά.",
  en: "Sorry, I can’t process your message automatically right now. Your text is still in the box so you can send it again. If you prefer, leave your details below and our reception will reply to you personally.",
  de: "Entschuldigung, ich kann Ihre Nachricht gerade nicht automatisch verarbeiten. Ihr Text steht noch im Eingabefeld, damit Sie ihn erneut senden können. Wenn Sie möchten, hinterlassen Sie unten Ihre Daten und unsere Rezeption antwortet Ihnen persönlich.",
  fr: "Désolé, je ne peux pas traiter votre message automatiquement pour le moment. Votre texte est toujours dans le champ pour que vous puissiez le renvoyer. Si vous préférez, laissez vos coordonnées ci-dessous et notre réception vous répondra personnellement.",
  it: "Spiacenti, al momento non riesco a elaborare automaticamente il vostro messaggio. Il testo è ancora nel campo per poterlo inviare di nuovo. Se preferite, lasciate i vostri dati qui sotto e la reception vi risponderà personalmente.",
  es: "Lo sentimos, ahora mismo no puedo procesar su mensaje automáticamente. Su texto sigue en el campo para que puedan enviarlo de nuevo. Si lo prefieren, dejen sus datos abajo y recepción les responderá personalmente.",
  tr: "Üzgünüz, mesajınızı şu anda otomatik olarak işleyemiyorum. Metniniz yeniden gönderebilmeniz için kutuda duruyor. İsterseniz bilgilerinizi aşağıya bırakın, resepsiyonumuz size kişisel olarak yanıt versin.",
};

const CAPACITY_ROOMS: Record<RoomFinderLanguage, (guests: number, rooms: number) => string> = {
  el: (guests, rooms) => `Κάθε δωμάτιο φιλοξενεί έως 5 άτομα, οπότε για ${guests} άτομα χρειάζονται τουλάχιστον ${rooms} δωμάτια. Πόσα δωμάτια θέλετε;`,
  en: (guests, rooms) => `Each room hosts up to 5 guests, so ${guests} guests need at least ${rooms} rooms. How many rooms would you like?`,
  de: (guests, rooms) => `Jedes Zimmer bietet Platz für bis zu 5 Gäste, für ${guests} Gäste brauchen Sie also mindestens ${rooms} Zimmer. Wie viele Zimmer möchten Sie?`,
  fr: (guests, rooms) => `Chaque chambre accueille jusqu’à 5 personnes : pour ${guests} personnes, il faut au moins ${rooms} chambres. Combien de chambres souhaitez-vous ?`,
  it: (guests, rooms) => `Ogni camera ospita fino a 5 persone, quindi per ${guests} ospiti servono almeno ${rooms} camere. Quante camere desiderate?`,
  es: (guests, rooms) => `Cada habitación aloja hasta 5 personas, así que para ${guests} personas se necesitan al menos ${rooms} habitaciones. ¿Cuántas habitaciones desean?`,
  tr: (guests, rooms) => `Her oda en fazla 5 kişi alır; ${guests} kişi için en az ${rooms} oda gerekir. Kaç oda istersiniz?`,
};

const GUEST_TOTAL_ADJUSTED: Record<RoomFinderLanguage, (previous: number, next: number) => string> = {
  el: (previous, next) => `Σημείωση: με αυτή την κατανομή η αναζήτηση γίνεται για ${next} άτομα (είχατε αναφέρει ${previous}). Αν χρειάζεστε θέση για ${previous}, γράψτε μου «τελικά ${previous} άτομα».`,
  en: (previous, next) => `Note: with this allocation I’m searching for ${next} guests (you mentioned ${previous}). If you need space for ${previous}, write “actually ${previous} guests”.`,
  de: (previous, next) => `Hinweis: Mit dieser Aufteilung suche ich für ${next} Gäste (Sie hatten ${previous} genannt). Wenn Sie Platz für ${previous} brauchen, schreiben Sie „doch ${previous} Gäste“.`,
  fr: (previous, next) => `Remarque : avec cette répartition, je recherche pour ${next} personnes (vous en aviez indiqué ${previous}). S’il vous faut de la place pour ${previous}, écrivez « finalement ${previous} personnes ».`,
  it: (previous, next) => `Nota: con questa distribuzione cerco per ${next} ospiti (ne avevate indicati ${previous}). Se vi serve posto per ${previous}, scrivete « in realtà ${previous} ospiti ».`,
  es: (previous, next) => `Nota: con esta distribución busco para ${next} personas (habían indicado ${previous}). Si necesitan sitio para ${previous}, escriban « al final ${previous} personas ».`,
  tr: (previous, next) => `Not: Bu dağılımla ${next} kişi için arıyorum (${previous} kişi belirtmiştiniz). ${previous} kişilik yer gerekiyorsa “aslında ${previous} kişi” yazın.`,
};

const NO_BOOKING_CHANGE: Record<RoomFinderLanguage, string> = {
  el: "Είμαι εδώ αν χρειαστεί κάτι ακόμα 😊 Αν θέλετε να αλλάξουμε ημερομηνίες, δωμάτια ή άτομα, γράψτε μου π.χ. «τελικά 3 άτομα» ή «αναχώρηση 13/10». Για οτιδήποτε άλλο, η reception είναι στη διάθεσή σας στο τηλέφωνο ή στο WhatsApp.",
  en: "I’m here if you need anything else 😊 To change dates, rooms or guests, write for example “actually 3 guests” or “check-out 13/10”. For anything else, our reception is happy to help by phone or WhatsApp.",
  de: "Ich bin da, wenn Sie noch etwas brauchen 😊 Um Daten, Zimmer oder Gäste zu ändern, schreiben Sie z. B. „doch 3 Gäste“ oder „Check-out 13/10“. Für alles andere hilft Ihnen unsere Rezeption gern telefonisch oder über WhatsApp.",
  fr: "Je reste à votre disposition 😊 Pour modifier les dates, les chambres ou le nombre de personnes, écrivez par exemple « finalement 3 personnes » ou « check-out 13/10 ». Pour toute autre demande, notre réception vous aide volontiers par téléphone ou WhatsApp.",
  it: "Sono qui se serve altro 😊 Per modificare date, camere od ospiti scrivete per esempio « in realtà 3 ospiti » oppure « check-out 13/10 ». Per qualsiasi altra cosa la reception è a disposizione al telefono o su WhatsApp.",
  es: "Estoy aquí si necesitan algo más 😊 Para cambiar fechas, habitaciones o personas, escriban por ejemplo « al final 3 personas » o « check-out 13/10 ». Para cualquier otra cosa, recepción les ayuda encantada por teléfono o WhatsApp.",
  tr: "Başka bir şeye ihtiyacınız olursa buradayım 😊 Tarihleri, odaları veya kişi sayısını değiştirmek için örneğin “aslında 3 kişi” veya “çıkış 13/10” yazın. Diğer her konuda resepsiyonumuz telefonda veya WhatsApp’ta yardımcı olur.",
};

const CONTACT_ACKNOWLEDGED: Record<RoomFinderLanguage, string> = {
  el: "Βεβαίως 😊 Θα χαρούμε να σας εξυπηρετήσουμε. Μπορείτε να μας καλέσετε στο +30 694 476 4654 ή να μας στείλετε μήνυμα στο WhatsApp.",
  en: "Of course 😊 We’ll be happy to help. You can call us on +30 694 476 4654 or send us a message on WhatsApp.",
  de: "Natürlich 😊 Wir helfen Ihnen gerne. Sie können uns unter +30 694 476 4654 anrufen oder uns eine Nachricht über WhatsApp senden.",
  fr: "Bien sûr 😊 Nous serons ravis de vous aider. Vous pouvez nous appeler au +30 694 476 4654 ou nous envoyer un message sur WhatsApp.",
  it: "Certamente 😊 Saremo lieti di aiutarvi. Potete chiamarci al +30 694 476 4654 o inviarci un messaggio su WhatsApp.",
  es: "Por supuesto 😊 Estaremos encantados de ayudarles. Pueden llamarnos al +30 694 476 4654 o enviarnos un mensaje por WhatsApp.",
  tr: "Elbette 😊 Size yardımcı olmaktan memnuniyet duyarız. Bizi +30 694 476 4654 numaralı telefondan arayabilir veya WhatsApp’tan mesaj gönderebilirsiniz.",
};

const PREFERENCE_APPLIED: Record<RoomFinderLanguage, string> = {
  el: "Το σημείωσα. Θα βάλω πρώτα τις διαθέσιμες επιλογές που ταιριάζουν περισσότερο σε αυτό που ζητάτε, χωρίς να κρύψω τις υπόλοιπες.",
  en: "Noted. I’ll place the available options that best match your preference first, without hiding the other rooms.",
  de: "Vermerkt. Ich zeige zuerst die verfügbaren Optionen, die am besten zu Ihrem Wunsch passen, ohne andere Zimmer auszublenden.",
  fr: "C’est noté. Je placerai d’abord les options disponibles qui correspondent le mieux à votre préférence, sans masquer les autres chambres.",
  it: "Annotato. Mostrerò prima le opzioni disponibili più adatte alla vostra preferenza, senza nascondere le altre camere.",
  es: "Anotado. Mostraré primero las opciones disponibles que mejor encajan con su preferencia, sin ocultar las demás habitaciones.",
  tr: "Not ettim. Diğer odaları gizlemeden, tercihinize en çok uyan müsait seçenekleri önce göstereceğim.",
};

const ROOM_INTEREST_SAVED: Record<RoomFinderLanguage, (room: number) => string> = {
  el: room => `Σημείωσα ότι σας ενδιαφέρει το Δωμάτιο ${room}. Θα ελέγξω τη live διαθεσιμότητά του μόλις έχω τις ημερομηνίες και τα άτομα της διαμονής.`,
  en: room => `I’ve noted your interest in Room ${room}. I’ll check its live availability once I have the stay dates and guest details.`,
  de: room => `Ich habe Ihr Interesse an Zimmer ${room} vermerkt. Sobald Reisedaten und Gästeangaben vollständig sind, prüfe ich die Live-Verfügbarkeit.`,
  fr: room => `J’ai noté votre intérêt pour la chambre ${room}. Je vérifierai sa disponibilité en direct dès que les dates et le nombre de personnes seront renseignés.`,
  it: room => `Ho annotato il vostro interesse per la camera ${room}. Verificherò la disponibilità live non appena avrò le date e il numero di ospiti.`,
  es: room => `He anotado su interés por la habitación ${room}. Comprobaré su disponibilidad en vivo cuando tenga las fechas y el número de huéspedes.`,
  tr: room => `${room} numaralı odayla ilgilendiğinizi not ettim. Tarihler ve konuk bilgileri tamamlandığında canlı müsaitliğini kontrol edeceğim.`,
};

// Guest capacity of each room, for explaining why a room the guest asked for
// is not in the results.
const ROOM_MAX_GUESTS = new Map(roomCatalogForLanguage("en").map(room => [room.roomNumber, room.maxGuests]));

const ROOM_WORD: Record<RoomFinderLanguage, { room: string; apartment: string }> = {
  el: { room: "Δωμάτιο", apartment: "Διαμέρισμα" },
  en: { room: "Room", apartment: "Apartment" },
  de: { room: "Zimmer", apartment: "Apartment" },
  fr: { room: "La chambre", apartment: "L’appartement" },
  it: { room: "La camera", apartment: "L’appartamento" },
  es: { room: "La habitación", apartment: "El apartamento" },
  tr: { room: "Oda", apartment: "Daire" },
};

function roomName(language: RoomFinderLanguage, room: number) {
  const words = ROOM_WORD[language];
  return `${room >= 8 ? words.apartment : words.room} ${room}`;
}

/** The name as shown on the cards, without an article. */
function catalogRoomName(language: RoomFinderLanguage, room: number) {
  return roomCatalogForLanguage(language).find(item => item.roomNumber === room)?.name ?? roomName(language, room);
}

const LOCALE: Record<RoomFinderLanguage, string> = {
  el: "el-GR", en: "en-GB", de: "de-DE", fr: "fr-FR", it: "it-IT", es: "es-ES", tr: "tr-TR",
};

function stayLabel(checkin: string, checkout: string) {
  const day = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
  return `${day(checkin)}–${day(checkout)}`;
}

function shiftIsoDate(iso: string, days: number) {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return "";
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function euros(value: number, language: RoomFinderLanguage) {
  return new Intl.NumberFormat(LOCALE[language], { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value);
}

// Single-room search for a room the guest asked for (from its page or by
// name): one clear answer about THAT room, then the other options.
const ROOM_INTEREST_AVAILABLE: Record<RoomFinderLanguage, (room: number) => string> = {
  el: room => `Καλά νέα! Το ${roomName("el", room)} είναι διαθέσιμο για τις ημερομηνίες σας. Το βλέπετε πρώτο παρακάτω, μαζί με τις άλλες διαθέσιμες επιλογές.`,
  en: room => `Good news! ${roomName("en", room)} is available for your dates. You’ll see it first below, together with the other available options.`,
  de: room => `Gute Nachrichten! ${roomName("de", room)} ist für Ihre Daten frei. Sie sehen es unten an erster Stelle, zusammen mit den anderen freien Optionen.`,
  fr: room => `Bonne nouvelle ! ${roomName("fr", room)} est disponible pour vos dates. Elle apparaît en premier ci-dessous, avec les autres options disponibles.`,
  it: room => `Buone notizie! ${roomName("it", room)} è disponibile per le vostre date. La trovate per prima qui sotto, insieme alle altre opzioni disponibili.`,
  es: room => `¡Buenas noticias! ${roomName("es", room)} está disponible para sus fechas. La verá primero abajo, junto con las demás opciones disponibles.`,
  tr: room => `İyi haber! ${roomName("tr", room)} tarihleriniz için müsait. Aşağıda ilk sırada, diğer müsait seçeneklerle birlikte görebilirsiniz.`,
};

const ROOM_INTEREST_NEARBY: Record<RoomFinderLanguage, (room: number, stay: string, alternative: string, price: string) => string> = {
  el: (room, stay, alt, price) => `Το ${roomName("el", room)} είναι κλεισμένο για ${stay}, αλλά είναι ελεύθερο για ${alt} (τιμή απευθείας κράτησης ${price}). Το βλέπετε πρώτο παρακάτω, μαζί με τα δωμάτια που είναι ελεύθερα για τις δικές σας ημερομηνίες.`,
  en: (room, stay, alt, price) => `${roomName("en", room)} is booked for ${stay}, but it’s free for ${alt} (direct price ${price}). You’ll see it first below, together with the rooms free for your own dates.`,
  de: (room, stay, alt, price) => `${roomName("de", room)} ist für ${stay} belegt, aber für ${alt} frei (Direktpreis ${price}). Sie sehen es unten an erster Stelle, zusammen mit den Zimmern, die für Ihre Daten frei sind.`,
  fr: (room, stay, alt, price) => `${roomName("fr", room)} est réservée pour ${stay}, mais libre pour ${alt} (tarif direct ${price}). Elle apparaît en premier ci-dessous, avec les chambres libres à vos dates.`,
  it: (room, stay, alt, price) => `${roomName("it", room)} è occupata per ${stay}, ma è libera per ${alt} (prezzo diretto ${price}). La trovate per prima qui sotto, insieme alle camere libere per le vostre date.`,
  es: (room, stay, alt, price) => `${roomName("es", room)} está reservada para ${stay}, pero está libre para ${alt} (precio directo ${price}). La verá primero abajo, junto con las habitaciones libres para sus fechas.`,
  tr: (room, stay, alt, price) => `${roomName("tr", room)} ${stay} için dolu, ancak ${alt} için boş (doğrudan fiyat ${price}). Aşağıda ilk sırada, kendi tarihleriniz için boş odalarla birlikte görebilirsiniz.`,
};

const ROOM_INTEREST_BOOKED: Record<RoomFinderLanguage, (room: number, stay: string) => string> = {
  el: (room, stay) => `Το ${roomName("el", room)} είναι δυστυχώς κλεισμένο για ${stay}. Για τις ημερομηνίες σας είναι ελεύθερα τα παρακάτω δωμάτια:`,
  en: (room, stay) => `Unfortunately ${roomName("en", room)} is booked for ${stay}. These rooms are free for your dates:`,
  de: (room, stay) => `Leider ist ${roomName("de", room)} für ${stay} belegt. Diese Zimmer sind für Ihre Daten frei:`,
  fr: (room, stay) => `Malheureusement, ${roomName("fr", room).toLowerCase()} est réservée pour ${stay}. Ces chambres sont libres à vos dates :`,
  it: (room, stay) => `Purtroppo ${roomName("it", room).toLowerCase()} è occupata per ${stay}. Queste camere sono libere per le vostre date:`,
  es: (room, stay) => `Lamentablemente, ${roomName("es", room).toLowerCase()} está reservada para ${stay}. Estas habitaciones están libres para sus fechas:`,
  tr: (room, stay) => `Maalesef ${roomName("tr", room)} ${stay} için dolu. Tarihleriniz için şu odalar boş:`,
};

// Room categories, matching the four category pages. A guest who opens the
// Room Finder from one of them is looking for that category first.
type RoomCategory = "economy" | "apartments" | "ground" | "first";
const CATEGORY_ROOMS: Record<RoomCategory, number[]> = {
  economy: [2, 6],
  apartments: [8, 9, 10],
  ground: [5, 7],
  first: [1, 3, 4],
};

export function roomCategoryFor(rooms: number[]): RoomCategory | null {
  if (!rooms.length) return null;
  const order: RoomCategory[] = ["economy", "apartments", "first", "ground"];
  return order.find(category => rooms.every(room => CATEGORY_ROOMS[category].includes(room))) || null;
}

// [plural phrase used in sentences, short badge on the cards]
const CATEGORY_COPY: Record<RoomFinderLanguage, Record<RoomCategory | "other", [string, string]>> = {
  el: { economy: ["οικονομικά δίκλινα", "Οικονομικό δίκλινο"], apartments: ["οικογενειακά διαμερίσματα", "Διαμέρισμα"], ground: ["ισόγεια δωμάτια", "Ισόγειο"], first: ["δωμάτια ορόφου", "Όροφος"], other: ["δωμάτια που βλέπατε", "Από τη σελίδα σας"] },
  en: { economy: ["economy double rooms", "Economy double"], apartments: ["family apartments", "Family apartment"], ground: ["ground-floor rooms", "Ground floor"], first: ["first-floor rooms", "First floor"], other: ["rooms you were viewing", "From your page"] },
  de: { economy: ["Economy-Doppelzimmer", "Economy-Doppelzimmer"], apartments: ["Familienapartments", "Familienapartment"], ground: ["Zimmer im Erdgeschoss", "Erdgeschoss"], first: ["Zimmer im ersten Stock", "Erster Stock"], other: ["Zimmer, die Sie angesehen haben", "Von Ihrer Seite"] },
  fr: { economy: ["chambres doubles économiques", "Chambre économique"], apartments: ["appartements familiaux", "Appartement familial"], ground: ["chambres en rez-de-chaussée", "Rez-de-chaussée"], first: ["chambres à l’étage", "À l’étage"], other: ["chambres que vous consultiez", "De votre page"] },
  it: { economy: ["camere doppie economy", "Camera economy"], apartments: ["appartamenti familiari", "Appartamento familiare"], ground: ["camere al piano terra", "Piano terra"], first: ["camere al primo piano", "Primo piano"], other: ["camere che stavate guardando", "Dalla vostra pagina"] },
  es: { economy: ["habitaciones dobles económicas", "Habitación económica"], apartments: ["apartamentos familiares", "Apartamento familiar"], ground: ["habitaciones en planta baja", "Planta baja"], first: ["habitaciones en la primera planta", "Primera planta"], other: ["habitaciones que estaba viendo", "De su página"] },
  tr: { economy: ["ekonomik çift kişilik odalar", "Ekonomik oda"], apartments: ["aile daireleri", "Aile dairesi"], ground: ["zemin kat odaları", "Zemin kat"], first: ["birinci kat odaları", "Birinci kat"], other: ["baktığınız odalar", "Sayfanızdan"] },
};

function categoryPhrase(language: RoomFinderLanguage, rooms: number[]) {
  return CATEGORY_COPY[language][roomCategoryFor(rooms) || "other"][0];
}

function categoryBadge(language: RoomFinderLanguage, rooms: number[]) {
  return CATEGORY_COPY[language][roomCategoryFor(rooms) || "other"][1];
}

function roomList(language: RoomFinderLanguage, rooms: number[]) {
  return rooms.map(room => roomName(language, room)).join(", ");
}

const CATEGORY_FROM_LINK: Record<RoomFinderLanguage, (category: string, rooms: string) => string> = {
  el: (c, r) => `Βλέπω ότι ψάχνετε ${c} (${r}). Πείτε μου πότε θέλετε να έρθετε και για πόσα άτομα, και θα σας δείξω ποια είναι διαθέσιμα, μαζί με τις εναλλακτικές.`,
  en: (c, r) => `I see you’re looking for ${c} (${r}). Tell me your dates and how many guests, and I’ll show you which are available, along with the alternatives.`,
  de: (c, r) => `Sie suchen ${c} (${r}). Nennen Sie mir Ihre Reisedaten und die Anzahl der Gäste, dann zeige ich Ihnen, welche frei sind – und die Alternativen.`,
  fr: (c, r) => `Vous cherchez des ${c} (${r}). Indiquez-moi vos dates et le nombre de personnes, et je vous montre lesquelles sont disponibles, ainsi que les alternatives.`,
  it: (c, r) => `Vedo che cercate ${c} (${r}). Indicatemi le date e il numero di ospiti e vi mostro quali sono disponibili, insieme alle alternative.`,
  es: (c, r) => `Veo que busca ${c} (${r}). Dígame sus fechas y cuántas personas, y le muestro cuáles están disponibles, junto con las alternativas.`,
  tr: (c, r) => `${c} aradığınızı görüyorum (${r}). Tarihlerinizi ve kişi sayısını yazın, hangilerinin müsait olduğunu ve alternatifleri göstereyim.`,
};

const CATEGORY_AVAILABLE: Record<RoomFinderLanguage, (category: string, rooms: string, count: number) => string> = {
  el: (c, r, n) => `Καλά νέα! Από τα ${c} ${n === 1 ? "είναι διαθέσιμο" : "είναι διαθέσιμα"} για τις ημερομηνίες σας: ${r}. ${n === 1 ? "Το βλέπετε" : "Τα βλέπετε"} πρώτα παρακάτω, μαζί με τις άλλες διαθέσιμες επιλογές.`,
  en: (c, r) => `Good news! Of the ${c}, available for your dates: ${r}. You’ll see them first below, together with the other available options.`,
  de: (c, r) => `Gute Nachrichten! Von den ${c} ist für Ihre Daten frei: ${r}. Sie sehen sie unten zuerst, zusammen mit den anderen freien Optionen.`,
  fr: (c, r) => `Bonne nouvelle ! Parmi les ${c}, disponible(s) à vos dates : ${r}. Vous les voyez en premier ci-dessous, avec les autres options disponibles.`,
  it: (c, r) => `Buone notizie! Tra le ${c}, disponibili per le vostre date: ${r}. Le trovate per prime qui sotto, insieme alle altre opzioni.`,
  es: (c, r) => `¡Buenas noticias! De las ${c}, disponibles para sus fechas: ${r}. Las verá primero abajo, junto con las demás opciones.`,
  tr: (c, r) => `İyi haber! ${c} arasından tarihleriniz için müsait olanlar: ${r}. Aşağıda ilk sırada, diğer seçeneklerle birlikte görebilirsiniz.`,
};

const CATEGORY_TOO_SMALL: Record<RoomFinderLanguage, (category: string, maxGuests: number, guests: number) => string> = {
  el: (c, max, guests) => `Τα ${c} φιλοξενούν έως ${max} ${max === 1 ? "άτομο" : "άτομα"}, οπότε για ${guests} άτομα σας προτείνω τα παρακάτω διαθέσιμα δωμάτια:`,
  en: (c, max, guests) => `The ${c} sleep up to ${max}, so for ${guests} guests here are the rooms available for your dates:`,
  de: (c, max, guests) => `Die ${c} bieten Platz für bis zu ${max} Personen. Für ${guests} Personen sind diese Zimmer für Ihre Daten frei:`,
  fr: (c, max, guests) => `Les ${c} accueillent jusqu’à ${max} personnes. Pour ${guests} personnes, voici les chambres disponibles à vos dates :`,
  it: (c, max, guests) => `Le ${c} ospitano fino a ${max} persone. Per ${guests} persone, ecco le camere disponibili per le vostre date:`,
  es: (c, max, guests) => `Las ${c} admiten hasta ${max} personas. Para ${guests} personas, estas son las habitaciones disponibles para sus fechas:`,
  tr: (c, max, guests) => `${c} en fazla ${max} kişiliktir. ${guests} kişi için tarihlerinizde müsait odalar şunlar:`,
};

// The room the guest asked for cannot host the whole party.
const ROOM_INTEREST_TOO_SMALL: Record<RoomFinderLanguage, (room: number, maxGuests: number, guests: number) => string> = {
  el: (room, max, guests) => `Το ${roomName("el", room)} φιλοξενεί έως ${max} ${max === 1 ? "άτομο" : "άτομα"}, οπότε δεν χωράει ${guests} άτομα. Σας προτείνω τα παρακάτω διαθέσιμα δωμάτια για τις ημερομηνίες σας.`,
  en: (room, max, guests) => `${roomName("en", room)} sleeps up to ${max}, so it can’t host ${guests} guests. Here are the rooms available for your dates.`,
  de: (room, max, guests) => `${roomName("de", room)} bietet Platz für bis zu ${max} Personen, also nicht für ${guests}. Hier sind die freien Zimmer für Ihre Daten.`,
  fr: (room, max, guests) => `${roomName("fr", room)} accueille jusqu’à ${max} personnes, elle ne convient donc pas pour ${guests}. Voici les chambres disponibles pour vos dates.`,
  it: (room, max, guests) => `${roomName("it", room)} ospita fino a ${max} persone, quindi non è adatta a ${guests}. Ecco le camere disponibili per le vostre date.`,
  es: (room, max, guests) => `${roomName("es", room)} admite hasta ${max} personas, así que no sirve para ${guests}. Estas son las habitaciones disponibles para sus fechas.`,
  tr: (room, max, guests) => `${roomName("tr", room)} en fazla ${max} kişiliktir, ${guests} kişi için uygun değil. Tarihleriniz için müsait odalar aşağıda.`,
};

// Actions offered under results, "no availability" and the summary, so the
// guest can keep searching instead of hitting a dead end.
const RESULT_ACTIONS: Record<RoomFinderLanguage, { dates: string; guests: string; datesShort: string; guestsShort: string; restart: string; hint: string }> = {
  el: { dates: "Αλλαγή ημερομηνιών", guests: "Αλλαγή ατόμων", datesShort: "Ημερομηνίες", guestsShort: "Άτομα", restart: "Νέα αναζήτηση", hint: "Θέλετε κάτι διαφορετικό; Μπορείτε και να μου γράψετε την αλλαγή, π.χ. άλλη ημερομηνία αναχώρησης ή άλλο αριθμό ατόμων." },
  en: { dates: "Change dates", guests: "Change guests", datesShort: "Dates", guestsShort: "Guests", restart: "New search", hint: "Want something different? You can also type the change, e.g. a different check-out date or number of guests." },
  de: { dates: "Daten ändern", guests: "Gäste ändern", datesShort: "Daten", guestsShort: "Gäste", restart: "Neue Suche", hint: "Möchten Sie etwas ändern? Sie können es auch einfach schreiben, z. B. ein anderes Abreisedatum oder eine andere Personenzahl." },
  fr: { dates: "Changer les dates", guests: "Changer le nombre", datesShort: "Dates", guestsShort: "Personnes", restart: "Nouvelle recherche", hint: "Vous souhaitez autre chose ? Vous pouvez aussi écrire le changement, par ex. une autre date de départ ou un autre nombre de personnes." },
  it: { dates: "Cambia date", guests: "Cambia ospiti", datesShort: "Date", guestsShort: "Ospiti", restart: "Nuova ricerca", hint: "Volete qualcosa di diverso? Potete anche scrivere la modifica, ad es. un’altra data di partenza o un altro numero di persone." },
  es: { dates: "Cambiar fechas", guests: "Cambiar personas", datesShort: "Fechas", guestsShort: "Personas", restart: "Nueva búsqueda", hint: "¿Desea otra cosa? También puede escribir el cambio, p. ej. otra fecha de salida u otro número de personas." },
  tr: { dates: "Tarihleri değiştir", guests: "Kişi sayısını değiştir", datesShort: "Tarihler", guestsShort: "Kişiler", restart: "Yeni arama", hint: "Farklı bir şey mi istiyorsunuz? Değişikliği yazabilirsiniz de, ör. farklı bir çıkış tarihi veya kişi sayısı." },
};

// Guest question when the booking is one room: "how many guests", without
// numbering the room ("room 1" read like Room 1 to guests who came for Room 5).
const GUESTS_SINGLE_ROOM: Record<RoomFinderLanguage, string> = {
  el: "Για πόσα άτομα;",
  en: "How many guests?",
  de: "Für wie viele Personen?",
  fr: "Pour combien de personnes ?",
  it: "Per quante persone?",
  es: "¿Para cuántas personas?",
  tr: "Kaç kişi için?",
};


// First message when the guest arrives from a room's "Check availability"
// button: the room is remembered and checked first once dates are known.
const ROOM_FROM_LINK: Record<RoomFinderLanguage, (room: number) => string> = {
  el: room => `Βλέπω ότι σας ενδιαφέρει το ${roomName("el", room)}. Πείτε μου πότε θέλετε να έρθετε και για πόσα άτομα, και θα σας δείξω αμέσως αν είναι διαθέσιμο και σε ποια τιμή.`,
  en: room => `I see you’re interested in ${roomName("en", room)}. Tell me your dates and how many guests, and I’ll show you straight away whether it’s available and at what price.`,
  de: room => `Sie interessieren sich für ${roomName("de", room)}. Nennen Sie mir Ihre Reisedaten und die Anzahl der Gäste, dann zeige ich Ihnen sofort Verfügbarkeit und Preis.`,
  fr: room => `Vous vous intéressez à ${roomName("fr", room).toLowerCase()}. Indiquez-moi vos dates et le nombre de personnes, et je vous montre tout de suite sa disponibilité et son prix.`,
  it: room => `Vedo che vi interessa ${roomName("it", room).toLowerCase()}. Indicatemi le date e il numero di ospiti e vi mostro subito disponibilità e prezzo.`,
  es: room => `Veo que le interesa ${roomName("es", room).toLowerCase()}. Dígame sus fechas y cuántas personas, y le muestro enseguida si está disponible y a qué precio.`,
  tr: room => `${roomName("tr", room)} ile ilgilendiğinizi görüyorum. Tarihlerinizi ve kişi sayısını yazın, müsaitliğini ve fiyatını hemen göstereyim.`,
};

const ROOM_INTEREST_UNAVAILABLE: Record<RoomFinderLanguage, (room: number) => string> = {
  el: room => `Το Δωμάτιο ${room} δεν εμφανίζεται διαθέσιμο στα live αποτελέσματα για αυτά τα στοιχεία. Σας δείχνω τις διαθέσιμες εναλλακτικές χωρίς να αλλάξω την αναζήτησή σας.`,
  en: room => `Room ${room} is not shown as available in the live results for these details. I’m showing the available alternatives without changing your search.`,
  de: room => `Zimmer ${room} wird für diese Angaben in den Live-Ergebnissen nicht als verfügbar angezeigt. Ich zeige Ihnen die verfügbaren Alternativen, ohne Ihre Suche zu ändern.`,
  fr: room => `La chambre ${room} n’apparaît pas disponible dans les résultats en direct pour ces critères. Je vous montre les alternatives disponibles sans modifier votre recherche.`,
  it: room => `La camera ${room} non risulta disponibile nei risultati live per questi dati. Vi mostro le alternative disponibili senza modificare la ricerca.`,
  es: room => `La habitación ${room} no aparece disponible en los resultados en vivo para estos datos. Les muestro las alternativas disponibles sin modificar la búsqueda.`,
  tr: room => `${room} numaralı oda bu bilgiler için canlı sonuçlarda müsait görünmüyor. Aramanızı değiştirmeden müsait alternatifleri gösteriyorum.`,
};

const SALES_RECOVERY: Record<RoomFinderLanguage, string> = {
  el: "Δεν βρήκα ακριβώς την κατανομή δωματίων που ζητήσατε για όλη τη διαμονή. Πριν σας στείλω στη reception, έλεγξα ξανά τη live διαθεσιμότητα και βρήκα τις παρακάτω λύσεις για τις ίδιες ημερομηνίες, με όσο το δυνατόν λιγότερες αλλαγές.",
  en: "I could not match the exact room allocation for the whole stay. Before sending you to reception, I checked live availability again and found these options for the same dates, with as little room changing as possible.",
  de: "Die gewünschte Zimmeraufteilung ist nicht für den gesamten Aufenthalt verfügbar. Bevor ich Sie an die Rezeption verweise, habe ich die Live-Verfügbarkeit erneut geprüft und diese Lösungen für dieselben Daten mit möglichst wenigen Zimmerwechseln gefunden.",
  fr: "La répartition exacte des chambres n’est pas disponible pour tout le séjour. Avant de vous orienter vers la réception, j’ai revérifié les disponibilités en direct et trouvé ces solutions aux mêmes dates, avec le moins de changements possible.",
  it: "La distribuzione esatta delle camere non è disponibile per tutto il soggiorno. Prima di indirizzarvi alla reception, ho ricontrollato la disponibilità live e trovato queste soluzioni per le stesse date, con il minor numero possibile di cambi.",
  es: "La distribución exacta de habitaciones no está disponible durante toda la estancia. Antes de enviarles a recepción, he vuelto a comprobar la disponibilidad en vivo y encontré estas soluciones para las mismas fechas, con el menor número posible de cambios.",
  tr: "İstediğiniz oda dağılımı tüm konaklama boyunca müsait değil. Sizi resepsiyona yönlendirmeden önce canlı müsaitliği tekrar kontrol ettim ve aynı tarihler için mümkün olan en az oda değişikliğiyle bu çözümleri buldum.",
};

class InterpreterError extends Error {
  constructor(readonly code: string) {
    super(code);
    this.name = "InterpreterError";
  }
}

type InterpretResult = {
  command: RoomFinderCommand;
  degraded: boolean;
  cause: string;
};

// Shown as the guest's own message when they tap "try again" after a failed
// live-availability check.
const RETRY_SEARCH_LABEL: Record<RoomFinderLanguage, string> = {
  el: "Δοκιμάστε ξανά",
  en: "Try again",
  de: "Erneut versuchen",
  fr: "Réessayer",
  it: "Riprova",
  es: "Intentar de nuevo",
  tr: "Tekrar dene",
};

// Short replies that mean "try the same search again" after a failed live
// check. Recognized without the AI, so a retry works even when it is down.
// Short typed answers to the "one more night" offer.
const EXTENSION_YES = /^(?:ναι|ναί|ok|οκ|εντάξει|ενταξει|σίγουρα|σιγουρα|yes|yeah|sure|ja|oui|sì|si|sí|evet|tamam)(?:[\s,!.]+[^\d]{0,24})?$/iu;
const EXTENSION_NO = /^(?:όχι|οχι|no|nope|nein|non|hayır|hayir)(?:[\s,!.]+[^\d]{0,24})?$/iu;
const STAY_EXTENSION_LOOKUP_TIMEOUT_MS = 6_000;

const RETRY_WORDS = /^(?:ok(?:ay)?|ναι|οκ|εντάξει|ενταξει|ξανά|ξανα|(?:δοκίμασε|δοκιμασε|δοκιμάστε|δοκιμαστε|ψάξε|ψαξε|ψάξτε|ψαξτε)(?:\s+(?:ξανά|ξανα|πάλι|παλι))?|πάλι|παλι|(?:please\s+)?(?:try|search|check)(?:\s+it)?\s+again(?:\s+please)?|retry|again|yes|nochmal|noch\s*mal|erneut(?:\s+versuchen)?|ja|réessayer|reessayer|encore|oui|riprova|ancora|sì|si|de\s+nuevo|otra\s+vez|intentar\s+de\s+nuevo|tekrar(?:\s+dene)?|evet|tamam)[\s.!?]*$/iu;

// One quiet automatic retry covers short inventory refreshes and network
// blips before the guest ever sees a failure. Timeouts are not retried: the
// guest has already waited the full server limit.
const AVAILABILITY_AUTO_RETRY_DELAY_MS = 4_000;

function isRetryableAvailabilityFailure(error: unknown) {
  if (error instanceof Error && error.name === "AbortError") return false;
  if (error instanceof AvailabilityError) {
    return !["RATE_LIMITED", "INVALID_STAY", "OUTSIDE_INVENTORY_WINDOW"].includes(error.code);
  }
  return true;
}

class AvailabilityError extends Error {
  constructor(readonly code: string) {
    super(code);
    this.name = "AvailabilityError";
  }
}

function staffOfferContent(
  content: string,
  offerGroups: Array<{
    groupNumber: number;
    guests: number;
    offers: RoomOffer[];
  }>,
  searchDraft: BookingDraft,
) {
  const snapshot: RoomFinderOfferSnapshot = {
    version: 1,
    groups: offerGroups.map(group => ({
      groupNumber: group.groupNumber,
      guests: group.guests,
      offers: group.offers.map(offer => ({
        roomNumber: Number(offer.roomNumber),
        name: String(offer.name || `Room ${offer.roomNumber}`).slice(0, 160),
        checkin: offer.alternativeCheckin || searchDraft.checkin,
        checkout: offer.alternativeCheckout || searchDraft.checkout,
        originalTotal: Number(offer.originalTotal || 0),
        directTotal: Number(offer.directTotal || 0),
        saving: Number(offer.saving || 0),
        recoverySummary: offer.recoverySummary?.slice(0, 500) || undefined,
      })),
    })),
  };

  return encodeRoomFinderOfferSnapshot(content, snapshot);
}

function sortOffersForPreferences(
  roomOffers: RoomOffer[],
  preferences: RoomFinderPreference[],
  preferredRoomNumber: number | null,
  focusRooms: number[] = [],
  focusBadge?: string,
) {
  const inFocus = (offer: RoomOffer) => focusRooms.includes(Number(offer.roomNumber)) && !offer.recoveryType ? 1 : 0;
  const sorted = [...roomOffers].sort((left, right) => {
    const interestDifference = roomInterestPriority(Number(right.roomNumber), preferredRoomNumber)
      - roomInterestPriority(Number(left.roomNumber), preferredRoomNumber)
      || inFocus(right) - inFocus(left);
    const preferenceDifference = roomPreferenceScore(Number(right.roomNumber), preferences)
      - roomPreferenceScore(Number(left.roomNumber), preferences);
    return interestDifference || preferenceDifference || left.directTotal - right.directTotal || rank(left) - rank(right);
  });
  const bestScore = sorted.length ? roomPreferenceScore(Number(sorted[0].roomNumber), preferences) : 0;
  return sorted.map((offer, index) => {
    const requested = roomInterestPriority(Number(offer.roomNumber), preferredRoomNumber) > 0 && !offer.recoveryType;
    return {
      ...offer,
      // Every card of the room the guest asked for (also on nearby dates).
      requested,
      categoryBadge: !requested && focusBadge && inFocus(offer) ? focusBadge : undefined,
      recommended: !requested && !inFocus(offer) && index === 0 && preferences.length > 0 && bestScore > 0,
    };
  });
}

export type RoomFinderConversationState = {
  flow: BookingFlowState;
  messages: ChatItem[];
  offers: RoomOffer[][];
  activeGroup: number;
  choices: RoomChoice[];
  preferences: RoomFinderPreference[];
  arrivalTime: string;
  children: ChildrenInfo | null;
  pendingYearFix: { checkin: string; checkout: string } | null;
  preferredRoomNumber: number | null;
  breakfast: boolean;
  failedSearch: { draft: BookingDraft; roomInterest: number | null } | null;
  unavailableSearch: BookingDraft | null;
  focusRooms: number[];
  stayExtension: StayExtensionSuggestion | null;
  heldResults: { content: string; staffContent: string; nights: number } | null;
  stayPlan: StayPlan | null;
  nearbyStay: MissingNights | null;
  followUpStage?: FollowUpStage;
};

/** What to offer when the guest cannot use the nearby dates that are on screen. */
// The ways to keep a stay that no single room covers, and the question the chat
// is waiting on (null once its answer is in).
type StayPlan = {
  draft: BookingDraft;
  split: RoomOffer[];
  missing: MissingNights | null;
  question: StayQuestion | null;
  /** The booked room type the guest asked for, and its rooms on nearby dates. */
  requestedType?: { name: string; nearby: RoomOffer[] };
};

export function useRoomFinder(language: RoomFinderLanguage) {
  const copy = ROOM_FINDER_COPY[language];
  const tone = ROOM_FINDER_TONE[language];
  const [flow, dispatchFlow] = useReducer(bookingFlowReducer, undefined, createInitialBookingFlowState);
  const [messages, setMessages] = useState<ChatItem[]>([
    { id: rid(), role: "assistant", content: copy.welcome },
  ]);
  const [input, setInput] = useState("");
  const [offers, setOffers] = useState<RoomOffer[][]>([]);
  const [activeGroup, setActiveGroup] = useState(0);
  const [choices, setChoices] = useState<RoomChoice[]>([]);
  const [preferences, setPreferences] = useState<RoomFinderPreference[]>([]);
  // Ref 12: the arrival time the guest mentioned ("HH:MM"), sent to reception.
  const [arrivalTime, setArrivalTime] = useState("");
  // Ref 14: children and their ages, sent to reception.
  const [children, setChildren] = useState<ChildrenInfo | null>(null);
  // Ref 15: a past date offered one year later, applied when the guest says yes.
  const [pendingYearFix, setPendingYearFix] = useState<{ checkin: string; checkout: string } | null>(null);
  // The four room types shown when the guest has no dates yet (homepage cards).
  const [roomTypes, setRoomTypes] = useState<{ language: RoomFinderLanguage; cards: RoomTypeCard[] } | null>(null);
  const [preferredRoomNumber, setPreferredRoomNumber] = useState<number | null>(null);
  const [breakfast, setBreakfast] = useState(false);
  const [typing, setTyping] = useState(false);
  const [reactionPending, setReactionPending] = useState(false);
  const [selectingOfferKey, setSelectingOfferKey] = useState<string | null>(null);
  // The last search that failed because live availability could not be
  // confirmed, so the guest can retry it without re-entering anything.
  const [failedSearch, setFailedSearch] = useState<{ draft: BookingDraft; roomInterest: number | null } | null>(null);
  // The last search that found no rooms, for the "notify me if these dates
  // open up" card.
  const [unavailableSearch, setUnavailableSearch] = useState<BookingDraft | null>(null);
  // Rooms of the category page the guest came from (?rooms=1,3,4).
  const [focusRooms, setFocusRooms] = useState<number[]>([]);
  const turnLocked = useRef(false);
  const languageRef = useRef(language);
  const announcedLongStayKey = useRef<string | null>(null);
  // Home-country holidays already mentioned in this conversation.
  const mentionedHolidays = useRef<Set<string>>(new Set());
  // Visitor country from IP geolocation, looked up once and only when needed.
  const visitorCountry = useRef<Promise<string | null> | null>(null);
  // Bumped on every new search or reset, so a late "add a night" suggestion
  // from an older search is dropped.
  const searchSeq = useRef(0);
  const [stayExtension, setStayExtension] = useState<StayExtensionSuggestion | null>(null);
  // Results held back while the guest answers the "one more night" offer.
  const [heldResults, setHeldResults] = useState<{ content: string; staffContent: string; nights: number } | null>(null);
  // Nearby dates are on screen: what follows if the guest's dates are fixed.
  const [stayPlan, setStayPlan] = useState<StayPlan | null>(null);
  // Reception is asked to find nearby accommodation for these nights.
  const [nearbyStay, setNearbyStay] = useState<MissingNights | null>(null);
  const [followUpStage, setFollowUpStage] = useState<FollowUpStage>("proceed");
  const declinedExtensionKey = useRef<string | null>(null);
  // Internal note attached to the next assistant message in the staff inbox
  // only (never shown to the guest), e.g. why a turn used the fallback.
  const pendingStaffNote = useRef<string | null>(null);

  // Ref 19: everything needed to show the same conversation after a reload.
  const conversationState: RoomFinderConversationState = {
    flow,
    messages,
    offers,
    activeGroup,
    choices,
    preferences,
    arrivalTime,
    children,
    pendingYearFix,
    preferredRoomNumber,
    breakfast,
    failedSearch,
    unavailableSearch,
    focusRooms,
    stayExtension,
    heldResults,
    stayPlan,
    nearbyStay,
    followUpStage,
  };

  useEffect(() => {
    // Saved between turns only; a conversation the guest has not written in
    // yet is not worth keeping.
    if (typing || !messages.some(message => message.role === "user")) return;
    saveRoomFinderSnapshot({ language, sessionId: getRoomFinderSessionId(), state: conversationState });
  }, [flow, messages, offers, activeGroup, choices, preferences, arrivalTime, children, pendingYearFix,
    preferredRoomNumber, breakfast, failedSearch, unavailableSearch, focusRooms, stayExtension, heldResults,
    stayPlan, nearbyStay, followUpStage, typing, language]);

  function applyConversationState(state: RoomFinderConversationState) {
    turnLocked.current = false;
    languageRef.current = language;
    dispatchFlow({ type: "commit_turn", state: state.flow });
    setMessages(state.messages);
    setOffers(state.offers || []);
    setActiveGroup(state.activeGroup || 0);
    setChoices(state.choices || []);
    setPreferences(state.preferences || []);
    setArrivalTime(state.arrivalTime || "");
    setChildren(state.children || null);
    setPendingYearFix(state.pendingYearFix || null);
    setPreferredRoomNumber(state.preferredRoomNumber ?? null);
    setBreakfast(Boolean(state.breakfast));
    setFailedSearch(state.failedSearch || null);
    setUnavailableSearch(state.unavailableSearch || null);
    setFocusRooms(state.focusRooms || []);
    setStayExtension(state.stayExtension || null);
    setHeldResults(state.heldResults || null);
    setStayPlan(state.stayPlan || null);
    setNearbyStay(state.nearbyStay || null);
    setFollowUpStage(state.followUpStage || "proceed");
    setSelectingOfferKey(null);
    setTyping(false);
  }

  /** Brings back the conversation saved in this tab (same language only). */
  function restoreSaved() {
    const saved = loadRoomFinderSnapshot<RoomFinderConversationState>();
    const state = saved?.state;
    if (!saved || saved.language !== language || !Array.isArray(state?.messages) || !state?.flow?.draft) return false;
    if (!state.messages.some(message => message.role === "user")) return false;
    restoreRoomFinderTracking(saved.sessionId, state.messages);
    applyConversationState(state);
    return true;
  }

  /** The conversation as it is now, for "Undo" after a new search (ref 20). */
  function takeSnapshot(): RoomFinderConversationState | null {
    return messages.some(message => message.role === "user") ? conversationState : null;
  }

  function restoreSnapshot(state: RoomFinderConversationState) {
    applyConversationState(state);
  }

  /** "New search": the saved conversation is forgotten too. */
  function forgetSaved() {
    clearRoomFinderSnapshot();
  }

  const { step, draft } = flow;
  const {
    stayDestination,
    destinationKind,
    checkin,
    checkout,
    roomCount,
    totalGuests,
    groups,
  } = draft;
  const guestTotal = totalGuests || groups.reduce((sum, guests) => sum + guests, 0);
  const nights = checkin && checkout ? Math.max(0, nightsBetween(checkin, checkout)) : 0;
  const canGoBack = step !== "destination" && step !== "checkin" && step !== "searching" && step !== "unavailable";
  const selectedKeys = useMemo(
    () => new Set(choices.map(choice => roomOfferKey(choice.offer))),
    [choices],
  );
  const capacityEligibleOffers = useMemo(
    () => offers.map((groupOffers, groupIndex) => {
      const guests = groups[groupIndex] || 0;
      return groupOffers.filter(offer => !offer.maxGuests || offer.maxGuests >= guests);
    }),
    [offers, groups],
  );
  const visibleOffers = useMemo(() => {
    const feasible = feasibleOffersForGroup(capacityEligibleOffers, activeGroup, selectedKeys);
    return sortOffersForPreferences(feasible, preferences, preferredRoomNumber, focusRooms, categoryBadge(language, focusRooms));
  }, [capacityEligibleOffers, activeGroup, selectedKeys, preferences, preferredRoomNumber, focusRooms, language]);

  const extensionPending = Boolean(heldResults && stayExtension);
  const stayQuestion = stayPlan?.question && step === (stayPlan.question === "nearby" ? "unavailable" : "selecting")
    ? stayPlan.question
    : null;

  // Real options are on screen (or one is chosen), so price and time can be discussed.
  const optionsSeen = !extensionPending && !stayQuestion
    && ["selecting", "breakfast", "complete"].includes(step)
    && (choices.length > 0 || visibleOffers.length > 0);
  const followUpOpen = optionsSeen && step === "selecting";

  // Layout effect: runs before the chat messages' tracking effects of the same
  // render, so a message is stored together with the facts it produced.
  useLayoutEffect(() => {
    setRoomFinderTrackingFacts({
      step,
      checkin,
      checkout,
      roomCount: roomCount || null,
      guestTotal: guestTotal || null,
      groups: groups.filter(guests => guests > 0),
      selectedRooms: choices.map(choice => ({
        group: choice.group,
        guests: choice.guests,
        roomNumber: choice.offer.roomNumber || choice.offer.roomId,
        name: String(choice.offer.name || "").slice(0, 160),
        directTotal: Number(choice.offer.directTotal || 0),
      })),
      breakfast,
    });
  }, [step, checkin, checkout, roomCount, guestTotal, groups, choices, breakfast]);

  const add = (
    role: ChatItem["role"],
    content: string,
    kind: MessageKind = "normal",
    staffContent?: string,
  ) => {
    let trackedContent = staffContent;
    if (role === "assistant" && pendingStaffNote.current) {
      const base = staffContent || content;
      const note = `\n\n[staff] ${pendingStaffNote.current}`;
      // Keep an encoded offer snapshot (if any) at the very end so it still parses.
      const markerIndex = base.indexOf(ROOM_FINDER_OFFER_SNAPSHOT_MARKER);
      trackedContent = markerIndex >= 0
        ? `${base.slice(0, markerIndex)}${note}${base.slice(markerIndex)}`
        : `${base}${note}`;
      pendingStaffNote.current = null;
    }
    const promptType = role === "assistant" && kind === "normal" ? repeatablePromptType(content) : null;
    setMessages(current => {
      // Ref 6: never ask the same question twice in a row.
      const rephrased = promptType ? avoidRepeatedQuestion(current, content, promptType, language) : null;
      if (!rephrased) return [...current, { id: rid(), role, content, kind, staffContent: trackedContent }];
      return [...current, {
        id: rid(),
        role,
        content: rephrased.content,
        kind: rephrased.withContact ? "contact" : kind,
        staffContent: trackedContent,
        ...rephrased.info,
      }];
    });
  };

  // The booking questions (and the "nothing changed" reply) the repeat guard
  // may rephrase. Answers, results and offers are never touched.
  function repeatablePromptType(content: string): PromptType | null {
    const text = content.trim();
    if (text === tone.invalidDate.trim()) return "checkin";
    if (text === tone.checkout.trim()) return "checkout";
    if (text === tone.rooms.trim() || text.endsWith(tone.rooms.trim())) return "rooms";
    if (text === GUESTS_SINGLE_ROOM[language].trim()) return "guests";
    for (let room = 1; room <= 3; room += 1) {
      if (text === tone.guests(room).trim()) return "guests";
    }
    if (text === NO_BOOKING_CHANGE[language].trim()) return "other";
    return null;
  }

  const rewindConversation = (...promptContents: string[]) =>
    setMessages(current => rewindToAssistantPrompt(current, promptContents));

  // Back to a question that was never shown on its own (e.g. both dates were
  // typed at once, so there was no check-out question): ask it now, so the
  // chat never shows "How many rooms?" while the calendar asks for check-out.
  const rewindOrAsk = (prompt: string, ...alsoMatch: string[]) =>
    setMessages(current => {
      const rewound = rewindToAssistantPrompt(current, [prompt, ...alsoMatch]);
      return rewound !== current ? rewound : [...current, { id: rid(), role: "assistant", content: prompt }];
    });

  function clearSearchSelectionState() {
    searchSeq.current += 1;
    setStayExtension(null);
    setHeldResults(null);
    setStayPlan(null);
    setNearbyStay(null);
    setFollowUpStage("proceed");
    setOffers([]);
    setActiveGroup(0);
    setChoices([]);
    setBreakfast(false);
    setSelectingOfferKey(null);
  }

  async function beginUserTurn(
    content: string,
    kind: MessageKind = "normal",
    reaction: Reaction = "👍",
    pace: TurnPace = "normal",
    // Only dates, rooms and breakfast get a like/heart: one on every message
    // looks automatic.
    reacts: boolean = kind === "date" || kind === "room",
  ) {
    if (turnLocked.current) return false;
    turnLocked.current = true;
    setTyping(true);
    setReactionPending(reacts);
    const timing = TURN_TIMING[pace];
    const id = rid();
    setMessages(current => [...current, { id, role: "user", content, kind }]);
    if (reacts) {
      // Like a person: first the reaction, then "typing…", then the reply.
      await wait(REACTION_TIMING.min + Math.random() * REACTION_TIMING.spread);
      setMessages(current => current.map(message => (
        message.id === id ? { ...message, reaction } : message
      )));
      await wait(REACTION_TIMING.beforeDots);
      setReactionPending(false);
      await wait(REACTION_TIMING.dots);
    } else {
      await wait(timing.reaction + timing.after);
    }
    return true;
  }

  const endUserTurn = () => {
    turnLocked.current = false;
    setTyping(false);
    setReactionPending(false);
  };

  function lookupVisitorCountry() {
    if (!visitorCountry.current) {
      visitorCountry.current = (async () => {
        // Optional notice: never hold up the conversation for long.
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 3_000);
        try {
          const response = await fetch("/api/ai-room-finder/visitor-country/", { cache: "no-store", signal: controller.signal });
          const payload = await response.json().catch(() => null);
          return typeof payload?.country === "string" ? payload.country : null;
        } catch {
          return null;
        } finally {
          window.clearTimeout(timeout);
        }
      })();
    }
    return visitorCountry.current;
  }

  // A guest whose dates fall on a Turkish public holiday (e.g. Kurban
  // Bayramı) hears about it once, before the results: always in Turkish,
  // and in English when the visitor connects from Türkiye.
  async function maybeAnnounceHomeHoliday(nextDraft: BookingDraft) {
    if (!nextDraft.checkin || !nextDraft.checkout) return false;
    const country = homeHolidayNeedsCountry(language, nextDraft.checkin, nextDraft.checkout, mentionedHolidays.current)
      ? await lookupVisitorCountry()
      : null;
    const notice = homeHolidayMessage(language, nextDraft.checkin, nextDraft.checkout, mentionedHolidays.current, country);
    if (!notice) return false;
    notice.holidayIds.forEach(id => mentionedHolidays.current.add(id));
    add("assistant", notice.message);
    return true;
  }

  // Stay notices shown once the dates are known: home-country holiday, then
  // the long-stay discount. Returns true when anything was said.
  async function maybeAnnounceLongStay(nextDraft: BookingDraft) {
    if (!nextDraft.checkin || !nextDraft.checkout) return false;
    const holidayAnnounced = await maybeAnnounceHomeHoliday(nextDraft);

    const key = `${nextDraft.checkin}:${nextDraft.checkout}`;
    if (announcedLongStayKey.current === key) return holidayAnnounced;

    try {
      const info = await fetchLongStayDiscount(nextDraft.checkin, nextDraft.checkout);
      if (!info) return holidayAnnounced;

      announcedLongStayKey.current = key;
      if (!info.eligible) return holidayAnnounced;

      if (holidayAnnounced) await wait(220);
      add("assistant", longStayDiscountMessage(language, info));
      return true;
    } catch (error) {
      console.error("Room Finder long-stay notice failed", error);
      return holidayAnnounced;
    }
  }

  function reset() {
    // A language change before the guest has written anything starts a fresh
    // conversation in the new language (welcome included); later changes keep
    // the conversation and only relocalize the live offers.
    const guestHasWritten = messages.some(message => message.role === "user");
    if (languageRef.current !== language && guestHasWritten) {
      languageRef.current = language;
      setOffers(current => current.map(group => group.map(offer => localizeRoomOffer(offer, language)) as RoomOffer[]));
      setChoices(current => current.map(choice => ({
        ...choice,
        offer: localizeRoomOffer(choice.offer, language) as RoomOffer,
      })));
      setTyping(false);
      return;
    }

    languageRef.current = language;
    turnLocked.current = false;
    announcedLongStayKey.current = null;
    mentionedHolidays.current = new Set();
    dispatchFlow({ type: "reset" });
    setMessages([{ id: rid(), role: "assistant", content: copy.welcome }]);
    setInput("");
    setPreferences([]);
    setArrivalTime("");
    setChildren(null);
    setPendingYearFix(null);
    setPreferredRoomNumber(null);
    clearSearchSelectionState();
    setFailedSearch(null);
    setUnavailableSearch(null);
    setFocusRooms([]);
    setTyping(false);
  }

  // Called once when the page was opened from a room's availability button
  // (?room=N): remembers the room so live results show it first.
  function focusRoomFromLink(room: number) {
    if (!Number.isInteger(room) || room < 1 || room > 10) return;
    setPreferredRoomNumber(room);
    dispatchFlow({ type: "prefill_single_room" });
    add("assistant", ROOM_FROM_LINK[language](room));
  }

  // Called once when the page was opened from a category page's availability
  // button (?rooms=1,3,4): those rooms are answered about and shown first.
  function focusCategoryFromLink(rooms: number[]) {
    const valid = [...new Set(rooms)].filter(room => Number.isInteger(room) && room >= 1 && room <= 10).sort((a, b) => a - b);
    if (!valid.length) return;
    setFocusRooms(valid);
    add("assistant", CATEGORY_FROM_LINK[language](categoryPhrase(language, valid), roomList(language, valid)));
  }

  async function retryAvailability() {
    if (!failedSearch || step !== "unavailable") return;
    const retry = failedSearch;
    if (!await beginUserTurn(RETRY_SEARCH_LABEL[language], "normal", "👍")) return;
    try {
      clearSearchSelectionState();
      await runAvailabilitySearch(retry.draft, retry.roomInterest);
    } finally {
      endUserTurn();
    }
  }

  function goBack() {
    if (turnLocked.current || !canGoBack) return;

    const previousStep = step;
    const nextFlow = bookingFlowReducer(flow, { type: "go_back" });
    if (nextFlow === flow) return;
    trackRoomFinderBack();

    if (previousStep === "breakfast") {
      const lastChoice = choices[choices.length - 1];
      if (!lastChoice) return;
      setChoices(current => current.slice(0, -1));
      setActiveGroup(Math.max(0, lastChoice.group - 1));
      setBreakfast(false);
      setSelectingOfferKey(null);
      dispatchFlow({ type: "commit_turn", state: nextFlow });
      rewindConversation(
        // Multi-room recovery offers came with the sales-recovery message;
        // a single-room split stay came with the normal results message.
        String(lastChoice.offer.roomId || "").startsWith("recovery:")
          ? SALES_RECOVERY[language]
          : tone.results(lastChoice.group, lastChoice.guests, groups.length),
      );
      return;
    }

    if (previousStep === "complete") {
      const lastChoice = choices[choices.length - 1];
      setBreakfast(false);
      setSelectingOfferKey(null);
      dispatchFlow({ type: "commit_turn", state: nextFlow });
      if (lastChoice) rewindConversation(tone.selected(lastChoice.offer.name));
      return;
    }

    clearSearchSelectionState();
    if (!nextFlow.draft.checkout) announcedLongStayKey.current = null;
    dispatchFlow({ type: "commit_turn", state: nextFlow });

    switch (nextFlow.step) {
      case "checkin":
        rewindOrAsk(tone.invalidDate, copy.welcome);
        return;
      case "checkout":
        rewindOrAsk(tone.checkout);
        return;
      case "rooms":
        rewindOrAsk(tone.rooms);
        return;
      case "guests":
        rewindOrAsk(guestsPrompt(nextFlow.draft, nextMissingGuestRoom(nextFlow.draft) || 1));
        return;
      default:
        return;
    }
  }

  function editDates() {
    if (turnLocked.current || step === "searching") return;
    const nextFlow = bookingFlowReducer(flow, { type: "edit_dates" });
    clearSearchSelectionState();
    announcedLongStayKey.current = null;
    dispatchFlow({ type: "commit_turn", state: nextFlow });
    add("assistant", tone.invalidDate);
  }

  // "Change dates" button: keeps rooms, guests and the room/category focus,
  // and asks for the new check-in.
  async function changeDates() {
    if (step === "searching") return;
    if (!await beginUserTurn(RESULT_ACTIONS[language].dates, "normal", "👍")) return;
    try {
      const nextFlow = bookingFlowReducer(flow, { type: "edit_dates" });
      clearSearchSelectionState();
      setFailedSearch(null);
      setUnavailableSearch(null);
      announcedLongStayKey.current = null;
      dispatchFlow({ type: "commit_turn", state: nextFlow });
      add("assistant", tone.invalidDate);
    } finally {
      endUserTurn();
    }
  }

  // "Change guests" button: keeps the dates and asks for the party again.
  async function changeGuests() {
    if (step === "searching") return;
    if (!await beginUserTurn(RESULT_ACTIONS[language].guests, "normal", "👍")) return;
    try {
      const nextFlow = bookingFlowReducer(flow, { type: "edit_guests" });
      clearSearchSelectionState();
      setFailedSearch(null);
      setUnavailableSearch(null);
      dispatchFlow({ type: "commit_turn", state: nextFlow });
      add(
        "assistant",
        nextFlow.step === "guests"
          ? guestsPrompt(nextFlow.draft, nextMissingGuestRoom(nextFlow.draft) || 1)
          : roomsPrompt(nextFlow.draft),
      );
    } finally {
      endUserTurn();
    }
  }

  async function interpret(value: string, current: FinderStep): Promise<InterpretResult> {
    const recentMessages = messages.slice(-8).map(({ role, content }) => ({ role, content }));
    const requestBody = JSON.stringify({
      message: value,
      context: {
        language,
        currentStep: current,
        stayDestination: stayDestination || undefined,
        destinationKind: destinationKind || undefined,
        checkin: checkin || undefined,
        checkout: checkout || undefined,
        totalGuests: totalGuests || undefined,
        roomCount: roomCount || undefined,
        preferredRoomNumber: preferredRoomNumber || undefined,
        guestGroups: groups,
        currentRoom: current === "guests" ? nextMissingGuestRoom(draft) || undefined : undefined,
        preferences,
        recentMessages,
      },
    });

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 38_000);

    try {
      const response = await fetch("/api/ai-assistant/interpret/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: requestBody,
      });
      const data = await response.json().catch(() => null);
      if (response.ok && data?.command) {
        return {
          command: data.command as RoomFinderCommand,
          degraded: data.degraded === true,
          cause: String(data.cause || ""),
        };
      }
      throw new InterpreterError(String(data?.code || `HTTP_${response.status}`));
    } catch (error) {
      if (error instanceof InterpreterError) throw error;
      const aborted = error instanceof Error && error.name === "AbortError";
      throw new InterpreterError(aborted ? "CLIENT_TIMEOUT" : "NETWORK_ERROR");
    } finally {
      window.clearTimeout(timeout);
    }
  }

  async function findNearbyStay(searchDraft: BookingDraft): Promise<{ offers: RoomOffer[]; missing: MissingNights | null }> {
    const none = { offers: [], missing: null };
    if (searchDraft.roomCount !== 1 || searchDraft.groups.length !== 1) return none;

    const query = new URLSearchParams({
      checkin: searchDraft.checkin,
      checkout: searchDraft.checkout,
      guests: String(searchDraft.groups[0]),
      lang: language,
    });

    try {
      const { response, payload } = await fetchJsonForSearch(`/api/ai-room-finder/alternatives/?${query}`, FALLBACK_LOOKUP_TIMEOUT_MS);
      if (!response.ok || !payload?.success || !Array.isArray(payload.alternatives)) return none;

      const offers = payload.alternatives.flatMap((alternative: any) =>
        (Array.isArray(alternative?.offers) ? alternative.offers : []).map((offer: RoomOffer) => ({
          ...offer,
          alternativeCheckin: String(alternative.checkin || ""),
          alternativeCheckout: String(alternative.checkout || ""),
          alternativeShiftDays: Number(alternative.shiftDays || 0),
          alternativeNightsLess: Number(alternative.nightsLess || 0),
        })),
      ) as RoomOffer[];
      return { offers, missing: (payload.missingNights || null) as MissingNights | null };
    } catch {
      return none;
    }
  }

  async function findNearbyOffers(searchDraft: BookingDraft) {
    return (await findNearbyStay(searchDraft)).offers;
  }

  // Loads the options behind a question; the cards appear with the guest's "yes".
  function askWithOffers(plan: StayPlan, question: StayQuestion, nextOffers: RoomOffer[], content: string) {
    setOffers([nextOffers]);
    setActiveGroup(0);
    dispatchFlow({
      type: "commit_turn",
      state: { step: "selecting", draft: plan.draft },
    });
    setStayPlan({ ...plan, question });
    add("assistant", content);
  }

  function showStayOffers(plan: StayPlan, content: string) {
    setFollowUpStage("proceed");
    setStayPlan({ ...plan, question: null });
    add(
      "assistant",
      content,
      "offers",
      staffOfferContent(content, [{
        groupNumber: 1,
        guests: plan.draft.groups[0] || 0,
        offers: sortOffersForPreferences(offers[0] || [], preferences, preferredRoomNumber),
      }], plan.draft),
    );
  }

  // Another type was declined: the requested type on nearby dates, else reception.
  function askAboutRequestedType(plan: StayPlan) {
    const nearby = plan.requestedType?.nearby || [];
    if (nearby.length) {
      askWithOffers(plan, "dates", nearby, sameTypeDatesQuestion(language, plan.requestedType!.name));
    } else {
      askAboutFixedDates(plan, "dates");
    }
  }

  // The guest's own dates: one room change, else nearby accommodation for the
  // missing nights, else the general "reception can check" answer.
  function askAboutFixedDates(plan: StayPlan, declined: DeclinedQuestion) {
    if (plan.split.length && declined !== "room_change") {
      askWithOffers(plan, "room_change", plan.split, roomChangeQuestion(language, declined));
      return;
    }
    setOffers([]);
    setActiveGroup(0);
    dispatchFlow({
      type: "commit_turn",
      state: { step: "unavailable", draft: plan.draft },
    });
    setUnavailableSearch(plan.draft);
    if (!plan.missing) {
      setStayPlan(null);
      add("assistant", declined === "room_change" || plan.requestedType ? NEARBY_STAY_DECLINED[language] : tone.unavailable, "lead");
      return;
    }
    setStayPlan({ ...plan, question: "nearby" });
    add("assistant", nearbyStayQuestion(language, plan.missing, catalogRoomName(language, plan.missing.roomNumber), declined));
  }

  async function answerStayQuestion(yes: boolean, typed?: string) {
    const plan = stayPlan;
    // "Our dates are fixed" can also come after the nearby dates are shown.
    const question = plan?.question || (typed && !yes ? "dates" : null);
    if (!plan || !question) return;
    const label = STAY_ANSWERS[question][language][yes ? "yes" : "no"];
    if (!await beginUserTurn(typed || label, "normal", yes ? "❤️" : "👍")) return;
    try {
      if (question === "nearby") {
        setStayPlan(null);
        setNearbyStay(yes ? plan.missing : null);
        add("assistant", (yes ? NEARBY_STAY_ACCEPTED : NEARBY_STAY_DECLINED)[language], "lead");
      } else if (yes) {
        showStayOffers(plan, (question === "dates" || question === "room_type" ? NEARBY_DATES_MESSAGE : ROOM_CHANGE_MESSAGE)[language]);
      } else if (question === "room_type") {
        askAboutRequestedType(plan);
      } else {
        askAboutFixedDates(plan, question);
      }
    } finally {
      endUserTurn();
    }
  }

  // The follow-up after the options: see room-finder-follow-up.ts.
  function openLeadForm(mode: LeadMode) {
    const seen = choices.length
      ? choices.map(choice => choice.offer)
      : groupOffersByRoom(visibleOffers).map(([offer]) => offer);
    const facts = seen.slice(0, 10).map(offer => [
      offer.roomNumber ? `Δωμάτιο ${offer.roomNumber}` : offer.name,
      offer.alternativeCheckin && offer.alternativeCheckout
        ? ` (${stayLabel(offer.alternativeCheckin, offer.alternativeCheckout)})`
        : "",
      `: ${euros(Number(offer.directTotal), "el")}`,
    ].join(""));
    setFollowUpStage("done");
    setMessages(current => [...current, {
      id: rid(),
      role: "assistant",
      content: LEAD_MODE_MESSAGE[mode][language],
      staffContent: `${LEAD_MODE_MESSAGE[mode][language]}\n\n[staff] ${LEAD_MODE_STAFF[mode].subject}`,
      kind: "lead",
      leadMode: mode,
      leadFacts: facts.length ? [`${choices.length ? "Επέλεξε" : "Τιμές που είδε"}: ${facts.join(", ")}`] : [],
    }]);
  }

  function askToHoldRoom() {
    setFollowUpStage("hold");
    add("assistant", HOLD_QUESTION[language]);
  }

  async function answerFollowUp(answer: FollowUpAnswer, typed?: string) {
    if (turnLocked.current) return;
    // The first question is shown under the cards; it joins the chat with its answer.
    if (followUpOpen && followUpStage === "proceed") add("assistant", PROCEED_QUESTION[language]);
    if (!await beginUserTurn(typed || FOLLOW_UP_LABELS[language][answer])) return;
    try {
      if (answer === "price") openLeadForm("price");
      else if (answer === "undecided") askToHoldRoom();
      else if (answer === "other") {
        setFollowUpStage("other");
        add("assistant", OTHER_QUESTION[language]);
      } else if (followUpStage === "hold") {
        if (answer === "yes") {
          openLeadForm("hold");
        } else {
          setFollowUpStage("done");
          add("assistant", FOLLOW_UP_CLOSED[language]);
        }
      } else if (answer === "yes") {
        const rooms = groupOffersByRoom(visibleOffers);
        if (rooms.length === 1 && rooms[0].length === 1) {
          await commitOfferSelection(rooms[0][0]);
        } else {
          setFollowUpStage("choose");
          add("assistant", CHOOSE_QUESTION[language]);
        }
      } else if (followUpStage === "reason") {
        setFollowUpStage("done");
        add("assistant", FOLLOW_UP_CLOSED[language]);
      } else {
        setFollowUpStage("reason");
        add("assistant", REASON_QUESTION[language]);
      }
    } finally {
      endUserTurn();
    }
  }

  /** A typed answer to the open follow-up question, or null when it is something else. */
  function typedFollowUpAnswer(value: string): FollowUpAnswer | null {
    if (!optionsSeen) return null;
    if (saysTooExpensive(value)) return "price";
    if (!followUpOpen) return null;
    const asked = followUpStage === "reason" || followUpStage === "other";
    if (asked && detectSupportIntent(value) === "better_price") return "price";
    if (saysUndecided(value)) return "undecided";
    if (detectSmallTalk(value) || !["proceed", "hold", "reason"].includes(followUpStage)) return null;
    const answer = typedStayAnswer("room_change", value);
    if (answer === null || (answer && followUpStage === "reason")) return null;
    return answer ? "yes" : "no";
  }

  async function findSalesRecoveryOffers(searchDraft: BookingDraft) {
    if (!searchDraft.roomCount || searchDraft.roomCount <= 1 || searchDraft.groups.length <= 1) {
      return [] as RoomOffer[];
    }

    const query = new URLSearchParams({
      checkin: searchDraft.checkin,
      checkout: searchDraft.checkout,
      groups: searchDraft.groups.join(","),
      lang: language,
    });

    try {
      const { response, payload } = await fetchJsonForSearch(`/api/ai-room-finder/sales-recovery/?${query}`, FALLBACK_LOOKUP_TIMEOUT_MS);
      if (!response.ok || !payload?.success || !Array.isArray(payload.offers)) return [];
      return payload.offers as RoomOffer[];
    } catch (error) {
      console.error("Room Finder sales recovery request failed", error);
      return [];
    }
  }

  // When one more night reaches a higher length-of-stay discount, check that
  // the longer stay is actually bookable and what it would cost. Kept short:
  // it runs before the results are shown.
  async function findStayExtension(searchDraft: BookingDraft, shownOffers: RoomOffer[], thisSearch: number): Promise<StayExtensionSuggestion | null> {
    try {
      const info = await fetchLongStayDiscount(searchDraft.checkin, searchDraft.checkout);
      if (!info?.nextTier || searchSeq.current !== thisSearch) return null;
      const extraNights = info.nextTier.nights - info.nights;
      if (extraNights !== 1) return null;

      const reference = shownOffers.find(offer => !offer.recoveryType && !offer.alternativeCheckin);
      const guests = searchDraft.groups[0] || 0;
      if (!reference || !guests) return null;

      const candidates: { checkin: string; checkout: string; direction: "later" | "earlier" }[] = [
        { checkin: searchDraft.checkin, checkout: shiftIsoDate(searchDraft.checkout, extraNights), direction: "later" },
      ];
      const earlier = shiftIsoDate(searchDraft.checkin, -extraNights);
      if (earlier && earlier >= todayInAthensIso()) {
        candidates.push({ checkin: earlier, checkout: searchDraft.checkout, direction: "earlier" });
      }

      for (const candidate of candidates) {
        if (!candidate.checkin || !candidate.checkout) continue;
        const query = new URLSearchParams({
          checkin: candidate.checkin,
          checkout: candidate.checkout,
          guests: String(guests),
          lang: language,
          allowSplit: "0",
        });
        const { response, payload } = await fetchJsonForSearch(`/api/ai-room-finder/availability/?${query}`, STAY_EXTENSION_LOOKUP_TIMEOUT_MS);
        if (searchSeq.current !== thisSearch) return null;
        if (!response.ok || !payload?.success || !Array.isArray(payload.offers)) continue;
        const offers = (payload.offers as RoomOffer[])
          .filter(offer => !offer.recoveryType && (!offer.maxGuests || offer.maxGuests >= guests));
        if (!offers.length) continue;

        const sameRoom = offers.find(offer => Number(offer.roomNumber) === Number(reference.roomNumber));
        const pick = sameRoom || [...offers].sort((a, b) => a.directTotal - b.directTotal)[0];
        const current = shownOffers.find(offer => Number(offer.roomNumber) === Number(pick.roomNumber)
          && !offer.recoveryType && !offer.alternativeCheckin);
        const suggestion: StayExtensionSuggestion = {
          checkin: candidate.checkin,
          checkout: candidate.checkout,
          nights: daysBetweenIsoDates(candidate.checkin, candidate.checkout),
          extraNights,
          direction: candidate.direction,
          fromPercent: info.totalDiscountPercent,
          toPercent: info.nextTier.totalDiscountPercent,
          room: roomName(language, Number(pick.roomNumber)),
          newTotal: Number(pick.directTotal),
          extraCost: current ? Math.round((Number(pick.directTotal) - Number(current.directTotal)) * 100) / 100 : null,
          stay: stayLabel(candidate.checkin, candidate.checkout),
        };
        return suggestion;
      }
    } catch (error) {
      console.warn("Room Finder stay-extension suggestion skipped", error);
    }
    return null;
  }

  // "Yes": searches the longer stay.
  async function acceptStayExtension(typed?: string) {
    const suggestion = stayExtension;
    if (!suggestion || step !== "selecting") return;
    if (!await beginUserTurn(typed || stayExtensionButton(language, suggestion), "normal", "❤️")) return;
    try {
      const nextDraft: BookingDraft = {
        ...flow.draft,
        checkin: suggestion.checkin,
        checkout: suggestion.checkout,
        statedNights: null,
      };
      clearSearchSelectionState();
      announcedLongStayKey.current = null;
      const announced = await maybeAnnounceLongStay(nextDraft);
      if (announced) await wait(220);
      await runAvailabilitySearch(nextDraft, preferredRoomNumber);
    } finally {
      endUserTurn();
    }
  }

  // "No": shows the results that were held back for the original dates.
  async function declineStayExtension(typed?: string) {
    const held = heldResults;
    if (!held || !stayExtension) return;
    if (!await beginUserTurn(typed || stayExtensionDecline(language, held.nights), "normal", "👍")) return;
    try {
      declinedExtensionKey.current = `${flow.draft.checkin}:${flow.draft.checkout}`;
      setStayExtension(null);
      setHeldResults(null);
      add("assistant", held.content, "offers", held.staffContent);
    } finally {
      endUserTurn();
    }
  }

  // Any other message while the offer is open first releases the results.
  function releaseHeldResults() {
    const held = heldResults;
    if (!held) return;
    setStayExtension(null);
    setHeldResults(null);
    add("assistant", held.content, "offers", held.staffContent);
  }

  async function runAvailabilitySearch(
    searchDraft: BookingDraft,
    roomInterest = preferredRoomNumber,
    typeRooms = focusRooms,
  ) {
    dispatchFlow({
      type: "commit_turn",
      state: { step: "searching", draft: searchDraft },
    });
    searchSeq.current += 1;
    const thisSearch = searchSeq.current;
    setStayExtension(null);
    setHeldResults(null);
    setFailedSearch(null);
    setUnavailableSearch(null);
    setStayPlan(null);
    setNearbyStay(null);
    add("assistant", tone.searching);
    setTyping(true);

    const searchAllGroups = (timeoutMs: number) => Promise.all(searchDraft.groups.map(async guests => {
        const query = new URLSearchParams({
          checkin: searchDraft.checkin,
          checkout: searchDraft.checkout,
          guests: String(guests),
          lang: language,
          allowSplit: searchDraft.roomCount === 1 ? "1" : "0",
        });
        const { response, payload } = await fetchJsonForSearch(`/api/ai-room-finder/availability/?${query}`, timeoutMs);
        if (!response.ok || !payload?.success) {
          throw new AvailabilityError(String(payload?.code || "REQUEST_FAILED"));
        }
        return (Array.isArray(payload.offers) ? payload.offers : []) as RoomOffer[];
      }));

    const slowNotice = window.setTimeout(() => add("assistant", SLOW_SEARCH_NOTICE[language]), SLOW_SEARCH_NOTICE_MS);
    try {
      let result: RoomOffer[][];
      try {
        result = await searchAllGroups(AVAILABILITY_FIRST_TIMEOUT_MS);
      } catch (firstError) {
        if (!isRetryableAvailabilityFailure(firstError)) throw firstError;
        console.warn("Room Finder availability failed once; retrying", firstError);
        // A timed-out or frozen request is retried straight away.
        const immediate = firstError instanceof AvailabilityError
          && (firstError.code === "PAGE_RESUMED" || firstError.code === "CLIENT_TIMEOUT");
        if (!immediate) await wait(AVAILABILITY_AUTO_RETRY_DELAY_MS);
        result = await searchAllGroups(AVAILABILITY_RETRY_TIMEOUT_MS);
      }
      window.clearTimeout(slowNotice);

      const eligible = result.map((groupOffers, groupIndex) => {
        const guests = searchDraft.groups[groupIndex] || 0;
        return groupOffers.filter(offer => !offer.maxGuests || offer.maxGuests >= guests);
      });

      // One room, and none is free for every night: nearby dates come first,
      // then the options for guests whose dates are fixed.
      if (searchDraft.groups.length === 1 && eligible[0].every(offer => offer.recoveryType)) {
        const nearby = await findNearbyStay(searchDraft);
        if (searchSeq.current !== thisSearch) return;
        const plan: StayPlan = { draft: searchDraft, split: eligible[0], missing: nearby.missing, question: null };
        if (nearby.offers.length) {
          askWithOffers(plan, "dates", nearby.offers, DATES_QUESTION[language]);
        } else {
          askAboutFixedDates(plan, null);
        }
        return;
      }

      if (!hasDistinctOfferPlan(eligible)) {
        const recovery = await findSalesRecoveryOffers(searchDraft);
        if (recovery.length) {
          setOffers([recovery]);
          setActiveGroup(0);
          dispatchFlow({
            type: "commit_turn",
            state: { step: "selecting", draft: searchDraft },
          });
          const content = SALES_RECOVERY[language];
          const recoveryGuests = searchDraft.totalGuests
            || searchDraft.groups.reduce((sum, guests) => sum + guests, 0);
          add(
            "assistant",
            content,
            "offers",
            staffOfferContent(content, [{
              groupNumber: 1,
              guests: recoveryGuests,
              offers: sortOffersForPreferences(recovery, preferences, roomInterest),
            }], searchDraft),
          );
          return;
        }

        setOffers([]);
        setActiveGroup(0);
        dispatchFlow({
          type: "commit_turn",
          state: { step: "unavailable", draft: searchDraft },
        });
        setUnavailableSearch(searchDraft);
        add("assistant", tone.unavailable, "lead");
        return;
      }

      const singleRoom = searchDraft.groups.length === 1;
      const interestAvailable = Boolean(roomInterest)
        && eligible.some(groupOffers => groupOffers.some(offer => Number(offer.roomNumber) === roomInterest && !offer.recoveryType));
      let resultOffers = eligible;
      let content = tone.results(1, searchDraft.groups[0], searchDraft.groups.length);
      // The "one more night" offer is only made when the room or category the
      // guest came for is actually available; otherwise that answer comes first.
      let extensionAllowed = !(roomInterest && singleRoom && !interestAvailable);

      if (roomInterest && singleRoom) {
        const stay = stayLabel(searchDraft.checkin, searchDraft.checkout);
        const maxGuests = ROOM_MAX_GUESTS.get(roomInterest) || 0;
        const partySize = searchDraft.groups[0] || 0;
        if (interestAvailable) {
          content = ROOM_INTEREST_AVAILABLE[language](roomInterest);
        } else if (maxGuests && partySize > maxGuests) {
          content = ROOM_INTEREST_TOO_SMALL[language](roomInterest, maxGuests, partySize);
        } else {
          // The room is booked: look for the same room a few days earlier or
          // later before falling back to the other rooms.
          const sameRoomNearby = groupOffersByRoom((await findNearbyOffers(searchDraft))
            .filter(offer => Number(offer.roomNumber) === roomInterest && !offer.recoveryType))
            .flat();
          if (sameRoomNearby.length) {
            const first = sameRoomNearby[0];
            content = ROOM_INTEREST_NEARBY[language](
              roomInterest,
              stay,
              stayLabel(String(first.alternativeCheckin), String(first.alternativeCheckout)),
              euros(Number(first.directTotal), language),
            );
            resultOffers = [[...sameRoomNearby, ...(eligible[0] || [])]];
          } else {
            content = ROOM_INTEREST_BOOKED[language](roomInterest, stay);
          }
        }
      } else if (roomInterest && !interestAvailable) {
        add("assistant", ROOM_INTEREST_UNAVAILABLE[language](roomInterest));
      } else if (!roomInterest && typeRooms.length && singleRoom) {
        // Guest came from a category page: answer about that category first.
        const category = categoryPhrase(language, typeRooms);
        const stay = stayLabel(searchDraft.checkin, searchDraft.checkout);
        const inCategory = (eligible[0] || [])
          .filter(offer => typeRooms.includes(Number(offer.roomNumber)) && !offer.recoveryType);
        const categoryCapacity = Math.max(0, ...typeRooms.map(room => ROOM_MAX_GUESTS.get(room) || 0));
        const partySize = searchDraft.groups[0] || 0;
        extensionAllowed = inCategory.length > 0;
        if (inCategory.length) {
          const rooms = [...new Set(inCategory.map(offer => Number(offer.roomNumber)))].sort((a, b) => a - b);
          content = CATEGORY_AVAILABLE[language](category, roomList(language, rooms), rooms.length);
        } else if (categoryCapacity && partySize > categoryCapacity) {
          content = CATEGORY_TOO_SMALL[language](category, categoryCapacity, partySize);
        } else {
          const free = (eligible[0] || []).filter(offer => !offer.recoveryType);
          const nearby = groupOffersByRoom((await findNearbyOffers(searchDraft))
            .filter(offer => typeRooms.includes(Number(offer.roomNumber)) && !offer.recoveryType))
            .flat();
          if (searchSeq.current !== thisSearch) return;
          const totals = new Map<string, number>();
          for (const offer of free) {
            const type = roomTypeOf(Number(offer.roomNumber));
            if (!type) continue;
            const name = roomTypeName(language, type);
            totals.set(name, Math.min(totals.get(name) ?? Infinity, Number(offer.directTotal)));
          }
          askWithOffers(
            { draft: searchDraft, split: [], missing: null, question: null, requestedType: { name: category, nearby } },
            "room_type",
            free,
            otherTypesQuestion(language, category, stay, [...totals]
              .sort((left, right) => left[1] - right[1])
              .map(([name, total]) => ({ name, total: euros(total, language) }))),
          );
          return;
        }
      }

      const firstGroupOffers = sortOffersForPreferences(
        feasibleOffersForGroup(resultOffers, 0, new Set()),
        preferences,
        roomInterest,
        typeRooms,
      );
      const staffContent = staffOfferContent(content, [{
        groupNumber: 1,
        guests: searchDraft.groups[0] || 0,
        offers: firstGroupOffers,
      }], searchDraft);
      // Before the results: offer one more night when it unlocks a bigger
      // discount (unless the guest already said no for these dates).
      const extension = singleRoom && extensionAllowed && declinedExtensionKey.current !== `${searchDraft.checkin}:${searchDraft.checkout}`
        ? await findStayExtension(searchDraft, firstGroupOffers, thisSearch)
        : null;
      if (searchSeq.current !== thisSearch) return;

      setOffers(resultOffers);
      setActiveGroup(0);
      dispatchFlow({
        type: "commit_turn",
        state: { step: "selecting", draft: searchDraft },
      });
      if (extension) {
        setStayExtension(extension);
        setHeldResults({ content, staffContent, nights: daysBetweenIsoDates(searchDraft.checkin, searchDraft.checkout) });
        add("assistant", stayExtensionMessage(language, extension, value => euros(value, language)));
      } else {
        add("assistant", content, "offers", staffContent);
      }
    } catch (error) {
      if (error instanceof AvailabilityError && error.code === "OUTSIDE_INVENTORY_WINDOW") {
        setOffers([]);
        setActiveGroup(0);
        dispatchFlow({
          type: "commit_turn",
          state: { step: "unavailable", draft: searchDraft },
        });
        add("assistant", OUTSIDE_WINDOW[language], "lead");
        return;
      }
      console.error("Room Finder availability request failed", error);
      setOffers([]);
      setActiveGroup(0);
      dispatchFlow({
        type: "commit_turn",
        state: { step: "unavailable", draft: searchDraft },
      });
      setFailedSearch({ draft: searchDraft, roomInterest: roomInterest || null });
      add("assistant", INVENTORY_UNAVAILABLE[language], "lead");
    } finally {
      window.clearTimeout(slowNotice);
      setTyping(false);
    }
  }

  async function loadRoomTypes(forLanguage: RoomFinderLanguage) {
    if (roomTypes?.language === forLanguage && roomTypes.cards.length) return roomTypes.cards;
    const cards = await fetchRoomTypes(forLanguage);
    if (cards.length) setRoomTypes({ language: forLanguage, cards });
    return cards;
  }

  // No dates yet: answer with the four room types, never with availability.
  async function showRoomTypes(askDates: boolean, priceQuestion = false) {
    const cards = await loadRoomTypes(language);
    add(
      "assistant",
      roomTypesMessage(language, {
        askDates,
        hasPrices: cards.some(card => typeof card.price === "number"),
        prices: priceQuestion
          ? Object.fromEntries(cards.map(card => [card.categoryId, card.price]))
          : undefined,
      }),
      "room_types",
    );
  }

  // "Details for room 3": the room's facts and photos from the owner-confirmed
  // catalog. The room is remembered so a later live search shows it first.
  async function showRoomInfo(roomNumber: number) {
    if (!Number.isInteger(roomNumber) || roomNumber < 1 || roomNumber > 10) {
      add("assistant", noSuchRoomMessage(language, roomNumber));
      await showRoomTypes(!flow.draft.checkin);
      return;
    }
    setPreferredRoomNumber(roomNumber);
    const askDates = !flow.draft.checkin;
    setMessages(current => [...current, {
      id: rid(),
      role: "assistant",
      content: roomInfoMessage(language, roomNumber, askDates),
      kind: "room_info",
      roomNumber,
    }]);
  }

  // After an information answer, ask again for what the booking still needs
  // (check-in is already asked inside the answer itself).
  function repromptCurrentStep() {
    switch (flow.step) {
      case "checkout":
        add("assistant", tone.checkout);
        return;
      case "rooms":
        add("assistant", roomsPrompt(flow.draft));
        return;
      case "guests":
        add("assistant", guestsPrompt(flow.draft, nextMissingGuestRoom(flow.draft) || 1));
        return;
      default:
        return;
    }
  }

  async function applyCommand(command: RoomFinderCommand, guestText = "", reasonAsked = false) {
    const hasIncomingDates = command.actions.some(action => action.checkin || action.checkout);
    const datesKnown = Boolean(flow.draft.checkin) || hasIncomingDates;
    // Ref 9: a room price question without dates gets the indicative "from"
    // prices per room type, never the breakfast price.
    const priceWithoutDates = !datesKnown && (
      asksRoomPrice(guestText)
      || command.actions.some(action => action.type === "request_live_availability")
    );
    // Ref 10: "how many rooms do you have?", "I want to see the rooms",
    // "photos" get the room types, not one floor's description.
    const roomOverview = !hasIncomingDates && asksRoomOverview(guestText);
    const staysElsewhere = command.actions.some(action =>
      action.type === "set_stay_destination" && action.destinationKind === "other",
    );

    const knowledgeActions = command.actions.filter(action => {
      const isKnowledgeAnswer = action.type === "answer_property_question"
        && typeof action.answer === "string"
        && Boolean(action.answer.trim());
      if (!isKnowledgeAnswer) return false;
      // Never answer a stay somewhere else with Voulamandis House room facts.
      if (staysElsewhere) return false;
      const ids = action.knowledgeIds || [];
      // The breakfast price is only for breakfast questions.
      if (ids.includes("breakfast") && !mentionsBreakfast(guestText)) return false;
      // The room-types answer replaces one-floor / amenity descriptions.
      if ((priceWithoutDates || roomOverview) && ids.length && ids.every(id => ROOM_DESCRIPTION_KNOWLEDGE.has(id))) {
        return false;
      }
      return true;
    });
    for (const action of knowledgeActions) add("assistant", action.answer!.trim());

    const executableActions = command.actions.filter(action =>
      action.type !== "answer_property_question"
      && !(knowledgeActions.length > 0 && action.type === "no_change"),
    );
    if (priceWithoutDates || roomOverview) {
      // Make sure the room-types answer runs even when the AI only returned
      // a (dropped) knowledge answer.
      if (!executableActions.some(action => action.type === "browse_rooms")) {
        executableActions.push({ type: "browse_rooms" });
      }
    }
    if (!executableActions.length) return;

    // Price or time as the reason, in the guest's own words. New booking facts
    // in the same message matter more: they start a new search.
    const hesitation = executableActions.find(action => action.type === "price_concern" || action.type === "not_ready");
    if (hesitation && executableActions.every(action => ["price_concern", "not_ready", "no_change"].includes(action.type))) {
      if (hesitation.type === "price_concern" && optionsSeen) {
        openLeadForm("price");
      } else if (hesitation.type === "price_concern") {
        add("assistant", supportMessage(language, "better_price", await fetchDirectDiscounts(language), datesKnown));
        repromptCurrentStep();
      } else if (step === "selecting" && optionsSeen) {
        askToHoldRoom();
      } else {
        add("assistant", NOT_READY_REPLY[language]);
      }
      return;
    }

    const executableCommand = { ...command, actions: executableActions };
    const liveAvailabilityRequested = executableActions.some(action =>
      action.type === "request_live_availability",
    );

    if (executableActions.some(action => action.type === "acknowledge_contact")) {
      add("assistant", CONTACT_ACKNOWLEDGED[language], "contact");
      // Facts given in the same message ("I'll call you, we are 3 people")
      // are still applied; a pure contact message ends here.
      const hasFacts = executableActions.some(action =>
        !["acknowledge_contact", "no_change", "ask_clarification"].includes(action.type),
      );
      if (!hasFacts) return;
    }

    const preferenceAction = [...executableActions]
      .reverse()
      .find(action => action.type === "set_preferences");
    if (preferenceAction) setPreferences(preferenceAction.preferences || []);

    // Ref 3: confirm a stated preference (and "every room has a private
    // bathroom…") before the next booking question.
    const preferenceAck = preferenceAckMessage(
      language,
      preferences,
      preferenceAction ? preferenceAction.preferences || [] : preferences,
      knowledgeActions.length === 0 && mentionsEveryRoomAmenity(guestText),
    );
    if (preferenceAck) add("assistant", preferenceAck);

    // Ref 12: confirm the arrival time and keep it for reception.
    const statedArrivalTime = extractArrivalTime(guestText);
    const arrivalAck = statedArrivalTime && statedArrivalTime !== arrivalTime
      ? arrivalTimeMessage(language, statedArrivalTime)
      : "";
    if (arrivalAck) {
      setArrivalTime(statedArrivalTime);
      add("assistant", arrivalAck, "normal", `${arrivalAck}\n\n[staff] Ώρα άφιξης: ${statedArrivalTime}`);
    }

    // Ref 14: confirm children (ages, cot rule) and keep them for reception.
    const statedChildren = extractChildren(guestText);
    const childrenAck = statedChildren && JSON.stringify(statedChildren) !== JSON.stringify(children)
      ? childrenMessage(language, statedChildren)
      : "";
    if (childrenAck && statedChildren) {
      setChildren(statedChildren);
      add("assistant", childrenAck, "normal", `${childrenAck}\n\n[staff] Παιδιά: ${childrenSummary("el", statedChildren) || "ναι"}`);
    }

    const roomInterestAction = [...executableActions]
      .reverse()
      .find(action =>
        action.type === "set_room_interest"
        && Number.isInteger(action.roomNumber)
        && Number(action.roomNumber) >= 1
        && Number(action.roomNumber) <= 10,
      );
    const roomInterestNumber = roomInterestAction?.roomNumber || null;
    if (roomInterestNumber) {
      setPreferredRoomNumber(roomInterestNumber);
      const hasOtherExecutableAction = executableActions.some(action =>
        action.type !== "set_room_interest" && action.type !== "no_change",
      );

      if (step === "selecting" && !hasOtherExecutableAction) {
        // The first period of the room's card, as shown before the guest taps another one.
        const matchingOffer = groupOffersByRoom(visibleOffers)
          .find(([offer]) => Number(offer.roomNumber) === roomInterestNumber)?.[0];
        if (matchingOffer) {
          await commitOfferSelection(matchingOffer);
        } else {
          add("assistant", ROOM_INTEREST_UNAVAILABLE[language](roomInterestNumber));
        }
        return;
      }

      add("assistant", ROOM_INTEREST_SAVED[language](roomInterestNumber));
    }

    // "I want a ground-floor room": that type is answered about first.
    const roomTypeAction = [...executableActions].reverse().find(action => action.type === "set_room_type");
    const requestedRooms = roomTypeAction
      ? (roomTypeAction.roomType ? ROOM_TYPE_ROOMS[roomTypeAction.roomType] : [])
      : focusRooms;
    const roomTypeChanged = requestedRooms.join() !== focusRooms.join();
    if (roomTypeChanged) {
      setFocusRooms(requestedRooms);
      if (!roomInterestNumber) setPreferredRoomNumber(null);
      if (requestedRooms.length && !preferenceAck) {
        add("assistant", ROOM_TYPE_NOTED[language](categoryPhrase(language, requestedRooms)));
      }
    }
    const roomInterest = roomInterestNumber || (roomTypeChanged ? null : preferredRoomNumber);

    // "Don't know" / "which rooms do you have?": show the room types first.
    // The room-types answer already asks for the arrival day, so the check-in
    // question is not repeated after it.
    const roomInfoAction = executableActions.find(action => action.type === "room_info");
    const browseRooms = executableActions.some(action => action.type === "browse_rooms")
      || Boolean(roomInfoAction);
    if (roomInfoAction) await showRoomInfo(Number(roomInfoAction.roomNumber));
    else if (browseRooms) await showRoomTypes(!flow.draft.checkin, priceWithoutDates);

    const resolution = resolveAssistantTurn(flow, executableCommand);
    const commandSetTotalGuests = executableActions.some(action => action.totalGuests != null);

    if (resolution.outcome.kind === "restart") {
      reset();
      return;
    }

    // Ref 13: an early-morning arrival ("ξημερώματα Τρίτης 08/09") needs the
    // room from the night before; ask instead of booking the wrong night.
    const incomingCheckin = executableActions.map(action => action.checkin).find(Boolean);
    if (
      incomingCheckin
      && resolution.state.draft.checkin === incomingCheckin
      && mentionsEarlyMorningArrival(guestText)
    ) {
      const night = nightBefore(incomingCheckin);
      if (night && night >= todayInAthensIso()) {
        const draft = { ...resolution.state.draft, groups: [...resolution.state.draft.groups], checkin: "" };
        if (draft.statedNights) draft.checkout = "";
        clearSearchSelectionState();
        dispatchFlow({ type: "commit_turn", state: { step: "checkin", draft } });
        add("assistant", earlyArrivalMessage(language, incomingCheckin, night));
        return;
      }
    }

    if (resolution.changed) clearSearchSelectionState();
    dispatchFlow({ type: "commit_turn", state: resolution.state });

    if (resolution.outcome.kind === "destination_mismatch") {
      add("assistant", tone.destinationMismatch(resolution.outcome.destination));
      return;
    }

    if (resolution.outcome.kind === "invalid_checkout") {
      add("assistant", tone.invalidCheckout);
      return;
    }

    if (resolution.outcome.kind === "clarification") {
      setPendingYearFix(resolution.outcome.suggestion || null);
      add("assistant", resolution.outcome.query, resolution.outcome.lead ? "lead" : "normal");
      return;
    }

    if (resolution.outcome.kind === "capacity") {
      add("assistant", CAPACITY_ROOMS[language](resolution.outcome.guests, resolution.outcome.minimumRooms));
      return;
    }

    if (resolution.outcome.kind === "unchanged") {
      if (browseRooms) return;
      // "Try again", "ok", or the same details again after a failed live
      // check: rerun that search instead of answering "nothing changed".
      if (failedSearch && step === "unavailable") {
        clearSearchSelectionState();
        await runAvailabilitySearch(failedSearch.draft, failedSearch.roomInterest);
        return;
      }
      if (
        (liveAvailabilityRequested || roomTypeChanged)
        && resolution.state.draft.destinationKind !== "other"
        && resolution.state.draft.checkin
        && resolution.state.draft.checkout
        && resolution.state.draft.roomCount
        && resolution.state.draft.groups.length === resolution.state.draft.roomCount
      ) {
        clearSearchSelectionState();
        await runAvailabilitySearch(
          resolution.state.draft,
          roomInterest,
          requestedRooms,
        );
        return;
      }
      if (roomInterestNumber || roomTypeChanged || preferenceAck || arrivalAck || childrenAck) return;
      if (reasonAsked && !preferenceAction) {
        openLeadForm("reason");
        return;
      }
      add("assistant", preferenceAction ? PREFERENCE_APPLIED[language] : NO_BOOKING_CHANGE[language]);
      return;
    }

    const shouldCheckLongStay = resolution.outcome.kind === "ready"
      || (resolution.outcome.kind === "prompt" && ["rooms", "guests"].includes(resolution.outcome.field));
    if (shouldCheckLongStay) {
      const announced = await maybeAnnounceLongStay(resolution.state.draft);
      if (announced) await wait(220);
    }

    if (!commandSetTotalGuests) announceGuestTotalAdjustment(flow.draft, resolution.state.draft);

    if (resolution.outcome.kind === "ready") {
      await runAvailabilitySearch(
        resolution.state.draft,
        roomInterest,
        requestedRooms,
      );
      return;
    }

    // Ref 21: details given ahead of the question are confirmed first.
    const noted = notedDetails(language, step, flow.draft, resolution.state.draft);
    switch (resolution.outcome.field) {
      case "checkin":
        if (!browseRooms) add("assistant", withNotedDetails(noted, tone.invalidDate));
        return;
      case "checkout":
        add("assistant", withNotedDetails(noted, tone.checkout));
        return;
      case "rooms":
        add("assistant", withNotedDetails(noted, roomsPrompt(resolution.state.draft)));
        return;
      case "guests":
        add("assistant", withNotedDetails(noted, guestsPrompt(resolution.state.draft, resolution.outcome.guestRoom || 1)));
    }
  }

  function guestsPrompt(nextDraft: BookingDraft, guestRoom: number) {
    return nextDraft.roomCount === 1 ? GUESTS_SINGLE_ROOM[language] : tone.guests(guestRoom);
  }

  function roomsPrompt(nextDraft: BookingDraft) {
    const groupSize = nextDraft.totalGuests || 0;
    const minimumRooms = groupSize ? minimumRoomsForGuests(groupSize) : 1;
    return minimumRooms > 1 ? CAPACITY_ROOMS[language](groupSize, minimumRooms) : tone.rooms;
  }

  // When per-room answers add up to a different total than the guest stated
  // (e.g. 8 people, then 2 + 5), say so instead of silently dropping guests.
  function announceGuestTotalAdjustment(previous: BookingDraft, next: BookingDraft) {
    const before = previous.totalGuests || 0;
    const after = next.totalGuests || 0;
    if (!before || !after || before === after) return;
    if (next.groups.length !== next.roomCount) return;
    add("assistant", GUEST_TOTAL_ADJUSTED[language](before, after));
  }

  // `text` lets the page send a message the guest already typed, e.g. after
  // switching the conversation to the language they wrote in.
  async function submit(event?: FormEvent, text?: string) {
    event?.preventDefault();
    const value = (text ?? input).trim();
    if (!value || turnLocked.current || step === "searching") return;

    const current = step;
    setInput("");

    if (heldResults && stayExtension && current === "selecting") {
      if (EXTENSION_YES.test(value)) {
        await acceptStayExtension(value);
        return;
      }
      if (EXTENSION_NO.test(value)) {
        await declineStayExtension(value);
        return;
      }
      releaseHeldResults();
    }

    if (stayQuestion) {
      const answer = typedStayAnswer(stayQuestion, value);
      if (answer !== null) {
        await answerStayQuestion(answer, value);
        return;
      }
    } else if (stayPlan && current === "selecting" && offers[0]?.[0]?.alternativeCheckin && saysDatesAreFixed(value)) {
      await answerStayQuestion(false, value);
      return;
    }

    const followUpAnswer = typedFollowUpAnswer(value);
    if (followUpAnswer) {
      await answerFollowUp(followUpAnswer, value);
      return;
    }
    // The reason was asked and the guest wrote something else: answer it, then
    // offer the request again.
    const reasonAsked = followUpOpen && (followUpStage === "reason" || followUpStage === "other");
    if (reasonAsked) setFollowUpStage("proceed");

    if (failedSearch && current === "unavailable" && RETRY_WORDS.test(value)) {
      const retry = failedSearch;
      if (!await beginUserTurn(value, "normal", "👍")) return;
      try {
        clearSearchSelectionState();
        await runAvailabilitySearch(retry.draft, retry.roomInterest);
      } finally {
        endUserTurn();
      }
      return;
    }

    const contextualOffers = choices.length
      ? choices.map(choice => choice.offer)
      : offers.flat();
    const questionAnswer = (contextualOffers.length > 0
      ? answerRoomPriceQuestion(
          value,
          language,
          contextualOffers,
          choices.length > 0,
        )
      : null) || (["selecting", "breakfast", "complete"].includes(current)
      ? answerRoomQuestion(value, language, [
          ...offers.flat(),
          ...choices.map(choice => choice.offer),
        ])
      : null);

    if (questionAnswer) {
      if (!await beginUserTurn(value, "normal", "👍")) return;
      add("assistant", questionAnswer);
      endUserTurn();
      return;
    }

    // A bare number answering the rooms or guests question works exactly like
    // tapping the matching button: no AI interpreter, so it can never be
    // misread (e.g. "2" for room 2 taken as the booking total and asked again).
    const bareNumber = value.match(/^\s*(\d{1,2})\s*\.?\s*$/);
    if (bareNumber) {
      const number = Number(bareNumber[1]);
      if (current === "rooms" && number >= 1 && number <= 3) {
        await chooseRooms(number, value);
        return;
      }
      if (current === "guests" && number >= 1 && number <= 5) {
        await chooseGuests(number, value);
        return;
      }
    }

    // Ref 16: thanks / greeting / goodbye get a natural reply.
    const smallTalk = detectSmallTalk(value);
    if (smallTalk) {
      if (!await beginUserTurn(value, "normal", smallTalk === "thanks" ? "❤️" : "👍")) return;
      try {
        add("assistant", smallTalkMessage(language, smallTalk));
        if (smallTalk === "greeting") {
          if (current === "checkin" && !checkin) add("assistant", tone.invalidDate);
          else repromptCurrentStep();
        }
      } finally {
        endUserTurn();
      }
      return;
    }

    // Ref 15: "yes" to "Did you mean 10/5/2027?" applies the suggested year.
    if (pendingYearFix && current === "checkin") {
      const fix = pendingYearFix;
      setPendingYearFix(null);
      if (YES_WORDS.test(value)) {
        if (!await beginUserTurn(value, "date", "👍")) return;
        try {
          await applyCommand({
            language,
            replyMode: "execute",
            actions: [{
              type: "set_stay_dates",
              checkin: fix.checkin,
              ...(fix.checkout ? { checkout: fix.checkout } : {}),
            }],
          });
        } finally {
          endUserTurn();
        }
        return;
      }
    }

    // A plain date answering the check-in / check-out question ("29.08.2027",
    // "29/8 - 2/9") is applied directly, like a date picked in the calendar:
    // no wait for the AI interpreter and no chance of it landing on the
    // wrong field.
    const plainDates = plainDateAnswerCommand(value, { language, currentStep: current, checkin });
    if (plainDates) {
      if (!await beginUserTurn(value, "date", "👍")) return;
      try {
        await applyCommand(plainDates, value);
      } catch (error) {
        console.error("Room Finder could not apply the typed date", error);
        add("assistant", INTERPRETER_UNAVAILABLE[language], "lead");
      } finally {
        endUserTurn();
      }
      return;
    }

    // Ref 18: an existing booking, a request for a person or for a better
    // price is never a new availability search.
    const supportIntent = detectSupportIntent(value);
    if (supportIntent) {
      if (!await beginUserTurn(value, "normal", "👍")) return;
      try {
        const [discounts, offerLines] = supportIntent === "better_price"
          ? await Promise.all([fetchDirectDiscounts(language), fetchLiveOfferLines(language)])
          : [null, [] as string[]];
        add(
          "assistant",
          supportMessage(language, supportIntent, discounts, Boolean(checkin && checkout), offerLines),
          supportIntent === "better_price" ? "normal" : "contact",
          supportIntent === "existing_booking"
            ? `${supportMessage(language, supportIntent, null, false)}\n\n[staff] Ο επισκέπτης αναφέρει υπάρχουσα κράτηση.`
            : undefined,
        );
      } finally {
        endUserTurn();
      }
      return;
    }

    // A question about one room is answered straight from the room catalog,
    // without waiting for the AI interpreter.
    const roomInfoRequest = detectRoomInfoRequest(value);
    if (roomInfoRequest) {
      if (!await beginUserTurn(value, "normal", "👍")) return;
      try {
        await showRoomInfo(roomInfoRequest.roomNumber);
        repromptCurrentStep();
      } finally {
        endUserTurn();
      }
      return;
    }

    // Ref 17: "Όχι 11/9 με 13/9. 2 άτομα" is a correction, not a question.
    const promise = interpret(stripCorrectionNo(value), current);
    const kind: MessageKind = current === "checkin" || current === "checkout"
      ? "date"
      : current === "rooms"
        ? "room"
        : current === "guests"
          ? "guest"
          : "normal";

    if (!await beginUserTurn(value, kind, current === "rooms" ? "❤️" : "👍")) return;

    let result: InterpretResult;
    try {
      result = await promise;
    } catch (error) {
      console.error("Room Finder interpreter request failed", error);
      const code = error instanceof InterpreterError ? error.code : "UNKNOWN";
      setInput(currentValue => currentValue || value);
      pendingStaffNote.current = `Interpreter failed (${code}); the guest was offered the contact form.`;
      add("assistant", INTERPRETER_UNAVAILABLE[language], "lead");
      endUserTurn();
      return;
    }

    if (result.degraded) {
      pendingStaffNote.current = `AI interpreter unavailable (${result.cause || "AI_UNAVAILABLE"}); this turn used the deterministic fallback parser.`;
    }

    try {
      await applyCommand(result.command, value, reasonAsked);
    } catch (error) {
      // A bug while applying an understood command is not an interpreter
      // failure: log it separately so it can be found and fixed.
      console.error("Room Finder could not apply the interpreted command", error);
      pendingStaffNote.current = `Client error while applying the command: ${error instanceof Error ? error.message : String(error)}`;
      add("assistant", INTERPRETER_UNAVAILABLE[language], "lead");
    } finally {
      pendingStaffNote.current = null;
      endUserTurn();
    }
  }

  // `typed` keeps the guest's own words when they typed the number.
  async function chooseRooms(roomCountValue: number, typed?: string) {
    if (!await beginUserTurn(typed || copy.roomLabel(roomCountValue), "room", "❤️")) return;

    try {
      const nextFlow = bookingFlowReducer(flow, {
        type: "choose_rooms",
        roomCount: roomCountValue,
      });
      dispatchFlow({ type: "commit_turn", state: nextFlow });

      if (nextFlow.step === "rooms" && nextFlow.draft.totalGuests) {
        add("assistant", CAPACITY_ROOMS[language](
          nextFlow.draft.totalGuests,
          minimumRoomsForGuests(nextFlow.draft.totalGuests),
        ));
        return;
      }

      const announced = await maybeAnnounceLongStay(nextFlow.draft);
      if (announced) await wait(220);

      if (nextFlow.step === "searching") {
        await runAvailabilitySearch(nextFlow.draft);
      } else {
        add("assistant", guestsPrompt(nextFlow.draft, nextMissingGuestRoom(nextFlow.draft) || 1));
      }
    } finally {
      endUserTurn();
    }
  }

  async function chooseGuests(guests: number, typed?: string) {
    if (!await beginUserTurn(typed || copy.guestLabel(guests), "guest", "👍")) return;

    try {
      const nextFlow = bookingFlowReducer(flow, { type: "choose_guests", guests });
      dispatchFlow({ type: "commit_turn", state: nextFlow });
      announceGuestTotalAdjustment(flow.draft, nextFlow.draft);

      const announced = await maybeAnnounceLongStay(nextFlow.draft);
      if (announced) await wait(220);

      if (nextFlow.step === "searching") {
        await runAvailabilitySearch(nextFlow.draft);
      } else {
        add("assistant", guestsPrompt(nextFlow.draft, nextMissingGuestRoom(nextFlow.draft) || 1));
      }
    } finally {
      endUserTurn();
    }
  }

  // Ref 5: a date picked from the calendar button goes through the same
  // booking flow as a typed date, without the AI interpreter.
  async function chooseDate(iso: string) {
    const field = step === "checkout" ? "checkout" : "checkin";
    if (!await beginUserTurn(formatPickedDate(language, iso), "date", "👍")) return;
    try {
      await applyCommand({
        language,
        replyMode: "execute",
        actions: [{ type: "set_stay_dates", [field]: iso }],
      });
    } catch (error) {
      console.error("Room Finder could not apply the picked date", error);
      add("assistant", INTERPRETER_UNAVAILABLE[language], "lead");
    } finally {
      endUserTurn();
    }
  }

  // Nearby-date selections also say which dates were chosen.
  function offerLabel(offer: RoomOffer) {
    return offer.alternativeCheckin && offer.alternativeCheckout
      ? `${offer.name} (${stayLabel(offer.alternativeCheckin, offer.alternativeCheckout)})`
      : offer.name;
  }

  async function commitOfferSelection(offer: RoomOffer) {
    const key = roomOfferKey(offer);
    if (offer.alternativeCheckin && offer.alternativeCheckout) {
      dispatchFlow({
        type: "commit_turn",
        state: {
          step: "selecting",
          draft: {
            ...draft,
            checkin: offer.alternativeCheckin,
            checkout: offer.alternativeCheckout,
          },
        },
      });
    }

    const recoveryType = String((offer as any).recoveryType || "");
    if (recoveryType) {
      const recoveryGuests = guestTotal || groups.reduce((sum, value) => sum + value, 0);
      setChoices([{ group: 1, guests: recoveryGuests, offer }]);
      add("assistant", tone.selected(offer.name));

      if (recoveryType === "consolidated") {
        dispatchFlow({
          type: "commit_turn",
          state: {
            step: "breakfast",
            draft: {
              ...draft,
              roomCount: 1,
              totalGuests: recoveryGuests,
              groups: [recoveryGuests],
            },
          },
        });
      } else {
        dispatchFlow({ type: "set_step", step: "breakfast" });
      }
      return;
    }

    const nextChoices = [
      ...choices,
      { group: activeGroup + 1, guests: groups[activeGroup], offer },
    ];
    setChoices(nextChoices);
    add("assistant", tone.selected(offerLabel(offer)));

    if (roomCount && activeGroup + 1 < roomCount) {
      const nextGroup = activeGroup + 1;
      setActiveGroup(nextGroup);
      const content = tone.results(nextGroup + 1, groups[nextGroup], groups.length);
      const nextSelectedKeys = new Set([...selectedKeys, key]);
      const nextGroupOffers = sortOffersForPreferences(
        feasibleOffersForGroup(capacityEligibleOffers, nextGroup, nextSelectedKeys),
        preferences,
        preferredRoomNumber,
      );
      add(
        "assistant",
        content,
        "offers",
        staffOfferContent(content, [{
          groupNumber: nextGroup + 1,
          guests: groups[nextGroup] || 0,
          offers: nextGroupOffers,
        }], draft),
      );
    } else {
      dispatchFlow({ type: "set_step", step: "breakfast" });
    }
  }

  async function selectOffer(offer: RoomOffer) {
    if (turnLocked.current) return;
    const key = roomOfferKey(offer);
    if (!visibleOffers.some(candidate => roomOfferKey(candidate) === key)) return;

    setSelectingOfferKey(key);
    try {
      if (!await beginUserTurn(`${copy.select}: ${offerLabel(offer)}`, "room", "❤️", "quick")) return;
      await commitOfferSelection(offer);
    } finally {
      setSelectingOfferKey(null);
      endUserTurn();
    }
  }

  async function chooseBreakfast(value: boolean) {
    if (!await beginUserTurn(
      value ? copy.yesBreakfast : copy.noBreakfast,
      "normal",
      value ? "❤️" : "👍",
      "normal",
      true,
    )) return;

    setBreakfast(value);
    dispatchFlow({ type: "set_step", step: "complete" });
    add("assistant", tone.finalizing);
    endUserTurn();
  }

  return {
    copy,
    step,
    messages,
    input,
    setInput,
    checkin,
    checkout,
    roomCount,
    groups,
    offers,
    activeGroup,
    choices,
    preferences,
    breakfast,
    typing,
    reactionPending,
    selectingOfferKey,
    guestTotal,
    nights,
    visibleOffers,
    canGoBack,
    reset,
    goBack,
    editDates,
    submit,
    chooseRooms,
    chooseGuests,
    chooseDate,
    selectOffer,
    chooseBreakfast,
    retryAvailability,
    focusRoomFromLink,
    focusCategoryFromLink,
    changeDates,
    changeGuests,
    acceptStayExtension,
    declineStayExtension,
    extensionPending,
    resultsHeld: extensionPending || Boolean(stayQuestion),
    stayExtensionLabel: stayExtension ? stayExtensionButton(language, stayExtension) : "",
    stayExtensionDeclineLabel: heldResults ? stayExtensionDecline(language, heldResults.nights) : "",
    stayQuestionAnswers: stayQuestion ? STAY_ANSWERS[stayQuestion][language] : null,
    answerStayQuestion,
    followUp: !followUpOpen ? null : followUpStage === "choose" ? {
      stage: followUpStage,
      question: "",
      answers: groupOffersByRoom(visibleOffers).slice(0, 6).map(([offer]) => ({
        label: `${offerLabel(offer)} · ${euros(Number(offer.directTotal), language)}`,
        run: () => selectOffer(offer),
      })),
    } : FOLLOW_UP_ANSWERS[followUpStage] ? {
      stage: followUpStage,
      question: followUpStage === "proceed" ? PROCEED_QUESTION[language] : "",
      answers: FOLLOW_UP_ANSWERS[followUpStage]!.map(answer => ({
        label: FOLLOW_UP_LABELS[language][answer],
        run: () => answerFollowUp(answer),
      })),
    } : null,
    nearbyStayNote: nearbyStay && step === "unavailable" ? nearbyStayStaffNote(nearbyStay) : "",
    resultActions: RESULT_ACTIONS[language],
    unavailableSearch: step === "unavailable" ? unavailableSearch : null,
    canRetryAvailability: Boolean(failedSearch) && step === "unavailable",
    retryLabel: RETRY_SEARCH_LABEL[language],
    arrivalTime,
    childrenNote: children ? childrenSummary(language, children) : "",
    roomTypes: roomTypes?.language === language ? roomTypes.cards : [],
    loadRoomTypes,
    restoreSaved,
    takeSnapshot,
    restoreSnapshot,
    forgetSaved,
  };
}
