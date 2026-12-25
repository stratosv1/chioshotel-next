export type BookNowLocale = "en" | "el" | "fr" | "de" | "it" | "es" | "tr";

export type BookNowCopy = {
  title: string;
  intro: string;
  dates: string;
  pickDates: string;
  categoryNote: (room: string) => string;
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
  breakfast: string;
  policy: string;
  next: string;
  secure: string;
  opening: string;
  back: string;
  taken: string;
  tryAgain: string;
};

const night = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const bookNowCopy: Record<BookNowLocale, BookNowCopy> = {
  el: {
    title: "Κλείστε το δωμάτιό σας",
    intro: "Διαλέξτε ημερομηνίες και δείτε ποια δωμάτια είναι ελεύθερα, ένα προς ένα, με την τελική απευθείας τιμή.",
    dates: "Ημερομηνίες", pickDates: "Διαλέξτε ημερομηνίες",
    categoryNote: (room) => `Στη σελίδα της κάρτας θα δείτε μόνο την κατηγορία. Σημειώνουμε ότι διαλέξατε: ${room}.`,
    checkin: "Άφιξη", checkout: "Αναχώρηση", pickCheckout: "Διαλέξτε τώρα αναχώρηση",
    guests: "Άτομα", guestsHint: "μαζί με τα παιδιά",
    search: "Δείτε ελεύθερα δωμάτια", searching: "Έλεγχος διαθεσιμότητας…",
    prevMonth: "Προηγούμενος μήνας", nextMonth: "Επόμενος μήνας",
    roomsFree: (n) => (n === 1 ? "1 ελεύθερο δωμάτιο" : `${n} ελεύθερα δωμάτια`),
    noRooms: "Δεν υπάρχει ελεύθερο δωμάτιο για αυτές τις ημερομηνίες.",
    noRoomsHelp: "Δείτε κοντινές ημερομηνίες",
    nights: (n) => night(n, "νύχτα", "νύχτες"), perNight: "τη νύχτα", discount: (p) => `-${p}% απευθείας`,
    book: "Κράτηση", request: "Στείλτε αίτημα", requestNote: "Για 4 άτομα και πάνω επιβεβαιώνουμε εμείς τη διαμονή σας.",
    details: "Δείτε το δωμάτιο", prevPhoto: "Προηγούμενη φωτογραφία", nextPhoto: "Επόμενη φωτογραφία",
    yourBooking: "Η κράτησή σας", roomPrice: "Διαμονή", cityTax: "Φόρος διαμονής", total: "Σύνολο",
    breakfast: "Πρωινό: €12 ανά άτομο την ημέρα. Το προσθέτετε στο επόμενο βήμα.",
    policy: "Σε περίπτωση ακύρωσης δεν επιστρέφονται χρήματα.",
    next: "Συνέχεια σε στοιχεία και κάρτα", secure: "Η κάρτα καταχωρείται στην ασφαλή σελίδα του Beds24. Δεν τη βλέπει ούτε την αποθηκεύει αυτό το site.",
    opening: "Τελευταίος έλεγχος…", back: "Αλλαγή δωματίου",
    taken: "Το δωμάτιο μόλις κλείστηκε. Διαλέξτε κάποιο από τα υπόλοιπα.", tryAgain: "Κάτι δεν πήγε καλά. Δοκιμάστε ξανά σε λίγο.",
  },
  en: {
    title: "Book your room",
    intro: "Choose your dates and see which rooms are free, one by one, with the final direct price.",
    dates: "Dates", pickDates: "Choose your dates",
    categoryNote: (room) => `The card page shows only the room category. We note that you chose: ${room}.`,
    checkin: "Check-in", checkout: "Check-out", pickCheckout: "Now choose your check-out",
    guests: "Guests", guestsHint: "including children",
    search: "See free rooms", searching: "Checking availability…",
    prevMonth: "Previous month", nextMonth: "Next month",
    roomsFree: (n) => (n === 1 ? "1 room free" : `${n} rooms free`),
    noRooms: "No room is free for these dates.", noRoomsHelp: "See nearby dates",
    nights: (n) => night(n, "night", "nights"), perNight: "per night", discount: (p) => `-${p}% direct`,
    book: "Book", request: "Send a request", requestNote: "For 4 guests or more we confirm your stay personally.",
    details: "See the room", prevPhoto: "Previous photo", nextPhoto: "Next photo",
    yourBooking: "Your booking", roomPrice: "Stay", cityTax: "Accommodation tax", total: "Total",
    breakfast: "Breakfast: €12 per person per day. You can add it in the next step.",
    policy: "The booking is non-refundable if you cancel.",
    next: "Continue to details and card", secure: "Your card is entered on Beds24’s secure page. This site never sees or stores it.",
    opening: "One last check…", back: "Change room",
    taken: "This room has just been booked. Please choose another one.", tryAgain: "Something went wrong. Please try again shortly.",
  },
  fr: {
    title: "Réservez votre chambre",
    intro: "Choisissez vos dates et voyez quelles chambres sont libres, une par une, avec le prix direct final.",
    dates: "Dates", pickDates: "Choisissez vos dates",
    categoryNote: (room) => `La page de la carte n’indique que la catégorie. Nous notons que vous avez choisi : ${room}.`,
    checkin: "Arrivée", checkout: "Départ", pickCheckout: "Choisissez maintenant le départ",
    guests: "Personnes", guestsHint: "enfants compris",
    search: "Voir les chambres libres", searching: "Vérification des disponibilités…",
    prevMonth: "Mois précédent", nextMonth: "Mois suivant",
    roomsFree: (n) => (n === 1 ? "1 chambre libre" : `${n} chambres libres`),
    noRooms: "Aucune chambre n’est libre à ces dates.", noRoomsHelp: "Voir des dates proches",
    nights: (n) => night(n, "nuit", "nuits"), perNight: "par nuit", discount: (p) => `-${p} % en direct`,
    book: "Réserver", request: "Envoyer une demande", requestNote: "À partir de 4 personnes, nous confirmons nous-mêmes votre séjour.",
    details: "Voir la chambre", prevPhoto: "Photo précédente", nextPhoto: "Photo suivante",
    yourBooking: "Votre réservation", roomPrice: "Séjour", cityTax: "Taxe de séjour", total: "Total",
    breakfast: "Petit-déjeuner : 12 € par personne et par jour, à ajouter à l’étape suivante.",
    policy: "La réservation n’est pas remboursable en cas d’annulation.",
    next: "Continuer : coordonnées et carte", secure: "La carte est saisie sur la page sécurisée de Beds24. Ce site ne la voit pas et ne la conserve pas.",
    opening: "Dernière vérification…", back: "Changer de chambre",
    taken: "Cette chambre vient d’être réservée. Choisissez-en une autre.", tryAgain: "Un problème est survenu. Réessayez dans un instant.",
  },
  de: {
    title: "Buchen Sie Ihr Zimmer",
    intro: "Wählen Sie Ihre Daten und sehen Sie jedes freie Zimmer einzeln, mit dem endgültigen Direktpreis.",
    dates: "Reisedaten", pickDates: "Daten wählen",
    categoryNote: (room) => `Auf der Kartenseite sehen Sie nur die Zimmerkategorie. Wir vermerken Ihre Wahl: ${room}.`,
    checkin: "Anreise", checkout: "Abreise", pickCheckout: "Jetzt Abreise wählen",
    guests: "Gäste", guestsHint: "Kinder mitgezählt",
    search: "Freie Zimmer ansehen", searching: "Verfügbarkeit wird geprüft…",
    prevMonth: "Vorheriger Monat", nextMonth: "Nächster Monat",
    roomsFree: (n) => (n === 1 ? "1 freies Zimmer" : `${n} freie Zimmer`),
    noRooms: "Für diese Daten ist kein Zimmer frei.", noRoomsHelp: "Nahe Termine ansehen",
    nights: (n) => night(n, "Nacht", "Nächte"), perNight: "pro Nacht", discount: (p) => `-${p} % direkt`,
    book: "Buchen", request: "Anfrage senden", requestNote: "Ab 4 Gästen bestätigen wir Ihren Aufenthalt persönlich.",
    details: "Zimmer ansehen", prevPhoto: "Vorheriges Foto", nextPhoto: "Nächstes Foto",
    yourBooking: "Ihre Buchung", roomPrice: "Aufenthalt", cityTax: "Übernachtungssteuer", total: "Gesamt",
    breakfast: "Frühstück: 12 € pro Person und Tag. Im nächsten Schritt hinzufügen.",
    policy: "Bei Stornierung wird die Buchung nicht erstattet.",
    next: "Weiter zu Angaben und Karte", secure: "Ihre Karte geben Sie auf der sicheren Seite von Beds24 ein. Diese Website sieht und speichert sie nicht.",
    opening: "Letzte Prüfung…", back: "Zimmer ändern",
    taken: "Dieses Zimmer wurde gerade gebucht. Bitte wählen Sie ein anderes.", tryAgain: "Etwas ist schiefgelaufen. Bitte versuchen Sie es gleich noch einmal.",
  },
  it: {
    title: "Prenotate la vostra camera",
    intro: "Scegliete le date e vedete quali camere sono libere, una per una, con il prezzo diretto finale.",
    dates: "Date", pickDates: "Scegliete le date",
    categoryNote: (room) => `Nella pagina della carta vedrete solo la categoria. Annotiamo la vostra scelta: ${room}.`,
    checkin: "Arrivo", checkout: "Partenza", pickCheckout: "Ora scegliete la partenza",
    guests: "Ospiti", guestsHint: "bambini compresi",
    search: "Vedi le camere libere", searching: "Verifica disponibilità…",
    prevMonth: "Mese precedente", nextMonth: "Mese successivo",
    roomsFree: (n) => (n === 1 ? "1 camera libera" : `${n} camere libere`),
    noRooms: "Nessuna camera libera in queste date.", noRoomsHelp: "Vedi date vicine",
    nights: (n) => night(n, "notte", "notti"), perNight: "a notte", discount: (p) => `-${p}% diretto`,
    book: "Prenota", request: "Invia richiesta", requestNote: "Da 4 ospiti in su confermiamo noi il soggiorno.",
    details: "Vedi la camera", prevPhoto: "Foto precedente", nextPhoto: "Foto successiva",
    yourBooking: "La vostra prenotazione", roomPrice: "Soggiorno", cityTax: "Tassa di soggiorno", total: "Totale",
    breakfast: "Colazione: 12 € a persona al giorno, da aggiungere nel passaggio successivo.",
    policy: "In caso di cancellazione la prenotazione non è rimborsabile.",
    next: "Continua con dati e carta", secure: "La carta si inserisce nella pagina sicura di Beds24. Questo sito non la vede e non la conserva.",
    opening: "Ultima verifica…", back: "Cambia camera",
    taken: "Questa camera è stata appena prenotata. Sceglietene un’altra.", tryAgain: "Qualcosa è andato storto. Riprovate tra poco.",
  },
  es: {
    title: "Reserve su habitación",
    intro: "Elija sus fechas y vea qué habitaciones están libres, una por una, con el precio directo final.",
    dates: "Fechas", pickDates: "Elija sus fechas",
    categoryNote: (room) => `En la página de la tarjeta verá solo la categoría. Anotamos su elección: ${room}.`,
    checkin: "Llegada", checkout: "Salida", pickCheckout: "Ahora elija la salida",
    guests: "Personas", guestsHint: "niños incluidos",
    search: "Ver habitaciones libres", searching: "Comprobando disponibilidad…",
    prevMonth: "Mes anterior", nextMonth: "Mes siguiente",
    roomsFree: (n) => (n === 1 ? "1 habitación libre" : `${n} habitaciones libres`),
    noRooms: "No hay habitaciones libres en estas fechas.", noRoomsHelp: "Ver fechas cercanas",
    nights: (n) => night(n, "noche", "noches"), perNight: "por noche", discount: (p) => `-${p} % directo`,
    book: "Reservar", request: "Enviar solicitud", requestNote: "A partir de 4 personas confirmamos nosotros su estancia.",
    details: "Ver la habitación", prevPhoto: "Foto anterior", nextPhoto: "Foto siguiente",
    yourBooking: "Su reserva", roomPrice: "Estancia", cityTax: "Tasa turística", total: "Total",
    breakfast: "Desayuno: 12 € por persona y día. Puede añadirlo en el siguiente paso.",
    policy: "La reserva no es reembolsable si cancela.",
    next: "Continuar con datos y tarjeta", secure: "La tarjeta se introduce en la página segura de Beds24. Este sitio no la ve ni la guarda.",
    opening: "Última comprobación…", back: "Cambiar habitación",
    taken: "Esta habitación se acaba de reservar. Elija otra.", tryAgain: "Algo ha fallado. Inténtelo de nuevo en un momento.",
  },
  tr: {
    title: "Odanızı ayırtın",
    intro: "Tarihlerinizi seçin, boş odaları tek tek ve son doğrudan fiyatıyla görün.",
    dates: "Tarihler", pickDates: "Tarihlerinizi seçin",
    categoryNote: (room) => `Kart sayfasında yalnızca oda kategorisi görünür. Seçiminizi not ediyoruz: ${room}.`,
    checkin: "Giriş", checkout: "Çıkış", pickCheckout: "Şimdi çıkış tarihini seçin",
    guests: "Kişi", guestsHint: "çocuklar dahil",
    search: "Boş odaları gör", searching: "Müsaitlik kontrol ediliyor…",
    prevMonth: "Önceki ay", nextMonth: "Sonraki ay",
    roomsFree: (n) => `${n} boş oda`,
    noRooms: "Bu tarihlerde boş oda yok.", noRoomsHelp: "Yakın tarihlere bakın",
    nights: (n) => `${n} gece`, perNight: "gecelik", discount: (p) => `Doğrudan %${p} indirim`,
    book: "Rezervasyon", request: "Talep gönderin", requestNote: "4 kişi ve üzeri için konaklamanızı biz onaylıyoruz.",
    details: "Odayı gör", prevPhoto: "Önceki fotoğraf", nextPhoto: "Sonraki fotoğraf",
    yourBooking: "Rezervasyonunuz", roomPrice: "Konaklama", cityTax: "Konaklama vergisi", total: "Toplam",
    breakfast: "Kahvaltı: kişi başı günlük 12 €. Sonraki adımda ekleyebilirsiniz.",
    policy: "İptal durumunda rezervasyon ücreti iade edilmez.",
    next: "Bilgiler ve karta devam", secure: "Kart bilgileri Beds24’ün güvenli sayfasında girilir. Bu site kartınızı görmez ve saklamaz.",
    opening: "Son kontrol…", back: "Odayı değiştir",
    taken: "Bu oda az önce rezerve edildi. Lütfen başka bir oda seçin.", tryAgain: "Bir sorun oluştu. Lütfen birazdan tekrar deneyin.",
  },
};
