import type { RoomFinderLanguage } from "./room-finder-copy";

/**
 * No single room is free for every night of the stay (owner, 2026-12-24):
 * 1. offer slightly different dates, politely and without pressure;
 * 2. if the dates are fixed, explain it and offer one room change;
 * 3. if that is not possible either, offer that reception looks for nearby
 *    accommodation for the missing nights, with no commission.
 * Each step is a question: the chat waits for the guest's answer before the next.
 * The chat only takes the request in step 3; it never promises a place or a price.
 */

export type MissingNights = {
  roomNumber: number;
  /** ISO dates of the nights the room is not free. */
  dates: string[];
  nights: number;
};

const day = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

/** "19/08" or "19/08, 20/08". */
export function missingNightsLabel(missing: MissingNights) {
  return missing.dates.map(day).join(", ");
}

/** The question the chat is waiting on; the next step follows the guest's answer. */
export type StayQuestion = "room_type" | "dates" | "room_change" | "nearby";

type Copy = Record<RoomFinderLanguage, string>;

export const DATES_QUESTION: Copy = {
  el: "Βρήκαμε δωμάτια διαθέσιμα για εσάς, αλλά θα χρειαστεί μια μικρή αλλαγή στις ημερομηνίες.\n\nΘα μπορούσατε να αλλάξετε λίγο τις ημερομηνίες σας;",
  en: "We found rooms available for you, but a small change of dates will be needed.\n\nCould you change your dates slightly?",
  de: "Wir haben freie Zimmer für Sie gefunden, allerdings wäre eine kleine Änderung der Reisedaten nötig.\n\nKönnten Sie Ihre Reisedaten ein wenig ändern?",
  fr: "Nous avons trouvé des chambres disponibles pour vous, mais un petit changement de dates sera nécessaire.\n\nPourriez-vous modifier légèrement vos dates ?",
  it: "Abbiamo trovato camere disponibili per voi, ma servirà un piccolo cambio di date.\n\nPotreste modificare leggermente le vostre date?",
  es: "Hemos encontrado habitaciones disponibles para ustedes, pero hará falta un pequeño cambio de fechas.\n\n¿Podrían cambiar un poco sus fechas?",
  tr: "Sizin için müsait odalar bulduk, ancak tarihlerde küçük bir değişiklik gerekecek.\n\nTarihlerinizi biraz değiştirebilir misiniz?",
};

export const NEARBY_DATES_MESSAGE: Copy = {
  el: "Τέλεια! Δείτε παρακάτω τις επιλογές σας.",
  en: "Great! See your options below.",
  de: "Wunderbar! Unten sehen Sie Ihre Möglichkeiten.",
  fr: "Parfait ! Découvrez vos options ci-dessous.",
  it: "Perfetto! Qui sotto trovate le vostre opzioni.",
  es: "¡Perfecto! Vean sus opciones a continuación.",
  tr: "Harika! Seçeneklerinizi aşağıda görebilirsiniz.",
};

export const STAY_ANSWERS: Record<StayQuestion, Record<RoomFinderLanguage, { yes: string; no: string }>> = {
  room_type: {
    el: { yes: "Ναι, δείξτε μου", no: "Όχι, θέλω αυτόν τον τύπο" },
    en: { yes: "Yes, show me", no: "No, I want that type" },
    de: { yes: "Ja, bitte zeigen", no: "Nein, ich möchte diese Kategorie" },
    fr: { yes: "Oui, montrez-moi", no: "Non, je préfère ce type" },
    it: { yes: "Sì, mostratemi", no: "No, voglio quel tipo" },
    es: { yes: "Sí, muéstrenme", no: "No, quiero ese tipo" },
    tr: { yes: "Evet, gösterin", no: "Hayır, o tipi istiyorum" },
  },
  dates: {
    el: { yes: "Ναι, μπορώ να τις αλλάξω", no: "Όχι, είναι σταθερές" },
    en: { yes: "Yes, I can change them", no: "No, they are fixed" },
    de: { yes: "Ja, das geht", no: "Nein, sie stehen fest" },
    fr: { yes: "Oui, c’est possible", no: "Non, elles sont fixes" },
    it: { yes: "Sì, posso cambiarle", no: "No, sono fisse" },
    es: { yes: "Sí, puedo cambiarlas", no: "No, son fijas" },
    tr: { yes: "Evet, değiştirebilirim", no: "Hayır, tarihlerim kesin" },
  },
  room_change: {
    el: { yes: "Ναι, δείξτε μου", no: "Όχι, δεν θέλω αλλαγή" },
    en: { yes: "Yes, show me", no: "No, I’d rather not change" },
    de: { yes: "Ja, bitte zeigen", no: "Nein, lieber kein Wechsel" },
    fr: { yes: "Oui, montrez-moi", no: "Non, je préfère ne pas changer" },
    it: { yes: "Sì, mostratemi", no: "No, preferisco non cambiare" },
    es: { yes: "Sí, muéstrenme", no: "No, prefiero no cambiar" },
    tr: { yes: "Evet, gösterin", no: "Hayır, değiştirmek istemem" },
  },
  nearby: {
    el: { yes: "Ναι, ψάξτε για εμένα", no: "Όχι, ευχαριστώ" },
    en: { yes: "Yes, please look for me", no: "No, thank you" },
    de: { yes: "Ja, bitte suchen Sie", no: "Nein, danke" },
    fr: { yes: "Oui, cherchez pour moi", no: "Non, merci" },
    it: { yes: "Sì, cercate per me", no: "No, grazie" },
    es: { yes: "Sí, busquen por mí", no: "No, gracias" },
    tr: { yes: "Evet, benim için arayın", no: "Hayır, teşekkürler" },
  },
};

/** Said before the next question, after the guest's "no" to the previous one. */
const ACK: Record<"dates" | "room_change", Copy> = {
  dates: {
    el: "Κανένα πρόβλημα, κρατάμε τις ημερομηνίες σας. ",
    en: "No problem, we’ll keep your dates. ",
    de: "Kein Problem, wir bleiben bei Ihren Reisedaten. ",
    fr: "Aucun problème, nous gardons vos dates. ",
    it: "Nessun problema, manteniamo le vostre date. ",
    es: "Sin problema, mantenemos sus fechas. ",
    tr: "Sorun değil, tarihlerinizi koruyoruz. ",
  },
  room_change: {
    el: "Κανένα πρόβλημα. ",
    en: "No problem. ",
    de: "Kein Problem. ",
    fr: "Aucun problème. ",
    it: "Nessun problema. ",
    es: "Sin problema. ",
    tr: "Sorun değil. ",
  },
};

export type DeclinedQuestion = keyof typeof ACK | null;

const ROOM_CHANGE: Copy = {
  el: "Δεν έχουμε το ίδιο δωμάτιο ελεύθερο για όλες τις βραδιές, μπορείτε όμως να μείνετε σε εμάς όλη τη διαμονή με μία αλλαγή δωματίου.\n\nΣας εξυπηρετεί να αλλάξετε δωμάτιο μία φορά;",
  en: "We don’t have the same room free for every night, but you can stay with us for the whole visit with one room change.\n\nWould it suit you to change rooms once?",
  de: "Dasselbe Zimmer ist nicht für alle Nächte frei, aber mit einem Zimmerwechsel können Sie den ganzen Aufenthalt bei uns verbringen.\n\nWäre ein einmaliger Zimmerwechsel für Sie in Ordnung?",
  fr: "La même chambre n’est pas libre toutes les nuits, mais vous pouvez passer tout votre séjour chez nous avec un seul changement de chambre.\n\nCela vous conviendrait-il de changer de chambre une fois ?",
  it: "Non abbiamo la stessa camera libera per tutte le notti, ma potete restare da noi per tutto il soggiorno con un solo cambio di camera.\n\nVi andrebbe bene cambiare camera una volta?",
  es: "No tenemos la misma habitación libre todas las noches, pero pueden quedarse con nosotros toda la estancia con un solo cambio de habitación.\n\n¿Les vendría bien cambiar de habitación una vez?",
  tr: "Aynı oda tüm geceler için boş değil, ancak tek bir oda değişikliğiyle tüm konaklamanızı bizde geçirebilirsiniz.\n\nBir kez oda değiştirmek sizin için uygun olur mu?",
};

export function roomChangeQuestion(language: RoomFinderLanguage, declined: DeclinedQuestion) {
  return `${declined ? ACK[declined][language] : ""}${ROOM_CHANGE[language]}`;
}

export const ROOM_CHANGE_MESSAGE: Copy = {
  el: "Ωραία! Στην κάρτα βλέπετε ποια δωμάτια θα έχετε, πότε γίνεται η αλλαγή και τη συνολική τιμή.",
  en: "Great! The card shows which rooms you would have, when you would change and the total price.",
  de: "Sehr gut! Die Karte zeigt, welche Zimmer Sie hätten, wann der Wechsel stattfindet und den Gesamtpreis.",
  fr: "Très bien ! La carte indique les chambres, la date du changement et le prix total.",
  it: "Bene! Nella scheda vedete quali camere avreste, quando avviene il cambio e il prezzo totale.",
  es: "¡Muy bien! La tarjeta muestra qué habitaciones tendrían, cuándo sería el cambio y el precio total.",
  tr: "Güzel! Kartta hangi odalarda kalacağınızı, değişikliğin ne zaman olacağını ve toplam fiyatı görebilirsiniz.",
};

type NearbyStayCopy = (room: string, free: number, nights: number, missing: string) => string;

const NEARBY_STAY: Record<RoomFinderLanguage, NearbyStayCopy> = {
  el: (room, free, nights, missing) => `Μπορούμε να σας φιλοξενήσουμε ${free} από τις ${nights} βραδιές (${room}). Δεν έχουμε δωμάτιο για: ${missing}.\n\nΘέλετε να ψάξουμε εμείς γειτονικό κατάλυμα για ό,τι λείπει; Μαθαίνουμε το κόστος και σας ενημερώνουμε για να αποφασίσετε. Δεν παίρνουμε καμία προμήθεια.`,
  en: (room, free, nights, missing) => `We can host you for ${free} of the ${nights} nights (${room}). We have no room for: ${missing}.\n\nWould you like us to look for nearby accommodation for what is missing? We find out the cost and let you know, so you can decide. We take no commission.`,
  de: (room, free, nights, missing) => `Wir können Sie für ${free} der ${nights} Nächte beherbergen (${room}). Kein Zimmer haben wir für: ${missing}.\n\nMöchten Sie, dass wir für die fehlende Zeit eine Unterkunft in der Nähe suchen? Wir erfragen den Preis und geben Ihnen Bescheid, damit Sie entscheiden können. Wir nehmen keine Provision.`,
  fr: (room, free, nights, missing) => `Nous pouvons vous accueillir ${free} nuits sur ${nights} (${room}). Nous n’avons pas de chambre pour : ${missing}.\n\nSouhaitez-vous que nous cherchions un hébergement voisin pour ce qui manque ? Nous demandons le prix et nous vous informons pour que vous puissiez décider. Nous ne prenons aucune commission.`,
  it: (room, free, nights, missing) => `Possiamo ospitarvi per ${free} delle ${nights} notti (${room}). Non abbiamo una camera per: ${missing}.\n\nVolete che cerchiamo noi un alloggio vicino per ciò che manca? Chiediamo il prezzo e vi informiamo, così potete decidere. Non prendiamo alcuna commissione.`,
  es: (room, free, nights, missing) => `Podemos alojarles ${free} de las ${nights} noches (${room}). No tenemos habitación para: ${missing}.\n\n¿Quieren que busquemos nosotros un alojamiento cercano para lo que falta? Preguntamos el precio y les informamos para que decidan. No cobramos ninguna comisión.`,
  tr: (room, free, nights, missing) => `Sizi ${nights} gecenin ${free} gecesinde ağırlayabiliriz (${room}). Odamız olmayan tarihler: ${missing}.\n\nEksik kalan süre için yakında bir konaklama yeri aramamızı ister misiniz? Fiyatını öğrenir ve karar verebilmeniz için size bildiririz. Hiçbir komisyon almıyoruz.`,
};

export function nearbyStayQuestion(
  language: RoomFinderLanguage,
  missing: MissingNights,
  room: string,
  declined: DeclinedQuestion,
) {
  return `${declined ? ACK[declined][language] : ""}${
    NEARBY_STAY[language](room, missing.nights - missing.dates.length, missing.nights, missingNightsLabel(missing))}`;
}

export const NEARBY_STAY_ACCEPTED: Copy = {
  el: "Ωραία, το αναλαμβάνουμε! Αφήστε μας τα στοιχεία σας παρακάτω και θα σας ενημερώσουμε για το κατάλυμα και το κόστος.",
  en: "Great, we’ll take care of it! Leave your details below and we’ll let you know about the accommodation and its cost.",
  de: "Sehr gut, wir kümmern uns darum! Hinterlassen Sie unten Ihre Daten und wir informieren Sie über die Unterkunft und den Preis.",
  fr: "Très bien, nous nous en occupons ! Laissez vos coordonnées ci-dessous et nous vous informerons sur l’hébergement et son prix.",
  it: "Bene, ce ne occupiamo noi! Lasciate i vostri dati qui sotto e vi informeremo sull’alloggio e sul prezzo.",
  es: "¡Muy bien, nos encargamos! Dejen sus datos a continuación y les informaremos sobre el alojamiento y su precio.",
  tr: "Tamam, bununla ilgileniyoruz! Bilgilerinizi aşağıya bırakın, konaklama yeri ve fiyatı hakkında size bilgi verelim.",
};

export const NEARBY_STAY_DECLINED: Copy = {
  el: "Κανένα πρόβλημα. Μπορείτε να δοκιμάσετε άλλες ημερομηνίες ή να μιλήσετε με τη reception.",
  en: "No problem. You can try other dates or talk to reception.",
  de: "Kein Problem. Sie können andere Reisedaten versuchen oder mit der Rezeption sprechen.",
  fr: "Aucun problème. Vous pouvez essayer d’autres dates ou parler avec la réception.",
  it: "Nessun problema. Potete provare altre date o parlare con la reception.",
  es: "Sin problema. Pueden probar otras fechas o hablar con recepción.",
  tr: "Sorun değil. Başka tarihler deneyebilir veya resepsiyonla görüşebilirsiniz.",
};

/** Greek line for the reception e-mail. */
export function nearbyStayStaffNote(missing: MissingNights) {
  return `Ζητά γειτονικό κατάλυμα για τις νύχτες: ${missingNightsLabel(missing)} (χωρίς προμήθεια). Τις υπόλοιπες είναι ελεύθερο το ${missing.roomNumber}.`;
}

const DATE_WORD = /ημερομην|ημέρες|μέρες|\bdates?\b|\bdays?\b|reisedaten|daten\b|termin|\bdate\b|\bjours\b|\bfechas?\b|\bd[ií]as\b|\bgiorni\b|tarih/iu;
const FIXED_WORD = /σταθερ|αυστηρ|συγκεκριμέν|\bfixed\b|\bstrict\b|\bfest\b|\bfixes?\b|\bfiss[ei]\b|\bfijas?\b|kesin|sabit/iu;
const CANNOT_CHANGE = /δεν\s+(?:μπορ\S*|γίνεται|γινεται).{0,25}αλλ[αά][ζξ]|(?:can[’']?t|cannot|can\s+not)\s+(?:change|move)|nicht\s+(?:\S+\s+)?(?:ändern|verschieben)|p(?:eux|ouvons)\s+pas\s+(?:\S+\s+)?(?:changer|modifier|déplacer)|non\s+(?:\S+\s+)?poss\S+\s+(?:cambiar|modificar|spostar)|no\s+(?:\S+\s+)?(?:puedo|podemos)\s+(?:cambiar|mover)|değiştirem/iu;
const ROOM_WORD = /δωμάτι|δωματι|διαμέρισμα|\brooms?\b|zimmer|chambre|camer[ae]\b|habitaci|\boda/iu;

/** "Our dates are fixed" / "we can't change them", typed instead of tapped. */
export function saysDatesAreFixed(message: string) {
  if (message.length > 140) return false;
  if (FIXED_WORD.test(message) && DATE_WORD.test(message)) return true;
  return CANNOT_CHANGE.test(message) && (DATE_WORD.test(message) || !ROOM_WORD.test(message));
}

const YES = /^(?:ναι|ναί|ok|οκ|εντάξει|ενταξει|βεβαίως|βεβαιως|φυσικά|φυσικα|μπορώ|μπορω|μπορούμε|yes|yeah|sure|of course|ja|gerne|oui|bien sûr|sì|si|sí|claro|certo|evet|tamam|tabii)(?:[\s,!.]+[^\d;?]{0,40})?$/iu;
const NO = /^(?:όχι|οχι|no|nope|nein|non|hayır|hayir)(?:[\s,!.]+[^\d;?]{0,40})?$/iu;
const FLEXIBLE = /ευέλικτ|ευελικτ|flexib|flessibil|esnek/iu;

/** A typed answer to the open question: true, false, or null when it is something else. */
export function typedStayAnswer(question: StayQuestion, message: string): boolean | null {
  const value = message.trim();
  if (question === "dates") {
    if (saysDatesAreFixed(value)) return false;
    if (FLEXIBLE.test(value)) return !/δεν|\bnot\b|nicht|\bpas\b|\bnon?\b|değil/iu.test(value);
  }
  if (NO.test(value)) return false;
  return YES.test(value) ? true : null;
}
