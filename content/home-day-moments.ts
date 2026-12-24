import type { LanguageCode } from "@/lib/languages";

type DayMomentText = {
  time: string;
  title: string;
  text: string;
  imageAlt: string;
};

export type DayMomentsCopy = {
  kicker: string;
  title: string;
  subtitle: string;
  play: string;
  pause: string;
  /** Morning, late morning, noon, afternoon, night. Same order as dayMomentImages. */
  moments: [DayMomentText, DayMomentText, DayMomentText, DayMomentText, DayMomentText];
};

export type DayMomentImage = {
  src: string;
  /** object-position, chosen so the subject survives the tall phone crop. */
  position: string;
  /** Different photo on phones, when the wide one does not work as a tall crop. */
  mobile?: { src: string; position: string };
};

export const dayMomentImages: DayMomentImage[] = [
  { src: "/images/booking/breakfast.jpg", position: "50% 60%" },
  { src: "/images/homepage-gallery/voulamandis-house-garden.webp", position: "55% 50%" },
  { src: "/images/beaches/paralia-ton-glaron-4.jpg", position: "62% 50%" },
  { src: "/images/homepage-gallery/voulamandis-house-balcony.webp", position: "44% 50%" },
  {
    src: "/images/rooms/received_1753964581359262.webp",
    position: "50% 60%",
    mobile: { src: "/images/rooms/DSC07769-1.webp", position: "12% 50%" },
  },
];

export const dayMomentsCopy: Record<LanguageCode | "pl", DayMomentsCopy> = {
  en: {
    kicker: "From morning to night",
    title: "Imagine a day at Voulamandis House",
    subtitle: "Stone courtyards, citrus trees and quiet corners in Kampos, Chios.",
    play: "Play",
    pause: "Pause",
    moments: [
      { time: "Morning", title: "A wonderful breakfast in our courtyard", text: "Under our enormous grapevine. Homemade, with products from our farm, available on request.", imageAlt: "Homemade breakfast on a wooden table in the courtyard of Voulamandis House" },
      { time: "A little later", title: "Cool shade beside our orchard", text: "A thick canopy of vines, old stone and greenery wherever you look.", imageAlt: "Shaded garden dining area beneath trees and vines at Voulamandis House in Chios" },
      { time: "Midday", title: "Dive into crystal-clear water", text: "The nearest beach is just 1.5 km from us. Pictured here: the gorgeous Glaroi beach.", imageAlt: "Glaroi beach in Chios, with sand and clear green water" },
      { time: "Afternoon", title: "The absolute calm and serenity of Kambos", text: "Unwind with a glass of wine.", imageAlt: "Balcony with bougainvillea in bloom and a view over Kambos" },
      { time: "Night", title: "Deep, sweet sleep", text: "Stone walls, warm light and a night that lets you wake up rested.", imageAlt: "Room with a stone wall and warm lighting at Voulamandis House" },
    ],
  },
  el: {
    kicker: "Από το πρωί ως το βράδυ",
    title: "Φανταστείτε μια μέρα στο Voulamandis House",
    subtitle: "Πέτρινες αυλές, εσπεριδοειδή και ήσυχες γωνιές στον Κάμπο Χίου.",
    play: "Συνέχεια",
    pause: "Παύση",
    moments: [
      { time: "Πρωί", title: "Ένα υπέροχο πρωινό στην αυλή μας", text: "Κάτω από το τεράστιο αμπέλι μας. Σπιτικό, με προϊόντα από το αγρόκτημά μας, κατόπιν ενημέρωσης.", imageAlt: "Σπιτικό πρωινό σε ξύλινο τραπέζι στην αυλή του Voulamandis House" },
      { time: "Λίγο αργότερα", title: "Δροσερή σκιά δίπλα στο περιβόλι μας", text: "Πυκνή κληματαριά, παλιά πέτρα και πράσινο όπου κι αν κοιτάξετε.", imageAlt: "Σκιερός κήπος με τραπέζια κάτω από δέντρα και κληματαριές στο Voulamandis House στη Χίο" },
      { time: "Μεσημέρι", title: "Βουτιές σε πεντακάθαρα νερά", text: "Η πιο κοντινή παραλία είναι μόλις 1,5 χλμ. από εμάς. Στη φωτογραφία, η πανέμορφη παραλία των Γλάρων.", imageAlt: "Η παραλία των Γλάρων στη Χίο, με αμμουδιά και πράσινα νερά" },
      { time: "Απόγευμα", title: "Η απόλυτη ηρεμία και γαλήνη του Κάμπου", text: "Χαλάρωση με ένα ποτήρι κρασί.", imageAlt: "Μπαλκόνι με ανθισμένες βουκαμβίλιες και θέα στον Κάμπο" },
      { time: "Βράδυ", title: "Βαθύς, γλυκός ύπνος", text: "Πέτρινοι τοίχοι, ζεστό φως και μια νύχτα για να ξυπνήσετε ξεκούραστοι.", imageAlt: "Δωμάτιο με πέτρινο τοίχο και ζεστό φωτισμό στο Voulamandis House" },
    ],
  },
  fr: {
    kicker: "Du matin au soir",
    title: "Imaginez une journée à Voulamandis House",
    subtitle: "Cours en pierre, agrumes et coins paisibles à Kampos, Chios.",
    play: "Lecture",
    pause: "Pause",
    moments: [
      { time: "Matin", title: "Un merveilleux petit-déjeuner dans notre cour", text: "Sous notre immense vigne. Fait maison, avec des produits de notre ferme, sur demande.", imageAlt: "Petit-déjeuner maison sur une table en bois dans la cour de Voulamandis House" },
      { time: "Un peu plus tard", title: "Une ombre fraîche près de notre verger", text: "Une treille généreuse, de la vieille pierre et de la verdure partout où vous regardez.", imageAlt: "Espace repas ombragé sous les arbres et les vignes dans le jardin du Voulamandis House à Chios" },
      { time: "Midi", title: "Plongez dans une eau cristalline", text: "La plage la plus proche est à seulement 1,5 km. Sur la photo, la superbe plage de Glaroi.", imageAlt: "La plage de Glaroi à Chios, sable et eau verte transparente" },
      { time: "Après-midi", title: "Le calme absolu et la sérénité de Kambos", text: "Un moment de détente avec un verre de vin.", imageAlt: "Balcon avec bougainvilliers en fleurs et vue sur Kambos" },
      { time: "Nuit", title: "Un sommeil doux et profond", text: "Des murs en pierre, une lumière chaude et une nuit pour vous réveiller reposés.", imageAlt: "Chambre avec mur en pierre et lumière chaude à Voulamandis House" },
    ],
  },
  de: {
    kicker: "Vom Morgen bis zur Nacht",
    title: "Stellen Sie sich einen Tag im Voulamandis House vor",
    subtitle: "Steinhöfe, Zitrusbäume und ruhige Ecken in Kampos auf Chios.",
    play: "Abspielen",
    pause: "Pause",
    moments: [
      { time: "Morgen", title: "Ein herrliches Frühstück in unserem Hof", text: "Unter unserem riesigen Weinstock. Hausgemacht, mit Produkten von unserem Hof, auf Anfrage.", imageAlt: "Hausgemachtes Frühstück auf einem Holztisch im Hof des Voulamandis House" },
      { time: "Etwas später", title: "Kühler Schatten an unserem Obstgarten", text: "Dichtes Weinlaub, alter Stein und Grün, wohin Sie auch schauen.", imageAlt: "Schattiger Garten mit Tischen unter Bäumen und Weinreben im Voulamandis House auf Chios" },
      { time: "Mittag", title: "Eintauchen in kristallklares Wasser", text: "Der nächste Strand ist nur 1,5 km entfernt. Im Bild: der wunderschöne Strand Glaroi.", imageAlt: "Der Strand Glaroi auf Chios mit Sand und klarem grünem Wasser" },
      { time: "Nachmittag", title: "Die vollkommene Ruhe und Stille von Kambos", text: "Entspannung bei einem Glas Wein.", imageAlt: "Balkon mit blühenden Bougainvilleen und Blick über Kambos" },
      { time: "Nacht", title: "Tiefer, süßer Schlaf", text: "Steinwände, warmes Licht und eine Nacht, nach der Sie erholt aufwachen.", imageAlt: "Zimmer mit Steinwand und warmem Licht im Voulamandis House" },
    ],
  },
  it: {
    kicker: "Dal mattino alla notte",
    title: "Immaginate una giornata a Voulamandis House",
    subtitle: "Cortili in pietra, agrumi e angoli tranquilli nel Kampos di Chios.",
    play: "Riproduci",
    pause: "Pausa",
    moments: [
      { time: "Mattina", title: "Una splendida colazione nel nostro cortile", text: "Sotto la nostra enorme vite. Fatta in casa, con prodotti della nostra fattoria, su richiesta.", imageAlt: "Colazione fatta in casa su un tavolo di legno nel cortile di Voulamandis House" },
      { time: "Un po’ più tardi", title: "Ombra fresca accanto al nostro frutteto", text: "Un fitto pergolato di vite, pietra antica e verde ovunque si guardi.", imageAlt: "Giardino ombreggiato con tavoli sotto alberi e viti al Voulamandis House di Chios" },
      { time: "Mezzogiorno", title: "Un tuffo in acque cristalline", text: "La spiaggia più vicina è a soli 1,5 km. Nella foto, la splendida spiaggia di Glaroi.", imageAlt: "La spiaggia di Glaroi a Chios, con sabbia e acqua verde limpida" },
      { time: "Pomeriggio", title: "La calma assoluta e la serenità di Kambos", text: "Relax con un bicchiere di vino.", imageAlt: "Balcone con buganvillee in fiore e vista su Kambos" },
      { time: "Notte", title: "Un sonno dolce e profondo", text: "Muri in pietra, luce calda e una notte per svegliarvi riposati.", imageAlt: "Camera con parete in pietra e luce calda a Voulamandis House" },
    ],
  },
  es: {
    kicker: "De la mañana a la noche",
    title: "Imagina un día en Voulamandis House",
    subtitle: "Patios de piedra, cítricos y rincones tranquilos en Kampos, Quíos.",
    play: "Reproducir",
    pause: "Pausa",
    moments: [
      { time: "Mañana", title: "Un desayuno maravilloso en nuestro patio", text: "Bajo nuestra enorme parra. Casero, con productos de nuestra granja, disponible bajo petición.", imageAlt: "Desayuno casero en una mesa de madera en el patio de Voulamandis House" },
      { time: "Un poco más tarde", title: "Sombra fresca junto a nuestro huerto", text: "Una parra frondosa, piedra antigua y verde allá donde mires.", imageAlt: "Jardín sombreado con mesas bajo árboles y parras en Voulamandis House, Quíos" },
      { time: "Mediodía", title: "Un chapuzón en aguas cristalinas", text: "La playa más cercana está a solo 1,5 km. En la foto, la preciosa playa de Glaroi.", imageAlt: "La playa de Glaroi en Quíos, con arena y agua verde transparente" },
      { time: "Tarde", title: "La calma absoluta y la serenidad de Kambos", text: "Un momento de relax con una copa de vino.", imageAlt: "Balcón con buganvillas en flor y vistas a Kambos" },
      { time: "Noche", title: "Un sueño dulce y profundo", text: "Paredes de piedra, luz cálida y una noche para despertar con energía.", imageAlt: "Habitación con pared de piedra y luz cálida en Voulamandis House" },
    ],
  },
  tr: {
    kicker: "Sabahtan geceye",
    title: "Voulamandis House’ta bir gün hayal edin",
    subtitle: "Sakız Adası Kampos'ta taş avlular, narenciye ağaçları ve huzurlu köşeler.",
    play: "Oynat",
    pause: "Duraklat",
    moments: [
      { time: "Sabah", title: "Avlumuzda harika bir kahvaltı", text: "Kocaman asmamızın altında. Ev yapımı, çiftliğimizin ürünleriyle, istek üzerine.", imageAlt: "Voulamandis House avlusunda ahşap masada ev yapımı kahvaltı" },
      { time: "Biraz sonra", title: "Meyve bahçemizin yanında serin gölge", text: "Gür bir asma, eski taşlar ve baktığınız her yerde yeşillik.", imageAlt: "Sakız Adası Voulamandis House'ta ağaçlar ve asmalar altında gölgeli bahçe yemek alanı" },
      { time: "Öğle", title: "Berrak sulara dalın", text: "En yakın plaj bizden sadece 1,5 km uzakta. Fotoğrafta muhteşem Glaroi plajı.", imageAlt: "Sakız Adası’nda kumlu ve berrak yeşil sulu Glaroi plajı" },
      { time: "Öğleden sonra", title: "Kambos’un mutlak dinginliği ve huzuru", text: "Bir kadeh şarapla rahatlayın.", imageAlt: "Çiçek açmış begonvilli, Kambos manzaralı balkon" },
      { time: "Gece", title: "Derin, tatlı bir uyku", text: "Taş duvarlar, sıcak ışık ve dinlenmiş uyanacağınız bir gece.", imageAlt: "Voulamandis House’ta taş duvarlı, sıcak ışıklı oda" },
    ],
  },
  pl: {
    kicker: "Od rana do nocy",
    title: "Wyobraź sobie dzień w Voulamandis House",
    subtitle: "Kamienne dziedzińce, drzewa cytrusowe i spokojne zakątki w Kambos na Chios.",
    play: "Odtwórz",
    pause: "Pauza",
    moments: [
      { time: "Rano", title: "Wspaniałe śniadanie na naszym dziedzińcu", text: "Pod naszą ogromną winoroślą. Domowe, z produktów z naszego gospodarstwa, na życzenie.", imageAlt: "Domowe śniadanie na drewnianym stole na dziedzińcu Voulamandis House" },
      { time: "Trochę później", title: "Chłodny cień obok naszego sadu", text: "Gęsta winorośl, stary kamień i zieleń, gdziekolwiek spojrzysz.", imageAlt: "Zacieniona jadalnia w ogrodzie pod drzewami i winoroślą w Voulamandis House na Chios" },
      { time: "Południe", title: "Zanurz się w krystalicznej wodzie", text: "Najbliższa plaża jest zaledwie 1,5 km od nas. Na zdjęciu przepiękna plaża Glaroi.", imageAlt: "Plaża Glaroi na Chios z piaskiem i przejrzystą zieloną wodą" },
      { time: "Popołudnie", title: "Absolutny spokój i cisza Kambos", text: "Relaks przy kieliszku wina.", imageAlt: "Balkon z kwitnącą bugenwillą i widokiem na Kambos" },
      { time: "Noc", title: "Głęboki, słodki sen", text: "Kamienne ściany, ciepłe światło i noc, która daje prawdziwy odpoczynek.", imageAlt: "Pokój z kamienną ścianą i ciepłym światłem w Voulamandis House" },
    ],
  },
};
