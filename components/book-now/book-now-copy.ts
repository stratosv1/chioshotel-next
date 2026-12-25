export type BookNowLocale = "en" | "el" | "fr" | "de" | "it" | "es" | "tr";

export type BookNowCopy = {
  title: string;
  intro: string;
  dates: string;
  pickDates: string;
  checkin: string;
  checkout: string;
  pickCheckout: string;
  guests: string;
  guestsHint: string;
  search: string;
  searching: string;
  prevMonth: string;
  nextMonth: string;
  roomsFree: (n: number) => string;
  noRooms: string;
  noRoomsHelp: string;
  nights: (n: number) => string;
  perNight: string;
  discount: (p: number) => string;
  book: string;
  request: string;
  requestNote: string;
  details: string;
  prevPhoto: string;
  nextPhoto: string;
  yourBooking: string;
  roomPrice: string;
  cityTax: string;
  total: string;
  next: string;
  secure: string;
  opening: string;
  back: string;
  taken: string;
  tryAgain: string;
  yourDetails: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  phoneHint: string;
  children: string;
  noChildren: string;
  arrivalTime: string;
  message: string;
  optional: string;
  addBreakfast: string;
  breakfastPrices: string;
  breakfastLine: string;
  agree: string;
  checkDetails: string;
  priceChanged: string;
  tooMany: string;
  finishTitle: string;
  finishText: (room: string) => string;
  finishButton: string;
  dryRun: (total: string) => string;
};

const night = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const bookNowCopy: Record<BookNowLocale, BookNowCopy> = {
  el: {
    title: "Κλείστε το δωμάτιό σας",
    intro: "Διαλέξτε ημερομηνίες και δείτε ποια δωμάτια είναι ελεύθερα, ένα προς ένα, με την τελική απευθείας τιμή.",
    dates: "Ημερομηνίες", pickDates: "Διαλέξτε ημερομηνίες",
    checkin: "Άφιξη", checkout: "Αναχώρηση", pickCheckout: "Διαλέξτε τώρα αναχώρηση",
    guests: "Άτομα", guestsHint: "μαζί με τα παιδιά",
    search: "Δείτε ελεύθερα δωμάτια", searching: "Έλεγχος διαθεσιμότητας…",
    prevMonth: "Προηγούμενος μήνας", nextMonth: "Επόμενος μήνας",
    roomsFree: (n) => (n === 1 ? "1 ελεύθερο δωμάτιο" : `${n} ελεύθερα δωμάτια`),
    noRooms: "Δεν υπάρχει ελεύθερο δωμάτιο για αυτές τις ημερομηνίες.",
    noRoomsHelp: "Δείτε κοντινές ημερομηνίες",
    nights: (n) => night(n, "νύχτα", "νύχτες"), perNight: "τη νύχτα", discount: (p) => `-${p}% απευθείας`,
    book: "Κράτηση", request: "Στείλτε αίτημα", requestNote: "Για 5 άτομα επιβεβαιώνουμε εμείς τη διαμονή σας.",
    details: "Δείτε το δωμάτιο", prevPhoto: "Προηγούμενη φωτογραφία", nextPhoto: "Επόμενη φωτογραφία",
    yourBooking: "Η κράτησή σας", roomPrice: "Διαμονή", cityTax: "Φόρος διαμονής", total: "Σύνολο",
    next: "Συνέχεια στην κάρτα", secure: "Η κάρτα καταχωρείται στην ασφαλή σελίδα του Beds24. Δεν τη βλέπει ούτε την αποθηκεύει αυτό το site.",
    opening: "Κρατάμε το δωμάτιό σας…", back: "Αλλαγή δωματίου",
    taken: "Το δωμάτιο μόλις κλείστηκε. Διαλέξτε κάποιο από τα υπόλοιπα.", tryAgain: "Κάτι δεν πήγε καλά. Δοκιμάστε ξανά σε λίγο.",
    yourDetails: "Τα στοιχεία σας",
    firstName: "Όνομα",
    lastName: "Επώνυμο",
    email: "Email",
    phone: "Κινητό",
    phoneHint: "με κωδικό χώρας, π.χ. +30",
    children: "Από αυτά, παιδιά",
    noChildren: "Κανένα",
    arrivalTime: "Ώρα άφιξης",
    message: "Μήνυμα",
    optional: "προαιρετικό",
    addBreakfast: "Θέλω πρωινό",
    breakfastPrices: "€12 ο ενήλικας, €7 το παιδί, την ημέρα",
    breakfastLine: "Πρωινό",
    agree: "Συμφωνώ ότι σε περίπτωση ακύρωσης δεν επιστρέφονται χρήματα.",
    checkDetails: "Ελέγξτε τα στοιχεία σας και δοκιμάστε ξανά.",
    priceChanged: "Η τιμή άλλαξε μόλις τώρα. Δείτε τη νέα τιμή πριν συνεχίσετε.",
    tooMany: "Έγιναν πολλές προσπάθειες. Δοκιμάστε ξανά σε μία ώρα ή στείλτε μας μήνυμα.",
    finishTitle: "Δεν βάλατε ακόμα την κάρτα;",
    finishText: (room) => `Κρατάμε το ${room} για λίγο. Αν την έχετε ήδη βάλει, δεν χρειάζεται κάτι άλλο.`,
    finishButton: "Συμπλήρωση κάρτας",
    dryRun: (total) => `ΔΟΚΙΜΗ: οι έλεγχοι του site πέρασαν, σύνολο ${total}. Δεν έγινε κράτηση.`,
  },
  en: {
    title: "Book your room",
    intro: "Choose your dates and see which rooms are free, one by one, with the final direct price.",
    dates: "Dates", pickDates: "Choose your dates",
    checkin: "Check-in", checkout: "Check-out", pickCheckout: "Now choose your check-out",
    guests: "Guests", guestsHint: "including children",
    search: "See free rooms", searching: "Checking availability…",
    prevMonth: "Previous month", nextMonth: "Next month",
    roomsFree: (n) => (n === 1 ? "1 room free" : `${n} rooms free`),
    noRooms: "No room is free for these dates.", noRoomsHelp: "See nearby dates",
    nights: (n) => night(n, "night", "nights"), perNight: "per night", discount: (p) => `-${p}% direct`,
    book: "Book", request: "Send a request", requestNote: "For 5 guests we confirm your stay personally.",
    details: "See the room", prevPhoto: "Previous photo", nextPhoto: "Next photo",
    yourBooking: "Your booking", roomPrice: "Stay", cityTax: "Accommodation tax", total: "Total",
    next: "Continue to card", secure: "Your card is entered on Beds24’s secure page. This site never sees or stores it.",
    opening: "Holding your room…", back: "Change room",
    taken: "This room has just been booked. Please choose another one.", tryAgain: "Something went wrong. Please try again shortly.",
    yourDetails: "Your details",
    firstName: "First name",
    lastName: "Last name",
    email: "Email",
    phone: "Mobile",
    phoneHint: "with country code, e.g. +44",
    children: "Of these, children",
    noChildren: "None",
    arrivalTime: "Arrival time",
    message: "Message",
    optional: "optional",
    addBreakfast: "Add breakfast",
    breakfastPrices: "€12 per adult, €7 per child, per day",
    breakfastLine: "Breakfast",
    agree: "I accept that the booking is non-refundable if I cancel.",
    checkDetails: "Please check your details and try again.",
    priceChanged: "The price has just changed. Please see the new price before you continue.",
    tooMany: "Too many attempts. Please try again in an hour or send us a message.",
    finishTitle: "Card not entered yet?",
    finishText: (room) => `We are holding ${room} for a short while. If you have already entered it, you are all set.`,
    finishButton: "Enter card",
    dryRun: (total) => `TEST: the site’s checks passed, total ${total}. No booking was made.`,
  },
  fr: {
    title: "Réservez votre chambre",
    intro: "Choisissez vos dates et voyez quelles chambres sont libres, une par une, avec le prix direct final.",
    dates: "Dates", pickDates: "Choisissez vos dates",
    checkin: "Arrivée", checkout: "Départ", pickCheckout: "Choisissez maintenant le départ",
    guests: "Personnes", guestsHint: "enfants compris",
    search: "Voir les chambres libres", searching: "Vérification des disponibilités…",
    prevMonth: "Mois précédent", nextMonth: "Mois suivant",
    roomsFree: (n) => (n === 1 ? "1 chambre libre" : `${n} chambres libres`),
    noRooms: "Aucune chambre n’est libre à ces dates.", noRoomsHelp: "Voir des dates proches",
    nights: (n) => night(n, "nuit", "nuits"), perNight: "par nuit", discount: (p) => `-${p} % en direct`,
    book: "Réserver", request: "Envoyer une demande", requestNote: "Pour 5 personnes, nous confirmons nous-mêmes votre séjour.",
    details: "Voir la chambre", prevPhoto: "Photo précédente", nextPhoto: "Photo suivante",
    yourBooking: "Votre réservation", roomPrice: "Séjour", cityTax: "Taxe de séjour", total: "Total",
    next: "Continuer vers la carte", secure: "La carte est saisie sur la page sécurisée de Beds24. Ce site ne la voit pas et ne la conserve pas.",
    opening: "Nous réservons votre chambre…", back: "Changer de chambre",
    taken: "Cette chambre vient d’être réservée. Choisissez-en une autre.", tryAgain: "Un problème est survenu. Réessayez dans un instant.",
    yourDetails: "Vos coordonnées",
    firstName: "Prénom",
    lastName: "Nom",
    email: "E-mail",
    phone: "Mobile",
    phoneHint: "avec l’indicatif, ex. +33",
    children: "Dont enfants",
    noChildren: "Aucun",
    arrivalTime: "Heure d’arrivée",
    message: "Message",
    optional: "facultatif",
    addBreakfast: "Ajouter le petit-déjeuner",
    breakfastPrices: "12 € par adulte, 7 € par enfant, par jour",
    breakfastLine: "Petit-déjeuner",
    agree: "J’accepte que la réservation ne soit pas remboursable en cas d’annulation.",
    checkDetails: "Vérifiez vos coordonnées et réessayez.",
    priceChanged: "Le prix vient de changer. Consultez le nouveau prix avant de continuer.",
    tooMany: "Trop de tentatives. Réessayez dans une heure ou écrivez-nous.",
    finishTitle: "Carte pas encore saisie ?",
    finishText: (room) => `Nous gardons pour vous un court moment : ${room}. Si c’est déjà fait, tout est en ordre.`,
    finishButton: "Saisir la carte",
    dryRun: (total) => `TEST : les contrôles du site sont corrects, total ${total}. Aucune réservation n’a été faite.`,
  },
  de: {
    title: "Buchen Sie Ihr Zimmer",
    intro: "Wählen Sie Ihre Daten und sehen Sie jedes freie Zimmer einzeln, mit dem endgültigen Direktpreis.",
    dates: "Reisedaten", pickDates: "Daten wählen",
    checkin: "Anreise", checkout: "Abreise", pickCheckout: "Jetzt Abreise wählen",
    guests: "Gäste", guestsHint: "Kinder mitgezählt",
    search: "Freie Zimmer ansehen", searching: "Verfügbarkeit wird geprüft…",
    prevMonth: "Vorheriger Monat", nextMonth: "Nächster Monat",
    roomsFree: (n) => (n === 1 ? "1 freies Zimmer" : `${n} freie Zimmer`),
    noRooms: "Für diese Daten ist kein Zimmer frei.", noRoomsHelp: "Nahe Termine ansehen",
    nights: (n) => night(n, "Nacht", "Nächte"), perNight: "pro Nacht", discount: (p) => `-${p} % direkt`,
    book: "Buchen", request: "Anfrage senden", requestNote: "Bei 5 Gästen bestätigen wir Ihren Aufenthalt persönlich.",
    details: "Zimmer ansehen", prevPhoto: "Vorheriges Foto", nextPhoto: "Nächstes Foto",
    yourBooking: "Ihre Buchung", roomPrice: "Aufenthalt", cityTax: "Übernachtungssteuer", total: "Gesamt",
    next: "Weiter zur Karte", secure: "Ihre Karte geben Sie auf der sicheren Seite von Beds24 ein. Diese Website sieht und speichert sie nicht.",
    opening: "Ihr Zimmer wird reserviert…", back: "Zimmer ändern",
    taken: "Dieses Zimmer wurde gerade gebucht. Bitte wählen Sie ein anderes.", tryAgain: "Etwas ist schiefgelaufen. Bitte versuchen Sie es gleich noch einmal.",
    yourDetails: "Ihre Angaben",
    firstName: "Vorname",
    lastName: "Nachname",
    email: "E-Mail",
    phone: "Mobilnummer",
    phoneHint: "mit Ländervorwahl, z. B. +49",
    children: "Davon Kinder",
    noChildren: "Keine",
    arrivalTime: "Ankunftszeit",
    message: "Nachricht",
    optional: "freiwillig",
    addBreakfast: "Frühstück hinzufügen",
    breakfastPrices: "12 € pro Erwachsenem, 7 € pro Kind, pro Tag",
    breakfastLine: "Frühstück",
    agree: "Ich akzeptiere, dass die Buchung bei Stornierung nicht erstattet wird.",
    checkDetails: "Bitte prüfen Sie Ihre Angaben und versuchen Sie es erneut.",
    priceChanged: "Der Preis hat sich gerade geändert. Bitte sehen Sie sich den neuen Preis an.",
    tooMany: "Zu viele Versuche. Bitte versuchen Sie es in einer Stunde erneut oder schreiben Sie uns.",
    finishTitle: "Karte noch nicht eingegeben?",
    finishText: (room) => `Wir halten für kurze Zeit für Sie frei: ${room}. Falls Sie es schon erledigt haben, ist alles in Ordnung.`,
    finishButton: "Karte eingeben",
    dryRun: (total) => `TEST: Prüfungen der Website bestanden, Gesamt ${total}. Es wurde nichts gebucht.`,
  },
  it: {
    title: "Prenotate la vostra camera",
    intro: "Scegliete le date e vedete quali camere sono libere, una per una, con il prezzo diretto finale.",
    dates: "Date", pickDates: "Scegliete le date",
    checkin: "Arrivo", checkout: "Partenza", pickCheckout: "Ora scegliete la partenza",
    guests: "Ospiti", guestsHint: "bambini compresi",
    search: "Vedi le camere libere", searching: "Verifica disponibilità…",
    prevMonth: "Mese precedente", nextMonth: "Mese successivo",
    roomsFree: (n) => (n === 1 ? "1 camera libera" : `${n} camere libere`),
    noRooms: "Nessuna camera libera in queste date.", noRoomsHelp: "Vedi date vicine",
    nights: (n) => night(n, "notte", "notti"), perNight: "a notte", discount: (p) => `-${p}% diretto`,
    book: "Prenota", request: "Invia richiesta", requestNote: "Per 5 ospiti confermiamo noi il soggiorno.",
    details: "Vedi la camera", prevPhoto: "Foto precedente", nextPhoto: "Foto successiva",
    yourBooking: "La vostra prenotazione", roomPrice: "Soggiorno", cityTax: "Tassa di soggiorno", total: "Totale",
    next: "Continua con la carta", secure: "La carta si inserisce nella pagina sicura di Beds24. Questo sito non la vede e non la conserva.",
    opening: "Stiamo riservando la camera…", back: "Cambia camera",
    taken: "Questa camera è stata appena prenotata. Sceglietene un’altra.", tryAgain: "Qualcosa è andato storto. Riprovate tra poco.",
    yourDetails: "I vostri dati",
    firstName: "Nome",
    lastName: "Cognome",
    email: "E-mail",
    phone: "Cellulare",
    phoneHint: "con prefisso, es. +39",
    children: "Di cui bambini",
    noChildren: "Nessuno",
    arrivalTime: "Ora di arrivo",
    message: "Messaggio",
    optional: "facoltativo",
    addBreakfast: "Aggiungi la colazione",
    breakfastPrices: "12 € per adulto, 7 € per bambino, al giorno",
    breakfastLine: "Colazione",
    agree: "Accetto che la prenotazione non sia rimborsabile in caso di cancellazione.",
    checkDetails: "Controllate i dati e riprovate.",
    priceChanged: "Il prezzo è appena cambiato. Guardate il nuovo prezzo prima di continuare.",
    tooMany: "Troppi tentativi. Riprovate tra un’ora o scriveteci.",
    finishTitle: "Non avete ancora inserito la carta?",
    finishText: (room) => `Stiamo tenendo per voi, per poco tempo: ${room}. Se l’avete già fatto, è tutto a posto.`,
    finishButton: "Inserisci la carta",
    dryRun: (total) => `TEST: controlli del sito riusciti, totale ${total}. Nessuna prenotazione effettuata.`,
  },
  es: {
    title: "Reserve su habitación",
    intro: "Elija sus fechas y vea qué habitaciones están libres, una por una, con el precio directo final.",
    dates: "Fechas", pickDates: "Elija sus fechas",
    checkin: "Llegada", checkout: "Salida", pickCheckout: "Ahora elija la salida",
    guests: "Personas", guestsHint: "niños incluidos",
    search: "Ver habitaciones libres", searching: "Comprobando disponibilidad…",
    prevMonth: "Mes anterior", nextMonth: "Mes siguiente",
    roomsFree: (n) => (n === 1 ? "1 habitación libre" : `${n} habitaciones libres`),
    noRooms: "No hay habitaciones libres en estas fechas.", noRoomsHelp: "Ver fechas cercanas",
    nights: (n) => night(n, "noche", "noches"), perNight: "por noche", discount: (p) => `-${p} % directo`,
    book: "Reservar", request: "Enviar solicitud", requestNote: "Para 5 personas confirmamos nosotros su estancia.",
    details: "Ver la habitación", prevPhoto: "Foto anterior", nextPhoto: "Foto siguiente",
    yourBooking: "Su reserva", roomPrice: "Estancia", cityTax: "Tasa turística", total: "Total",
    next: "Continuar a la tarjeta", secure: "La tarjeta se introduce en la página segura de Beds24. Este sitio no la ve ni la guarda.",
    opening: "Guardando su habitación…", back: "Cambiar habitación",
    taken: "Esta habitación se acaba de reservar. Elija otra.", tryAgain: "Algo ha fallado. Inténtelo de nuevo en un momento.",
    yourDetails: "Sus datos",
    firstName: "Nombre",
    lastName: "Apellidos",
    email: "Correo electrónico",
    phone: "Móvil",
    phoneHint: "con prefijo, p. ej. +34",
    children: "De ellas, niños",
    noChildren: "Ninguno",
    arrivalTime: "Hora de llegada",
    message: "Mensaje",
    optional: "opcional",
    addBreakfast: "Añadir desayuno",
    breakfastPrices: "12 € por adulto, 7 € por niño, por día",
    breakfastLine: "Desayuno",
    agree: "Acepto que la reserva no es reembolsable si cancelo.",
    checkDetails: "Revise sus datos e inténtelo de nuevo.",
    priceChanged: "El precio acaba de cambiar. Vea el nuevo precio antes de continuar.",
    tooMany: "Demasiados intentos. Inténtelo dentro de una hora o escríbanos.",
    finishTitle: "¿Aún no ha introducido la tarjeta?",
    finishText: (room) => `Le guardamos por poco tiempo: ${room}. Si ya lo ha hecho, está todo listo.`,
    finishButton: "Introducir tarjeta",
    dryRun: (total) => `PRUEBA: comprobaciones del sitio correctas, total ${total}. No se ha hecho ninguna reserva.`,
  },
  tr: {
    title: "Odanızı ayırtın",
    intro: "Tarihlerinizi seçin, boş odaları tek tek ve son doğrudan fiyatıyla görün.",
    dates: "Tarihler", pickDates: "Tarihlerinizi seçin",
    checkin: "Giriş", checkout: "Çıkış", pickCheckout: "Şimdi çıkış tarihini seçin",
    guests: "Kişi", guestsHint: "çocuklar dahil",
    search: "Boş odaları gör", searching: "Müsaitlik kontrol ediliyor…",
    prevMonth: "Önceki ay", nextMonth: "Sonraki ay",
    roomsFree: (n) => `${n} boş oda`,
    noRooms: "Bu tarihlerde boş oda yok.", noRoomsHelp: "Yakın tarihlere bakın",
    nights: (n) => `${n} gece`, perNight: "gecelik", discount: (p) => `Doğrudan %${p} indirim`,
    book: "Rezervasyon", request: "Talep gönderin", requestNote: "5 kişilik konaklamaları biz onaylıyoruz.",
    details: "Odayı gör", prevPhoto: "Önceki fotoğraf", nextPhoto: "Sonraki fotoğraf",
    yourBooking: "Rezervasyonunuz", roomPrice: "Konaklama", cityTax: "Konaklama vergisi", total: "Toplam",
    next: "Karta devam", secure: "Kart bilgileri Beds24’ün güvenli sayfasında girilir. Bu site kartınızı görmez ve saklamaz.",
    opening: "Odanız ayrılıyor…", back: "Odayı değiştir",
    taken: "Bu oda az önce rezerve edildi. Lütfen başka bir oda seçin.", tryAgain: "Bir sorun oluştu. Lütfen birazdan tekrar deneyin.",
    yourDetails: "Bilgileriniz",
    firstName: "Ad",
    lastName: "Soyad",
    email: "E-posta",
    phone: "Cep telefonu",
    phoneHint: "ülke koduyla, ör. +90",
    children: "Bunlardan çocuk",
    noChildren: "Yok",
    arrivalTime: "Varış saati",
    message: "Mesaj",
    optional: "isteğe bağlı",
    addBreakfast: "Kahvaltı ekle",
    breakfastPrices: "günlük yetişkin 12 €, çocuk 7 €",
    breakfastLine: "Kahvaltı",
    agree: "İptal edersem rezervasyon ücretinin iade edilmeyeceğini kabul ediyorum.",
    checkDetails: "Lütfen bilgilerinizi kontrol edip tekrar deneyin.",
    priceChanged: "Fiyat az önce değişti. Devam etmeden önce yeni fiyatı görün.",
    tooMany: "Çok fazla deneme yapıldı. Bir saat sonra tekrar deneyin veya bize yazın.",
    finishTitle: "Kartınızı henüz girmediniz mi?",
    finishText: (room) => `Sizin için kısa bir süre ayırdık: ${room}. Zaten girdiyseniz başka bir şey yapmanız gerekmez.`,
    finishButton: "Kartı gir",
    dryRun: (total) => `TEST: sitenin kontrolleri tamam, toplam ${total}. Rezervasyon yapılmadı.`,
  },
};
