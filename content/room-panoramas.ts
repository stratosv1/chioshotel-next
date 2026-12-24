/**
 * 360° tours per individual room/apartment, keyed by room id
 * (the `id` used in content/room-details.ts, content/ground-floor-rooms.ts
 * and content/first-floor-rooms.ts, e.g. "room-6", "apartment-8").
 *
 * This file holds only what the page itself shows (cover photo, texts) and what
 * search engines read. The 360° photos, their marks and the viewer texts live in
 * content/room-tours.ts, which is loaded when a guest opens the tour.
 *
 * To add a room: put the files in public/images/panoramas/ (they are cached
 * forever, so use a new file name when a photo changes), add the cover here and
 * the scenes in content/room-tours.ts. Rooms without an entry show no 360° button.
 */
export type PanoramaLanguage = "en" | "el" | "fr" | "de" | "it" | "es" | "tr" | "pl";

export type RoomPanoramaCopy = {
  /** Label of the buttons that open the tour. */
  open: string;
  kicker: string;
  title: string;
  /** What the tour shows, as page text: search engines cannot read inside a 360° photo. */
  text: string;
  /** Link from the homepage to the room's own page. */
  details: string;
  alt: string;
};

export type RoomPanorama = {
  /** Ordinary (flat) photo of the room, taken from the 360° photo. */
  cover: { src: string; width: number; height: number };
  copy: Record<PanoramaLanguage, RoomPanoramaCopy>;
};

export const roomPanoramas: Record<string, RoomPanorama> = {
  "room-2": {
    cover: {
      src: "/images/panoramas/economy-double-room-2-voulamandis-house-chios.webp",
      width: 1600,
      height: 1000,
    },
    copy: {
      en: {
        open: "360° view",
        kicker: "360° virtual tour",
        title: "Step inside Room 2",
        text: "Look around as if you were there: the 1.5\u00a0×\u00a02\u00a0m bed, the desk, the window to the orchard and the private bathroom with shower. An economy double room of 16\u00a0m² on the first floor, with stone walls, air conditioning, TV, fridge and kettle.",
        details: "See the room",
        alt: "Economy double Room 2 at Voulamandis House, Chios: bed, stone wall and window to the orchard",
      },
      el: {
        open: "Περιήγηση 360°",
        kicker: "Εικονική περιήγηση 360°",
        title: "Μπείτε στο Δωμάτιο 2",
        text: "Κοιτάξτε γύρω σας σαν να είστε εκεί: το κρεβάτι 1,5\u00a0×\u00a02\u00a0μ., το γραφείο εργασίας, το παράθυρο στο περιβόλι και το ιδιωτικό μπάνιο με ντους. Οικονομικό δίκλινο 16\u00a0τ.μ. στον πρώτο όροφο, με πέτρινους τοίχους, κλιματισμό, τηλεόραση, ψυγείο και βραστήρα.",
        details: "Δείτε το δωμάτιο",
        alt: "Οικονομικό δίκλινο Δωμάτιο 2 στο Voulamandis House, Χίος: κρεβάτι, πέτρινος τοίχος και παράθυρο στο περιβόλι",
      },
      fr: {
        open: "Visite 360°",
        kicker: "Visite virtuelle à 360°",
        title: "Entrez dans la chambre 2",
        text: "Regardez autour de vous comme si vous y étiez : le lit de 1,5\u00a0×\u00a02\u00a0m, le bureau, la fenêtre sur le verger et la salle de bain privée avec douche. Une chambre double économique de 16\u00a0m² au premier étage, avec murs en pierre, climatisation, télévision, réfrigérateur et bouilloire.",
        details: "Voir la chambre",
        alt: "Chambre 2, double économique, Voulamandis House à Chios : lit, mur en pierre et fenêtre sur le verger",
      },
      de: {
        open: "360°-Ansicht",
        kicker: "Virtueller 360°-Rundgang",
        title: "Treten Sie ein in Zimmer 2",
        text: "Sehen Sie sich um, als wären Sie dort: das Bett mit 1,5\u00a0×\u00a02\u00a0m, der Schreibtisch, das Fenster zum Obstgarten und das eigene Bad mit Dusche. Ein Economy-Doppelzimmer mit 16\u00a0m² im Obergeschoss, mit Steinwänden, Klimaanlage, Fernseher, Kühlschrank und Wasserkocher.",
        details: "Zimmer ansehen",
        alt: "Economy-Doppelzimmer 2 im Voulamandis House auf Chios: Bett, Steinwand und Fenster zum Obstgarten",
      },
      it: {
        open: "Vista 360°",
        kicker: "Tour virtuale a 360°",
        title: "Entrate nella Camera 2",
        text: "Guardatevi intorno come se foste lì: il letto da 1,5\u00a0×\u00a02\u00a0m, la scrivania, la finestra sul frutteto e il bagno privato con doccia. Una camera doppia economy di 16\u00a0m² al primo piano, con pareti in pietra, aria condizionata, TV, frigorifero e bollitore.",
        details: "Vedi la camera",
        alt: "Camera 2, doppia economy, Voulamandis House a Chios: letto, parete in pietra e finestra sul frutteto",
      },
      es: {
        open: "Vista 360°",
        kicker: "Visita virtual en 360°",
        title: "Entre en la Habitación 2",
        text: "Mire a su alrededor como si estuviera allí: la cama de 1,5\u00a0×\u00a02\u00a0m, el escritorio, la ventana al huerto de frutales y el baño privado con ducha. Una habitación doble económica de 16\u00a0m² en la primera planta, con paredes de piedra, aire acondicionado, televisión, nevera y hervidor.",
        details: "Ver la habitación",
        alt: "Habitación 2, doble económica, Voulamandis House en Chios: cama, pared de piedra y ventana al huerto",
      },
      tr: {
        open: "360° görünüm",
        kicker: "360° sanal tur",
        title: "Oda 2'nin içine girin",
        text: "Oradaymış gibi çevrenize bakın: 1,5\u00a0×\u00a02\u00a0m yatak, çalışma masası, meyve bahçesine bakan pencere ve duşlu özel banyo. Üst katta 16\u00a0m² ekonomik çift kişilik oda; taş duvarlar, klima, televizyon, buzdolabı ve su ısıtıcısı ile.",
        details: "Odayı görün",
        alt: "Sakız Adası Voulamandis House, ekonomik çift kişilik Oda 2: yatak, taş duvar ve meyve bahçesine bakan pencere",
      },
      pl: {
        open: "Widok 360°",
        kicker: "Wirtualny spacer 360°",
        title: "Wejdź do Pokoju 2",
        text: "Rozejrzyj się tak jak na miejscu: łóżko 1,5\u00a0×\u00a02\u00a0m, biurko, okno na sad i prywatna łazienka z prysznicem. Ekonomiczny pokój dwuosobowy o powierzchni 16\u00a0m² na piętrze, z kamiennymi ścianami, klimatyzacją, telewizorem, lodówką i czajnikiem.",
        details: "Zobacz pokój",
        alt: "Ekonomiczny dwuosobowy Pokój 2 w Voulamandis House na Chios: łóżko, kamienna ściana i okno na sad",
      },
    },
  },
};

const panoramaLanguages: readonly PanoramaLanguage[] = ["en", "el", "fr", "de", "it", "es", "tr", "pl"];

export function getPanoramaLanguage(path: string): PanoramaLanguage {
  const segment = path.split("/")[1];
  return panoramaLanguages.find((language) => language === segment) ?? "en";
}
