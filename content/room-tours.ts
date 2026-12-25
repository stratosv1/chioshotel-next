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
  doubleBed: { en: "Double bed", el: "Διπλό κρεβάτι", fr: "Lit double", de: "Doppelbett", it: "Letto matrimoniale", es: "Cama doble", tr: "Çift kişilik yatak", pl: "Łóżko dwuosobowe" },
  bedroom: { en: "Bedroom", el: "Υπνοδωμάτιο", fr: "Chambre à coucher", de: "Schlafbereich", it: "Zona notte", es: "Dormitorio", tr: "Yatak odası", pl: "Sypialnia" },
  fridge: { en: "Fridge", el: "Ψυγείο", fr: "Réfrigérateur", de: "Kühlschrank", it: "Frigorifero", es: "Nevera", tr: "Buzdolabı", pl: "Lodówka" },
  kettle: { en: "Kettle", el: "Βραστήρας", fr: "Bouilloire", de: "Wasserkocher", it: "Bollitore", es: "Hervidor", tr: "Su ısıtıcısı", pl: "Czajnik" },
  airConditioning: { en: "Air conditioning", el: "Κλιματισμός", fr: "Climatisation", de: "Klimaanlage", it: "Aria condizionata", es: "Aire acondicionado", tr: "Klima", pl: "Klimatyzacja" },
  bathroom: { en: "Bathroom", el: "Μπάνιο", fr: "Salle de bain", de: "Bad", it: "Bagno", es: "Baño", tr: "Banyo", pl: "Łazienka" },
  desk: { en: "Desk", el: "Γραφείο εργασίας", fr: "Bureau", de: "Schreibtisch", it: "Scrivania", es: "Escritorio", tr: "Çalışma masası", pl: "Biurko" },
  room: { en: "Room", el: "Δωμάτιο", fr: "Chambre", de: "Zimmer", it: "Camera", es: "Habitación", tr: "Oda", pl: "Pokój" },
  shower: { en: "Shower", el: "Ντους", fr: "Douche", de: "Dusche", it: "Doccia", es: "Ducha", tr: "Duş", pl: "Prysznic" },
  tv: { en: "TV", el: "Τηλεόραση", fr: "Télévision", de: "Fernseher", it: "TV", es: "Televisión", tr: "Televizyon", pl: "Telewizor" },
  sofaBed: { en: "Sofa bed", el: "Καναπές-κρεβάτι", fr: "Canapé-lit", de: "Schlafsofa", it: "Divano letto", es: "Sofá cama", tr: "Kanepe-yatak", pl: "Sofa do spania" },
  bedsideTable: { en: "Bedside table with lamp", el: "Κομοδίνο με φωτιστικό", fr: "Table de chevet avec lampe", de: "Nachttisch mit Lampe", it: "Comodino con lampada", es: "Mesita de noche con lámpara", tr: "Lambalı komodin", pl: "Szafka nocna z lampką" },
  hobs: { en: "Hobs", el: "Εστίες", fr: "Plaques de cuisson", de: "Kochplatten", it: "Piastre di cottura", es: "Placas de cocina", tr: "Ocak gözleri", pl: "Płyta grzewcza" },
  kitchenCupboards: { en: "Kitchen cupboards", el: "Ντουλάπια κουζίνας", fr: "Placards de cuisine", de: "Küchenschränke", it: "Mobiletti della cucina", es: "Armarios de cocina", tr: "Mutfak dolapları", pl: "Szafki kuchenne" },
  washbasin: { en: "Washbasin", el: "Νιπτήρας", fr: "Lavabo", de: "Waschbecken", it: "Lavabo", es: "Lavabo", tr: "Lavabo", pl: "Umywalka" },
  cleanTowels: { en: "Clean towels", el: "Καθαρές πετσέτες", fr: "Serviettes propres", de: "Frische Handtücher", it: "Asciugamani puliti", es: "Toallas limpias", tr: "Temiz havlular", pl: "Czyste ręczniki" },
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

/** The two sofa beds of Room 1. */
const sofaBed: Pick<TourMark, "title" | "text"> = { title: names.sofaBed, text: { en: "Single bed", el: "Μονό κρεβάτι", fr: "Lit simple", de: "Einzelbett", it: "Letto singolo", es: "Cama individual", tr: "Tek kişilik yatak", pl: "Łóżko jednoosobowe" } };

export const roomTours: Record<string, RoomTour> = {
  "room-1": {
    first: "room",
    scenes: {
      room: {
        src: "/images/panoramas/room-1-bedroom-chios-360.webp",
        srcSmall: "/images/panoramas/room-1-bedroom-chios-360-4096.webp",
        fov: 95,
        fovTall: 92,
        start: { yaw: 52, pitch: -13 },
        startTall: { yaw: 57, pitch: -12 },
        marks: [
          { yaw: 46, pitch: -37, title: names.doubleBed },
          { yaw: 88, pitch: -4, goTo: "sofas", title: { en: "Space with two sofa beds", el: "Χώρος με δύο καναπέδες-κρεβάτια", fr: "Espace avec deux canapés-lits", de: "Bereich mit zwei Schlafsofas", it: "Spazio con due divani letto", es: "Espacio con dos sofás cama", tr: "İki kanepe-yataklı bölüm", pl: "Część z dwiema sofami do spania" }, text: names.see360 },
          { yaw: -24, pitch: -6, goTo: "bathroom", title: names.bathroom, text: names.see360 },
          { yaw: -7, pitch: 1, title: { en: "Open wardrobe", el: "Ανοιχτή ντουλάπα", fr: "Penderie ouverte", de: "Offene Garderobe", it: "Guardaroba a vista", es: "Armario abierto", tr: "Açık gardırop", pl: "Otwarta garderoba" } },
          { yaw: 160, pitch: -21, title: names.desk },
          { yaw: -133, pitch: 32, title: names.airConditioning },
          { yaw: -86, pitch: 2, title: names.tv },
        ],
        wall: {
          yaw: -92, x: -0.98, y: 0.32, width: 0.8, height: 0.6,
          title: { en: "Room 1", el: "Δωμάτιο 1", fr: "Chambre 1", de: "Zimmer 1", it: "Camera 1", es: "Habitación 1", tr: "Oda 1", pl: "Pokój 1" },
          text: {
            en: ["A room of 30–35 m² on the first floor, for up to 4 guests.", "Two connected spaces: one with a double bed, one with two sofa beds.", "Shared terrace, air conditioning, TV, fridge, kettle and your own bathroom with shower."],
            el: ["Δωμάτιο 30–35 τ.μ. στον πρώτο όροφο, για έως 4 άτομα.", "Δύο ενωμένοι χώροι: ο ένας με διπλό κρεβάτι, ο άλλος με δύο καναπέδες-κρεβάτια.", "Κοινόχρηστη βεράντα, κλιματισμός, τηλεόραση, ψυγείο, βραστήρας και δικό σας μπάνιο με ντους."],
            fr: ["Une chambre de 30–35 m² au premier étage, jusqu’à 4 personnes.", "Deux espaces reliés : l’un avec un lit double, l’autre avec deux canapés-lits.", "Terrasse partagée, climatisation, télévision, réfrigérateur, bouilloire et salle de bain privée avec douche."],
            de: ["Ein Zimmer mit 30–35 m² im Obergeschoss, für bis zu 4 Gäste.", "Zwei verbundene Bereiche: einer mit Doppelbett, einer mit zwei Schlafsofas.", "Gemeinsame Terrasse, Klimaanlage, Fernseher, Kühlschrank, Wasserkocher und eigenes Bad mit Dusche."],
            it: ["Una camera di 30–35 m² al primo piano, fino a 4 ospiti.", "Due spazi comunicanti: uno con letto matrimoniale, uno con due divani letto.", "Terrazza condivisa, aria condizionata, TV, frigorifero, bollitore e bagno privato con doccia."],
            es: ["Una habitación de 30–35 m² en la primera planta, para hasta 4 personas.", "Dos espacios comunicados: uno con cama doble y otro con dos sofás cama.", "Terraza compartida, aire acondicionado, televisión, nevera, hervidor y baño privado con ducha."],
            tr: ["Üst katta, 4 kişiye kadar 30–35 m² oda.", "Birbirine bağlı iki bölüm: birinde çift kişilik yatak, diğerinde iki kanepe-yatak.", "Ortak teras, klima, televizyon, buzdolabı, su ısıtıcısı ve duşlu özel banyo."],
            pl: ["Pokój o powierzchni 30–35 m² na piętrze, dla maksymalnie 4 osób.", "Dwie połączone części: jedna z łóżkiem dwuosobowym, druga z dwiema sofami do spania.", "Wspólny taras, klimatyzacja, telewizor, lodówka, czajnik i prywatna łazienka z prysznicem."],
          },
        },
      },
      sofas: {
        src: "/images/panoramas/room-1-sofas-chios-360.webp",
        srcSmall: "/images/panoramas/room-1-sofas-chios-360-4096.webp",
        fov: 100,
        fovTall: 92,
        start: { yaw: -112, pitch: -25 },
        startTall: { yaw: -112, pitch: -18 },
        marks: [
          { yaw: -93, pitch: -28, ...sofaBed },
          { yaw: 163, pitch: -30, ...sofaBed },
          { yaw: -9, pitch: -4, title: { en: "Entrance", el: "Είσοδος", fr: "Entrée", de: "Eingang", it: "Ingresso", es: "Entrada", tr: "Giriş", pl: "Wejście" } },
          { yaw: 49, pitch: -12, title: names.kettle },
          { yaw: 46, pitch: -27, title: names.fridge },
          { yaw: 91, pitch: -3, goTo: "room", title: names.bedroom, text: names.goBack },
        ],
      },
      bathroom: {
        src: "/images/panoramas/room-1-bathroom-chios-360.webp",
        srcSmall: "/images/panoramas/room-1-bathroom-chios-360-4096.webp",
        fov: 150,
        fovTall: 112,
        wide: 1,
        start: { yaw: 14, pitch: -9 },
        startTall: { yaw: 22, pitch: -10 },
        marks: [
          { yaw: -116, pitch: -4, title: names.shower },
          { yaw: 113, pitch: -8, goTo: "room", title: names.bedroom, text: names.goBack },
        ],
      },
    },
  },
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
  "room-3": {
    first: "room",
    scenes: {
      room: {
        src: "/images/panoramas/room-3-bedroom-chios-360.webp",
        srcSmall: "/images/panoramas/room-3-bedroom-chios-360-4096.webp",
        fov: 102,
        fovTall: 92,
        start: { yaw: 158, pitch: -12 },
        startTall: { yaw: 178, pitch: -13 },
        marks: [
          { yaw: -178, pitch: -17, title: names.doubleBed },
          { yaw: 177.5, pitch: -30.5, title: { en: "Tray with lemonade, biscuits and fruit", el: "Δίσκος με λεμονάδα, κουλουράκια και φρούτα", fr: "Plateau avec limonade, biscuits et fruits", de: "Tablett mit Limonade, Keksen und Obst", it: "Vassoio con limonata, biscotti e frutta", es: "Bandeja con limonada, galletas y fruta", tr: "Limonata, kurabiye ve meyve tepsisi", pl: "Taca z lemoniadą, ciasteczkami i owocami" } },
          { yaw: 151, pitch: -9, title: { en: "Clothes rail and shelves on the stone wall", el: "Κρεμάστρα και ράφια στον πέτρινο τοίχο", fr: "Portant et étagères sur le mur en pierre", de: "Kleiderstange und Regale an der Steinwand", it: "Appendiabiti e mensole sulla parete in pietra", es: "Perchero y estantes en la pared de piedra", tr: "Taş duvarda askılık ve raflar", pl: "Wieszak i półki na kamiennej ścianie" } },
          { yaw: -153, pitch: -13, title: names.bedsideTable },
          { yaw: 77, pitch: -15, title: { en: "Antique console table with mirror", el: "Κονσόλα αντίκα με καθρέφτη", fr: "Console ancienne avec miroir", de: "Antiker Konsolentisch mit Spiegel", it: "Consolle antica con specchio", es: "Consola antigua con espejo", tr: "Aynalı antika konsol", pl: "Zabytkowa konsola z lustrem" } },
          { yaw: -45, pitch: -3, title: { en: "Wooden wardrobe", el: "Ξύλινη ντουλάπα", fr: "Armoire en bois", de: "Kleiderschrank aus Holz", it: "Armadio in legno", es: "Armario de madera", tr: "Ahşap gardırop", pl: "Drewniana szafa" } },
          { yaw: 34, pitch: 2, title: { en: "Window with lace curtain", el: "Παράθυρο με δαντελένια κουρτίνα", fr: "Fenêtre avec rideau en dentelle", de: "Fenster mit Spitzenvorhang", it: "Finestra con tenda di pizzo", es: "Ventana con cortina de encaje", tr: "Dantel perdeli pencere", pl: "Okno z koronkową zasłoną" } },
          { yaw: 113, pitch: -7, goTo: "kitchen", title: { en: "Kitchenette and sofa bed", el: "Μικρή κουζίνα και καναπές-κρεβάτι", fr: "Kitchenette et canapé-lit", de: "Kleine Küche und Schlafsofa", it: "Angolo cottura e divano letto", es: "Cocina pequeña y sofá cama", tr: "Mini mutfak ve kanepe-yatak", pl: "Aneks kuchenny i sofa do spania" }, text: names.see360 },
        ],
        wall: {
          yaw: -90, x: -0.72, y: 0.4, width: 0.92, height: 0.69,
          title: { en: "Room 3", el: "Δωμάτιο 3", fr: "Chambre 3", de: "Zimmer 3", it: "Camera 3", es: "Habitación 3", tr: "Oda 3", pl: "Pokój 3" },
          text: {
            en: ["A room of 30–35 m² on the first floor, for up to 3 guests.", "Two connected spaces: one with a double bed, one with a sofa bed and a kitchenette.", "Shared terrace, air conditioning, TV, fridge, kettle and your own bathroom with shower."],
            el: ["Δωμάτιο 30–35 τ.μ. στον πρώτο όροφο, για έως 3 άτομα.", "Δύο ενωμένοι χώροι: ο ένας με διπλό κρεβάτι, ο άλλος με καναπέ-κρεβάτι και μικρή κουζίνα.", "Κοινόχρηστη βεράντα, κλιματισμός, τηλεόραση, ψυγείο, βραστήρας και δικό σας μπάνιο με ντους."],
            fr: ["Une chambre de 30–35 m² au premier étage, jusqu’à 3 personnes.", "Deux espaces reliés : l’un avec un lit double, l’autre avec un canapé-lit et une kitchenette.", "Terrasse partagée, climatisation, télévision, réfrigérateur, bouilloire et salle de bain privée avec douche."],
            de: ["Ein Zimmer mit 30–35 m² im Obergeschoss, für bis zu 3 Gäste.", "Zwei verbundene Bereiche: einer mit Doppelbett, einer mit Schlafsofa und kleiner Küche.", "Gemeinsame Terrasse, Klimaanlage, Fernseher, Kühlschrank, Wasserkocher und eigenes Bad mit Dusche."],
            it: ["Una camera di 30–35 m² al primo piano, fino a 3 ospiti.", "Due spazi comunicanti: uno con letto matrimoniale, uno con divano letto e angolo cottura.", "Terrazza condivisa, aria condizionata, TV, frigorifero, bollitore e bagno privato con doccia."],
            es: ["Una habitación de 30–35 m² en la primera planta, para hasta 3 personas.", "Dos espacios comunicados: uno con cama doble y otro con sofá cama y cocina pequeña.", "Terraza compartida, aire acondicionado, televisión, nevera, hervidor y baño privado con ducha."],
            tr: ["Üst katta, 3 kişiye kadar 30–35 m² oda.", "Birbirine bağlı iki bölüm: birinde çift kişilik yatak, diğerinde kanepe-yatak ve mini mutfak.", "Ortak teras, klima, televizyon, buzdolabı, su ısıtıcısı ve duşlu özel banyo."],
            pl: ["Pokój o powierzchni 30–35 m² na piętrze, dla maksymalnie 3 osób.", "Dwie połączone części: jedna z łóżkiem dwuosobowym, druga z sofą do spania i aneksem kuchennym.", "Wspólny taras, klimatyzacja, telewizor, lodówka, czajnik i prywatna łazienka z prysznicem."],
          },
        },
      },
      kitchen: {
        src: "/images/panoramas/room-3-kitchen-chios-360.webp",
        srcSmall: "/images/panoramas/room-3-kitchen-chios-360-4096.webp",
        fov: 106,
        fovTall: 92,
        start: { yaw: 0, pitch: -11 },
        startTall: { yaw: 8, pitch: -13 },
        marks: [
          { yaw: -13, pitch: -17, title: names.sofaBed },
          { yaw: 0, pitch: 26, title: names.airConditioning },
          { yaw: 15, pitch: -3, title: names.kettle },
          { yaw: 22.5, pitch: -3.5, title: names.hobs },
          { yaw: 18, pitch: -13, title: names.fridge },
          { yaw: 30, pitch: -14, title: names.kitchenCupboards },
          { yaw: 61, pitch: 12, title: names.tv },
          { yaw: 150, pitch: -13, goTo: "room", title: names.bedroom, text: names.goBack },
          { yaw: -48, pitch: -8, goTo: "bathroom", title: names.bathroom, text: names.see360 },
        ],
      },
      bathroom: {
        src: "/images/panoramas/room-3-bathroom-chios-360.webp",
        srcSmall: "/images/panoramas/room-3-bathroom-chios-360-4096.webp",
        fov: 118,
        fovTall: 100,
        start: { yaw: 160, pitch: -12 },
        startTall: { yaw: 166, pitch: -14 },
        marks: [
          { yaw: 167, pitch: -31, title: names.washbasin },
          { yaw: 109, pitch: -7, title: names.cleanTowels },
          { yaw: -95, pitch: -4, title: names.shower },
          { yaw: 49, pitch: -4, goTo: "kitchen", title: { en: "Kitchenette and sofa bed", el: "Μικρή κουζίνα και καναπές-κρεβάτι", fr: "Kitchenette et canapé-lit", de: "Kleine Küche und Schlafsofa", it: "Angolo cottura e divano letto", es: "Cocina pequeña y sofá cama", tr: "Mini mutfak ve kanepe-yatak", pl: "Aneks kuchenny i sofa do spania" }, text: names.goBack },
        ],
      },
    },
  },
  "room-4": {
    first: "room",
    scenes: {
      room: {
        src: "/images/panoramas/room-4-bedroom-chios-360.webp",
        srcSmall: "/images/panoramas/room-4-bedroom-chios-360-4096.webp",
        fov: 104,
        fovTall: 92,
        start: { yaw: -176, pitch: -10 },
        startTall: { yaw: -172, pitch: -11 },
        marks: [
          { yaw: -170, pitch: -25, title: names.doubleBed },
          { yaw: -146, pitch: -16, title: names.bedsideTable },
          { yaw: -74, pitch: -28, title: names.sofaBed },
          { yaw: -39, pitch: 32, title: names.airConditioning },
          { yaw: -6, pitch: -36, title: names.cleanTowels },
          { yaw: 48, pitch: -11, title: { en: "Smart TV", el: "Smart TV", fr: "Smart TV", de: "Smart-TV", it: "Smart TV", es: "Smart TV", tr: "Smart TV", pl: "Smart TV" } },
          { yaw: 33, pitch: -27, title: names.desk },
          { yaw: 102, pitch: 2, goTo: "bathroom", title: names.bathroom, text: names.see360 },
          { yaw: 150, pitch: -4, goTo: "kitchen", title: { en: "Entrance and kitchenette", el: "Είσοδος και μικρή κουζίνα", fr: "Entrée et kitchenette", de: "Eingang und kleine Küche", it: "Ingresso e angolo cottura", es: "Entrada y cocina pequeña", tr: "Giriş ve mini mutfak", pl: "Wejście i aneks kuchenny" }, text: names.see360 },
        ],
        wall: {
          yaw: -168.8, x: -0.215, y: 0.43, width: 0.65, height: 0.4875,
          title: { en: "Room 4", el: "Δωμάτιο 4", fr: "Chambre 4", de: "Zimmer 4", it: "Camera 4", es: "Habitación 4", tr: "Oda 4", pl: "Pokój 4" },
          text: {
            en: ["30–35 m² on the first floor, for up to 3 guests.", "A double bed and a sofa bed, with a kitchenette by the entrance.", "Private balcony, air conditioning, Smart TV, fridge, kettle, hair dryer and your own bathroom with shower."],
            el: ["30–35 τ.μ. στον πρώτο όροφο, για έως 3 άτομα.", "Διπλό κρεβάτι και καναπές-κρεβάτι, με μικρή κουζίνα στην είσοδο.", "Ιδιωτικό μπαλκόνι, κλιματισμός, Smart TV, ψυγείο, βραστήρας, πιστολάκι μαλλιών και δικό σας μπάνιο με ντους."],
            fr: ["30–35 m² au premier étage, jusqu’à 3 personnes.", "Un lit double et un canapé-lit, avec une kitchenette à l’entrée.", "Balcon privé, climatisation, Smart TV, réfrigérateur, bouilloire, sèche-cheveux et salle de bain privée avec douche."],
            de: ["30–35 m² im Obergeschoss, für bis zu 3 Gäste.", "Ein Doppelbett und ein Schlafsofa, mit kleiner Küche am Eingang.", "Eigener Balkon, Klimaanlage, Smart-TV, Kühlschrank, Wasserkocher, Haartrockner und eigenes Bad mit Dusche."],
            it: ["30–35 m² al primo piano, fino a 3 ospiti.", "Un letto matrimoniale e un divano letto, con angolo cottura all’ingresso.", "Balcone privato, aria condizionata, Smart TV, frigorifero, bollitore, asciugacapelli e bagno privato con doccia."],
            es: ["30–35 m² en la primera planta, para hasta 3 personas.", "Una cama doble y un sofá cama, con cocina pequeña en la entrada.", "Balcón privado, aire acondicionado, Smart TV, nevera, hervidor, secador de pelo y baño privado con ducha."],
            tr: ["Üst katta 30–35 m², 3 kişiye kadar.", "Çift kişilik yatak ve kanepe-yatak, girişte mini mutfak.", "Özel balkon, klima, Smart TV, buzdolabı, su ısıtıcısı, saç kurutma makinesi ve duşlu özel banyo."],
            pl: ["30–35 m² na piętrze, dla maksymalnie 3 osób.", "Łóżko dwuosobowe i sofa do spania, z aneksem kuchennym przy wejściu.", "Prywatny balkon, klimatyzacja, Smart TV, lodówka, czajnik, suszarka do włosów i prywatna łazienka z prysznicem."],
          },
        },
      },
      kitchen: {
        src: "/images/panoramas/room-4-kitchen-chios-360.webp",
        srcSmall: "/images/panoramas/room-4-kitchen-chios-360-4096.webp",
        fov: 108,
        fovTall: 92,
        start: { yaw: -30, pitch: -15 },
        startTall: { yaw: -16, pitch: -12 },
        marks: [
          { yaw: -46, pitch: 14, title: names.kitchenCupboards },
          { yaw: -4, pitch: -17, title: names.hobs },
          { yaw: 4, pitch: -7, title: names.kettle },
          { yaw: -11, pitch: -38, title: names.fridge },
          { yaw: -64, pitch: -44, title: { en: "Basket with a blanket", el: "Καλάθι με κουβέρτα", fr: "Panier avec une couverture", de: "Korb mit Decke", it: "Cesto con coperta", es: "Cesta con manta", tr: "Battaniye sepeti", pl: "Kosz z kocem" } },
          { yaw: 56, pitch: -4, title: { en: "Entrance", el: "Είσοδος", fr: "Entrée", de: "Eingang", it: "Ingresso", es: "Entrada", tr: "Giriş", pl: "Wejście" } },
          { yaw: 84, pitch: -22, title: { en: "Armchair", el: "Πολυθρόνα", fr: "Fauteuil", de: "Sessel", it: "Poltrona", es: "Sillón", tr: "Koltuk", pl: "Fotel" } },
          { yaw: 101, pitch: 3, title: { en: "Full-length mirror", el: "Ολόσωμος καθρέφτης", fr: "Miroir en pied", de: "Ganzkörperspiegel", it: "Specchio a figura intera", es: "Espejo de cuerpo entero", tr: "Boy aynası", pl: "Lustro na całą sylwetkę" } },
          { yaw: 134, pitch: 4, title: { en: "Wardrobe", el: "Ντουλάπα", fr: "Armoire", de: "Kleiderschrank", it: "Armadio", es: "Armario", tr: "Gardırop", pl: "Szafa" } },
          { yaw: -154, pitch: -9, goTo: "room", title: names.bedroom, text: names.goBack },
        ],
      },
      bathroom: {
        src: "/images/panoramas/room-4-bathroom-chios-360.webp",
        srcSmall: "/images/panoramas/room-4-bathroom-chios-360-4096.webp",
        fov: 112,
        fovTall: 98,
        start: { yaw: -88, pitch: -13 },
        startTall: { yaw: -94, pitch: -15 },
        marks: [
          { yaw: -107, pitch: -27, title: names.washbasin },
          { yaw: -68, pitch: -27, title: names.cleanTowels },
          { yaw: -26, pitch: -2, title: names.shower },
          { yaw: -176, pitch: -4, goTo: "room", title: names.bedroom, text: names.goBack },
        ],
      },
    },
  },
  "room-5": {
    first: "room",
    scenes: {
      room: {
        src: "/images/panoramas/room-5-room-chios-360.webp",
        srcSmall: "/images/panoramas/room-5-room-chios-360-4096.webp",
        fov: 110,
        fovTall: 95,
        start: { yaw: 165, pitch: -14 },
        startTall: { yaw: 178, pitch: -16 },
        marks: [
          { yaw: 176, pitch: -20, title: names.doubleBed },
          { yaw: -96, pitch: -52, title: names.sofaBed },
          { yaw: -170, pitch: 8, title: names.airConditioning },
          { yaw: 88, pitch: -3, title: names.tv },
          { yaw: -13, pitch: -10, title: names.fridge },
          { yaw: -15, pitch: -1.5, title: { en: "Kettle for coffee and tea", el: "Βραστήρας για καφέ και τσάι", fr: "Bouilloire pour le café et le thé", de: "Wasserkocher für Kaffee und Tee", it: "Bollitore per caffè e tè", es: "Hervidor para café y té", tr: "Kahve ve çay için su ısıtıcısı", pl: "Czajnik do kawy i herbaty" } },
          { yaw: -26, pitch: 3, title: { en: "Entrance from the courtyard, no stairs", el: "Είσοδος από την αυλή, χωρίς σκάλες", fr: "Entrée par la cour, sans escaliers", de: "Eingang vom Hof, ohne Treppen", it: "Ingresso dal cortile, senza scale", es: "Entrada desde el patio, sin escaleras", tr: "Avludan giriş, merdivensiz", pl: "Wejście z dziedzińca, bez schodów" } },
          { yaw: 2, pitch: 10, title: { en: "Clothes hangers", el: "Κρεμάστρες για τα ρούχα", fr: "Cintres pour les vêtements", de: "Kleiderbügel", it: "Grucce per i vestiti", es: "Perchas para la ropa", tr: "Elbise askıları", pl: "Wieszaki na ubrania" } },
          { yaw: 16, pitch: -14, title: names.cleanTowels },
          { yaw: -5, pitch: -20, goTo: "bathroom", title: names.bathroom, text: names.see360 },
        ],
        wall: {
          yaw: -94.9, x: -0.39, y: 0.2, width: 0.56, height: 0.42,
          title: { en: "Room 5", el: "Δωμάτιο 5", fr: "Chambre 5", de: "Zimmer 5", it: "Camera 5", es: "Habitación 5", tr: "Oda 5", pl: "Pokój 5" },
          text: {
            en: ["32 m² on the ground floor, for up to 3 guests.", "A double bed and a sofa bed in one open space.", "No stairs, with direct access to the courtyard and the garden. Your own bathroom."],
            el: ["32 τ.μ. στο ισόγειο, για έως 3 άτομα.", "Διπλό κρεβάτι και καναπές-κρεβάτι στον ίδιο ανοιχτό χώρο.", "Χωρίς σκάλες, με άμεση πρόσβαση στην αυλή και τον κήπο. Δικό σας μπάνιο."],
            fr: ["32 m² au rez-de-chaussée, jusqu’à 3 personnes.", "Un lit double et un canapé-lit dans un seul espace ouvert.", "Sans escaliers, avec accès direct à la cour et au jardin. Salle de bain privée."],
            de: ["32 m² im Erdgeschoss, für bis zu 3 Gäste.", "Ein Doppelbett und ein Schlafsofa in einem offenen Raum.", "Ohne Treppen, mit direktem Zugang zu Hof und Garten. Eigenes Bad."],
            it: ["32 m² al piano terra, fino a 3 ospiti.", "Un letto matrimoniale e un divano letto in un unico spazio aperto.", "Senza scale, con accesso diretto al cortile e al giardino. Bagno privato."],
            es: ["32 m² en la planta baja, para hasta 3 personas.", "Una cama doble y un sofá cama en un mismo espacio abierto.", "Sin escaleras, con acceso directo al patio y al jardín. Baño privado."],
            tr: ["Zemin katta 32 m², 3 kişiye kadar.", "Tek açık alanda çift kişilik yatak ve kanepe-yatak.", "Merdiven yok; avluya ve bahçeye doğrudan çıkış. Size özel banyo."],
            pl: ["32 m² na parterze, dla maksymalnie 3 osób.", "Łóżko dwuosobowe i sofa do spania w jednej otwartej przestrzeni.", "Bez schodów, z bezpośrednim wyjściem na dziedziniec i do ogrodu. Prywatna łazienka."],
          },
        },
      },
      bathroom: {
        src: "/images/panoramas/room-5-bathroom-chios-360.webp",
        srcSmall: "/images/panoramas/room-5-bathroom-chios-360-4096.webp",
        fov: 112,
        fovTall: 98,
        start: { yaw: -28, pitch: -20 },
        startTall: { yaw: -30, pitch: -24 },
        marks: [
          { yaw: -42, pitch: -42, title: names.washbasin },
          { yaw: -6, pitch: -28, title: { en: "Soap", el: "Σαπούνι", fr: "Savon", de: "Seife", it: "Sapone", es: "Jabón", tr: "Sabun", pl: "Mydło" } },
          { yaw: 170, pitch: -22, title: names.cleanTowels },
          { yaw: 95, pitch: -5, title: names.shower },
          { yaw: -142, pitch: 0, goTo: "room", title: names.room, text: names.goBack },
        ],
      },
    },
  },
  "room-6": {
    first: "room",
    scenes: {
      room: {
        src: "/images/panoramas/room-6-economy-double-soft-chios-360.webp",
        srcSmall: "/images/panoramas/room-6-economy-double-soft-chios-360-4096.webp",
        fov: 88,
        start: { yaw: 31, pitch: -7 },
        startTall: { yaw: 20, pitch: -8 },
        back: { yaw: -100, pitch: -4 },
        marks: [
          { yaw: 19, pitch: -25, title: names.doubleBed, text: { en: "1.6 × 2 m", el: "1,6 × 2 μ.", fr: "1,6 × 2 m", de: "1,6 × 2 m", it: "1,6 × 2 m", es: "1,6 × 2 m", tr: "1,6 × 2 m", pl: "1,6 × 2 m" } },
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
