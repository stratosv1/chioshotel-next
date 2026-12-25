/**
 * 360° tours per individual room/apartment, keyed by room id
 * (the `id` used in content/room-details.ts, content/ground-floor-rooms.ts
 * and content/first-floor-rooms.ts, e.g. "room-6", "apartment-8").
 *
 * The tours are shown only on /el/360/, a noindex page, until every room is
 * photographed and their final place on the site is decided.
 *
 * This file holds only what the page itself shows (cover photo, texts). The 360°
 * photos, their marks and the viewer texts live in content/room-tours.ts, which
 * is loaded when a guest opens a tour.
 *
 * To add a room: put the files in public/images/panoramas/ (they are cached
 * forever, so use a new file name when a photo changes), add the cover here and
 * the scenes in content/room-tours.ts, then list the room on the page.
 */
export type TourLanguage = "en" | "el" | "fr" | "de" | "it" | "es" | "tr" | "pl";

export type RoomTourCopy = {
  /** Label of the buttons that open the tour. */
  open: string;
  kicker: string;
  title: string;
  /** What the tour shows, as page text: search engines cannot read inside a 360° photo. */
  text: string;
  /** Link to the room's own page. */
  details: string;
  alt: string;
};

export type RoomTourCover = {
  /** Ordinary (flat) photo of the room, taken from the 360° photo. */
  cover: { src: string; width: number; height: number };
  copy: Record<TourLanguage, RoomTourCopy>;
};

export const roomTourCovers: Record<string, RoomTourCover> = {
  "room-1": {
    cover: {
      src: "/images/panoramas/double-room-1-voulamandis-house-chios.webp",
      width: 1600,
      height: 1000,
    },
    copy: {
      en: {
        open: "360° view",
        kicker: "360° virtual tour",
        title: "Step inside Room 1",
        text: "Look around as if you were there: the double bed by the stone wall, the second space with two sofa beds and the private bathroom with shower. A room of 30–35\u00a0m² on the first floor for up to 4 guests, with a shared terrace, air conditioning, TV, fridge and kettle.",
        details: "See the room",
        alt: "Room 1 at Voulamandis House, Chios: double bed, stone wall and the space with the sofa beds",
      },
      el: {
        open: "Περιήγηση 360°",
        kicker: "Εικονική περιήγηση 360°",
        title: "Μπείτε στο Δωμάτιο 1",
        text: "Κοιτάξτε γύρω σας σαν να είστε εκεί: το διπλό κρεβάτι δίπλα στον πέτρινο τοίχο, τον δεύτερο χώρο με τους δύο καναπέδες-κρεβάτια και το ιδιωτικό μπάνιο με ντους. Δωμάτιο 30–35\u00a0τ.μ. στον πρώτο όροφο για έως 4 άτομα, με κοινόχρηστη βεράντα, κλιματισμό, τηλεόραση, ψυγείο και βραστήρα.",
        details: "Δείτε το δωμάτιο",
        alt: "Δωμάτιο 1 στο Voulamandis House, Χίος: διπλό κρεβάτι, πέτρινος τοίχος και ο χώρος με τους καναπέδες",
      },
      fr: {
        open: "Visite 360°",
        kicker: "Visite virtuelle à 360°",
        title: "Entrez dans la chambre 1",
        text: "Regardez autour de vous comme si vous y étiez : le lit double contre le mur en pierre, le second espace avec deux canapés-lits et la salle de bain privée avec douche. Une chambre de 30–35\u00a0m² au premier étage, jusqu’à 4 personnes, avec terrasse partagée, climatisation, télévision, réfrigérateur et bouilloire.",
        details: "Voir la chambre",
        alt: "Chambre 1 à Voulamandis House, Chios : lit double, mur en pierre et espace avec les canapés-lits",
      },
      de: {
        open: "360°-Ansicht",
        kicker: "Virtueller 360°-Rundgang",
        title: "Treten Sie ein in Zimmer 1",
        text: "Sehen Sie sich um, als wären Sie dort: das Doppelbett an der Steinwand, der zweite Bereich mit zwei Schlafsofas und das eigene Bad mit Dusche. Ein Zimmer mit 30–35\u00a0m² im Obergeschoss für bis zu 4 Gäste, mit gemeinsamer Terrasse, Klimaanlage, Fernseher, Kühlschrank und Wasserkocher.",
        details: "Zimmer ansehen",
        alt: "Zimmer 1 im Voulamandis House, Chios: Doppelbett, Steinwand und der Bereich mit den Schlafsofas",
      },
      it: {
        open: "Vista 360°",
        kicker: "Tour virtuale a 360°",
        title: "Entra nella camera 1",
        text: "Guardati intorno come se fossi lì: il letto matrimoniale accanto alla parete in pietra, il secondo spazio con due divani letto e il bagno privato con doccia. Una camera di 30–35\u00a0m² al primo piano, fino a 4 ospiti, con terrazza condivisa, aria condizionata, TV, frigorifero e bollitore.",
        details: "Vedi la camera",
        alt: "Camera 1 al Voulamandis House, Chios: letto matrimoniale, parete in pietra e lo spazio con i divani letto",
      },
      es: {
        open: "Vista 360°",
        kicker: "Visita virtual en 360°",
        title: "Entra en la habitación 1",
        text: "Mira a tu alrededor como si estuvieras allí: la cama doble junto a la pared de piedra, el segundo espacio con dos sofás cama y el baño privado con ducha. Una habitación de 30–35\u00a0m² en la primera planta para hasta 4 personas, con terraza compartida, aire acondicionado, televisión, nevera y hervidor.",
        details: "Ver la habitación",
        alt: "Habitación 1 en Voulamandis House, Quíos: cama doble, pared de piedra y el espacio con los sofás cama",
      },
      tr: {
        open: "360° görünüm",
        kicker: "360° sanal tur",
        title: "Oda 1'e girin",
        text: "Oradaymış gibi etrafınıza bakın: taş duvarın yanındaki çift kişilik yatak, iki kanepe-yataklı ikinci bölüm ve duşlu özel banyo. Üst katta, 4 kişiye kadar 30–35\u00a0m² oda; ortak teras, klima, televizyon, buzdolabı ve su ısıtıcısı var.",
        details: "Odayı görün",
        alt: "Voulamandis House, Sakız Adası, Oda 1: çift kişilik yatak, taş duvar ve kanepe-yataklı bölüm",
      },
      pl: {
        open: "Widok 360°",
        kicker: "Wirtualny spacer 360°",
        title: "Wejdź do pokoju 1",
        text: "Rozejrzyj się jak na miejscu: łóżko dwuosobowe przy kamiennej ścianie, druga część z dwiema sofami do spania i prywatna łazienka z prysznicem. Pokój o powierzchni 30–35\u00a0m² na piętrze, dla maksymalnie 4 osób, ze wspólnym tarasem, klimatyzacją, telewizorem, lodówką i czajnikiem.",
        details: "Zobacz pokój",
        alt: "Pokój 1 w Voulamandis House, Chios: łóżko dwuosobowe, kamienna ściana i część z sofami do spania",
      },
    },
  },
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
  "room-3": {
    cover: {
      src: "/images/panoramas/double-room-3-voulamandis-house-chios.webp",
      width: 1600,
      height: 1000,
    },
    copy: {
      en: {
        open: "360° view",
        kicker: "360° virtual tour",
        title: "Step inside Room 3",
        text: "Look around as if you were there: the double bed by the stone wall, the second space with the sofa bed and kitchenette, and the private bathroom with shower. A room of 30–35\u00a0m² on the first floor for up to 3 guests, with a shared terrace, air conditioning, TV, fridge and kettle.",
        details: "See the room",
        alt: "Room 3 at Voulamandis House, Chios: double bed, stone wall and the kitchenette",
      },
      el: {
        open: "Περιήγηση 360°",
        kicker: "Εικονική περιήγηση 360°",
        title: "Μπείτε στο Δωμάτιο 3",
        text: "Κοιτάξτε γύρω σας σαν να είστε εκεί: το διπλό κρεβάτι δίπλα στον πέτρινο τοίχο, τον δεύτερο χώρο με τον καναπέ-κρεβάτι και τη μικρή κουζίνα και το ιδιωτικό μπάνιο με ντους. Δωμάτιο 30–35\u00a0τ.μ. στον πρώτο όροφο για έως 3 άτομα, με κοινόχρηστη βεράντα, κλιματισμό, τηλεόραση, ψυγείο και βραστήρα.",
        details: "Δείτε το δωμάτιο",
        alt: "Δωμάτιο 3 στο Voulamandis House, Χίος: διπλό κρεβάτι, πέτρινος τοίχος και η μικρή κουζίνα",
      },
      fr: {
        open: "Visite 360°",
        kicker: "Visite virtuelle à 360°",
        title: "Entrez dans la chambre 3",
        text: "Regardez autour de vous comme si vous y étiez : le lit double contre le mur en pierre, le second espace avec canapé-lit et kitchenette, et la salle de bain privée avec douche. Une chambre de 30–35\u00a0m² au premier étage, jusqu’à 3 personnes, avec terrasse partagée, climatisation, télévision, réfrigérateur et bouilloire.",
        details: "Voir la chambre",
        alt: "Chambre 3 à Voulamandis House, Chios : lit double, mur en pierre et kitchenette",
      },
      de: {
        open: "360°-Ansicht",
        kicker: "Virtueller 360°-Rundgang",
        title: "Treten Sie ein in Zimmer 3",
        text: "Sehen Sie sich um, als wären Sie dort: das Doppelbett an der Steinwand, der zweite Bereich mit Schlafsofa und kleiner Küche und das eigene Bad mit Dusche. Ein Zimmer mit 30–35\u00a0m² im Obergeschoss für bis zu 3 Gäste, mit gemeinsamer Terrasse, Klimaanlage, Fernseher, Kühlschrank und Wasserkocher.",
        details: "Zimmer ansehen",
        alt: "Zimmer 3 im Voulamandis House, Chios: Doppelbett, Steinwand und die kleine Küche",
      },
      it: {
        open: "Vista 360°",
        kicker: "Tour virtuale a 360°",
        title: "Entra nella camera 3",
        text: "Guardati intorno come se fossi lì: il letto matrimoniale accanto alla parete in pietra, il secondo spazio con divano letto e angolo cottura e il bagno privato con doccia. Una camera di 30–35\u00a0m² al primo piano, fino a 3 ospiti, con terrazza condivisa, aria condizionata, TV, frigorifero e bollitore.",
        details: "Vedi la camera",
        alt: "Camera 3 al Voulamandis House, Chios: letto matrimoniale, parete in pietra e angolo cottura",
      },
      es: {
        open: "Vista 360°",
        kicker: "Visita virtual en 360°",
        title: "Entra en la habitación 3",
        text: "Mira a tu alrededor como si estuvieras allí: la cama doble junto a la pared de piedra, el segundo espacio con sofá cama y cocina pequeña y el baño privado con ducha. Una habitación de 30–35\u00a0m² en la primera planta para hasta 3 personas, con terraza compartida, aire acondicionado, televisión, nevera y hervidor.",
        details: "Ver la habitación",
        alt: "Habitación 3 en Voulamandis House, Quíos: cama doble, pared de piedra y la cocina pequeña",
      },
      tr: {
        open: "360° görünüm",
        kicker: "360° sanal tur",
        title: "Oda 3'e girin",
        text: "Oradaymış gibi etrafınıza bakın: taş duvarın yanındaki çift kişilik yatak, kanepe-yataklı ve mini mutfaklı ikinci bölüm ve duşlu özel banyo. Üst katta, 3 kişiye kadar 30–35\u00a0m² oda; ortak teras, klima, televizyon, buzdolabı ve su ısıtıcısı var.",
        details: "Odayı görün",
        alt: "Voulamandis House, Sakız Adası, Oda 3: çift kişilik yatak, taş duvar ve mini mutfak",
      },
      pl: {
        open: "Widok 360°",
        kicker: "Wirtualny spacer 360°",
        title: "Wejdź do pokoju 3",
        text: "Rozejrzyj się jak na miejscu: łóżko dwuosobowe przy kamiennej ścianie, druga część z sofą do spania i aneksem kuchennym oraz prywatna łazienka z prysznicem. Pokój o powierzchni 30–35\u00a0m² na piętrze, dla maksymalnie 3 osób, ze wspólnym tarasem, klimatyzacją, telewizorem, lodówką i czajnikiem.",
        details: "Zobacz pokój",
        alt: "Pokój 3 w Voulamandis House, Chios: łóżko dwuosobowe, kamienna ściana i aneks kuchenny",
      },
    },
  },
  "room-4": {
    cover: {
      src: "/images/panoramas/double-room-4-voulamandis-house-chios.webp",
      width: 1600,
      height: 1000,
    },
    copy: {
      en: {
        open: "360° view",
        kicker: "360° virtual tour",
        title: "Step inside Room 4",
        text: "Look around as if you were there: the double bed, the sofa bed, the kitchenette with its stone wall by the entrance, and the private bathroom with shower. An open-plan room of 30–35\u00a0m² on the first floor for up to 3 guests, with its own private balcony, air conditioning, Smart TV, fridge, kettle and hair dryer.",
        details: "See the room",
        alt: "Room 4 at Voulamandis House, Chios: double bed with lamps and lavender, and the entrance beyond",
      },
      el: {
        open: "Περιήγηση 360°",
        kicker: "Εικονική περιήγηση 360°",
        title: "Μπείτε στο Δωμάτιο 4",
        text: "Κοιτάξτε γύρω σας σαν να είστε εκεί: το διπλό κρεβάτι, τον καναπέ-κρεβάτι, τη μικρή κουζίνα με τον πέτρινο τοίχο στην είσοδο και το ιδιωτικό μπάνιο με ντους. Ενιαίο δωμάτιο 30–35\u00a0τ.μ. στον πρώτο όροφο για έως 3 άτομα, με δικό του ιδιωτικό μπαλκόνι, κλιματισμό, Smart TV, ψυγείο, βραστήρα και πιστολάκι μαλλιών.",
        details: "Δείτε το δωμάτιο",
        alt: "Δωμάτιο 4 στο Voulamandis House, Χίος: διπλό κρεβάτι με φωτιστικά και λεβάντα, στο βάθος η είσοδος",
      },
      fr: {
        open: "Visite 360°",
        kicker: "Visite virtuelle à 360°",
        title: "Entrez dans la chambre 4",
        text: "Regardez autour de vous comme si vous y étiez : le lit double, le canapé-lit, la kitchenette et son mur en pierre à l’entrée, et la salle de bain privée avec douche. Une chambre ouverte de 30–35\u00a0m² au premier étage, jusqu’à 3 personnes, avec balcon privé, climatisation, Smart TV, réfrigérateur, bouilloire et sèche-cheveux.",
        details: "Voir la chambre",
        alt: "Chambre 4 à Voulamandis House, Chios : lit double avec lampes et lavande, l’entrée au fond",
      },
      de: {
        open: "360°-Ansicht",
        kicker: "Virtueller 360°-Rundgang",
        title: "Treten Sie ein in Zimmer 4",
        text: "Sehen Sie sich um, als wären Sie dort: das Doppelbett, das Schlafsofa, die kleine Küche mit Steinwand am Eingang und das eigene Bad mit Dusche. Ein offen gestaltetes Zimmer mit 30–35\u00a0m² im Obergeschoss für bis zu 3 Gäste, mit eigenem Balkon, Klimaanlage, Smart-TV, Kühlschrank, Wasserkocher und Haartrockner.",
        details: "Zimmer ansehen",
        alt: "Zimmer 4 im Voulamandis House, Chios: Doppelbett mit Lampen und Lavendel, dahinter der Eingang",
      },
      it: {
        open: "Vista 360°",
        kicker: "Tour virtuale a 360°",
        title: "Entra nella camera 4",
        text: "Guardati intorno come se fossi lì: il letto matrimoniale, il divano letto, l’angolo cottura con la parete in pietra all’ingresso e il bagno privato con doccia. Una camera open space di 30–35\u00a0m² al primo piano, fino a 3 ospiti, con balcone privato, aria condizionata, Smart TV, frigorifero, bollitore e asciugacapelli.",
        details: "Vedi la camera",
        alt: "Camera 4 al Voulamandis House, Chios: letto matrimoniale con lampade e lavanda, sullo sfondo l’ingresso",
      },
      es: {
        open: "Vista 360°",
        kicker: "Visita virtual en 360°",
        title: "Entra en la habitación 4",
        text: "Mira a tu alrededor como si estuvieras allí: la cama doble, el sofá cama, la cocina pequeña con pared de piedra en la entrada y el baño privado con ducha. Una habitación diáfana de 30–35\u00a0m² en la primera planta para hasta 3 personas, con balcón privado, aire acondicionado, Smart TV, nevera, hervidor y secador de pelo.",
        details: "Ver la habitación",
        alt: "Habitación 4 en Voulamandis House, Quíos: cama doble con lámparas y lavanda, al fondo la entrada",
      },
      tr: {
        open: "360° görünüm",
        kicker: "360° sanal tur",
        title: "Oda 4'e girin",
        text: "Oradaymış gibi etrafınıza bakın: çift kişilik yatak, kanepe-yatak, girişte taş duvarlı mini mutfak ve duşlu özel banyo. Üst katta, 3 kişiye kadar 30–35\u00a0m² açık planlı oda; özel balkon, klima, Smart TV, buzdolabı, su ısıtıcısı ve saç kurutma makinesi var.",
        details: "Odayı görün",
        alt: "Voulamandis House, Sakız Adası, Oda 4: lambalar ve lavantayla çift kişilik yatak, arkada giriş",
      },
      pl: {
        open: "Widok 360°",
        kicker: "Wirtualny spacer 360°",
        title: "Wejdź do pokoju 4",
        text: "Rozejrzyj się jak na miejscu: łóżko dwuosobowe, sofa do spania, aneks kuchenny z kamienną ścianą przy wejściu i prywatna łazienka z prysznicem. Otwarty pokój o powierzchni 30–35\u00a0m² na piętrze, dla maksymalnie 3 osób, z prywatnym balkonem, klimatyzacją, Smart TV, lodówką, czajnikiem i suszarką do włosów.",
        details: "Zobacz pokój",
        alt: "Pokój 4 w Voulamandis House, Chios: łóżko dwuosobowe z lampkami i lawendą, w głębi wejście",
      },
    },
  },
  "room-5": {
    cover: {
      src: "/images/panoramas/double-room-5-voulamandis-house-chios.webp",
      width: 1600,
      height: 1000,
    },
    copy: {
      en: {
        open: "360° view",
        kicker: "360° virtual tour",
        title: "Step inside Room 5",
        text: "Look around as if you were there: the double bed, the sofa bed, the old stone wall and the private bathroom with shower. An open-plan room of 32\u00a0m² on the ground floor for up to 3 guests, with no stairs, direct access to the courtyard and the garden, air conditioning, TV, fridge, kettle and hair dryer.",
        details: "See the room",
        alt: "Room 5 at Voulamandis House, Chios: double bed with mustard covers beside the stone wall",
      },
      el: {
        open: "Περιήγηση 360°",
        kicker: "Εικονική περιήγηση 360°",
        title: "Μπείτε στο Δωμάτιο 5",
        text: "Κοιτάξτε γύρω σας σαν να είστε εκεί: το διπλό κρεβάτι, τον καναπέ-κρεβάτι, τον παλιό πέτρινο τοίχο και το ιδιωτικό μπάνιο με ντους. Ενιαίο δωμάτιο 32\u00a0τ.μ. στο ισόγειο για έως 3 άτομα, χωρίς σκάλες, με άμεση πρόσβαση στην αυλή και τον κήπο, κλιματισμό, τηλεόραση, ψυγείο, βραστήρα και πιστολάκι μαλλιών.",
        details: "Δείτε το δωμάτιο",
        alt: "Δωμάτιο 5 στο Voulamandis House, Χίος: διπλό κρεβάτι με μουσταρδί υφάσματα δίπλα στον πέτρινο τοίχο",
      },
      fr: {
        open: "Visite 360°",
        kicker: "Visite virtuelle à 360°",
        title: "Entrez dans la chambre 5",
        text: "Regardez autour de vous comme si vous y étiez : le lit double, le canapé-lit, le vieux mur en pierre et la salle de bain privée avec douche. Une chambre ouverte de 32\u00a0m² au rez-de-chaussée, jusqu’à 3 personnes, sans escaliers, avec accès direct à la cour et au jardin, climatisation, télévision, réfrigérateur, bouilloire et sèche-cheveux.",
        details: "Voir la chambre",
        alt: "Chambre 5 à Voulamandis House, Chios : lit double aux tissus moutarde à côté du mur en pierre",
      },
      de: {
        open: "360°-Ansicht",
        kicker: "Virtueller 360°-Rundgang",
        title: "Treten Sie ein in Zimmer 5",
        text: "Sehen Sie sich um, als wären Sie dort: das Doppelbett, das Schlafsofa, die alte Steinwand und das eigene Bad mit Dusche. Ein offen gestaltetes Zimmer mit 32\u00a0m² im Erdgeschoss für bis zu 3 Gäste, ohne Treppen, mit direktem Zugang zu Hof und Garten, Klimaanlage, Fernseher, Kühlschrank, Wasserkocher und Haartrockner.",
        details: "Zimmer ansehen",
        alt: "Zimmer 5 im Voulamandis House, Chios: Doppelbett mit senfgelben Stoffen neben der Steinwand",
      },
      it: {
        open: "Vista 360°",
        kicker: "Tour virtuale a 360°",
        title: "Entra nella camera 5",
        text: "Guardati intorno come se fossi lì: il letto matrimoniale, il divano letto, l’antica parete in pietra e il bagno privato con doccia. Una camera open space di 32\u00a0m² al piano terra, fino a 3 ospiti, senza scale, con accesso diretto al cortile e al giardino, aria condizionata, TV, frigorifero, bollitore e asciugacapelli.",
        details: "Vedi la camera",
        alt: "Camera 5 al Voulamandis House, Chios: letto matrimoniale con tessuti senape accanto alla parete in pietra",
      },
      es: {
        open: "Vista 360°",
        kicker: "Visita virtual en 360°",
        title: "Entra en la habitación 5",
        text: "Mira a tu alrededor como si estuvieras allí: la cama doble, el sofá cama, la antigua pared de piedra y el baño privado con ducha. Una habitación diáfana de 32\u00a0m² en la planta baja para hasta 3 personas, sin escaleras, con acceso directo al patio y al jardín, aire acondicionado, televisión, nevera, hervidor y secador de pelo.",
        details: "Ver la habitación",
        alt: "Habitación 5 en Voulamandis House, Quíos: cama doble con telas mostaza junto a la pared de piedra",
      },
      tr: {
        open: "360° görünüm",
        kicker: "360° sanal tur",
        title: "Oda 5'e girin",
        text: "Oradaymış gibi etrafınıza bakın: çift kişilik yatak, kanepe-yatak, eski taş duvar ve duşlu özel banyo. Zemin katta, 3 kişiye kadar 32\u00a0m² açık planlı oda; merdiven yok, avluya ve bahçeye doğrudan çıkış, klima, televizyon, buzdolabı, su ısıtıcısı ve saç kurutma makinesi var.",
        details: "Odayı görün",
        alt: "Voulamandis House, Sakız Adası, Oda 5: taş duvarın yanında hardal rengi örtülü çift kişilik yatak",
      },
      pl: {
        open: "Widok 360°",
        kicker: "Wirtualny spacer 360°",
        title: "Wejdź do pokoju 5",
        text: "Rozejrzyj się jak na miejscu: łóżko dwuosobowe, sofa do spania, stara kamienna ściana i prywatna łazienka z prysznicem. Otwarty pokój o powierzchni 32\u00a0m² na parterze, dla maksymalnie 3 osób, bez schodów, z bezpośrednim wyjściem na dziedziniec i do ogrodu, klimatyzacją, telewizorem, lodówką, czajnikiem i suszarką do włosów.",
        details: "Zobacz pokój",
        alt: "Pokój 5 w Voulamandis House, Chios: łóżko dwuosobowe z musztardową narzutą przy kamiennej ścianie",
      },
    },
  },
  "room-6": {
    cover: {
      src: "/images/panoramas/economy-double-room-6-soft-voulamandis-house-chios.webp",
      width: 1600,
      height: 1000,
    },
    copy: {
      en: {
        open: "360° view",
        kicker: "360° virtual tour",
        title: "Step inside Room 6",
        text: "Look around as if you were there: the 1.6\u00a0×\u00a02\u00a0m double bed, the long desk, the stone wall and the private bathroom with shower. An economy double room of 22\u00a0m² on the ground floor, with direct access to our garden, air conditioning, TV, fridge and kettle.",
        details: "See the room",
        alt: "Economy double Room 6 at Voulamandis House, Chios: double bed, stone wall and window",
      },
      el: {
        open: "Περιήγηση 360°",
        kicker: "Εικονική περιήγηση 360°",
        title: "Μπείτε στο Δωμάτιο 6",
        text: "Κοιτάξτε γύρω σας σαν να είστε εκεί: το διπλό κρεβάτι 1,6\u00a0×\u00a02\u00a0μ., το μεγάλο γραφείο εργασίας, τον πέτρινο τοίχο και το ιδιωτικό μπάνιο με ντους. Οικονομικό δίκλινο 22\u00a0τ.μ. στο ισόγειο, με άμεση πρόσβαση στον υπέροχο κήπο μας, κλιματισμό, τηλεόραση, ψυγείο και βραστήρα.",
        details: "Δείτε το δωμάτιο",
        alt: "Οικονομικό δίκλινο Δωμάτιο 6 στο Voulamandis House, Χίος: διπλό κρεβάτι, πέτρινος τοίχος και παράθυρο",
      },
      fr: {
        open: "Visite 360°",
        kicker: "Visite virtuelle à 360°",
        title: "Entrez dans la chambre 6",
        text: "Regardez autour de vous comme si vous y étiez : le lit double de 1,6\u00a0×\u00a02\u00a0m, le grand bureau, le mur en pierre et la salle de bain privée avec douche. Une chambre double économique de 22\u00a0m² au rez-de-chaussée, avec accès direct à notre jardin, climatisation, télévision, réfrigérateur et bouilloire.",
        details: "Voir la chambre",
        alt: "Chambre double économique 6 à Voulamandis House, Chios : lit double, mur en pierre et fenêtre",
      },
      de: {
        open: "360°-Ansicht",
        kicker: "Virtueller 360°-Rundgang",
        title: "Treten Sie ein in Zimmer 6",
        text: "Sehen Sie sich um, als wären Sie dort: Doppelbett mit 1,6\u00a0×\u00a02\u00a0m, langer Schreibtisch, Steinwand und eigenes Bad mit Dusche. Ein Economy-Doppelzimmer mit 22\u00a0m² im Erdgeschoss, mit direktem Zugang zu unserem Garten, Klimaanlage, Fernseher, Kühlschrank und Wasserkocher.",
        details: "Zimmer ansehen",
        alt: "Economy-Doppelzimmer 6 im Voulamandis House, Chios: Doppelbett, Steinwand und Fenster",
      },
      it: {
        open: "Vista 360°",
        kicker: "Tour virtuale a 360°",
        title: "Entra nella camera 6",
        text: "Guardati intorno come se fossi lì: il letto matrimoniale da 1,6\u00a0×\u00a02\u00a0m, la lunga scrivania, la parete in pietra e il bagno privato con doccia. Una doppia economy di 22\u00a0m² al piano terra, con accesso diretto al nostro giardino, aria condizionata, TV, frigorifero e bollitore.",
        details: "Vedi la camera",
        alt: "Camera doppia economy 6 al Voulamandis House, Chios: letto matrimoniale, parete in pietra e finestra",
      },
      es: {
        open: "Vista 360°",
        kicker: "Visita virtual en 360°",
        title: "Entra en la habitación 6",
        text: "Mira a tu alrededor como si estuvieras allí: la cama doble de 1,6\u00a0×\u00a02\u00a0m, el largo escritorio, la pared de piedra y el baño privado con ducha. Una doble económica de 22\u00a0m² en la planta baja, con acceso directo a nuestro jardín, aire acondicionado, televisión, nevera y hervidor.",
        details: "Ver la habitación",
        alt: "Habitación doble económica 6 en Voulamandis House, Quíos: cama doble, pared de piedra y ventana",
      },
      tr: {
        open: "360° görünüm",
        kicker: "360° sanal tur",
        title: "Oda 6'ya girin",
        text: "Oradaymış gibi etrafınıza bakın: 1,6\u00a0×\u00a02\u00a0m çift kişilik yatak, uzun çalışma masası, taş duvar ve duşlu özel banyo. Zemin katta, bahçemize doğrudan çıkışı olan 22\u00a0m² ekonomik çift kişilik oda; klima, televizyon, buzdolabı ve su ısıtıcısı var.",
        details: "Odayı görün",
        alt: "Voulamandis House, Sakız Adası, ekonomik çift kişilik Oda 6: çift kişilik yatak, taş duvar ve pencere",
      },
      pl: {
        open: "Widok 360°",
        kicker: "Wirtualny spacer 360°",
        title: "Wejdź do pokoju 6",
        text: "Rozejrzyj się jak na miejscu: łóżko dwuosobowe 1,6\u00a0×\u00a02\u00a0m, długie biurko, kamienna ściana i prywatna łazienka z prysznicem. Ekonomiczny pokój dwuosobowy, 22\u00a0m², na parterze, z bezpośrednim wyjściem do naszego ogrodu, klimatyzacją, telewizorem, lodówką i czajnikiem.",
        details: "Zobacz pokój",
        alt: "Ekonomiczny pokój dwuosobowy 6 w Voulamandis House, Chios: łóżko dwuosobowe, kamienna ściana i okno",
      },
    },
  },
};
