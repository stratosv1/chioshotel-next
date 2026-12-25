import type { TourLanguage } from "@/content/room-tour-covers";

/**
 * Scenes, marks and viewer texts of the 360° tours, keyed by room id.
 * Imported only by the viewer, so it is downloaded when a guest opens a tour.
 *
 * Photos are equirectangular (2:1). `src` is up to 6080 px wide, `srcSmall` 4096 px
 * for phones. Angles are in degrees: yaw 0 = centre of the photo, positive = right.
 */
type Localized = Record<TourLanguage, string>;

export type TourMark = {
  yaw: number;
  pitch: number;
  title: Localized;
  text?: Localized;
  /** Scene that opens from this mark. */
  goTo?: string;
  /** Room whose tour opens instead. Shown as a link that is always open. */
  goToRoom?: string;
};

export type TourScene = {
  src: string;
  srcSmall: string;
  /** Fixed on purpose: guests turn the photo but cannot zoom. */
  fov: number;
  /** Angle for portrait screens, when it differs. */
  fovTall?: number;
  /** 0 or none = ordinary lens. 1 = Pannini projection, which fits a small space in one view without stretching its sides. */
  wide?: number;
  start: { yaw: number; pitch: number };
  /** First view on portrait screens, when it differs. */
  startTall?: { yaw: number; pitch: number };
  /** View when coming back from another scene. */
  back?: { yaw: number; pitch: number };
  marks: TourMark[];
  /** Text drawn on a wall: `yaw` faces the wall, the rest is on its plane (camera distance = 1). */
  wall?: { yaw: number; x: number; y: number; width: number; height: number; title: Localized; text: Record<TourLanguage, string[]> };
};

export type RoomTour = { first: string; scenes: Record<string, TourScene> };

export const tourLabels: Record<TourLanguage, { hint: string; hintMouse: string; info: string; close: string; loading: string; unsupported: string; back: string }> = {
  en: { hint: "Drag to look around", hintMouse: "Drag with your mouse to look around", info: "Information", close: "Close 360° view", loading: "Loading 360° view…", unsupported: "Your browser can’t display the 360° view.", back: "Back to the room" },
  el: { hint: "Σύρετε για να δείτε γύρω", hintMouse: "Σύρετε με το ποντίκι για να δείτε γύρω", info: "Πληροφορία", close: "Κλείσιμο περιήγησης 360°", loading: "Φόρτωση περιήγησης 360°…", unsupported: "Ο browser σας δεν μπορεί να εμφανίσει την περιήγηση 360°.", back: "Πίσω στο δωμάτιο" },
  fr: { hint: "Faites glisser pour regarder autour", hintMouse: "Faites glisser avec la souris pour regarder autour", info: "Information", close: "Fermer la visite 360°", loading: "Chargement de la visite 360°…", unsupported: "Votre navigateur ne peut pas afficher la visite 360°.", back: "Retour à la chambre" },
  de: { hint: "Ziehen, um sich umzusehen", hintMouse: "Mit der Maus ziehen, um sich umzusehen", info: "Information", close: "360°-Ansicht schließen", loading: "360°-Ansicht wird geladen…", unsupported: "Ihr Browser kann die 360°-Ansicht nicht anzeigen.", back: "Zurück ins Zimmer" },
  it: { hint: "Trascina per guardarti intorno", hintMouse: "Trascina con il mouse per guardarti intorno", info: "Informazione", close: "Chiudi vista 360°", loading: "Caricamento vista 360°…", unsupported: "Il tuo browser non può mostrare la vista 360°.", back: "Torna alla camera" },
  es: { hint: "Arrastra para mirar alrededor", hintMouse: "Arrastra con el ratón para mirar alrededor", info: "Información", close: "Cerrar vista 360°", loading: "Cargando vista 360°…", unsupported: "Tu navegador no puede mostrar la vista 360°.", back: "Volver a la habitación" },
  tr: { hint: "Etrafa bakmak için sürükleyin", hintMouse: "Etrafa bakmak için fareyle sürükleyin", info: "Bilgi", close: "360° görünümü kapat", loading: "360° görünüm yükleniyor…", unsupported: "Tarayıcınız 360° görünümü gösteremiyor.", back: "Odaya dön" },
  pl: { hint: "Przeciągnij, aby się rozejrzeć", hintMouse: "Przeciągnij myszą, aby się rozejrzeć", info: "Informacja", close: "Zamknij widok 360°", loading: "Wczytywanie widoku 360°…", unsupported: "Twoja przeglądarka nie może wyświetlić widoku 360°.", back: "Wróć do pokoju" },
};

/** Names used in more than one room. */
const names = {
  bed: { en: "Bed", el: "Κρεβάτι", fr: "Lit", de: "Bett", it: "Letto", es: "Cama", tr: "Yatak", pl: "Łóżko" },
  fridge: { en: "Fridge", el: "Ψυγείο", fr: "Réfrigérateur", de: "Kühlschrank", it: "Frigorifero", es: "Nevera", tr: "Buzdolabı", pl: "Lodówka" },
  kettle: { en: "Kettle", el: "Βραστήρας", fr: "Bouilloire", de: "Wasserkocher", it: "Bollitore", es: "Hervidor", tr: "Su ısıtıcısı", pl: "Czajnik" },
  airConditioning: { en: "Air conditioning", el: "Κλιματισμός", fr: "Climatisation", de: "Klimaanlage", it: "Aria condizionata", es: "Aire acondicionado", tr: "Klima", pl: "Klimatyzacja" },
  bathroom: { en: "Bathroom", el: "Μπάνιο", fr: "Salle de bain", de: "Bad", it: "Bagno", es: "Baño", tr: "Banyo", pl: "Łazienka" },
  desk: { en: "Desk", el: "Γραφείο εργασίας", fr: "Bureau", de: "Schreibtisch", it: "Scrivania", es: "Escritorio", tr: "Çalışma masası", pl: "Biurko" },
  room: { en: "Room", el: "Δωμάτιο", fr: "Chambre", de: "Zimmer", it: "Camera", es: "Habitación", tr: "Oda", pl: "Pokój" },
  see360: { en: "See it in 360°", el: "Δείτε το σε 360°", fr: "Voir en 360°", de: "In 360° ansehen", it: "Vedilo a 360°", es: "Verlo en 360°", tr: "360° görün", pl: "Zobacz w 360°" },
  goBack: { en: "Go back", el: "Επιστροφή", fr: "Retour", de: "Zurück", it: "Torna indietro", es: "Volver", tr: "Geri dön", pl: "Powrót" },
} satisfies Record<string, Localized>;

/** Link between the two economy double rooms. */
const otherEconomyDouble = (number: number): Localized => ({
  en: `Would you like to see the other economy double too, No. ${number}?`,
  el: `Θέλετε να δείτε και το άλλο οικονομικό δίκλινο, Νο ${number};`,
  fr: `Voir aussi l’autre chambre double économique, n° ${number} ?`,
  de: `Möchten Sie auch das andere Economy-Doppelzimmer sehen, Nr. ${number}?`,
  it: `Vuoi vedere anche l’altra doppia economy, la n. ${number}?`,
  es: `¿Quieres ver también la otra doble económica, la n.º ${number}?`,
  tr: `Diğer ekonomik çift kişilik odayı da görmek ister misiniz? No ${number}`,
  pl: `Chcesz zobaczyć też drugi pokój ekonomiczny, nr ${number}?`,
});

export const roomTours: Record<string, RoomTour> = {
  "room-2": {
    first: "room",
    scenes: {
      room: {
        src: "/images/panoramas/room-2-economy-double-chios-360.webp",
        srcSmall: "/images/panoramas/room-2-economy-double-chios-360-4096.webp",
        fov: 88,
        start: { yaw: 165, pitch: 4 },
        back: { yaw: 156, pitch: -4 },
        marks: [
          { yaw: -175, pitch: -16, title: names.bed, text: { en: "1.5 × 2 m", el: "1,5 × 2 μ.", fr: "1,5 × 2 m", de: "1,5 × 2 m", it: "1,5 × 2 m", es: "1,5 × 2 m", tr: "1,5 × 2 m", pl: "1,5 × 2 m" } },
          { yaw: -80, pitch: -20, title: names.fridge },
          { yaw: -83.6, pitch: -5, title: names.kettle },
          { yaw: 151.3, pitch: 18, title: names.airConditioning },
          { yaw: -178.4, pitch: 0, title: { en: "Orchard view", el: "Θέα στο περιβόλι", fr: "Vue sur le verger", de: "Blick auf den Obstgarten", it: "Vista sul frutteto", es: "Vista al huerto de frutales", tr: "Meyve bahçesi manzarası", pl: "Widok na sad" } },
          { yaw: 155.7, pitch: -7, goTo: "bathroom", title: names.bathroom, text: names.see360 },
          { yaw: 131, pitch: -18, title: names.desk },
          { yaw: 169.5, pitch: -10.3, title: { en: "Daily room cleaning", el: "Καθημερινή καθαριότητα δωματίου", fr: "Ménage quotidien de la chambre", de: "Tägliche Zimmerreinigung", it: "Pulizia quotidiana della camera", es: "Limpieza diaria de la habitación", tr: "Günlük oda temizliği", pl: "Codzienne sprzątanie pokoju" } },
          { yaw: 36.5, pitch: -24, goToRoom: "room-6", title: otherEconomyDouble(6) },
        ],
        wall: {
          yaw: 36.5, x: 0.02, y: 0.45, width: 1.2, height: 0.9,
          title: { en: "Room 2", el: "Δωμάτιο 2", fr: "Chambre 2", de: "Zimmer 2", it: "Camera 2", es: "Habitación 2", tr: "Oda 2", pl: "Pokój 2" },
          text: {
            en: ["One of our two economy double rooms, 16 m². A very sweet room, built with the Thymiana stone of Kambos.", "Window to the orchard, 1.5 × 2 m bed, desk and your own bathroom with shower.", "Air conditioning, TV, fridge, kettle and daily cleaning."],
            el: ["Ένα από τα δύο οικονομικά δίκλινά μας, 16 τ.μ. Ένα πολύ γλυκό δωμάτιο, χτισμένο με θυμιανούσικη πέτρα του Κάμπου.", "Παράθυρο στο περιβόλι, κρεβάτι 1,5 × 2 μ., γραφείο εργασίας και δικό σας μπάνιο με ντους.", "Κλιματισμός, τηλεόραση, ψυγείο, βραστήρας και καθημερινή καθαριότητα."],
            fr: ["L’une de nos deux chambres doubles économiques, 16 m². Une chambre pleine de charme, bâtie en pierre de Thymiana de Kambos.", "Fenêtre sur le verger, lit de 1,5 × 2 m, bureau et salle de bain privée avec douche.", "Climatisation, télévision, réfrigérateur, bouilloire et ménage quotidien."],
            de: ["Eines unserer zwei Economy-Doppelzimmer, 16 m². Ein sehr charmantes Zimmer, gebaut aus dem Thymiana-Stein von Kambos.", "Fenster zum Obstgarten, Bett 1,5 × 2 m, Schreibtisch und eigenes Bad mit Dusche.", "Klimaanlage, Fernseher, Kühlschrank, Wasserkocher und tägliche Reinigung."],
            it: ["Una delle nostre due camere doppie economy, 16 m². Una camera molto graziosa, costruita con la pietra di Thymiana di Kambos.", "Finestra sul frutteto, letto da 1,5 × 2 m, scrivania e bagno privato con doccia.", "Aria condizionata, TV, frigorifero, bollitore e pulizia quotidiana."],
            es: ["Una de nuestras dos habitaciones dobles económicas, 16 m². Una habitación con mucho encanto, construida con la piedra de Thymiana de Kambos.", "Ventana al huerto, cama de 1,5 × 2 m, escritorio y baño privado con ducha.", "Aire acondicionado, televisión, nevera, hervidor y limpieza diaria."],
            tr: ["İki ekonomik çift kişilik odamızdan biri, 16 m². Kambos'un Thymiana taşıyla yapılmış çok sevimli bir oda.", "Meyve bahçesine bakan pencere, 1,5 × 2 m yatak, çalışma masası ve duşlu özel banyo.", "Klima, televizyon, buzdolabı, su ısıtıcısı ve günlük temizlik."],
            pl: ["Jeden z naszych dwóch ekonomicznych pokoi dwuosobowych, 16 m². Uroczy pokój zbudowany z kamienia Thymiana z Kambos.", "Okno na sad, łóżko 1,5 × 2 m, biurko i prywatna łazienka z prysznicem.", "Klimatyzacja, telewizor, lodówka, czajnik i codzienne sprzątanie."],
          },
        },
      },
      bathroom: {
        src: "/images/panoramas/room-2-bathroom-wide-chios-360.webp",
        srcSmall: "/images/panoramas/room-2-bathroom-wide-chios-360-4096.webp",
        fov: 165,
        fovTall: 118,
        wide: 1,
        start: { yaw: 172, pitch: -3 },
        startTall: { yaw: 154, pitch: -5 },
        marks: [
          { yaw: 31, pitch: -8, goTo: "room", title: names.room, text: names.goBack },
        ],
      },
    },
  },
  "room-6": {
    first: "room",
    scenes: {
      room: {
        src: "/images/panoramas/room-6-economy-double-soft-chios-360-v2.webp",
        srcSmall: "/images/panoramas/room-6-economy-double-soft-chios-360-4096-v2.webp",
        fov: 88,
        start: { yaw: 31, pitch: -7 },
        startTall: { yaw: 20, pitch: -8 },
        back: { yaw: -100, pitch: -4 },
        marks: [
          { yaw: 19, pitch: -25, title: { en: "Double bed", el: "Διπλό κρεβάτι", fr: "Lit double", de: "Doppelbett", it: "Letto matrimoniale", es: "Cama doble", tr: "Çift kişilik yatak", pl: "Łóżko dwuosobowe" }, text: { en: "1.6 × 2 m", el: "1,6 × 2 μ.", fr: "1,6 × 2 m", de: "1,6 × 2 m", it: "1,6 × 2 m", es: "1,6 × 2 m", tr: "1,6 × 2 m", pl: "1,6 × 2 m" } },
          { yaw: 50, pitch: 17.5, title: names.airConditioning },
          { yaw: 128, pitch: -22, title: names.desk },
          { yaw: 177, pitch: -8.5, title: names.kettle },
          { yaw: -158, pitch: -32, title: names.fridge },
          { yaw: -114, pitch: 2, title: { en: "Straight out to the garden", el: "Άμεση πρόσβαση στον κήπο", fr: "Accès direct au jardin", de: "Direkter Zugang zum Garten", it: "Accesso diretto al giardino", es: "Acceso directo al jardín", tr: "Bahçeye doğrudan çıkış", pl: "Bezpośrednie wyjście do ogrodu" } },
          { yaw: -93.5, pitch: -9, goTo: "bathroom", title: names.bathroom, text: names.see360 },
          { yaw: 142, pitch: -8.5, goToRoom: "room-2", title: otherEconomyDouble(2) },
        ],
        wall: {
          yaw: 142, x: -0.5, y: 0.47, width: 1, height: 0.75,
          title: { en: "Room 6", el: "Δωμάτιο 6", fr: "Chambre 6", de: "Zimmer 6", it: "Camera 6", es: "Habitación 6", tr: "Oda 6", pl: "Pokój 6" },
          text: {
            en: ["Economy double room, 22 m², on the ground floor.", "Direct access to our wonderful garden.", "Desk, air conditioning, TV, fridge, kettle and your own bathroom with shower."],
            el: ["Οικονομικό δίκλινο, 22 τ.μ., στο ισόγειο.", "Με άμεση πρόσβαση στον υπέροχο κήπο μας.", "Γραφείο εργασίας, κλιματισμός, τηλεόραση, ψυγείο, βραστήρας και δικό σας μπάνιο με ντους."],
            fr: ["Chambre double économique de 22 m², au rez-de-chaussée.", "Accès direct à notre magnifique jardin.", "Bureau, climatisation, télévision, réfrigérateur, bouilloire et salle de bain privée avec douche."],
            de: ["Economy-Doppelzimmer, 22 m², im Erdgeschoss.", "Direkter Zugang zu unserem wunderschönen Garten.", "Schreibtisch, Klimaanlage, Fernseher, Kühlschrank, Wasserkocher und eigenes Bad mit Dusche."],
            it: ["Camera doppia economy di 22 m², al piano terra.", "Accesso diretto al nostro splendido giardino.", "Scrivania, aria condizionata, TV, frigorifero, bollitore e bagno privato con doccia."],
            es: ["Habitación doble económica de 22 m², en la planta baja.", "Acceso directo a nuestro maravilloso jardín.", "Escritorio, aire acondicionado, televisión, nevera, hervidor y baño privado con ducha."],
            tr: ["Zemin katta, 22 m² ekonomik çift kişilik oda.", "Harika bahçemize doğrudan çıkış.", "Çalışma masası, klima, televizyon, buzdolabı, su ısıtıcısı ve duşlu özel banyo."],
            pl: ["Ekonomiczny pokój dwuosobowy, 22 m², na parterze.", "Bezpośrednie wyjście do naszego pięknego ogrodu.", "Biurko, klimatyzacja, telewizor, lodówka, czajnik i prywatna łazienka z prysznicem."],
          },
        },
      },
      bathroom: {
        src: "/images/panoramas/room-6-bathroom-soft-chios-360.webp",
        srcSmall: "/images/panoramas/room-6-bathroom-soft-chios-360-4096.webp",
        fov: 150,
        fovTall: 112,
        wide: 1,
        start: { yaw: 22, pitch: -8 },
        startTall: { yaw: 5, pitch: -10 },
        marks: [
          { yaw: -83, pitch: -4, goTo: "room", title: names.room, text: names.goBack },
        ],
      },
    },
  },
};
