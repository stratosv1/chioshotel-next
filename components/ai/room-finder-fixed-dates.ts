import type { RoomFinderLanguage } from "./room-finder-copy";

/**
 * No single room is free for every night of the stay (owner, 2026-12-24):
 * 1. offer slightly different dates, politely and without pressure;
 * 2. if the dates are fixed, explain it and offer one room change;
 * 3. if that is not possible either, offer that reception looks for nearby
 *    accommodation for the missing nights, with no commission.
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

export const NEARBY_DATES_MESSAGE: Record<RoomFinderLanguage, string> = {
  el: "Βρήκαμε δωμάτια διαθέσιμα για εσάς, αλλά θα χρειαστεί μια μικρή αλλαγή στις ημερομηνίες. Δείτε παρακάτω τις επιλογές σας.",
  en: "We found rooms available for you, but a small change of dates will be needed. See your options below.",
  de: "Wir haben freie Zimmer für Sie gefunden, allerdings wäre eine kleine Änderung der Reisedaten nötig. Unten sehen Sie Ihre Möglichkeiten.",
  fr: "Nous avons trouvé des chambres disponibles pour vous, mais un petit changement de dates sera nécessaire. Découvrez vos options ci-dessous.",
  it: "Abbiamo trovato camere disponibili per voi, ma servirà un piccolo cambio di date. Qui sotto trovate le vostre opzioni.",
  es: "Hemos encontrado habitaciones disponibles para ustedes, pero hará falta un pequeño cambio de fechas. Vean sus opciones a continuación.",
  tr: "Sizin için müsait odalar bulduk, ancak tarihlerde küçük bir değişiklik gerekecek. Seçeneklerinizi aşağıda görebilirsiniz.",
};

export const FIXED_DATES_LABEL: Record<RoomFinderLanguage, string> = {
  el: "Οι ημερομηνίες μου είναι σταθερές",
  en: "My dates are fixed",
  de: "Meine Reisedaten stehen fest",
  fr: "Mes dates sont fixes",
  it: "Le mie date sono fisse",
  es: "Mis fechas son fijas",
  tr: "Tarihlerim kesin",
};

const FIXED_DATES_ACK: Record<RoomFinderLanguage, string> = {
  el: "Κανένα πρόβλημα, κρατάμε τις ημερομηνίες σας. ",
  en: "No problem, we’ll keep your dates. ",
  de: "Kein Problem, wir bleiben bei Ihren Reisedaten. ",
  fr: "Aucun problème, nous gardons vos dates. ",
  it: "Nessun problema, manteniamo le vostre date. ",
  es: "Sin problema, mantenemos sus fechas. ",
  tr: "Sorun değil, tarihlerinizi koruyoruz. ",
};

const ROOM_CHANGE: Record<RoomFinderLanguage, string> = {
  el: "Δεν έχουμε το ίδιο δωμάτιο ελεύθερο για όλες τις βραδιές, μπορείτε όμως να μείνετε σε εμάς όλη τη διαμονή με μία αλλαγή δωματίου. Στην κάρτα βλέπετε ποιο δωμάτιο θα έχετε, πότε γίνεται η αλλαγή και τη συνολική τιμή.",
  en: "We don’t have the same room free for every night, but you can stay with us for the whole visit with one room change. The card shows which rooms you would have, when you would change and the total price.",
  de: "Dasselbe Zimmer ist nicht für alle Nächte frei, aber mit einem Zimmerwechsel können Sie den ganzen Aufenthalt bei uns verbringen. Die Karte zeigt, welche Zimmer Sie hätten, wann der Wechsel stattfindet und den Gesamtpreis.",
  fr: "La même chambre n’est pas libre toutes les nuits, mais vous pouvez passer tout votre séjour chez nous avec un seul changement de chambre. La carte indique les chambres, la date du changement et le prix total.",
  it: "Non abbiamo la stessa camera libera per tutte le notti, ma potete restare da noi per tutto il soggiorno con un solo cambio di camera. Nella scheda vedete quali camere avreste, quando avviene il cambio e il prezzo totale.",
  es: "No tenemos la misma habitación libre todas las noches, pero pueden quedarse con nosotros toda la estancia con un solo cambio de habitación. La tarjeta muestra qué habitaciones tendrían, cuándo sería el cambio y el precio total.",
  tr: "Aynı oda tüm geceler için boş değil, ancak tek bir oda değişikliğiyle tüm konaklamanızı bizde geçirebilirsiniz. Kartta hangi odalarda kalacağınızı, değişikliğin ne zaman olacağını ve toplam fiyatı görebilirsiniz.",
};

export function roomChangeMessage(language: RoomFinderLanguage, datesFixed: boolean) {
  return `${datesFixed ? FIXED_DATES_ACK[language] : ""}${ROOM_CHANGE[language]}`;
}

type NearbyStayCopy = (room: string, free: number, nights: number, missing: string) => string;

const NEARBY_STAY: Record<RoomFinderLanguage, NearbyStayCopy> = {
  el: (room, free, nights, missing) => `Μπορούμε να σας φιλοξενήσουμε ${free} από τις ${nights} βραδιές (${room}). Δεν έχουμε δωμάτιο για: ${missing}.\n\nΑν θέλετε, το αναλαμβάνουμε εμείς: ψάχνουμε γειτονικό κατάλυμα για ό,τι λείπει, μαθαίνουμε το κόστος και σας ενημερώνουμε για να αποφασίσετε. Δεν παίρνουμε καμία προμήθεια. Αφήστε μας τα στοιχεία σας παρακάτω.`,
  en: (room, free, nights, missing) => `We can host you for ${free} of the ${nights} nights (${room}). We have no room for: ${missing}.\n\nIf you like, we’ll take care of it: we look for nearby accommodation for what is missing, find out the cost and let you know, so you can decide. We take no commission. Just leave your details below.`,
  de: (room, free, nights, missing) => `Wir können Sie für ${free} der ${nights} Nächte beherbergen (${room}). Kein Zimmer haben wir für: ${missing}.\n\nWenn Sie möchten, kümmern wir uns darum: Wir suchen eine Unterkunft in der Nähe für die fehlende Zeit, erfragen den Preis und geben Ihnen Bescheid, damit Sie entscheiden können. Wir nehmen keine Provision. Hinterlassen Sie unten einfach Ihre Daten.`,
  fr: (room, free, nights, missing) => `Nous pouvons vous accueillir ${free} nuits sur ${nights} (${room}). Nous n’avons pas de chambre pour : ${missing}.\n\nSi vous le souhaitez, nous nous en occupons : nous cherchons un hébergement voisin pour ce qui manque, nous demandons le prix et nous vous informons pour que vous puissiez décider. Nous ne prenons aucune commission. Laissez simplement vos coordonnées ci-dessous.`,
  it: (room, free, nights, missing) => `Possiamo ospitarvi per ${free} delle ${nights} notti (${room}). Non abbiamo una camera per: ${missing}.\n\nSe volete, ce ne occupiamo noi: cerchiamo un alloggio vicino per ciò che manca, chiediamo il prezzo e vi informiamo, così potete decidere. Non prendiamo alcuna commissione. Lasciate i vostri dati qui sotto.`,
  es: (room, free, nights, missing) => `Podemos alojarles ${free} de las ${nights} noches (${room}). No tenemos habitación para: ${missing}.\n\nSi lo desean, nos encargamos nosotros: buscamos un alojamiento cercano para lo que falta, preguntamos el precio y les informamos para que decidan. No cobramos ninguna comisión. Dejen sus datos a continuación.`,
  tr: (room, free, nights, missing) => `Sizi ${nights} gecenin ${free} gecesinde ağırlayabiliriz (${room}). Odamız olmayan tarihler: ${missing}.\n\nİsterseniz bununla biz ilgilenelim: eksik kalan süre için yakında bir konaklama yeri arar, fiyatını öğrenir ve karar verebilmeniz için size bildiririz. Hiçbir komisyon almıyoruz. Bilgilerinizi aşağıya bırakmanız yeterli.`,
};

export function nearbyStayMessage(
  language: RoomFinderLanguage,
  missing: MissingNights,
  room: string,
  datesFixed: boolean,
) {
  return `${datesFixed ? FIXED_DATES_ACK[language] : ""}${
    NEARBY_STAY[language](room, missing.nights - missing.dates.length, missing.nights, missingNightsLabel(missing))}`;
}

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
