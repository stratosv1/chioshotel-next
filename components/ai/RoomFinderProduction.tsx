"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowLeft, BedDouble, CalendarDays, Check, ChevronDown, Info, MessageCircle, Phone, RotateCcw, Send, User, Users } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { DeadlineText } from "@/components/booking/DeadlineText";
import { cancellationForStay, cancellationRule } from "@/lib/cancellation-policy";
import { trackLead } from "@/lib/analytics/lead";
import {
  ROOM_FINDER_COPY,
  ROOM_FINDER_LANGUAGES,
  type RoomFinderLanguage,
} from "./room-finder-copy";
import { ChatMessage, IconReplies } from "./room-finder-chat-ui";
import { RoomCarousel, type RoomOffer } from "./room-finder-carousel";
import { addDaysToIsoDate, todayInAthensIso } from "@/lib/ai-assistant/room-finder-date";
import { RoomTypeCards } from "./room-finder-room-types";
import { RoomInfoCard } from "./room-finder-room-info";
import { RoomDetailFacts, RoomDetailPhotos, RoomDetailPrice } from "./room-finder-room-detail";
import { DatePickReply } from "./room-finder-date-pick";
import { arrivalTimeLabel } from "./room-finder-arrival-time";
import { childrenLabel } from "./room-finder-guest-notes";
import { stayRange } from "./room-finder-format";
import { SelectedRoomCard } from "./room-finder-selected-card";
import { RoomFinderLeadCard, type LeadStatus } from "./room-finder-lead-card";
import { TypingIndicator } from "./room-finder-typing-indicator";
import { useRoomFinder, type RoomFinderConversationState } from "./use-room-finder";
import { ROOM_FINDER_HREFS } from "@/lib/room-finder-cta-routing";

const WHATSAPP_NUMBER = "306944474226";
const CALL_NUMBER = "+306944764654";
const BREAKFAST_IMAGE = "/images/welcome/voulamandis-breakfast.jpg";
const CORE_INPUT_STEPS = new Set(["destination", "checkin", "checkout", "rooms", "guests"]);

const CALL_LABEL: Record<RoomFinderLanguage, string> = {
  el: "Κλήση",
  en: "Call",
  de: "Anrufen",
  fr: "Appeler",
  it: "Chiama",
  es: "Llamar",
  tr: "Ara",
};

// Ref 20: "New search" can be undone for a few seconds.
const NEW_SEARCH_UNDO: Record<RoomFinderLanguage, { cleared: string; undo: string }> = {
  el: { cleared: "Ξεκίνησε νέα αναζήτηση.", undo: "Αναίρεση" },
  en: { cleared: "New search started.", undo: "Undo" },
  de: { cleared: "Neue Suche gestartet.", undo: "Rückgängig" },
  fr: { cleared: "Nouvelle recherche lancée.", undo: "Annuler" },
  it: { cleared: "Nuova ricerca avviata.", undo: "Annulla" },
  es: { cleared: "Nueva búsqueda iniciada.", undo: "Deshacer" },
  tr: { cleared: "Yeni arama başlatıldı.", undo: "Geri al" },
};
const NEW_SEARCH_UNDO_MS = 8_000;

const CHAT_UI_LABELS: Record<RoomFinderLanguage, { home: string; latest: string; typing: string }> = {
  el: { home: "Επιστροφή στην αρχική", latest: "Μετάβαση στο τελευταίο μήνυμα", typing: "Γράφει…" },
  en: { home: "Back to home page", latest: "Jump to latest message", typing: "Typing…" },
  de: { home: "Zurück zur Startseite", latest: "Zur neuesten Nachricht", typing: "Schreibt…" },
  fr: { home: "Retour à l’accueil", latest: "Aller au dernier message", typing: "Écrit…" },
  it: { home: "Torna alla home page", latest: "Vai all’ultimo messaggio", typing: "Sta scrivendo…" },
  es: { home: "Volver a la página de inicio", latest: "Ir al último mensaje", typing: "Escribiendo…" },
  tr: { home: "Ana sayfaya dön", latest: "Son mesaja git", typing: "Yazıyor…" },
};

// The feed keeps following new messages only while the reader is near the
// bottom, like a normal chat. Scrolling up to re-read pauses it.
const STICK_TO_BOTTOM_THRESHOLD_PX = 120;
const COMPOSER_MAX_HEIGHT_PX = 132;

function isTouchKeyboardDevice() {
  return typeof window !== "undefined"
    && typeof window.matchMedia === "function"
    && window.matchMedia("(pointer: coarse)").matches;
}

// From this width the result cards sit in a grid inside the chat, so the page
// keeps one column and one scrollbar.
const ROOMS_GRID_QUERY = "(min-width: 768px)";

const BREAKFAST_PRICE_COPY: Record<RoomFinderLanguage, { perPerson: string; total: string }> = {
  el: { perPerson: "το άτομο την ημέρα", total: "Σύνολο" },
  en: { perPerson: "per person per day", total: "Total" },
  de: { perPerson: "pro Person und Tag", total: "Gesamt" },
  fr: { perPerson: "par personne et par jour", total: "Total" },
  it: { perPerson: "a persona al giorno", total: "Totale" },
  es: { perPerson: "por persona y día", total: "Total" },
  tr: { perPerson: "kişi başı, günlük", total: "Toplam" },
};

// Shown when the guest taps "send" on the summary card with something still empty.
const MISSING_FIELDS_COPY: Record<RoomFinderLanguage, { title: string; privacy: string }> = {
  el: { title: "Λείπει ακόμα:", privacy: "το τικ συγκατάθεσης" },
  en: { title: "Still needed:", privacy: "the consent tick box" },
  de: { title: "Es fehlt noch:", privacy: "das Häkchen zur Einwilligung" },
  fr: { title: "Il manque encore :", privacy: "la case de consentement" },
  it: { title: "Manca ancora:", privacy: "la casella di consenso" },
  es: { title: "Todavía falta:", privacy: "la casilla de consentimiento" },
  tr: { title: "Eksik olanlar:", privacy: "onay kutusu" },
};

type ContactPrivacyCopy = {
  firstName: string;
  lastName: string;
  contactHelp: string;
  notBookingYet: string;
  privacyNotice: string;
  privacyAccepted: string;
};

const CONTACT_PRIVACY_COPY: Record<RoomFinderLanguage, ContactPrivacyCopy> = {
  el: {
    firstName: "Όνομα",
    lastName: "Επώνυμο",
    contactHelp: "Συμπληρώστε όνομα, επώνυμο και τηλέφωνο. Το email είναι προαιρετικό.",
    notBookingYet: "Δεν είναι ακόμα κράτηση και δεν γίνεται καμία χρέωση. Η reception θα σας επιβεβαιώσει διαθεσιμότητα και τιμή.",
    privacyNotice: "Έχω ενημερωθεί ότι το Voulamandis House θα χρησιμοποιήσει τα στοιχεία μου (όνομα, επώνυμο, τηλέφωνο και email) αποκλειστικά για τη διαχείριση και απάντηση στο αίτημα διαμονής μου. Δεν θα χρησιμοποιηθούν για marketing χωρίς ξεχωριστή συγκατάθεση.",
    privacyAccepted: "Αποδοχή ενημέρωσης προσωπικών δεδομένων",
  },
  en: {
    firstName: "First name",
    lastName: "Last name",
    contactHelp: "Enter your first name, last name and phone number. Email is optional.",
    notBookingYet: "This is not a booking yet and nothing will be charged. Reception will confirm availability and price with you.",
    privacyNotice: "I understand that Voulamandis House will use my personal details (first name, last name, phone number and email) solely to manage and respond to my accommodation request. They will not be used for marketing without separate consent.",
    privacyAccepted: "Privacy notice accepted",
  },
  de: {
    firstName: "Vorname",
    lastName: "Nachname",
    contactHelp: "Geben Sie Vorname, Nachname und Telefonnummer ein. Die E-Mail-Adresse ist optional.",
    notBookingYet: "Dies ist noch keine Buchung und es wird nichts berechnet. Die Rezeption bestätigt Ihnen Verfügbarkeit und Preis.",
    privacyNotice: "Ich bin darüber informiert, dass Voulamandis House meine Daten (Vorname, Nachname, Telefonnummer und E-Mail-Adresse) ausschließlich zur Bearbeitung und Beantwortung meiner Unterkunftsanfrage verwendet. Sie werden ohne gesonderte Einwilligung nicht für Marketingzwecke verwendet.",
    privacyAccepted: "Datenschutzhinweis akzeptiert",
  },
  fr: {
    firstName: "Prénom",
    lastName: "Nom",
    contactHelp: "Indiquez votre prénom, nom et numéro de téléphone. L’e-mail est facultatif.",
    notBookingYet: "Ce n’est pas encore une réservation et aucun montant ne sera débité. La réception vous confirmera la disponibilité et le prix.",
    privacyNotice: "Je suis informé(e) que Voulamandis House utilisera mes données (prénom, nom, téléphone et e-mail) uniquement pour traiter et répondre à ma demande de séjour. Elles ne seront pas utilisées à des fins de marketing sans consentement séparé.",
    privacyAccepted: "Information sur la confidentialité acceptée",
  },
  it: {
    firstName: "Nome",
    lastName: "Cognome",
    contactHelp: "Inserite nome, cognome e numero di telefono. L’email è facoltativa.",
    notBookingYet: "Non è ancora una prenotazione e non viene addebitato nulla. La reception vi confermerà disponibilità e prezzo.",
    privacyNotice: "Sono informato/a che Voulamandis House utilizzerà i miei dati (nome, cognome, telefono ed email) esclusivamente per gestire e rispondere alla mia richiesta di soggiorno. Non saranno utilizzati per finalità di marketing senza un consenso separato.",
    privacyAccepted: "Informativa privacy accettata",
  },
  es: {
    firstName: "Nombre",
    lastName: "Apellidos",
    contactHelp: "Indiquen nombre, apellidos y teléfono. El email es opcional.",
    notBookingYet: "Todavía no es una reserva y no se cobrará nada. Recepción les confirmará la disponibilidad y el precio.",
    privacyNotice: "He sido informado/a de que Voulamandis House utilizará mis datos (nombre, apellidos, teléfono y email) únicamente para gestionar y responder a mi solicitud de estancia. No se utilizarán con fines de marketing sin un consentimiento por separado.",
    privacyAccepted: "Aviso de privacidad aceptado",
  },
  tr: {
    firstName: "Ad",
    lastName: "Soyad",
    contactHelp: "Adınızı, soyadınızı ve telefon numaranızı girin. E-posta isteğe bağlıdır.",
    notBookingYet: "Bu henüz bir rezervasyon değildir ve herhangi bir ücret alınmaz. Resepsiyon müsaitliği ve fiyatı sizinle teyit edecektir.",
    privacyNotice: "Voulamandis House’un kişisel bilgilerimi (ad, soyad, telefon ve e-posta) yalnızca konaklama talebimi yönetmek ve yanıtlamak amacıyla kullanacağı konusunda bilgilendirildim. Ayrı bir onayım olmadan pazarlama amacıyla kullanılmayacaktır.",
    privacyAccepted: "Gizlilik bildirimi kabul edildi",
  },
};

const CLOSE_DETAILS: Record<RoomFinderLanguage, string> = {
  el: "Κλείσιμο λεπτομερειών δωματίου",
  en: "Close room details",
  de: "Zimmerdetails schließen",
  fr: "Fermer les détails de la chambre",
  it: "Chiudi i dettagli della camera",
  es: "Cerrar detalles de la habitación",
  tr: "Oda ayrıntılarını kapat",
};

const COST_BREAKDOWN_COPY: Record<RoomFinderLanguage, {
  perNight: string;
  perPerson: string;
  privacyShort: string;
  privacyMore: string;
}> = {
  el: { perNight: "/βράδυ", perPerson: "/άτομο", privacyShort: "Συμφωνώ να χρησιμοποιηθούν τα στοιχεία μου μόνο για την απάντηση σε αυτό το αίτημα.", privacyMore: "Περισσότερα" },
  en: { perNight: "/night", perPerson: "/person", privacyShort: "I agree that my details are used only to reply to this request.", privacyMore: "More" },
  de: { perNight: "/Nacht", perPerson: "/Person", privacyShort: "Ich bin einverstanden, dass meine Daten nur zur Beantwortung dieser Anfrage verwendet werden.", privacyMore: "Mehr" },
  fr: { perNight: "/nuit", perPerson: "/personne", privacyShort: "J’accepte que mes données soient utilisées uniquement pour répondre à cette demande.", privacyMore: "Plus" },
  it: { perNight: "/notte", perPerson: "/persona", privacyShort: "Accetto che i miei dati siano usati solo per rispondere a questa richiesta.", privacyMore: "Altro" },
  es: { perNight: "/noche", perPerson: "/persona", privacyShort: "Acepto que mis datos se usen solo para responder a esta solicitud.", privacyMore: "Más" },
  tr: { perNight: "/gece", perPerson: "/kişi", privacyShort: "Bilgilerimin yalnızca bu talebe yanıt vermek için kullanılmasını kabul ediyorum.", privacyMore: "Daha fazla" },
};

// Greek guests often land on the English page (home page or Google). When
// they write in Greek, the conversation switches to Greek automatically.
const GREEK_LETTER = /[\u0370-\u03ff\u1f00-\u1fff]/gu;
const LATIN_LETTER = /[A-Za-z]/g;

function isGreekText(text: string) {
  const greek = text.match(GREEK_LETTER)?.length || 0;
  const latin = text.match(LATIN_LETTER)?.length || 0;
  return greek >= 2 && greek > latin;
}

function detectLanguage(): RoomFinderLanguage {
  if (typeof window === "undefined") return "en";
  const supported = ROOM_FINDER_LANGUAGES.map(([value]) => value);
  const queryLanguage = new URLSearchParams(window.location.search)
    .get("lang")
    ?.toLowerCase()
    .split("-")[0];
  const pathLanguage = window.location.pathname.split("/").filter(Boolean)[0]?.toLowerCase();
  const documentLanguage = document.documentElement.lang?.toLowerCase().split("-")[0];

  return (
    [queryLanguage, pathLanguage, documentLanguage]
      .find(value => supported.includes(value as RoomFinderLanguage)) as RoomFinderLanguage
  ) || "en";
}

function money(value: number, language: RoomFinderLanguage) {
  const locale = {
    el: "el-GR",
    en: "en-GB",
    de: "de-DE",
    fr: "fr-FR",
    it: "it-IT",
    es: "es-ES",
    tr: "tr-TR",
  } as const;

  return new Intl.NumberFormat(locale[language], {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

const ROOM_SHORT: Record<RoomFinderLanguage, string> = {
  el: "Δωμ.",
  en: "Room",
  de: "Zi.",
  fr: "Ch.",
  it: "Cam.",
  es: "Hab.",
  tr: "Oda",
};

function RoomSelectionContext({
  currentRoom,
  totalRooms,
  guests,
  groups,
  choices,
  copy,
  language,
}: {
  currentRoom: number;
  totalRooms: number;
  guests: number;
  groups: number[];
  choices: ReturnType<typeof useRoomFinder>["choices"];
  copy: (typeof ROOM_FINDER_COPY)[RoomFinderLanguage];
  language: RoomFinderLanguage;
}) {
  // Compact on purpose: on a phone the room cards (price and Select button)
  // must stay in view under it. Booking slots are called "choices" so they
  // never clash with the property's own room numbers shown on the cards.
  return (
    <section
      data-room-selection-context="true"
      aria-label={`${copy.choosingRoom(currentRoom, totalRooms)}: ${copy.choosingHint(guests)}`}
      className="msg relative overflow-hidden rounded-[20px] border border-[#e3b08d] bg-[linear-gradient(135deg,_#fff7ee_0%,_#fffdf9_70%)] px-3 py-2.5 shadow-[0_6px_16px_rgba(111,72,39,.08)] sm:ml-10"
    >
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-[#c66a34]" />
      <div className="flex items-center gap-2.5 pl-1">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#c66a34] text-[13px] font-black text-white [font-variant-numeric:tabular-nums]"
        >
          {currentRoom}/{totalRooms}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="line-clamp-2 text-[16px] font-black leading-5 text-[#332c25]">{copy.choosingHint(guests)}</h2>
          <p className="truncate text-xs font-semibold leading-4 text-[#8a6a4e]">{copy.choosingRoom(currentRoom, totalRooms)}</p>
        </div>
      </div>

      <ol
        className="mt-2 grid gap-1.5 pl-1"
        style={{ gridTemplateColumns: `repeat(${totalRooms}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: totalRooms }, (_, index) => {
          const room = index + 1;
          const choice = choices.find(item => item.group === room);
          const isCurrent = room === currentRoom;
          const isComplete = room < currentRoom && Boolean(choice);
          const slotGuests = groups[index] || 0;

          return (
            <li
              key={room}
              aria-current={isCurrent ? "step" : undefined}
              aria-label={[
                copy.roomStepLabel(room),
                slotGuests ? copy.guestLabel(slotGuests) : "",
                isCurrent ? copy.currentStep : choice?.offer.name || "",
              ].filter(Boolean).join(" · ")}
              className={`flex min-w-0 items-center gap-1.5 rounded-full border px-2 py-1 text-[12px] font-bold leading-4 ${
                isCurrent
                  ? "border-[#c66a34] bg-[#c66a34] text-white"
                  : isComplete
                    ? "border-[#bdc9ae] bg-[#eef3e8] text-[#51633f]"
                    : "border-[#ded5c9] bg-white/80 text-[#81766a]"
              }`}
            >
              <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-black ${
                isCurrent ? "bg-white text-[#b75b2e]" : isComplete ? "bg-[#66714f] text-white" : "bg-[#eee8df] text-[#81766a]"
              }`}>
                {isComplete ? <Check className="h-3 w-3" aria-hidden="true" /> : room}
              </span>
              <span className="truncate">
                {isComplete && choice
                  ? `${ROOM_SHORT[language]} ${choice.offer.roomNumber}`
                  : slotGuests ? copy.guestLabel(slotGuests) : copy.roomStepLabel(room)}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function RoomFinderProduction({
  initialLanguage = "en",
}: {
  initialLanguage?: RoomFinderLanguage;
}) {
  const router = useRouter();
  const [language, setLanguage] = useState<RoomFinderLanguage>(initialLanguage);
  const finder = useRoomFinder(language);
  const copy = ROOM_FINDER_COPY[language];
  const breakdownCopy = COST_BREAKDOWN_COPY[language];
  const contactCopy = CONTACT_PRIVACY_COPY[language];
  const [detail, setDetail] = useState<RoomOffer | null>(null);
  const [contact, setContact] = useState({ firstName: "", lastName: "", phone: "", email: "" });
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [showMissing, setShowMissing] = useState(false);
  const [sendStatus, setSendStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [leadStatus, setLeadStatus] = useState<LeadStatus>("idle");
  const [hiddenQuickReplyPromptId, setHiddenQuickReplyPromptId] = useState<string | null>(null);
  const [breakfastChoicePending, setBreakfastChoicePending] = useState<boolean | null>(null);
  const shellRef = useRef<HTMLElement>(null);
  const feedRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const [isWide, setIsWide] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(ROOMS_GRID_QUERY);
    const sync = () => setIsWide(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  const composerInputRef = useRef<HTMLTextAreaElement>(null);
  const stickToBottomRef = useRef(true);
  const lastFollowedUserMessageRef = useRef<string | null>(null);
  const [hasUnseenMessages, setHasUnseenMessages] = useState(false);
  const detailDialogRef = useRef<HTMLElement>(null);
  const detailCloseRef = useRef<HTMLButtonElement>(null);
  const detailTriggerRef = useRef<HTMLElement | null>(null);
  const autoLanguageSwitched = useRef(false);
  // Room number from a room page's "Check availability" button (?room=N).
  const pendingRoomFocus = useRef<number | null>(null);
  // Rooms of a category page's "Check availability" button (?rooms=1,3,4).
  const pendingCategoryFocus = useRef<number[] | null>(null);
  const pendingAutoLanguageMessage = useRef<string | null>(null);

  // Room-type cards already in the chat follow a language switch.
  const showsRoomTypes = finder.messages.some(message => message.kind === "room_types");
  const roomTypesLoaded = finder.roomTypes.length > 0;
  useEffect(() => {
    if (showsRoomTypes && !roomTypesLoaded) void finder.loadRoomTypes(language);
  },[showsRoomTypes, roomTypesLoaded, language]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = Number(params.get("room"));
    const categoryParam = (params.get("rooms") || "")
      .split(",")
      .map(Number)
      .filter(room => Number.isInteger(room) && room >= 1 && room <= 10);
    if (Number.isInteger(roomParam) && roomParam >= 1 && roomParam <= 10) {
      pendingRoomFocus.current = roomParam;
    } else if (categoryParam.length) {
      pendingCategoryFocus.current = categoryParam;
    }
    if (params.has("room") || params.has("rooms")) {
      // Keep the address clean so a reload or shared link starts fresh.
      const url = new URL(window.location.href);
      url.searchParams.delete("room");
      url.searchParams.delete("rooms");
      window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
    }
    const detected = detectLanguage();
    if (detected !== language) setLanguage(detected);
  }, []);

  // Ref 19: on the first load the conversation saved in this tab comes back
  // (e.g. after the phone reloaded the page on returning from WhatsApp). A
  // link from a room page (?room=N / ?rooms=…) starts a fresh conversation.
  const restoredLanguage = useRef<string | null>(null);
  useEffect(() => {
    document.documentElement.lang = language;
    if (restoredLanguage.current === null) {
      const fromRoomLink = Boolean(pendingRoomFocus.current || pendingCategoryFocus.current);
      restoredLanguage.current = !fromRoomLink && finder.restoreSaved() ? language : "";
    }
    if (restoredLanguage.current === language) return;
    restoredLanguage.current = "";
    finder.reset();
    setDetail(null);
    setContact({ firstName: "", lastName: "", phone: "", email: "" });
    setPrivacyAccepted(false);
    setSendStatus("idle");
    setHiddenQuickReplyPromptId(null);
    setBreakfastChoicePending(null);
  }, [language]);

  // After the reset above: note the room the guest came for, once the welcome
  // has finished appearing.
  useEffect(() => {
    const room = pendingRoomFocus.current;
    const category = pendingCategoryFocus.current;
    if (!room && !category) return;
    // Cleared only when it fires: a language change in between reschedules it
    // for the conversation in the new language.
    const timer = window.setTimeout(() => {
      if (room && pendingRoomFocus.current === room) {
        pendingRoomFocus.current = null;
        finder.focusRoomFromLink(room);
      } else if (category && pendingCategoryFocus.current === category) {
        pendingCategoryFocus.current = null;
        finder.focusCategoryFromLink(category);
      }
    }, 1_500);
    return () => window.clearTimeout(timer);
  }, [language]);

  // Runs after the reset above, so the guest's Greek message is answered by
  // the conversation that is now in Greek.
  useEffect(() => {
    const pending = pendingAutoLanguageMessage.current;
    if (!pending || language !== "el") return;
    pendingAutoLanguageMessage.current = null;
    void finder.submit(undefined, pending);
  }, [language]);

  function submitComposer(event: FormEvent) {
    const text = finder.input.trim();
    if (
      text
      && language !== "el"
      && !autoLanguageSwitched.current
      && !finder.typing
      && finder.step !== "searching"
      && isGreekText(text)
    ) {
      event.preventDefault();
      autoLanguageSwitched.current = true;
      pendingAutoLanguageMessage.current = text;
      finder.setInput("");
      setLanguage("el");
      // Update the address without a navigation: the English and Greek pages
      // are different routes, and navigating would remount the chat.
      window.history.replaceState(window.history.state, "", ROOM_FINDER_HREFS.el);
      return;
    }
    void finder.submit(event);
  }

  useEffect(() => {
    setSendStatus("idle");
  }, [finder.checkin, finder.checkout, finder.guestTotal, finder.roomCount]);

  useEffect(() => {
    if (finder.step !== "breakfast") setBreakfastChoicePending(null);
  }, [finder.step]);

  useEffect(() => {
    // Any new guest action (typed message, chip, room "Select", breakfast
    // choice) resumes following the conversation, so the next step always
    // comes into view, even if the assistant replies before the step changes.
    // Checked before the results early-return below, because "Select" on a
    // room card is sent while the results are still on screen. Later updates
    // to the same message (e.g. its reaction) must not override scrolling up.
    const latestUserMessage = [...finder.messages].reverse().find(message => message.role === "user");
    if (latestUserMessage && latestUserMessage.id !== lastFollowedUserMessageRef.current) {
      lastFollowedUserMessageRef.current = latestUserMessage.id;
      stickToBottomRef.current = true;
      setHasUnseenMessages(false);
    }

    // While the "one more night" offer is open the results are held back, so
    // the feed keeps following the conversation down to the offer buttons.
    // Once the guest writes again after the results, the conversation
    // continues below the cards, so the feed follows it down again.
    const resultsAnchorIndex = finder.messages.map(message => message.kind).lastIndexOf("offers");
    const conversationAfterResults = resultsAnchorIndex >= 0 && resultsAnchorIndex < finder.messages.length - 1;
    if (!conversationAfterResults
      && (finder.step === "searching" || (finder.step === "selecting" && finder.visibleOffers.length > 0 && !finder.resultsHeld))) {
      return;
    }

    // The open contact form is taller than the screen: keep the reply above it in view.
    const formOpened = finder.messages.at(-1)?.kind === "lead"
      && (Boolean(finder.nearbyStayNote) || Boolean(finder.messages.at(-1)?.leadMode));
    if (!stickToBottomRef.current && !formOpened) {
      setHasUnseenMessages(true);
      return;
    }
    const frame = requestAnimationFrame(() => {
      if (formOpened) {
        [...(feedRef.current?.querySelectorAll("[data-chat-message]") ?? [])].at(-1)?.scrollIntoView({ block: "start", behavior: "smooth" });
        return;
      }
      feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior: "smooth" });
    });
    return () => cancelAnimationFrame(frame);
  }, [finder.messages, finder.step, finder.typing, finder.choices, finder.visibleOffers.length, finder.resultsHeld, sendStatus]);

  useEffect(() => {
    if (finder.step !== "searching") return;
    // Close the on-screen keyboard so results get the full screen. On desktop
    // the composer keeps focus, as in any chat.
    if (isTouchKeyboardDevice()) composerInputRef.current?.blur();
  }, [finder.step]);

  useEffect(() => {
    if (finder.visibleOffers.length === 0 || !["searching", "selecting"].includes(finder.step)) return;
    if (finder.resultsHeld) return;

    if (isTouchKeyboardDevice()) composerInputRef.current?.blur();
    stickToBottomRef.current = false;
    setHasUnseenMessages(false);

    const scrollToResults = (behavior: ScrollBehavior) => {
      // Other dates or a room change need the explanation above the cards, so
      // the message leads and the cards follow it.
      const explained = finder.visibleOffers.some(offer => offer.alternativeCheckin || offer.category === "split");
      const target = explained
        ? resultsRef.current?.closest("[data-chat-message]") ?? resultsRef.current
        : resultsRef.current;
      target?.scrollIntoView({ block: "start", behavior });
    };

    const frame = requestAnimationFrame(() => scrollToResults("smooth"));
    const settleTimer = window.setTimeout(() => scrollToResults("auto"), 300);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settleTimer);
    };
  }, [finder.activeGroup, finder.step, finder.visibleOffers.length, finder.resultsHeld]);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    const visualViewport = window.visualViewport;
    let viewportFrame: number | null = null;

    const syncViewport = () => {
      viewportFrame = null;
      const viewport = window.visualViewport;
      const visibleHeight = Math.max(320, Math.round(viewport?.height ?? window.innerHeight));
      const offsetTop = Math.max(0, Math.round(viewport?.offsetTop ?? 0));
      const layoutHeight = Math.max(window.innerHeight, document.documentElement.clientHeight);
      const keyboardOpen = Boolean(viewport && layoutHeight - viewport.height > 120);

      shell.style.setProperty("--rf-visual-height", `${visibleHeight}px`);
      shell.style.setProperty("--rf-visual-offset-top", `${offsetTop}px`);
      shell.dataset.keyboardOpen = keyboardOpen ? "true" : "false";

      if (document.activeElement === composerInputRef.current) {
        requestAnimationFrame(() => {
          feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior: "auto" });
        });
      }
    };

    const scheduleViewportSync = () => {
      if (viewportFrame !== null) cancelAnimationFrame(viewportFrame);
      viewportFrame = requestAnimationFrame(syncViewport);
    };

    syncViewport();
    visualViewport?.addEventListener("resize", scheduleViewportSync);
    visualViewport?.addEventListener("scroll", scheduleViewportSync);
    window.addEventListener("resize", scheduleViewportSync);
    window.addEventListener("orientationchange", scheduleViewportSync);

    return () => {
      if (viewportFrame !== null) cancelAnimationFrame(viewportFrame);
      visualViewport?.removeEventListener("resize", scheduleViewportSync);
      visualViewport?.removeEventListener("scroll", scheduleViewportSync);
      window.removeEventListener("resize", scheduleViewportSync);
      window.removeEventListener("orientationchange", scheduleViewportSync);
    };
  }, []);

  useEffect(() => {
    if (!detail) return;

    const frame = requestAnimationFrame(() => detailCloseRef.current?.focus());

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setDetail(null);
        return;
      }
      if (event.key !== "Tab") return;

      const dialog = detailDialogRef.current;
      if (!dialog) return;
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )).filter(element => !element.hasAttribute("hidden"));

      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", handleKeyDown);
      const trigger = detailTriggerRef.current;
      requestAnimationFrame(() => trigger?.focus());
    };
  }, [detail]);

  useLayoutEffect(() => {
    const composer = composerInputRef.current;
    if (!composer) return;
    composer.style.height = "auto";
    composer.style.height = `${Math.min(composer.scrollHeight, COMPOSER_MAX_HEIGHT_PX)}px`;
    composer.style.overflowY = composer.scrollHeight > COMPOSER_MAX_HEIGHT_PX ? "auto" : "hidden";
  }, [finder.input]);

  function handleFeedScroll() {
    const feed = feedRef.current;
    if (!feed) return;
    const nearBottom = feed.scrollHeight - feed.scrollTop - feed.clientHeight < STICK_TO_BOTTOM_THRESHOLD_PX;
    stickToBottomRef.current = nearBottom;
    if (nearBottom) setHasUnseenMessages(false);
  }

  function jumpToLatest() {
    stickToBottomRef.current = true;
    setHasUnseenMessages(false);
    feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior: "smooth" });
  }

  function changeLanguage(next: RoomFinderLanguage) {
    if (finder.typing || finder.step === "searching") return;
    setLanguage(next);
    router.replace(ROOM_FINDER_HREFS[next], { scroll: false });
  }

  function openRoomDetail(offer: RoomOffer) {
    detailTriggerRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    if (isTouchKeyboardDevice()) composerInputRef.current?.blur();
    setDetail(offer);
  }

  function openWhatsApp(text: string) {
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  // A split stay is one offer covering two rooms; reception needs the exact
  // nights in each room (and the guest allocation) to enter the booking.
  function splitStayLines(offer: RoomOffer) {
    if (offer.recoveryType !== "split" || !offer.recoverySummary) return [] as string[];
    return offer.recoverySummary.split("; ").map(segment => `  ↳ ${segment}`);
  }

  function whatsappContext(base: string, includeSelectedRooms = false) {
    const selectedRooms = includeSelectedRooms
      ? finder.choices.flatMap(choice => [
          `${choice.offer.name} · ${money(choice.offer.directTotal, language)}${choice.offer.promoLabel ? ` · 🏷️ ${choice.offer.promoLabel}` : ""}`,
          ...splitStayLines(choice.offer),
        ])
      : [];

    return [
      base,
      stayRange(finder.checkin, finder.checkout, language),
      finder.guestTotal ? copy.guestLabel(finder.guestTotal) : "",
      finder.roomCount ? copy.roomLabel(finder.roomCount) : "",
      ...selectedRooms,
    ]
      .filter(Boolean)
      .join("\n");
  }

  function chooseBreakfast(value: boolean) {
    if (breakfastChoicePending !== null) return;
    setBreakfastChoicePending(value);
    void finder.chooseBreakfast(value);
  }

  async function sendRequest() {
    if (missingFields.length) {
      setShowMissing(true);
      const field = document.getElementById(missingFields[0].id);
      field?.focus({ preventScroll: true });
      field?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setShowMissing(false);

    setSendStatus("sending");
    const breakfastTotal = finder.breakfast
      ? finder.choices.reduce((sum, choice) => sum + Number(choice.offer.breakfastTotalIfAdded || 0), 0)
      : 0;
    const roomTotal = finder.choices.reduce((sum, choice) => sum + choice.offer.directTotal, 0);
    const summary = [
      stayRange(finder.checkin, finder.checkout, language),
      ...(finder.arrivalTime ? [`${arrivalTimeLabel(language)}: ${finder.arrivalTime}`] : []),
      copy.guestLabel(finder.guestTotal),
      ...(finder.childrenNote ? [`${childrenLabel(language)}: ${finder.childrenNote}`] : []),
      ...finder.choices.flatMap(choice => [
        `${choice.offer.name}: ${money(choice.offer.directTotal, language)}${choice.offer.promoLabel ? ` · 🏷️ ${choice.offer.promoLabel}` : ""}`,
        ...splitStayLines(choice.offer),
      ]),
      ...(finder.breakfast ? [`${copy.breakfastLabel}: ${money(breakfastTotal, language)}`] : []),
      `${copy.total}: ${money(roomTotal + breakfastTotal, language)}`,
      ...(cancellation ? [`${cancellation.title}: ${cancellation.text}`] : []),
    ].join("\n");
    const fullName = `${contact.firstName.trim()} ${contact.lastName.trim()}`;
    const privacyAcceptedAt = new Date().toISOString();

    try {
      const response = await fetch("/api/ai-assistant/summary-email/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "ai-room-finder",
          subject: `AI Room Finder — ${fullName}`,
          message: `${copy.contactTitle}\n\n${summary}\n\n${contactCopy.firstName}: ${contact.firstName.trim()}\n${contactCopy.lastName}: ${contact.lastName.trim()}\n${copy.phone}: ${contact.phone.trim()}\n${copy.email}: ${contact.email.trim() || "—"}\n${contactCopy.privacyAccepted}: ${privacyAcceptedAt}`,
          guest: {
            ...contact,
            name: fullName,
            privacyAccepted: true,
            privacyAcceptedAt,
          },
          // The guest receives a copy of this summary in their language.
          ...(contact.email.trim() ? { guestCopy: { language, lines: summary.split("\n"), highlight: cancellation?.date } } : {}),
        }),
      });
      if (!response.ok) throw new Error("Request send failed");
      setSendStatus("sent");
      trackLead("ai_room_finder_request", { lead_channel: "email", nights: finder.nights, guests: finder.guestTotal });
    } catch {
      setSendStatus("error");
    }
  }

  const homeHref = language === "en" ? "/" : `/${language}/`;
  const inputEnabled = finder.step !== "searching" && !finder.typing;
  const inputPlaceholder = finder.step === "searching"
    ? copy.waitingPlaceholder
    : CORE_INPUT_STEPS.has(finder.step)
      ? copy.placeholder
      : copy.changePlaceholder;
  const breakfastOfferTotal = finder.choices.reduce(
    (sum, choice) => sum + Number(choice.offer.breakfastTotalIfAdded || 0),
    0,
  );
  const breakfastTotal = finder.breakfast ? breakfastOfferTotal : 0;
  const breakfastUnitPrice = finder.guestTotal > 0 && finder.nights > 0
    ? breakfastOfferTotal / (finder.guestTotal * finder.nights)
    : 0;
  const roomTotal = finder.choices.reduce((sum, choice) => sum + choice.offer.directTotal, 0);
  const stay = stayRange(finder.checkin, finder.checkout, language);
  const guestSummary = finder.guestTotal ? copy.guestLabel(finder.guestTotal) : "";
  const roomSummary = finder.roomCount ? copy.roomLabel(finder.roomCount) : "";
  const bookingSummary = [stay, guestSummary, roomSummary].filter(Boolean).join(", ");
  const missingFields = [
    !contact.firstName.trim() && { id: "room-finder-first-name", label: contactCopy.firstName },
    !contact.lastName.trim() && { id: "room-finder-last-name", label: contactCopy.lastName },
    !contact.phone.trim() && { id: "room-finder-phone", label: copy.phone },
    !privacyAccepted && { id: "room-finder-privacy", label: MISSING_FIELDS_COPY[language].privacy },
  ].filter(Boolean) as { id: string; label: string }[];
  const isMissing = (id: string) => showMissing && missingFields.some(field => field.id === id);
  const latestLeadMessageId = [...finder.messages]
    .reverse()
    .find(message => message.kind === "lead")?.id;
  const latestLeadMode = finder.messages.find(message => message.id === latestLeadMessageId)?.leadMode;
  // A form with its own reason (price, hold) is a new request, even after an earlier one was sent.
  useEffect(() => {
    if (latestLeadMode) setLeadStatus("idle");
  }, [latestLeadMessageId, latestLeadMode]);
  const guestMessages = finder.messages
    .filter(message => message.role === "user")
    .slice(-6)
    .map(message => message.content.slice(0, 600));
  // The room cards sit right under the latest results message, so anything
  // the guest writes afterwards continues below them, like any chat.
  const resultsAnchorMessageId = [...finder.messages]
    .reverse()
    .find(message => message.kind === "offers")?.id;
  const lastAssistantMessageId = [...finder.messages]
    .reverse()
    .find(message => message.role === "assistant")?.id;
  const latestAssistantText = [...finder.messages]
    .reverse()
    .find(message => message.role === "assistant")?.content || "";
  const awaitingStepTransition = finder.messages[finder.messages.length - 1]?.role === "user";
  const quickRepliesHidden = awaitingStepTransition
    || (!!lastAssistantMessageId && hiddenQuickReplyPromptId === lastAssistantMessageId);
  // Results, "no availability" and the summary are never a dead end: the guest
  // can change dates, change the party or start again from right there.
  const [undoSnapshot, setUndoSnapshot] = useState<RoomFinderConversationState | null>(null);
  useEffect(() => {
    if (!undoSnapshot) return;
    const timer = window.setTimeout(() => setUndoSnapshot(null), NEW_SEARCH_UNDO_MS);
    return () => window.clearTimeout(timer);
  }, [undoSnapshot]);
  // Anything the guest does next closes the "Undo".
  const undoMessageCount = useRef(0);
  useEffect(() => {
    if (undoSnapshot && finder.messages.length > undoMessageCount.current) setUndoSnapshot(null);
  }, [finder.messages.length]);

  function undoNewSearch() {
    if (!undoSnapshot) return;
    finder.restoreSnapshot(undoSnapshot);
    setUndoSnapshot(null);
  }

  function startNewSearch() {
    if (finder.typing || finder.step === "searching") return;
    const snapshot = finder.takeSnapshot();
    finder.forgetSaved();
    finder.reset();
    undoMessageCount.current = 1;
    setUndoSnapshot(snapshot);
    setDetail(null);
    setSendStatus("idle");
    setHiddenQuickReplyPromptId(null);
    setBreakfastChoicePending(null);
  }
  const resultActionsDisabled = finder.typing || finder.step === "searching";
  // Once there are results, the dates and guests in the top bar are tappable too.
  const summaryEditable = !resultActionsDisabled
    && (finder.step === "selecting" || finder.step === "unavailable" || (finder.step === "complete" && sendStatus !== "sent"))
    && Boolean(finder.checkin && finder.checkout);
  const RESULT_ACTION_CLASS = "flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-1 rounded-2xl border border-[#e1d8cc] bg-white px-1.5 py-2 text-center text-[12.5px] font-bold leading-tight text-[#4a4339] shadow-sm transition hover:bg-[#fffaf4] active:scale-[.97] disabled:opacity-45";
  // `withRestart: false` when nothing was available: "New search" is in the
  // header (with Undo), so the no-availability answer stays short.
  const resultActions = (showChanges: boolean, withRestart = true) => (
    <div data-room-finder-result-actions="true" className="msg ml-10 mt-2">
      <div className={showChanges ? (withRestart ? "grid grid-cols-3 gap-2" : "grid grid-cols-2 gap-2") : "flex"}>
        {showChanges && (
          <>
            <button
              type="button"
              aria-label={finder.resultActions.dates}
              disabled={resultActionsDisabled}
              onClick={() => void finder.changeDates()}
              className={RESULT_ACTION_CLASS}
            >
              <CalendarDays className="h-[18px] w-[18px] text-[#8a6a4e]" aria-hidden="true" />
              <span>{finder.resultActions.datesShort}</span>
            </button>
            <button
              type="button"
              aria-label={finder.resultActions.guests}
              disabled={resultActionsDisabled}
              onClick={() => void finder.changeGuests()}
              className={RESULT_ACTION_CLASS}
            >
              <Users className="h-[18px] w-[18px] text-[#8a6a4e]" aria-hidden="true" />
              <span>{finder.resultActions.guestsShort}</span>
            </button>
          </>
        )}
        {(withRestart || !showChanges) && (
          <button
            type="button"
            disabled={resultActionsDisabled}
            onClick={startNewSearch}
            className={showChanges ? RESULT_ACTION_CLASS : `${RESULT_ACTION_CLASS} !flex-row gap-2 px-4`}
          >
            <RotateCcw className="h-[18px] w-[18px] text-[#8a6a4e]" aria-hidden="true" />
            <span>{finder.resultActions.restart}</span>
          </button>
        )}
      </div>
      {showChanges && <p className="mt-1.5 px-1 text-[12px] leading-4 text-[#8a8176]">{finder.resultActions.hint}</p>}
    </div>
  );

  const roomResultsVisible = finder.visibleOffers.length > 0
    && (finder.step === "searching" || finder.step === "selecting")
    && !finder.resultsHeld;
  const activeRoomNumber = Math.min(finder.activeGroup + 1, Math.max(finder.roomCount, 1));
  const multiRoomSelectionVisible = roomResultsVisible
    && finder.roomCount > 1
    && !finder.visibleOffers.some(offer => Boolean(offer.recoveryType));

  // Right under the cards at first; below the chat once it has moved on.
  const followUpUnderCards = roomResultsVisible && finder.messages.at(-1)?.kind === "offers";
  const followUp = finder.followUp && !finder.typing ? (
    <div data-room-finder-follow-up={finder.followUp.stage} className="space-y-3">
      {finder.followUp.question && (
        <ChatMessage message={{ id: "follow-up", role: "assistant", content: finder.followUp.question }} />
      )}
      <div className="msg ml-10 flex flex-wrap gap-2">
        {finder.followUp.answers.map((answer, index) => (
          <button
            key={answer.label}
            type="button"
            onClick={() => {
              stickToBottomRef.current = true;
              void answer.run();
            }}
            className={`min-h-12 min-w-[88px] rounded-full px-5 py-2.5 text-[15px] font-bold shadow-sm transition active:scale-[.97] ${
              index === 0 && finder.followUp?.answers.length === 2
                ? "bg-[#66714f] text-white hover:bg-[#59633f]"
                : "border border-[#d8cec1] bg-white text-[#4a4339] hover:bg-[#fffaf4]"
            }`}
          >
            {answer.label}
          </button>
        ))}
      </div>
    </div>
  ) : null;

  // Nearby-date results can arrive on different days, each with its own last free day.
  const resultArrivals = new Set(finder.visibleOffers.map(offer => offer.alternativeCheckin || finder.checkin));
  const resultsCancellation = resultArrivals.size === 1
    ? cancellationForStay(language, [...resultArrivals][0], todayInAthensIso())
    : cancellationRule(language);
  const cancellation = cancellationForStay(language, finder.checkin, todayInAthensIso());

  const roomResults = (
    <>
      {roomResultsVisible && (
        <div ref={resultsRef} data-room-results-start="true" className="space-y-3.5 scroll-mt-2">
          {multiRoomSelectionVisible && (
            <RoomSelectionContext
              key={`room-selection-${activeRoomNumber}`}
              currentRoom={activeRoomNumber}
              totalRooms={finder.roomCount}
              guests={finder.groups[finder.activeGroup] || 0}
              groups={finder.groups}
              choices={finder.choices}
              language={language}
              copy={copy}
            />
          )}
          <RoomCarousel
            offers={finder.visibleOffers}
            copy={copy}
            language={language}
            money={money}
            selectingOfferKey={finder.selectingOfferKey}
            selectionGuests={multiRoomSelectionVisible ? finder.groups[finder.activeGroup] || undefined : undefined}
            layout={isWide ? "grid" : "chat"}
            onDetails={openRoomDetail}
            onSelect={offer => void finder.selectOffer(offer)}
          />
          {resultsCancellation && (
            <p data-room-finder-cancellation="results" className="msg ml-10 rounded-2xl border border-[#eadfce] bg-white px-3.5 py-2.5 text-[13px] leading-[18px] text-[#625b52]">
              <strong className="block text-[#29251f]">{resultsCancellation.title}</strong>
              <DeadlineText text={resultsCancellation.text} date={resultsCancellation.date} />
            </p>
          )}
          {followUpUnderCards && followUp}
          {finder.step === "selecting" && resultActions(true)}
          <section className="msg ml-10 flex flex-col items-stretch gap-3 rounded-[20px] border border-[#dfd6ca] bg-white px-4 py-3 shadow-sm min-[420px]:flex-row min-[420px]:items-center">
            <p className="min-w-0 flex-1 text-sm font-semibold leading-5">{copy.whatsappHelp}</p>
            <button
              type="button"
              onClick={() => openWhatsApp(whatsappContext(copy.whatsappHelp))}
              className="flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[#287d4f] px-4 py-2.5 text-sm font-bold text-white min-[420px]:w-auto"
            >
              <MessageCircle className="h-[18px] w-[18px] shrink-0" aria-hidden="true" /> {copy.whatsapp}
            </button>
          </section>
        </div>
      )}
    </>
  );
  return (
    <main
      ref={shellRef}
      data-room-finder-shell="true"
      data-keyboard-open="false"
      className="fixed inset-x-0 top-0 flex min-h-0 w-full flex-col overflow-hidden bg-[radial-gradient(circle_at_top,_#fffaf4_0,_#f6f2eb_42%,_#f3eee6_100%)] text-[#29251f]"
      style={{
        height: "var(--rf-visual-height, 100dvh)",
        top: "var(--rf-visual-offset-top, 0px)",
      }}
    >
      <style jsx global>{`
        :root { --mandarin: #c66a34; }
        @keyframes msg { from { opacity: 0; transform: translate3d(0, 5px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
        @keyframes react { from { opacity: 0; transform: translate3d(0, 2px, 0) scale(.88); } to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); } }
        @keyframes typingDot { 0%,60%,100% { opacity: .35; transform: translateY(0); } 30% { opacity: 1; transform: translateY(-4px); } }
        .msg { animation: msg .22s ease-out both; }
        .reaction { animation: react .22s ease-out both; }
        .typing-dot { display: block; width: 6px; height: 6px; border-radius: 9999px; background: #746b60; animation: typingDot 1.05s ease-in-out infinite; }
        .typing-dot:nth-child(2) { animation-delay: .14s; }
        .typing-dot:nth-child(3) { animation-delay: .28s; }
        [data-room-finder-shell="true"] { overscroll-behavior: none; }
        .room-finder-composer {
          padding: .75rem;
          padding-bottom: max(.75rem, env(safe-area-inset-bottom));
        }
        [data-room-finder-shell="true"][data-keyboard-open="true"] .room-finder-composer {
          padding-bottom: .75rem;
        }
        @media (prefers-reduced-motion: reduce) {
          [data-room-finder-shell="true"] .msg,
          [data-room-finder-shell="true"] .reaction,
          [data-room-finder-shell="true"] .typing-dot {
            animation: none !important;
            transform: none !important;
          }
          [data-room-finder-shell="true"] * {
            scroll-behavior: auto !important;
          }
        }
      `}</style>

      <header className="shrink-0 border-b border-[#ded5c9] bg-[#fbf8f3]/95 pt-[env(safe-area-inset-top)] shadow-[0_3px_14px_rgba(70,55,35,.05)]">
        <div className="mx-auto flex h-[62px] max-w-3xl items-center gap-1.5 px-2.5">
          <a
            href={homeHref}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#625b52] transition hover:bg-white active:scale-[.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9d8268]"
            aria-label={CHAT_UI_LABELS[language].home}
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </a>
          <div className="relative hidden h-9 w-9 shrink-0 overflow-hidden rounded-full bg-white ring-2 ring-white shadow-sm min-[400px]:block">
            <Image
              src="/favicon/vh-heart-128.webp"
              alt="Voulamandis House"
              fill
              sizes="36px"
              className="object-contain p-1"
            />
          </div>
          <div className="min-w-0 flex-1 pl-1">
            <h1 className="truncate text-[18px] font-black leading-tight sm:text-[20px]">Voulamandis House</h1>
            <div className="mt-0.5 flex min-w-0 items-center gap-1.5 whitespace-nowrap text-[12px] text-[#746b60]">
              <span className="truncate font-semibold">AI Room Finder</span>
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#718b52]" />
              <span className="hidden truncate min-[420px]:inline">{copy.online}</span>
            </div>
          </div>
          <div className="relative h-10 w-[58px] shrink-0">
            <div className="pointer-events-none flex h-full items-center justify-center gap-1 rounded-full border border-[#d8cec1] bg-white text-xs font-black shadow-sm">
              {language.toUpperCase()} <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
            <select
              aria-label={copy.languageLabel}
              value={language}
              disabled={finder.typing || finder.step === "searching"}
              onChange={event => changeLanguage(event.target.value as RoomFinderLanguage)}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-wait"
            >
              {ROOM_FINDER_LANGUAGES.map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            aria-label={copy.newSearch}
            title={copy.newSearch}
            onClick={startNewSearch}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d8cec1] bg-white text-[#5f574d] shadow-sm transition hover:bg-[#fffaf4] active:scale-[.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9d8268]"
          >
            <RotateCcw className="h-[19px] w-[19px]" aria-hidden="true" />
          </button>
        </div>
      </header>

      {bookingSummary && (
        <div data-room-finder-summary="true" className="shrink-0 border-b border-[#e5ddd2] bg-[#f9f5ef] px-3 py-1.5">
          <div className="mx-auto flex max-w-3xl items-center">
            <div
              aria-label={bookingSummary}
              className="relative flex h-11 min-w-0 flex-1 items-center rounded-full border border-dashed border-[#d8cec1] bg-white pl-3.5 pr-2.5 text-[12.5px] sm:pl-5 sm:pr-3 sm:text-[14px] font-semibold text-[#625b52] shadow-[0_6px_16px_rgba(70,55,35,.06)]"
            >
              <span
                aria-hidden="true"
                className="absolute -left-[6px] top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-[1.5px] bg-[#f6f2eb] [border-color:var(--mandarin)]"
              />
              <div className="flex min-w-0 flex-1 items-center justify-center overflow-hidden">
                {stay && (summaryEditable ? (
                  <button
                    type="button"
                    aria-label={finder.resultActions.dates}
                    onClick={() => void finder.changeDates()}
                    className="h-11 min-w-0 truncate rounded-lg underline sm:px-1.5 decoration-[#a8937c] decoration-dashed underline-offset-4 transition hover:text-[#2f261f] [font-variant-numeric:tabular-nums]"
                  >
                    {stay}
                  </button>
                ) : (
                  <span className="min-w-0 truncate [font-variant-numeric:tabular-nums]">{stay}</span>
                ))}
                {stay && guestSummary && (
                  <span aria-hidden="true" className="mx-1.5 h-3 shrink-0 border-l sm:mx-2 border-dashed border-[#d8cec1]" />
                )}
                {guestSummary && (summaryEditable ? (
                  <button
                    type="button"
                    aria-label={finder.resultActions.guests}
                    onClick={() => void finder.changeGuests()}
                    className="h-11 min-w-0 truncate rounded-lg underline sm:px-1.5 decoration-[#a8937c] decoration-dashed underline-offset-4 transition hover:text-[#2f261f]"
                  >
                    {guestSummary}
                  </button>
                ) : (
                  <span className="min-w-0 truncate">{guestSummary}</span>
                ))}
                {(stay || guestSummary) && roomSummary && (
                  <span aria-hidden="true" className="mx-1.5 h-3 shrink-0 border-l sm:mx-2 border-dashed border-[#d8cec1]" />
                )}
                {roomSummary && (
                  <span className="min-w-0 truncate">{roomSummary}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Screen readers hear only the newest assistant message, not every card and form. */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {finder.typing ? CHAT_UI_LABELS[language].typing : latestAssistantText}
      </div>

      <div
        ref={feedRef}
        data-room-finder-feed="true"
        aria-label="AI Room Finder"
        aria-busy={finder.typing}
        onScroll={handleFeedScroll}
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        <div className="mx-auto flex min-h-full max-w-3xl flex-col px-3.5 pb-7 pt-4 sm:px-5 sm:pt-5">
          <div className="space-y-3.5">
            {finder.messages.map(message => (
              <div key={message.id} data-chat-message="true" className="scroll-mt-6">
                <ChatMessage message={message} />
                {message.kind === "room_types" && (
                  <RoomTypeCards roomTypes={finder.roomTypes} language={language} />
                )}
                {message.id === resultsAnchorMessageId && roomResults}
                {message.kind === "room_info" && message.roomNumber ? (
                  <RoomInfoCard language={language} roomNumber={message.roomNumber} />
                ) : null}
                {message.kind === "lead"
                  && message.id === latestLeadMessageId
                  && finder.canRetryAvailability
                  && !finder.typing && (
                  <div className="msg ml-10 mt-2">
                    <button
                      type="button"
                      onClick={() => void finder.retryAvailability()}
                      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#c66a34] px-4 font-bold text-white shadow-sm transition hover:bg-[#ad572a] active:scale-[.97] sm:w-auto"
                    >
                      <RotateCcw className="h-5 w-5" aria-hidden="true" />
                      {finder.retryLabel}
                    </button>
                  </div>
                )}
                {message.kind === "lead"
                  && message.id === latestLeadMessageId
                  && finder.step === "unavailable"
                  && !finder.typing
                  && resultActions(Boolean(finder.checkin && finder.checkout), false)}
                {message.kind === "lead" && (
                  <RoomFinderLeadCard
                    language={language}
                    callNumber={CALL_NUMBER}
                    privacyShort={breakdownCopy.privacyShort}
                    privacyMore={breakdownCopy.privacyMore}
                    privacyNotice={contactCopy.privacyNotice}
                    bookingFacts={[
                      stay,
                      finder.arrivalTime ? `${arrivalTimeLabel(language)}: ${finder.arrivalTime}` : "",
                      guestSummary,
                      finder.childrenNote ? `${childrenLabel(language)}: ${finder.childrenNote}` : "",
                      roomSummary,
                      finder.nearbyStayNote,
                      ...(message.leadFacts || []),
                    ].filter(Boolean)}
                    guestMessages={guestMessages}
                    reason={message.content}
                    status={leadStatus}
                    onStatusChange={setLeadStatus}
                    onWhatsApp={() => openWhatsApp(whatsappContext(copy.whatsappHelp))}
                    showForm={message.id === latestLeadMessageId}
                    collapsed={Boolean(finder.unavailableSearch) && finder.step === "unavailable" && !finder.nearbyStayNote}
                    watch={finder.step === "unavailable" ? finder.unavailableSearch : null}
                    mode={message.leadMode}
                  />
                )}
                {message.kind === "contact" && (
                  <section
                    aria-label={`${CALL_LABEL[language]} / ${copy.whatsapp}`}
                    className="msg ml-10 mt-2 grid grid-cols-2 gap-2 rounded-[22px] border border-[#dfd6ca] bg-white p-3 shadow-sm"
                  >
                    <a
                      href={`tel:${CALL_NUMBER}`}
                      aria-label={`${CALL_LABEL[language]} ${CALL_NUMBER}`}
                      className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#c66a34] px-3 font-bold text-white transition hover:bg-[#ad572a] active:scale-[.97]"
                    >
                      <Phone className="h-5 w-5" aria-hidden="true" />
                      {CALL_LABEL[language]}
                    </a>
                    <button
                      type="button"
                      onClick={() => openWhatsApp(whatsappContext(copy.whatsappHelp))}
                      aria-label={copy.whatsapp}
                      className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#287d4f] px-3 font-bold text-white transition hover:bg-[#20663f] active:scale-[.97]"
                    >
                      <MessageCircle className="h-5 w-5" aria-hidden="true" />
                      {copy.whatsapp}
                    </button>
                  </section>
                )}
                {finder.canGoBack
                  && !finder.typing
                  && !quickRepliesHidden
                  && message.role === "assistant"
                  && message.id === lastAssistantMessageId && (
                    <div className="ml-10 mt-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          // The question we go back to was answered before;
                          // show its calendar / buttons again.
                          setHiddenQuickReplyPromptId(null);
                          finder.goBack();
                        }}
                        aria-label={copy.backLabel}
                        title={copy.backLabel}
                        className="inline-flex min-h-11 items-center gap-1 rounded-full border border-[#ddd3c6] bg-[#fbf8f3] px-3 text-xs font-bold text-[#625b52] shadow-sm transition hover:bg-white active:scale-[.97]"
                      >
                        <span aria-hidden="true">←</span>
                        {copy.backLabel}
                      </button>
                    </div>
                  )}
              </div>
            ))}
            {finder.typing && !finder.reactionPending && <TypingIndicator label={CHAT_UI_LABELS[language].typing} />}

            {(finder.step === "checkin" || (finder.step === "checkout" && finder.checkin))
              && !quickRepliesHidden
              && !finder.typing && (
              <DatePickReply
                key={finder.step}
                field={finder.step === "checkout" ? "checkout" : "checkin"}
                language={language}
                min={finder.step === "checkout" ? addDaysToIsoDate(finder.checkin, 1) || todayInAthensIso() : todayInAthensIso()}
                checkin={finder.checkin}
                onPick={iso => {
                  if (lastAssistantMessageId) setHiddenQuickReplyPromptId(lastAssistantMessageId);
                  void finder.chooseDate(iso);
                }}
              />
            )}
            {finder.step === "rooms" && !quickRepliesHidden && (
              <IconReplies
                values={[1, 2, 3]}
                icon={<BedDouble className="h-5 w-5" />}
                label={copy.roomLabel}
                onSelect={value => {
                  if (lastAssistantMessageId) setHiddenQuickReplyPromptId(lastAssistantMessageId);
                  void finder.chooseRooms(value);
                }}
              />
            )}
            {finder.step === "guests" && !quickRepliesHidden && (
              <IconReplies
                values={[1, 2, 3, 4, 5]}
                icon={<User className="h-5 w-5" />}
                label={copy.guestLabel}
                onSelect={value => {
                  if (lastAssistantMessageId) setHiddenQuickReplyPromptId(lastAssistantMessageId);
                  void finder.chooseGuests(value);
                }}
              />
            )}

            {finder.extensionPending && !finder.typing && (
              <div data-room-finder-stay-extension="true" className="msg ml-10 flex flex-col gap-2 min-[420px]:flex-row">
                <button
                  type="button"
                  onClick={() => void finder.acceptStayExtension()}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#66714f] px-5 py-2.5 text-[15px] font-bold text-white shadow-sm transition hover:bg-[#59633f] active:scale-[.97]"
                >
                  <CalendarDays className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                  {finder.stayExtensionLabel}
                </button>
                <button
                  type="button"
                  onClick={() => void finder.declineStayExtension()}
                  className="min-h-12 rounded-full border border-[#d8cec1] bg-white px-5 py-2.5 text-[15px] font-bold text-[#4a4339] shadow-sm transition hover:bg-[#fffaf4] active:scale-[.97]"
                >
                  {finder.stayExtensionDeclineLabel}
                </button>
              </div>
            )}

            {finder.stayQuestionAnswers && !finder.typing && (
              <div data-room-finder-stay-question="true" className="msg ml-10 flex flex-col gap-2 min-[420px]:flex-row">
                <button
                  type="button"
                  onClick={() => void finder.answerStayQuestion(true)}
                  className="min-h-12 rounded-full bg-[#66714f] px-5 py-2.5 text-[15px] font-bold text-white shadow-sm transition hover:bg-[#59633f] active:scale-[.97]"
                >
                  {finder.stayQuestionAnswers.yes}
                </button>
                <button
                  type="button"
                  onClick={() => void finder.answerStayQuestion(false)}
                  className="min-h-12 rounded-full border border-[#d8cec1] bg-white px-5 py-2.5 text-[15px] font-bold text-[#4a4339] shadow-sm transition hover:bg-[#fffaf4] active:scale-[.97]"
                >
                  {finder.stayQuestionAnswers.no}
                </button>
              </div>
            )}

            {!resultsAnchorMessageId && roomResults}

            {!followUpUnderCards && followUp}

            {finder.step === "breakfast" && (
              <>
                <SelectedRoomCard
                  choices={finder.choices}
                  copy={copy}
                  language={language}
                  checkin={finder.checkin}
                  checkout={finder.checkout}
                  money={money}
                />
                <div className="msg ml-10 rounded-[20px] rounded-bl-[6px] border border-[#dfd6ca] bg-white px-4 py-3 text-[15px] shadow-sm">
                  <p>{copy.breakfast}</p>
                  {breakfastUnitPrice > 0 && (
                    <div data-room-finder-breakfast-price="true" className="mt-2 [font-variant-numeric:tabular-nums]">
                      <p className="font-black text-[#5f7448]">{money(breakfastUnitPrice, language)} {BREAKFAST_PRICE_COPY[language].perPerson}</p>
                      <p className="text-[13px] font-semibold leading-5 text-[#625b52]">
                        {BREAKFAST_PRICE_COPY[language].total}: {money(breakfastOfferTotal, language)} ({copy.guestLabel(finder.guestTotal)} × {copy.nightLabel(finder.nights)})
                      </p>
                    </div>
                  )}
                </div>
                <section className="msg ml-10 overflow-hidden rounded-[22px] border border-[#dcd2c5] bg-white shadow-sm">
                  <div className="relative h-36">
                    <Image src={BREAKFAST_IMAGE} alt={copy.breakfastLabel} fill sizes="600px" className="object-cover" />
                  </div>
                  <div className="p-3">
                    {breakfastChoicePending === null ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => chooseBreakfast(true)}
                          className="min-h-11 rounded-full bg-[#66714f] px-4 py-2.5 text-sm font-bold text-white transition active:scale-[.97]"
                        >
                          {copy.yesBreakfast}
                        </button>
                        <button
                          type="button"
                          onClick={() => chooseBreakfast(false)}
                          className="min-h-11 rounded-full border border-[#d8cec1] px-4 py-2.5 text-sm font-bold transition active:scale-[.97]"
                        >
                          {copy.noBreakfast}
                        </button>
                      </div>
                    ) : (
                      <div
                        role="status"
                        aria-live="polite"
                        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#b9c6aa] bg-[#eef4e7] px-4 text-sm font-black text-[#4f6539] shadow-sm"
                      >
                        <span aria-hidden="true" className="flex h-5 w-5 items-center justify-center rounded-full bg-[#66714f] text-xs text-white">✓</span>
                        {breakfastChoicePending ? copy.yesBreakfast : copy.noBreakfast}
                      </div>
                    )}
                  </div>
                </section>
              </>
            )}

            {finder.step === "complete" && (
              <section className="msg ml-10 overflow-hidden rounded-[22px] border border-[#e1d8cc] bg-white shadow-[0_8px_24px_rgba(70,55,35,.08)]">
                <div className="bg-[#faf7f2] px-4 pb-3.5 pt-4">
                  <h2 className="text-[17px] font-black leading-snug text-[#29251f]">{copy.summary}</h2>
                  <p className="mt-1 text-[13px] font-semibold text-[#746b60] [font-variant-numeric:tabular-nums]">
                    {[stay, copy.nightLabel(finder.nights), finder.guestTotal ? copy.guestLabel(finder.guestTotal) : ""].filter(Boolean).join(" · ")}
                  </p>
                </div>

                <div aria-hidden="true" className="relative h-0 border-t-2 border-dashed border-[#e1d8cc]">
                  <span className="absolute -left-[9px] -top-[9px] h-4 w-4 rounded-full border border-[#e1d8cc] bg-[#f4efe8]" />
                  <span className="absolute -right-[9px] -top-[9px] h-4 w-4 rounded-full border border-[#e1d8cc] bg-[#f4efe8]" />
                </div>

                <div className="px-4 pt-1">
                  {finder.choices.map(choice => {
                    const choiceNights = Math.max(1, Number(choice.offer.nights || finder.nights || 1));
                    const nightlyRate = choice.offer.directTotal / choiceNights;
                    return (
                      <div key={choice.group} className="flex items-center gap-3 border-b border-[#eee6db] py-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                          <Image src={choice.offer.image} alt="" fill sizes="48px" className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-[15px] font-bold leading-snug text-[#29251f]">{choice.offer.category || choice.offer.name}</p>
                          <p className="text-[12px] leading-4 text-[#746b60]">{[choice.offer.name, copy.guestLabel(choice.guests)].join(" · ")}</p>
                          <p className="mt-0.5 text-[12px] font-semibold leading-4 text-[#625b52] [font-variant-numeric:tabular-nums]">
                            {copy.nightLabel(choiceNights)} × {money(nightlyRate, language)}
                          </p>
                        </div>
                        <strong className="shrink-0 text-[15px] text-[#5f7448] [font-variant-numeric:tabular-nums]">{money(choice.offer.directTotal, language)}</strong>
                      </div>
                    );
                  })}
                  {finder.breakfast && (
                    <div className="flex items-center gap-3 border-b border-[#eee6db] py-3">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                        <Image src={BREAKFAST_IMAGE} alt="" fill sizes="48px" className="object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-bold leading-snug text-[#29251f]">{copy.breakfastLabel}</p>
                        <p className="mt-0.5 text-[12px] font-semibold leading-4 text-[#625b52] [font-variant-numeric:tabular-nums]">
                          {copy.guestLabel(finder.guestTotal)} × {money(breakfastUnitPrice, language)} × {copy.nightLabel(finder.nights)}
                        </p>
                      </div>
                      <strong className="shrink-0 text-[15px] text-[#514a42] [font-variant-numeric:tabular-nums]">{money(breakfastTotal, language)}</strong>
                    </div>
                  )}
                  <div className="flex items-baseline justify-between py-3.5">
                    <span className="text-[15px] font-bold text-[#29251f]">{copy.total}</span>
                    <strong className="text-[20px] font-black text-[#5f7448] [font-variant-numeric:tabular-nums]">{money(roomTotal + breakfastTotal, language)}</strong>
                  </div>
                </div>

                {cancellation && (
                  <div data-room-finder-cancellation="summary" className="border-t border-[#eee6db] px-4 py-3 text-[14px] leading-5 text-[#625b52]">
                    <h3 className="font-bold text-[#29251f]">{cancellation.title}</h3>
                    <p className="mt-0.5"><DeadlineText text={cancellation.text} date={cancellation.date} /></p>
                  </div>
                )}

                <div className="border-t border-[#eee6db] bg-[#fcfaf7] px-4 pb-4 pt-3.5">
                  <h3 className="text-[16px] font-black text-[#29251f]">{copy.contactTitle}</h3>
                  <p className="mt-0.5 text-[13px] leading-[18px] text-[#746b60]">{contactCopy.contactHelp}</p>
                  <div className="mt-3 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="min-w-0">
                        <label htmlFor="room-finder-first-name" className="sr-only">{contactCopy.firstName}</label>
                        <input
                          id="room-finder-first-name"
                          aria-invalid={isMissing("room-finder-first-name")}
                          name="given-name"
                          autoComplete="given-name"
                          required
                          value={contact.firstName}
                          onChange={event => setContact({ ...contact, firstName: event.target.value })}
                          placeholder={`${contactCopy.firstName} *`}
                          className="h-12 w-full min-w-0 rounded-2xl border border-[#d8cec1] bg-white px-3.5 text-[16px] aria-[invalid=true]:border-red-500 aria-[invalid=true]:bg-red-50"
                        />
                      </div>
                      <div className="min-w-0">
                        <label htmlFor="room-finder-last-name" className="sr-only">{contactCopy.lastName}</label>
                        <input
                          id="room-finder-last-name"
                          aria-invalid={isMissing("room-finder-last-name")}
                          name="family-name"
                          autoComplete="family-name"
                          required
                          value={contact.lastName}
                          onChange={event => setContact({ ...contact, lastName: event.target.value })}
                          placeholder={`${contactCopy.lastName} *`}
                          className="h-12 w-full min-w-0 rounded-2xl border border-[#d8cec1] bg-white px-3.5 text-[16px] aria-[invalid=true]:border-red-500 aria-[invalid=true]:bg-red-50"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="room-finder-phone" className="sr-only">{copy.phone}</label>
                      <input
                        id="room-finder-phone"
                        aria-invalid={isMissing("room-finder-phone")}
                        name="tel"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        required
                        value={contact.phone}
                        onChange={event => setContact({ ...contact, phone: event.target.value })}
                        placeholder={`${copy.phone} *`}
                        className="h-12 w-full rounded-2xl border border-[#d8cec1] bg-white px-3.5 text-[16px] aria-[invalid=true]:border-red-500 aria-[invalid=true]:bg-red-50"
                      />
                    </div>
                    <div>
                      <label htmlFor="room-finder-email" className="sr-only">{copy.email}</label>
                      <input
                        id="room-finder-email"
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        value={contact.email}
                        onChange={event => setContact({ ...contact, email: event.target.value })}
                        placeholder={copy.email}
                        className="h-12 w-full rounded-2xl border border-[#d8cec1] bg-white px-3.5 text-[16px]"
                      />
                    </div>
                    <div className="flex items-start gap-3 px-1 pt-1 text-[13px] leading-[18px] text-[#625b52]">
                      <input
                        id="room-finder-privacy"
                        aria-invalid={isMissing("room-finder-privacy")}
                        type="checkbox"
                        required
                        checked={privacyAccepted}
                        onChange={event => setPrivacyAccepted(event.target.checked)}
                        aria-describedby="room-finder-privacy-full"
                        className="mt-0.5 h-5 w-5 shrink-0 accent-[#66714f] aria-[invalid=true]:outline aria-[invalid=true]:outline-2 aria-[invalid=true]:outline-red-500"
                      />
                      <div className="min-w-0">
                        <label htmlFor="room-finder-privacy" className="cursor-pointer">{breakdownCopy.privacyShort}</label>
                        <details className="mt-1">
                          <summary className="w-fit cursor-pointer text-[12px] font-bold text-[#8a6a4e] underline underline-offset-2">{breakdownCopy.privacyMore}</summary>
                          <p id="room-finder-privacy-full" className="mt-1.5 text-[12px] leading-[17px] text-[#746b60]">{contactCopy.privacyNotice}</p>
                        </details>
                      </div>
                    </div>
                  </div>
                  <p className="mt-3 flex items-start gap-2 rounded-2xl border border-[#eadfce] bg-white px-3.5 py-2.5 text-[13px] font-semibold leading-[18px] text-[#625b52]"><Info className="mt-px h-4 w-4 shrink-0 text-[#8a6a4e]" aria-hidden="true" />{contactCopy.notBookingYet}</p>
                  {showMissing && missingFields.length > 0 && (
                    <p role="alert" className="mt-3 rounded-2xl bg-red-50 p-3 text-[14px] font-bold leading-5 text-red-700">
                      {MISSING_FIELDS_COPY[language].title} {missingFields.map(field => field.label).join(", ")}
                    </p>
                  )}
                  <div className="mt-3.5 grid grid-cols-1 gap-2 min-[400px]:grid-cols-[1fr_auto]">
                    <button
                      type="button"
                      disabled={sendStatus === "sending"}
                      onClick={() => void sendRequest()}
                      className="min-h-12 rounded-full bg-[#66714f] px-5 text-[15px] font-bold text-white transition hover:bg-[#5a6446] active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      {copy.send}
                    </button>
                    <button
                      type="button"
                      onClick={() => openWhatsApp(whatsappContext(copy.contactTitle, true))}
                      className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#287d4f] px-5 text-[15px] font-bold text-[#287d4f] transition hover:bg-[#f1f8f3] active:scale-[.98]"
                    >
                      <MessageCircle className="h-[18px] w-[18px] shrink-0" aria-hidden="true" /> {copy.whatsapp}
                    </button>
                  </div>
                  {sendStatus === "sent" && (
                    <p role="status" className="mt-3 rounded-2xl bg-[#eef4e7] p-3 text-[14px] font-bold text-[#5f7448]">{copy.sent}</p>
                  )}
                  {sendStatus === "error" && (
                    <p role="alert" className="mt-3 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{copy.sendError}</p>
                  )}
                </div>
              </section>
            )}
            {finder.step === "complete" && resultActions(sendStatus !== "sent")}
          </div>
        </div>
      </div>

      <form onSubmit={submitComposer} className="room-finder-composer relative shrink-0 p-3 pb-[max(.75rem,env(safe-area-inset-bottom))] border-t border-[#e2d9cd] bg-[#fbf8f3]/95 shadow-[0_-8px_24px_rgba(70,55,35,.04)]">
        {undoSnapshot && (
          <div
            role="status"
            data-room-finder-undo="true"
            className="msg absolute inset-x-3 -top-16 z-10 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-[#3f382f] px-4 py-2.5 text-sm text-white shadow-[0_8px_24px_rgba(40,30,20,.25)]"
          >
            <span className="min-w-0">{NEW_SEARCH_UNDO[language].cleared}</span>
            <button
              type="button"
              onClick={undoNewSearch}
              className="min-h-10 shrink-0 rounded-full px-3 font-bold text-[#ffd9b8] underline-offset-2 hover:underline"
            >
              {NEW_SEARCH_UNDO[language].undo}
            </button>
          </div>
        )}
        {hasUnseenMessages && !undoSnapshot && (
          <button
            type="button"
            onClick={jumpToLatest}
            aria-label={CHAT_UI_LABELS[language].latest}
            title={CHAT_UI_LABELS[language].latest}
            className="msg absolute -top-14 left-1/2 flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full border border-[#d8cec1] bg-white text-[#5f574d] shadow-[0_6px_18px_rgba(70,55,35,.14)] transition hover:bg-[#fffaf4] active:scale-[.96]"
          >
            <ArrowDown className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-[22px] border border-[#d8cec1] bg-white p-1.5 shadow-[0_5px_18px_rgba(70,55,35,.07)] transition focus-within:border-[#aa9278] focus-within:ring-2 focus-within:ring-[#d9c8b5]/60">
          <label htmlFor="room-finder-message" className="sr-only">{inputPlaceholder}</label>
          {/* Guests can keep typing while the assistant replies; sending waits
              for the reply (send button disabled, submit guarded in the hook). */}
          <textarea
            ref={composerInputRef}
            id="room-finder-message"
            name="room-finder-message"
            rows={1}
            autoComplete="off"
            maxLength={1500}
            enterKeyHint="send"
            aria-label={inputPlaceholder}
            aria-disabled={!inputEnabled}
            aria-busy={!inputEnabled}
            value={finder.input}
            onChange={event => finder.setInput(event.target.value)}
            onKeyDown={event => {
              if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
              event.preventDefault();
              if (inputEnabled && finder.input.trim()) event.currentTarget.form?.requestSubmit();
            }}
            placeholder={inputPlaceholder}
            className="max-h-[132px] min-h-11 min-w-0 flex-1 resize-none overflow-hidden bg-transparent px-3 py-[10px] text-[16px] leading-6 outline-none! placeholder:text-[#91877c]"
          />
          <button
            type="submit"
            aria-label={copy.send}
            onPointerDown={event => event.preventDefault()}
            disabled={!inputEnabled || !finder.input.trim()}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#62594d] text-white shadow-sm transition hover:bg-[#51493f] active:scale-[.95] disabled:bg-[#d7d0c6] disabled:shadow-none"
          >
            <Send className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>
      </form>
      {detail && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/35 p-3 sm:items-center sm:justify-center"
          onClick={event => {
            if (event.target === event.currentTarget) setDetail(null);
          }}
        >
          <section
            ref={detailDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="room-detail-title"
            aria-describedby="room-detail-meta"
            tabIndex={-1}
            className="flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[26px] bg-white sm:max-w-2xl sm:rounded-[26px]"
          >
            <div className="flex shrink-0 justify-center py-2 sm:hidden" aria-hidden="true">
              <span className="h-1 w-10 rounded-full bg-[#d8cec1]" />
            </div>
            <div className="relative shrink-0">
              <RoomDetailPhotos offer={detail} />
              <button
                ref={detailCloseRef}
                type="button"
                onClick={() => setDetail(null)}
                className="absolute right-3 top-3 h-11 w-11 rounded-full bg-white/90 text-xl shadow-sm"
                aria-label={CLOSE_DETAILS[language]}
              >
                ×
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-5">
              <h2 id="room-detail-title" className="text-2xl font-black leading-tight">{detail.category || detail.name}</h2>
              <p id="room-detail-meta" className="mt-1 text-sm text-[#746b60]">{[detail.name, detail.floor].filter(Boolean).join(" · ")}</p>
              <RoomDetailFacts offer={detail} language={language} />
            </div>
            <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[#e5ddd2] bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <RoomDetailPrice offer={detail} copy={copy} language={language} money={money} />
              <button
                type="button"
                onClick={() => {
                  const selected = detail;
                  setDetail(null);
                  void finder.selectOffer(selected);
                }}
                className="min-h-12 min-w-[130px] shrink-0 rounded-full bg-[#66714f] px-7 font-black text-white transition hover:bg-[#5a6446] active:scale-[.97] sm:min-w-[200px]"
              >
                {copy.select}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
