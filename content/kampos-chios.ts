export type KamposChiosPageData = {
  language: "en" | "el" | "fr" | "de" | "it" | "es" | "tr";
  seo: {
    canonicalPath: string;
    title: string;
    description: string;
    ogImage: string;
  };
  hero: {
    kicker: string;
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    primaryCta: {
      label: string;
      href: string;
    };
    secondaryCta: {
      label: string;
      href: string;
    };
  };
  intro: {
    title: string;
    paragraphs: string[];
  };
  sections: {
    title: string;
    text: string;
    image: string;
    imageAlt: string;
  }[];
  highlights: {
    label: string;
    value: string;
  }[];
  stay: {
    kicker: string;
    title: string;
    text: string;
    primaryCta: {
      label: string;
      href: string;
    };
    secondaryCta: {
      label: string;
      href: string;
    };
  };
  gallery: {
    image: string;
    imageAlt: string;
  }[];
};

const heroImage = "/images/kampos/kambos-chios.jpg";
const mansionGardenImage = "/images/kampos/kampos-chios-mansion-garden-hd.webp";
const mansionArchesImage = "/images/kampos/kambos-mansion-arches-flioukas.webp";
const citrusEstateImage = "/images/kampos/kampos-chios-citrus-estate-hd.webp";
const stoneMansionImage = "/images/kampos/kampos-chios-stone-mansion-hd.webp";
const gardenGateImage = "/images/kampos/kambos-garden-gate-flioukas.webp";
const historicEstateImage = "/images/kampos/kampos-chios-historic-estate-hd.webp";

import { kamposChiosPaths } from "./kampos-chios-paths";

export { kamposChiosPaths };

export const kamposChiosPageEn: KamposChiosPageData = {
  language: "en",
  seo: {
    canonicalPath: kamposChiosPaths.en,
    title: "Discover Kambos Chios 2026 | Citrus Mansions Guide",
    description:
      "Explore Kambos Chios, the historic citrus estate area where Voulamandis House offers an authentic stay near Chios Town, airport and beaches.",
    ogImage: heroImage,
  },
  hero: {
    kicker: "Historic Kambos Chios",
    title: "Kambos Chios: the citrus heart of the island",
    description:
      "Walk through one of Chios Island’s most atmospheric areas, where stone mansions, citrus gardens, high walls and quiet lanes tell the story of local aristocratic life.",
    image: heroImage,
    imageAlt: "Historic mansions and citrus gardens in Kambos Chios",
    primaryCta: {
      label: "View rooms",
      href: "/chios-rooms/",
    },
    secondaryCta: {
      label: "Check rates",
      href: "/chios-hotels-rates/",
    },
  },
  intro: {
    title: "A special area for an authentic stay in Chios",
    paragraphs: [
      "Kambos of Chios is one of the island’s most distinctive and historic areas, known for its mansions, stone gateways, citrus orchards and peaceful atmosphere.",
      "Located close to Chios Town and the airport, Kambos is ideal for travelers who want authentic character, easy access and a quieter base for exploring the island.",
      "Voulamandis House is located in the heart of Kambos, making the area part of the stay itself, not just a place on the map.",
    ],
  },
  sections: [
    {
      title: "Mansions, citrus gardens and high stone walls",
      text:
        "The historic estates of Kambos combine local architecture with nature. Behind tall stone walls, citrus gardens, courtyards, wells and elegant mansions create one of the most unique landscapes in Chios.",
      image: mansionGardenImage,
      imageAlt: "Traditional Kambos Chios mansion surrounded by citrus gardens",
    },
    {
      title: "A living piece of Chios history",
      text:
        "From the Genoese period and the old aristocratic families of Chios, Kambos developed into an area of refined houses, arched doors, painted ceilings, marble yards and impressive garden entrances.",
      image: mansionArchesImage,
      imageAlt: "Arches and pebble mosaic floor of an old mansion in Kambos Chios",
    },
    {
      title: "From Genoese gardens to the Chios tangerine",
      text:
        "The name Kambos appears in travelers' accounts from 1673. The Genoese created the citrus gardens in the 13th century and began the mansions in the 14th, with high walls of reddish Thymiana stone and wells worked by the traditional maganos. The disaster of 1822 left only about 400 of some 1,200 estates restored. After the freeze of 1850 the hardy tangerine brought new life, until the 1881 earthquake destroyed most buildings. Today Kambos is protected as a historic site.",
      image: citrusEstateImage,
      imageAlt: "Citrus estate in the historic Kambos area of Chios",
    },
    {
      title: "Perfect for slow walks and quiet discovery",
      text:
        "Kambos is not a beach. It is a historic residential area made for slow walks, citrus aromas, hidden courtyards and a deeper sense of place before heading out to the beaches, villages and museums of Chios.",
      image: gardenGateImage,
      imageAlt: "Stone wall and old garden gate in the historic Kambos area of Chios",
    },
  ],
  highlights: [
    { label: "Known for", value: "Citrus mansions" },
    { label: "Best for", value: "Authentic stays" },
    { label: "Distance", value: "Near Chios Town" },
    { label: "Stay", value: "Voulamandis House" },
  ],
  stay: {
    kicker: "Stay in Kambos",
    title: "Voulamandis House in the heart of Kambos",
    text:
      "Choose Voulamandis House for a peaceful stay among citrus gardens, historic architecture and easy routes to Chios Town, the airport, beaches and villages.",
    primaryCta: {
      label: "Book your stay",
      href: "/chios-hotels-rates/",
    },
    secondaryCta: {
      label: "See rooms",
      href: "/chios-rooms/",
    },
  },
  gallery: [
    { image: heroImage, imageAlt: "Historic mansions and citrus gardens in Kambos Chios" },
    { image: citrusEstateImage, imageAlt: "Citrus estate and traditional stone walls in Kambos Chios" },
    { image: stoneMansionImage, imageAlt: "Stone mansion and traditional architecture in Kambos Chios" },
    { image: historicEstateImage, imageAlt: "Historic estate in Kambos Chios with traditional architecture" },
  ],
};

export const kamposChiosPageEl: KamposChiosPageData = {
  language: "el",
  seo: {
    canonicalPath: kamposChiosPaths.el,
    title: "Ανακαλύψτε τον Κάμπο Χίου 2026 | Αρχοντικά",
    description:
      "Γνωρίστε τον Κάμπο της Χίου, την ιστορική περιοχή με αρχοντικά και περιβόλια όπου το Voulamandis House προσφέρει αυθεντική διαμονή.",
    ogImage: heroImage,
  },
  hero: {
    kicker: "Ιστορικός Κάμπος Χίου",
    title: "Κάμπος Χίου: η αρχοντική καρδιά του νησιού",
    description:
      "Περπατήστε σε μία από τις πιο ιδιαίτερες περιοχές της Χίου, με πέτρινα αρχοντικά, περιβόλια εσπεριδοειδών, ψηλούς τοίχους και ατμόσφαιρα παλιάς αρχοντιάς.",
    image: heroImage,
    imageAlt: "Αρχοντικά και περιβόλια εσπεριδοειδών στον Κάμπο της Χίου",
    primaryCta: {
      label: "Δείτε δωμάτια",
      href: "/el/domatia-xios/",
    },
    secondaryCta: {
      label: "Δείτε τιμές",
      href: "/el/amesi-kratisi-voulamandis-house/",
    },
  },
  intro: {
    title: "Μια ξεχωριστή περιοχή για αυθεντική διαμονή στη Χίο",
    paragraphs: [
      "Ο Κάμπος της Χίου είναι μία από τις πιο χαρακτηριστικές και ιστορικές περιοχές του νησιού, γνωστή για τα αρχοντικά, τις πέτρινες αυλόπορτες, τα περιβόλια και τα αρώματα των εσπεριδοειδών.",
      "Η θέση του, κοντά στην πόλη της Χίου και το αεροδρόμιο, είναι ιδανική για ταξιδιώτες που θέλουν αυθεντική ατμόσφαιρα, ηρεμία και εύκολη πρόσβαση στο νησί.",
      "Το Voulamandis House βρίσκεται στην καρδιά του Κάμπου, ώστε η ίδια η περιοχή να γίνεται μέρος της εμπειρίας διαμονής.",
    ],
  },
  sections: [
    {
      title: "Αρχοντικά, περιβόλια και ψηλοί πέτρινοι τοίχοι",
      text:
        "Τα ιστορικά κτήματα του Κάμπου συνδυάζουν την τοπική αρχιτεκτονική με τη φύση. Πίσω από τους ψηλούς τοίχους κρύβονται περιβόλια, αυλές, πηγάδια και αρχοντικά που δημιουργούν ένα μοναδικό τοπίο στη Χίο.",
      image: mansionGardenImage,
      imageAlt: "Παραδοσιακό αρχοντικό στον Κάμπο της Χίου μέσα σε περιβόλια",
    },
    {
      title: "Ένα ζωντανό κομμάτι της ιστορίας της Χίου",
      text:
        "Από την εποχή των Γενουατών και των παλιών αρχοντικών οικογενειών, ο Κάμπος εξελίχθηκε σε περιοχή με κομψές κατοικίες, καμάρες, ζωγραφιστά ταβάνια, μαρμάρινες αυλές και επιβλητικές αυλόπορτες.",
      image: mansionArchesImage,
      imageAlt: "Καμάρες και βοτσαλωτό δάπεδο σε παλιό αρχοντικό στον Κάμπο της Χίου",
    },
    {
      title: "Από τα γενουάτικα περιβόλια στο μανταρίνι Χίου",
      text:
        "Το όνομα Κάμπος εμφανίζεται σε αφηγήσεις περιηγητών από το 1673. Οι Γενουάτες δημιούργησαν τα περιβόλια τον 13ο αιώνα και ξεκίνησαν τα αρχοντικά τον 14ο, με ψηλούς τοίχους από την κόκκινη πέτρα των Θυμιανών και πηγάδια με τον παραδοσιακό μάγγανο. Μετά την καταστροφή του 1822 αποκαταστάθηκαν μόνο περίπου 400 από τα 1.200 κτήματα. Μετά τον παγετό του 1850, το ανθεκτικό μανταρίνι έδωσε νέα πνοή, μέχρι που ο σεισμός του 1881 κατέστρεψε τα περισσότερα κτίρια. Σήμερα ο Κάμπος προστατεύεται ως ιστορικός τόπος.",
      image: citrusEstateImage,
      imageAlt: "Κτήμα με εσπεριδοειδή στον ιστορικό Κάμπο της Χίου",
    },
    {
      title: "Ιδανικός για περίπατο και ήρεμη ανακάλυψη",
      text:
        "Ο Κάμπος δεν είναι παραλία. Είναι μια ιστορική κατοικημένη περιοχή για αργούς περιπάτους, αρώματα εσπεριδοειδών, κρυμμένες αυλές και αυθεντική αίσθηση τόπου πριν εξερευνήσετε παραλίες, χωριά και μουσεία της Χίου.",
      image: gardenGateImage,
      imageAlt: "Πέτρινος τοίχος και παλιά πόρτα κήπου στον ιστορικό Κάμπο της Χίου",
    },
  ],
  highlights: [
    { label: "Γνωστός για", value: "Αρχοντικά & περιβόλια" },
    { label: "Ιδανικός για", value: "Αυθεντική διαμονή" },
    { label: "Τοποθεσία", value: "Κοντά στην πόλη" },
    { label: "Διαμονή", value: "Voulamandis House" },
  ],
  stay: {
    kicker: "Διαμονή στον Κάμπο",
    title: "Το Voulamandis House στην καρδιά του Κάμπου",
    text:
      "Επιλέξτε το Voulamandis House για ήρεμη διαμονή ανάμεσα σε περιβόλια, ιστορική αρχιτεκτονική και εύκολες διαδρομές προς πόλη, αεροδρόμιο, παραλίες και χωριά.",
    primaryCta: {
      label: "Κάντε κράτηση",
      href: "/el/amesi-kratisi-voulamandis-house/",
    },
    secondaryCta: {
      label: "Δείτε δωμάτια",
      href: "/el/domatia-xios/",
    },
  },
  gallery: [
    { image: heroImage, imageAlt: "Αρχοντικά και περιβόλια εσπεριδοειδών στον Κάμπο της Χίου" },
    { image: citrusEstateImage, imageAlt: "Περιβόλι εσπεριδοειδών και παραδοσιακοί πέτρινοι τοίχοι στον Κάμπο της Χίου" },
    { image: stoneMansionImage, imageAlt: "Πέτρινο αρχοντικό και παραδοσιακή αρχιτεκτονική στον Κάμπο της Χίου" },
    { image: historicEstateImage, imageAlt: "Ιστορικό κτήμα στον Κάμπο της Χίου με παραδοσιακή αρχιτεκτονική" },
  ],
};

export const kamposChiosPageFr: KamposChiosPageData = {
  ...kamposChiosPageEn,
  language: "fr",
  seo: {
    canonicalPath: kamposChiosPaths.fr,
    title: "Découvrez Kambos Chios 2026 | Demeures & agrumes",
    description:
      "Explorez Kambos à Chios, quartier historique d’agrumes et de demeures où Voulamandis House offre un séjour authentique.",
    ogImage: heroImage,
  },
  hero: {
    ...kamposChiosPageEn.hero,
    kicker: "Kambos historique",
    title: "Kambos de Chios : demeures, agrumes et histoire",
    description:
      "Découvrez l’un des quartiers les plus atmosphériques de Chios, avec demeures en pierre, jardins d’agrumes, hauts murs et ruelles paisibles.",
    imageAlt: "Demeures historiques et jardins d’agrumes à Kambos Chios",
    primaryCta: { label: "Voir les chambres", href: "/fr/chambres-a-chios/" },
    secondaryCta: { label: "Voir les tarifs", href: "/fr/tarifs-des-hotels-a-chios/" },
  },
  intro: {
    title: "Un quartier idéal pour un séjour authentique à Chios",
    paragraphs: [
      "Kambos de Chios est l’un des quartiers les plus distinctifs et historiques de l’île, connu pour ses demeures, ses portails en pierre, ses vergers d’agrumes et son atmosphère paisible.",
      "Proche de la ville de Chios et de l’aéroport, Kambos convient aux voyageurs qui recherchent du caractère, de la tranquillité et un accès facile au reste de l’île.",
      "Voulamandis House se trouve au cœur de Kambos, pour que le quartier fasse partie de l’expérience du séjour, et pas seulement d’une visite.",
    ],
  },
  sections: [
    {
      title: "Demeures, jardins d’agrumes et hauts murs de pierre",
      text:
        "Les domaines historiques de Kambos associent architecture locale et nature. Derrière les hauts murs en pierre se cachent jardins d’agrumes, cours, puits et demeures élégantes qui composent l’un des paysages les plus uniques de Chios.",
      image: mansionGardenImage,
      imageAlt: "Demeure traditionnelle de Kambos Chios entourée de jardins d’agrumes",
    },
    {
      title: "Un morceau vivant de l’histoire de Chios",
      text:
        "Depuis la période génoise et les anciennes familles de Chios, Kambos s’est développé comme un quartier de maisons raffinées, portes arquées, plafonds peints, cours en marbre et entrées de jardins impressionnantes.",
      image: mansionArchesImage,
      imageAlt: "Arcades et sol en mosaïque de galets d’une ancienne demeure à Kambos Chios",
    },
    {
      title: "Des jardins génois à la mandarine de Chios",
      text:
        "Le nom de Kambos apparaît dans les récits de voyageurs dès 1673. Les Génois ont créé les jardins d'agrumes au XIIIe siècle et commencé les demeures au XIVe, avec de hauts murs en pierre rougeâtre de Thymiana et des puits actionnés par le « maganos » traditionnel. Après le désastre de 1822, seuls 400 environ des 1 200 domaines ont été restaurés. Après le gel de 1850, la résistante mandarine a redonné vie à la région, jusqu'au séisme de 1881, qui a détruit la plupart des bâtiments. Kambos est aujourd'hui protégé comme site historique.",
      image: citrusEstateImage,
      imageAlt: "Domaine d'agrumes dans le quartier historique de Kambos à Chios",
    },
    {
      title: "Parfait pour les promenades lentes et la découverte",
      text:
        "Kambos n’est pas une plage. C’est un quartier résidentiel historique, idéal pour marcher lentement, sentir les agrumes, découvrir des cours cachées et ressentir l’identité de Chios avant de partir vers les plages, villages et musées.",
      image: gardenGateImage,
      imageAlt: "Mur de pierre et ancienne porte de jardin dans le quartier historique de Kambos à Chios",
    },
  ],
  highlights: [
    { label: "Connu pour", value: "Demeures & agrumes" },
    { label: "Idéal pour", value: "Séjours authentiques" },
    { label: "Situation", value: "Près de Chios ville" },
    { label: "Séjour", value: "Voulamandis House" },
  ],
  stay: {
    kicker: "Séjourner à Kambos",
    title: "Voulamandis House au cœur de Kambos",
    text:
      "Choisissez Voulamandis House pour un séjour paisible entre jardins d’agrumes, architecture historique et accès facile à la ville de Chios, à l’aéroport, aux plages et aux villages.",
    primaryCta: {
      label: "Réserver votre séjour",
      href: "/fr/tarifs-des-hotels-a-chios/",
    },
    secondaryCta: {
      label: "Voir les chambres",
      href: "/fr/chambres-a-chios/",
    },
  },
  gallery: [
    { image: heroImage, imageAlt: "Demeures historiques et jardins d’agrumes à Kambos Chios" },
    { image: citrusEstateImage, imageAlt: "Domaine d’agrumes et murs en pierre traditionnels à Kambos Chios" },
    { image: stoneMansionImage, imageAlt: "Demeure en pierre et architecture traditionnelle à Kambos Chios" },
    { image: historicEstateImage, imageAlt: "Domaine historique à Kambos Chios avec architecture traditionnelle" },
  ],
};

export const kamposChiosPageDe: KamposChiosPageData = {
  ...kamposChiosPageEn,
  language: "de",
  seo: {
    canonicalPath: kamposChiosPaths.de,
    title: "Kambos auf Chios 2026 | Herrenhäuser & Zitrusgärten",
    description:
      "Entdecken Sie Kambos auf Chios, das historische Viertel der Zitrusgärten, in dem Voulamandis House authentische Ruhe bietet.",
    ogImage: heroImage,
  },
  hero: {
    ...kamposChiosPageEn.hero,
    kicker: "Historisches Kambos",
    title: "Kambos auf Chios: Herrenhäuser und Zitrusgärten",
    description:
      "Erleben Sie eines der stimmungsvollsten Gebiete von Chios mit Steinhäusern, Zitrusgärten, hohen Mauern und ruhigen Wegen.",
    imageAlt: "Historische Herrenhäuser und Zitrusgärten in Kambos auf Chios",
    primaryCta: { label: "Zimmer ansehen", href: "/de/chios-zimmer/" },
    secondaryCta: { label: "Preise ansehen", href: "/de/hotelpreise-auf-der-insel-chios/" },
  },
  intro: {
    title: "Ein besonderer Ort für einen authentischen Aufenthalt auf Chios",
    paragraphs: [
      "Kambos auf Chios gehört zu den charakteristischsten und historischsten Gegenden der Insel, bekannt für Herrenhäuser, steinerne Tore, Zitrusgärten und eine ruhige Atmosphäre.",
      "Dank der Nähe zur Stadt Chios und zum Flughafen ist Kambos ideal für Reisende, die Authentizität, Ruhe und einfache Wege über die Insel suchen.",
      "Voulamandis House liegt im Herzen von Kambos, sodass die Umgebung selbst Teil des Aufenthalts wird.",
    ],
  },
  sections: [
    {
      title: "Herrenhäuser, Zitrusgärten und hohe Steinmauern",
      text:
        "Die historischen Anwesen von Kambos verbinden lokale Architektur mit Natur. Hinter hohen Steinmauern liegen Zitrusgärten, Innenhöfe, Brunnen und elegante Häuser, die eine der einzigartigsten Landschaften von Chios bilden.",
      image: mansionGardenImage,
      imageAlt: "Traditionelles Herrenhaus in Kambos auf Chios, umgeben von Zitrusgärten",
    },
    {
      title: "Ein lebendiges Stück Geschichte von Chios",
      text:
        "Seit der genuesischen Zeit und den alten Familien von Chios entwickelte sich Kambos zu einer Gegend mit eleganten Häusern, Bogentüren, bemalten Decken, Marmorböden und eindrucksvollen Garteneingängen.",
      image: mansionArchesImage,
      imageAlt: "Bögen und Kieselmosaikboden eines alten Herrenhauses in Kambos auf Chios",
    },
    {
      title: "Von genuesischen Gärten zur Chios-Mandarine",
      text:
        "Der Name Kambos taucht seit 1673 in Reiseberichten auf. Die Genuesen legten im 13. Jahrhundert die Zitrusgärten an und begannen im 14. Jahrhundert mit den Herrenhäusern, mit hohen Mauern aus rötlichem Thymiana-Stein und Brunnen, die mit dem traditionellen Maganos betrieben wurden. Nach der Katastrophe von 1822 wurden nur etwa 400 der rund 1.200 Anwesen wiederhergestellt. Nach dem Frost von 1850 brachte die robuste Mandarine neues Leben, bis das Erdbeben von 1881 die meisten Gebäude zerstörte. Heute steht Kambos als historische Stätte unter Schutz.",
      image: citrusEstateImage,
      imageAlt: "Zitrusanwesen im historischen Kambos auf Chios",
    },
    {
      title: "Perfekt für ruhige Spaziergänge und Entdeckungen",
      text:
        "Kambos ist kein Strand. Es ist ein historisches Wohnviertel für langsame Spaziergänge, Zitrusdüfte, versteckte Höfe und ein tieferes Gefühl für Chios, bevor Sie Strände, Dörfer und Museen erkunden.",
      image: gardenGateImage,
      imageAlt: "Steinmauer und altes Gartentor im historischen Kambos auf Chios",
    },
  ],
  highlights: [
    { label: "Bekannt für", value: "Herrenhäuser & Zitrusgärten" },
    { label: "Ideal für", value: "Authentische Aufenthalte" },
    { label: "Lage", value: "Nahe Chios-Stadt" },
    { label: "Aufenthalt", value: "Voulamandis House" },
  ],
  stay: {
    kicker: "Aufenthalt in Kambos",
    title: "Voulamandis House im Herzen von Kambos",
    text:
      "Wählen Sie Voulamandis House für einen ruhigen Aufenthalt zwischen Zitrusgärten, historischer Architektur und einfachen Wegen zur Stadt Chios, zum Flughafen, zu Stränden und Dörfern.",
    primaryCta: {
      label: "Aufenthalt buchen",
      href: "/de/hotelpreise-auf-der-insel-chios/",
    },
    secondaryCta: {
      label: "Zimmer ansehen",
      href: "/de/chios-zimmer/",
    },
  },
  gallery: [
    { image: heroImage, imageAlt: "Historische Herrenhäuser und Zitrusgärten in Kambos auf Chios" },
    { image: citrusEstateImage, imageAlt: "Zitrusanwesen und traditionelle Steinmauern in Kambos auf Chios" },
    { image: stoneMansionImage, imageAlt: "Steinhaus und traditionelle Architektur in Kambos auf Chios" },
    { image: historicEstateImage, imageAlt: "Historisches Anwesen in Kambos auf Chios mit traditioneller Architektur" },
  ],
};

export const kamposChiosPageIt: KamposChiosPageData = {
  ...kamposChiosPageEn,
  language: "it",
  seo: {
    canonicalPath: kamposChiosPaths.it,
    title: "Scopri Kambos Chios 2026 | Dimore e agrumeti",
    description:
      "Visita Kambos a Chios, area storica con dimore e agrumeti dove Voulamandis House offre un soggiorno autentico.",
    ogImage: heroImage,
  },
  hero: {
    ...kamposChiosPageEn.hero,
    kicker: "Kambos storico",
    title: "Kambos di Chios: dimore, agrumi e storia",
    description:
      "Scopri una delle zone più suggestive di Chios, con dimore in pietra, agrumeti, alti muri e strade tranquille.",
    imageAlt: "Dimore storiche e giardini di agrumi a Kambos Chios",
    primaryCta: { label: "Vedi camere", href: "/it/camere-a-chios/" },
    secondaryCta: { label: "Vedi tariffe", href: "/it/prezzi-hotel-chios/" },
  },
  intro: {
    title: "Una zona speciale per un soggiorno autentico a Chios",
    paragraphs: [
      "Kambos di Chios è una delle aree più caratteristiche e storiche dell’isola, conosciuta per le sue dimore, i portali in pietra, gli agrumeti e l’atmosfera tranquilla.",
      "Vicino alla città di Chios e all’aeroporto, Kambos è ideale per chi cerca autenticità, quiete e facile accesso al resto dell’isola.",
      "Voulamandis House si trova nel cuore di Kambos, così la zona diventa parte dell’esperienza del soggiorno.",
    ],
  },
  sections: [
    {
      title: "Dimore, agrumeti e alti muri in pietra",
      text:
        "Le tenute storiche di Kambos uniscono architettura locale e natura. Dietro gli alti muri in pietra si trovano agrumeti, cortili, pozzi e dimore eleganti che creano uno dei paesaggi più particolari di Chios.",
      image: mansionGardenImage,
      imageAlt: "Dimora tradizionale di Kambos Chios circondata da agrumeti",
    },
    {
      title: "Un pezzo vivo della storia di Chios",
      text:
        "Dal periodo genovese e dalle antiche famiglie di Chios, Kambos si è sviluppato come area di case raffinate, porte ad arco, soffitti dipinti, cortili in marmo e ingressi monumentali ai giardini.",
      image: mansionArchesImage,
      imageAlt: "Archi e pavimento a mosaico di ciottoli di un’antica dimora a Kambos Chios",
    },
    {
      title: "Dai giardini genovesi al mandarino di Chios",
      text:
        "Il nome Kambos compare nei racconti dei viaggiatori dal 1673. I genovesi crearono gli agrumeti nel XIII secolo e iniziarono le dimore nel XIV, con alti muri di pietra rossastra di Thymiana e pozzi azionati dal tradizionale «maganos». Dopo il disastro del 1822 furono ripristinate solo circa 400 delle 1.200 tenute. Dopo la gelata del 1850 il resistente mandarino ridiede vita alla zona, fino al terremoto del 1881, che distrusse gran parte degli edifici. Oggi Kambos è tutelato come sito storico.",
      image: citrusEstateImage,
      imageAlt: "Tenuta di agrumi nella storica area di Kambos a Chios",
    },
    {
      title: "Perfetto per passeggiate lente e scoperte tranquille",
      text:
        "Kambos non è una spiaggia. È un quartiere residenziale storico, ideale per camminare lentamente, sentire il profumo degli agrumi, scoprire cortili nascosti e percepire l’identità di Chios prima di visitare spiagge, villaggi e musei.",
      image: gardenGateImage,
      imageAlt: "Muro in pietra e vecchio cancello di giardino nello storico Kambos di Chios",
    },
  ],
  highlights: [
    { label: "Famoso per", value: "Dimore e agrumeti" },
    { label: "Ideale per", value: "Soggiorni autentici" },
    { label: "Posizione", value: "Vicino a Chios città" },
    { label: "Soggiorno", value: "Voulamandis House" },
  ],
  stay: {
    kicker: "Soggiornare a Kambos",
    title: "Voulamandis House nel cuore di Kambos",
    text:
      "Scegli Voulamandis House per un soggiorno tranquillo tra agrumeti, architettura storica e collegamenti facili verso la città di Chios, l’aeroporto, le spiagge e i villaggi.",
    primaryCta: {
      label: "Prenota il soggiorno",
      href: "/it/prezzi-hotel-chios/",
    },
    secondaryCta: {
      label: "Vedi camere",
      href: "/it/camere-a-chios/",
    },
  },
  gallery: [
    { image: heroImage, imageAlt: "Dimore storiche e giardini di agrumi a Kambos Chios" },
    { image: citrusEstateImage, imageAlt: "Tenuta di agrumi e muri tradizionali in pietra a Kambos Chios" },
    { image: stoneMansionImage, imageAlt: "Dimora in pietra e architettura tradizionale a Kambos Chios" },
    { image: historicEstateImage, imageAlt: "Tenuta storica a Kambos Chios con architettura tradizionale" },
  ],
};

export const kamposChiosPageEs: KamposChiosPageData = {
  ...kamposChiosPageEn,
  language: "es",
  seo: {
    canonicalPath: kamposChiosPaths.es,
    title: "Descubre Kambos de Chios 2026 | Mansiones y cítricos",
    description:
      "Explora Kambos de Chios, zona histórica de cítricos y mansiones donde Voulamandis House ofrece una estancia auténtica.",
    ogImage: heroImage,
  },
  hero: {
    ...kamposChiosPageEn.hero,
    kicker: "Kambos histórico",
    title: "Kambos de Chios: mansiones, cítricos e historia",
    description:
      "Descubre una de las zonas más especiales de Chios, con mansiones de piedra, jardines cítricos, altos muros y caminos tranquilos.",
    imageAlt: "Mansiones históricas y jardines cítricos en Kambos de Chios",
    primaryCta: { label: "Ver habitaciones", href: "/es/habitaciones-en-chios/" },
    secondaryCta: { label: "Ver tarifas", href: "/es/los-mejores-precios-de-hotel-en-la-isla-chios/" },
  },
  intro: {
    title: "Una zona especial para una estancia auténtica en Chios",
    paragraphs: [
      "Kambos de Chios es una de las zonas más características e históricas de la isla, conocida por sus mansiones, portales de piedra, huertos cítricos y ambiente tranquilo.",
      "Cerca de la ciudad de Chios y del aeropuerto, Kambos es ideal para viajeros que buscan autenticidad, calma y fácil acceso al resto de la isla.",
      "Voulamandis House se encuentra en el corazón de Kambos, por lo que la zona forma parte de la experiencia de la estancia.",
    ],
  },
  sections: [
    {
      title: "Mansiones, jardines cítricos y altos muros de piedra",
      text:
        "Las fincas históricas de Kambos combinan arquitectura local y naturaleza. Detrás de los altos muros de piedra aparecen jardines cítricos, patios, pozos y mansiones elegantes que crean uno de los paisajes más singulares de Chios.",
      image: mansionGardenImage,
      imageAlt: "Mansión tradicional de Kambos de Chios rodeada de jardines cítricos",
    },
    {
      title: "Una parte viva de la historia de Chios",
      text:
        "Desde la época genovesa y las antiguas familias de Chios, Kambos se desarrolló como una zona de casas refinadas, puertas arqueadas, techos pintados, patios de mármol y entradas monumentales a jardines.",
      image: mansionArchesImage,
      imageAlt: "Arcos y suelo de mosaico de guijarros de una antigua mansión en Kambos de Chios",
    },
    {
      title: "De los jardines genoveses a la mandarina de Quíos",
      text:
        "El nombre de Kambos aparece en relatos de viajeros desde 1673. Los genoveses crearon los huertos de cítricos en el siglo XIII y comenzaron las mansiones en el XIV, con altos muros de piedra rojiza de Thymiana y pozos movidos por el tradicional «maganos». Tras el desastre de 1822 solo se restauraron unas 400 de las 1.200 fincas. Después de la helada de 1850, la resistente mandarina dio nueva vida a la zona, hasta que el terremoto de 1881 destruyó la mayoría de los edificios. Hoy Kambos está protegido como sitio histórico.",
      image: citrusEstateImage,
      imageAlt: "Finca de cítricos en la histórica zona de Kambos en Quíos",
    },
    {
      title: "Perfecto para paseos lentos y descubrimientos tranquilos",
      text:
        "Kambos no es una playa. Es una zona residencial histórica para caminar despacio, sentir el aroma de los cítricos, descubrir patios ocultos y conectar con la identidad de Chios antes de explorar playas, pueblos y museos.",
      image: gardenGateImage,
      imageAlt: "Muro de piedra y antigua puerta de jardín en el histórico Kambos de Chios",
    },
  ],
  highlights: [
    { label: "Conocido por", value: "Mansiones y cítricos" },
    { label: "Ideal para", value: "Estancias auténticas" },
    { label: "Ubicación", value: "Cerca de Chios ciudad" },
    { label: "Estancia", value: "Voulamandis House" },
  ],
  stay: {
    kicker: "Alojamiento en Kambos",
    title: "Voulamandis House en el corazón de Kambos",
    text:
      "Elige Voulamandis House para una estancia tranquila entre jardines cítricos, arquitectura histórica y rutas fáciles hacia la ciudad de Chios, el aeropuerto, las playas y los pueblos.",
    primaryCta: {
      label: "Reserva tu estancia",
      href: "/es/los-mejores-precios-de-hotel-en-la-isla-chios/",
    },
    secondaryCta: {
      label: "Ver habitaciones",
      href: "/es/habitaciones-en-chios/",
    },
  },
  gallery: [
    { image: heroImage, imageAlt: "Mansiones históricas y jardines cítricos en Kambos de Chios" },
    { image: citrusEstateImage, imageAlt: "Finca cítrica y muros tradicionales de piedra en Kambos de Chios" },
    { image: stoneMansionImage, imageAlt: "Mansión de piedra y arquitectura tradicional en Kambos de Chios" },
    { image: historicEstateImage, imageAlt: "Finca histórica en Kambos de Chios con arquitectura tradicional" },
  ],
};

export const kamposChiosPageTr: KamposChiosPageData = {
  ...kamposChiosPageEn,
  language: "tr",
  seo: {
    canonicalPath: kamposChiosPaths.tr,
    title: "Sakız Adası Kambos 2026 | Tarihi Konaklar",
    description:
      "Sakız Adası Kambos bölgesini keşfedin; tarihi konaklar, narenciye bahçeleri ve Voulamandis House ile otantik konaklama.",
    ogImage: heroImage,
  },
  hero: {
    ...kamposChiosPageEn.hero,
    kicker: "Tarihi Kambos",
    title: "Sakız Adası Kambos: tarihi konaklar ve narenciye bahçeleri",
    description:
      "Taş konakları, narenciye bahçeleri, yüksek duvarları ve sakin yollarıyla Sakız Adası’nın en özel bölgelerinden birini keşfedin.",
    imageAlt: "Sakız Adası Kambos bölgesinde tarihi konaklar ve narenciye bahçeleri",
    primaryCta: { label: "Odaları gör", href: "/tr/sakiz-adasi-odalari/" },
    secondaryCta: { label: "Fiyatları gör", href: "/tr/sakiz-adasi-rezervasyon/" },
  },
  intro: {
    title: "Sakız Adası’nda otantik bir konaklama için özel bir bölge",
    paragraphs: [
      "Kambos, Sakız Adası’nın en karakteristik ve tarihi bölgelerinden biridir; taş konakları, kemerli kapıları, narenciye bahçeleri ve sakin atmosferiyle bilinir.",
      "Sakız şehir merkezine ve havalimanına yakın konumu sayesinde Kambos, otantik bir ortam, huzur ve adayı keşfetmek için kolay ulaşım isteyen gezginler için idealdir.",
      "Voulamandis House, Kambos’un kalbinde yer alır; böylece bölge sadece haritada bir nokta değil, konaklama deneyiminin bir parçası olur.",
    ],
  },
  sections: [
    {
      title: "Konaklar, narenciye bahçeleri ve yüksek taş duvarlar",
      text:
        "Kambos’un tarihi mülkleri yerel mimariyi doğayla birleştirir. Yüksek taş duvarların arkasında narenciye bahçeleri, avlular, kuyular ve zarif konaklar Sakız Adası’nın en özgün manzaralarından birini oluşturur.",
      image: mansionGardenImage,
      imageAlt: "Sakız Adası Kambos bölgesinde narenciye bahçeleriyle çevrili geleneksel konak",
    },
    {
      title: "Sakız Adası tarihinin yaşayan bir parçası",
      text:
        "Ceneviz döneminden ve Sakız Adası’nın eski ailelerinden itibaren Kambos; zarif evleri, kemerli kapıları, boyalı tavanları, mermer avluları ve etkileyici bahçe girişleriyle özel bir yerleşim alanı olarak gelişmiştir.",
      image: mansionArchesImage,
      imageAlt: "Sakız Adası Kambos bölgesinde eski bir konağın kemerleri ve çakıl mozaik zemini",
    },
    {
      title: "Ceneviz bahçelerinden Sakız mandalinasına",
      text:
        "Kambos adı 1673'ten itibaren gezginlerin anlatılarında geçer. Cenevizliler narenciye bahçelerini 13. yüzyılda kurdu, konakları 14. yüzyılda yapmaya başladı; Thymiana'nın kırmızımsı taşından yüksek duvarlar ve geleneksel \"maganos\" ile çalışan kuyular bu dönemin izidir. 1822 felaketinden sonra yaklaşık 1.200 mülkün yalnızca 400 kadarı onarıldı. 1850 donundan sonra dayanıklı mandalina bölgeye yeniden hayat verdi; 1881 depremi ise binaların çoğunu yıktı. Kambos bugün tarihî alan olarak koruma altındadır.",
      image: citrusEstateImage,
      imageAlt: "Sakız Adası'nın tarihî Kambos bölgesinde narenciye bahçesi",
    },
    {
      title: "Yavaş yürüyüşler ve sakin keşifler için ideal",
      text:
        "Kambos bir plaj değildir. Narenciye kokuları, gizli avlular, sessiz yollar ve Sakız Adası’nın kimliğini hissettiren tarihi bir yerleşim alanıdır; plajlara, köylere ve müzelere gitmeden önce keşfetmek için idealdir.",
      image: gardenGateImage,
      imageAlt: "Sakız Adası’nın tarihi Kambos bölgesinde taş duvar ve eski bahçe kapısı",
    },
  ],
  highlights: [
    { label: "Bilinen özelliği", value: "Konaklar ve narenciye" },
    { label: "En uygun", value: "Otantik konaklamalar" },
    { label: "Konum", value: "Sakız merkeze yakın" },
    { label: "Konaklama", value: "Voulamandis House" },
  ],
  stay: {
    kicker: "Kambos’ta konaklama",
    title: "Kambos’un kalbinde Voulamandis House",
    text:
      "Voulamandis House’u narenciye bahçeleri, tarihi mimari ve Sakız şehir merkezi, havalimanı, plajlar ve köylere kolay ulaşım için huzurlu bir konaklama noktası olarak seçin.",
    primaryCta: {
      label: "Konaklamanızı ayırtın",
      href: "/tr/sakiz-adasi-rezervasyon/",
    },
    secondaryCta: {
      label: "Odaları gör",
      href: "/tr/sakiz-adasi-odalari/",
    },
  },
  gallery: [
    { image: heroImage, imageAlt: "Sakız Adası Kambos bölgesinde tarihi konaklar ve narenciye bahçeleri" },
    { image: citrusEstateImage, imageAlt: "Sakız Adası Kambos bölgesinde narenciye arazisi ve geleneksel taş duvarlar" },
    { image: stoneMansionImage, imageAlt: "Sakız Adası Kambos bölgesinde taş konak ve geleneksel mimari" },
    { image: historicEstateImage, imageAlt: "Sakız Adası Kambos bölgesinde geleneksel mimariye sahip tarihi mülk" },
  ],
};

export const kamposChiosPages = {
  en: kamposChiosPageEn,
  el: kamposChiosPageEl,
  fr: kamposChiosPageFr,
  de: kamposChiosPageDe,
  it: kamposChiosPageIt,
  es: kamposChiosPageEs,
  tr: kamposChiosPageTr,
} as const;
