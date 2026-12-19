import "server-only";
import { chiosMapPaths, type ChiosMapLocale } from "@/content/chios-map/launch";
import de from "@/content/chios-map/i18n/de.json";
import es from "@/content/chios-map/i18n/es.json";
import fr from "@/content/chios-map/i18n/fr.json";
import it from "@/content/chios-map/i18n/it.json";
import tr from "@/content/chios-map/i18n/tr.json";
import elText from "@/content/chios-map/places-el.json";
import data from "@/public/chios-map/places.json";

// Intent: a tool, "plan your day trip". Target queries: "chios map", "map of chios".
// "chios beaches", "chios villages" and "what to see" belong to their own guide pages.
const seoEn = {
  title: "Chios Map {{seasonYear}}: Plan Your Day Trip with Local Tips",
  description:
    "Plan your day trip in Chios with tips from locals: the best beaches, villages and tavernas on one map, in the best driving order, with today's sea. Free.",
  image: "/images/chios-map/karfas.webp",
  /** Replaces the <h1> of the generated markup, so regenerating the map keeps it. */
  headingHtml: "<h1>Chios map: <span>plan your day trip</span></h1>",
  /** Replaces the intro paragraph right after the <h1>. */
  introHtml:
    "<p>We live here, and these are the places we send our own guests to: the best beaches, villages, tavernas and sights of Chios, with our own local tips. Tap the ones you like and we put them in the best driving order, starting from our gate in Kampos.</p>",
};

type MapPlace = {
  id: string;
  kind: string;
  name: string;
  region?: string;
  blurb?: string;
  tip?: string;
  url?: string;
  min: number;
  km: number;
};

export type ChiosMapListItem = {
  id: string;
  name: string;
  text: string;
  tip?: string;
  region: string;
  min: number;
  km: number;
  /** Path of our own guide page; undefined when we have none. */
  href?: string;
};

export type ChiosMapLink = { label: string; href: string };
export type ChiosMapList = {
  id: string;
  title: string;
  intro: string;
  hub: ChiosMapLink;
  related: ChiosMapLink[];
  items: ChiosMapListItem[];
};

const ownSite = "https://chioshotel.gr";

const translated = { de, es, fr, it, tr };
type TranslatedLocale = keyof typeof translated;

const placeTexts: Partial<Record<ChiosMapLocale, Record<string, Partial<MapPlace>>>> = {
  el: elText.places as Record<string, Partial<MapPlace>>,
  ...Object.fromEntries(Object.entries(translated).map(([locale, text]) => [locale, text.places])),
};

function listOf(kind: string, locale: ChiosMapLocale = "en"): ChiosMapListItem[] {
  return (data.beaches as MapPlace[])
    .map((place) => ({ ...place, ...placeTexts[locale]?.[place.id] }))
    .filter((place) => place.kind === kind)
    .map((place) => ({
      id: place.id,
      name: place.name,
      text: place.blurb ?? "",
      tip: place.tip,
      region: place.region ?? "",
      min: place.min,
      km: place.km,
      href: place.url?.startsWith(`${ownSite}/`) ? place.url.slice(ownSite.length) : undefined,
    }))
    .sort((a, b) => a.min - b.min);
}

const listsEn: ChiosMapList[] = [
  {
    id: "map-beaches",
    title: "Beaches on the Chios map",
    intro:
      "Sandy beaches such as Karfas are on the east side, close to Kampos. The south has black pebbles and small turquoise coves, and the west coast is wilder and faces the sunset.",
    hub: { label: "All Chios beaches", href: "/chios/chios-beaches/" },
    related: [
      { label: "Beaches near Voulamandis House", href: "/beaches-near-voulamandis-house/" },
      { label: "Sandy beaches", href: "/chios-sandy-beaches/" },
      { label: "Family beaches", href: "/chios-family-beaches/" },
      { label: "Organized beaches with sunbeds", href: "/chios-organized-beaches/" },
      { label: "Quiet beaches", href: "/chios-quiet-beaches/" },
      { label: "Sheltered beaches for windy days", href: "/chios-sheltered-beaches/" },
    ],
    items: listOf("beach"),
  },
  {
    id: "map-villages",
    title: "Chios villages map: where each village is",
    intro:
      "The medieval mastic villages sit close together in the south, so you can see two or three in one day. Anavatos and Avgonyma are in the centre, Volissos in the north west.",
    hub: { label: "All Chios villages", href: "/chios/chios-villages/" },
    related: [
      { label: "Mastic villages", href: "/chios-mastic-villages/" },
      { label: "Medieval villages", href: "/chios-medieval-villages/" },
      { label: "Seaside villages", href: "/chios-seaside-villages/" },
    ],
    items: listOf("village"),
  },
  {
    id: "map-sights",
    title: "Sights and monasteries on the map",
    intro: "Castles, caves, monasteries and ancient sites, from five minutes away to the far north west.",
    hub: { label: "Things to do in Chios", href: "/chios-activities/" },
    related: [
      { label: "Hiking in Chios", href: "/chios-hiking/" },
      { label: "Thermal baths", href: "/chios-thermal-baths/" },
      { label: "The Easter rocket war", href: "/rocket-war-chios/" },
      { label: "Local food and tastes", href: "/taste-lover-chios/" },
    ],
    items: listOf("sight"),
  },
  {
    id: "map-museums",
    title: "Chios museums on the map",
    intro: "Four of the six museums are a short walk apart in Chios Town.",
    hub: { label: "All Chios museums", href: "/chios/chios-museums/" },
    related: [
      { label: "Kampos and its citrus estates", href: "/chios/kampos-chios/" },
      { label: "Chios island guide", href: "/chios-island/" },
    ],
    items: listOf("museum"),
  },
];

const faqEn = [
  {
    question: "Where is Chios on the map?",
    answer:
      "Chios is a Greek island in the north east Aegean, opposite the Turkish coast near Çeşme. Chios Town, with the port, is in the middle of the east coast, and Kampos is just south of it.",
  },
  {
    question: "Which beaches on the map are closest to Kampos?",
    answer:
      "Karfas is about 7 minutes by car from Voulamandis House and Agia Fotia about 12 minutes. Komi takes about 31 minutes and Mavra Volia about 34.",
  },
  {
    question: "Can I see the mastic villages and a beach in one day?",
    answer:
      "Yes. Armolia, Pyrgi, Olympoi and Mesta are on the same side of the island, and Mavra Volia beach is close to Pyrgi. Add them to your day on the map and it puts them in a good driving order.",
  },
  {
    question: "How are the drive times on the map measured?",
    answer:
      "They are Google Maps driving times from Voulamandis House in Kampos, without stops. From Chios Town or the port they will be slightly different.",
  },
];

// ── Greek ────────────────────────────────────────────────────────────
// Target queries: "χάρτης Χίου", "τουριστικός χάρτης Χίου", "χάρτης Χίου χωριά".
// "παραλίες Χίου χάρτης" belongs to /el/paralies-xios/, which already ranks for it.
const seoEl: typeof seoEn = {
  title: "Χάρτης Χίου {{seasonYear}}: Η εκδρομή σου με συμβουλές ντόπιων",
  description:
    "Οργάνωσε την εκδρομή σου στη Χίο με συμβουλές από ντόπιους: τα καλύτερα μέρη να δεις, πού να φας και πού να κολυμπήσεις, όλα σε έναν χάρτη.",
  image: "/images/chios-map/karfas.webp",
  headingHtml: "<h1>Χάρτης Χίου: <span>φτιάξε την εκδρομή σου</span></h1>",
  introHtml:
    "<p>Ζούμε εδώ, και αυτά είναι τα μέρη που προτείνουμε στους δικούς μας επισκέπτες: οι καλύτερες παραλίες, τα χωριά, οι ταβέρνες και τα αξιοθέατα της Χίου, με τις δικές μας συμβουλές. Διάλεξε όσα σου αρέσουν και τα βάζουμε στην καλύτερη σειρά, με αφετηρία την πόρτα μας στον Κάμπο.</p>",
};

const listsEl: ChiosMapList[] = [
  {
    id: "map-villages",
    title: "Χάρτης Χίου με τα χωριά: πού είναι το καθένα",
    intro:
      "Τα μεσαιωνικά μαστιχοχώρια είναι κοντά μεταξύ τους στον νότο, οπότε βλέπεις δύο ή τρία σε μία μέρα. Ο Ανάβατος και τα Αυγώνυμα είναι στο κέντρο, η Βολισσός βορειοδυτικά.",
    hub: { label: "Όλα τα χωριά της Χίου", href: "/el/xoria-xios/" },
    related: [
      { label: "Μαστιχοχώρια", href: "/el/mastichochoria-xios/" },
      { label: "Μεσαιωνικά χωριά", href: "/el/mesaionika-xoria-xios/" },
      { label: "Παραθαλάσσια χωριά", href: "/el/parathalassia-xoria-xios/" },
    ],
    items: listOf("village", "el"),
  },
  {
    id: "map-sights",
    title: "Αξιοθέατα και μοναστήρια στον χάρτη",
    intro: "Κάστρα, σπήλαια, μοναστήρια και αρχαίοι χώροι, από πέντε λεπτά δρόμο μέχρι το βορειοδυτικό άκρο του νησιού.",
    hub: { label: "Δραστηριότητες στη Χίο", href: "/el/drastiriotites-sti-xio/" },
    related: [
      { label: "Πεζοπορία στη Χίο", href: "/el/pezoporia-sti-xio/" },
      { label: "Ιαματικά λουτρά", href: "/el/iamatika-loutra-xiou/" },
      { label: "Ρουκετοπόλεμος", href: "/el/rouketopolemos-xios/" },
      { label: "Γεύσεις της Χίου", href: "/el/geuseis-tis-xiou/" },
    ],
    items: listOf("sight", "el"),
  },
  {
    id: "map-beaches",
    title: "Πού είναι οι παραλίες μας στον χάρτη",
    intro:
      "Οι αμμουδιές, όπως ο Καρφάς, είναι ανατολικά, κοντά στον Κάμπο. Ο νότος έχει μαύρα βότσαλα και μικρούς τιρκουάζ όρμους, ενώ η δυτική ακτή είναι πιο άγρια και βλέπει το ηλιοβασίλεμα.",
    hub: { label: "Παραλίες Χίου: ο πλήρης οδηγός με χάρτη", href: "/el/paralies-xios/" },
    related: [
      { label: "Κοντινές στο Voulamandis House", href: "/el/kontines-paralies-voulamandis-house/" },
      { label: "Παραλίες με άμμο", href: "/el/paralies-me-ammo-xios/" },
      { label: "Παραλίες για παιδιά", href: "/el/paralies-xios-gia-paidia/" },
      { label: "Οργανωμένες παραλίες", href: "/el/organomenes-paralies-xios/" },
      { label: "Ήσυχες παραλίες", href: "/el/isixes-paralies-xios/" },
      { label: "Απάνεμες παραλίες", href: "/el/apanemes-paralies-xios/" },
    ],
    items: listOf("beach", "el"),
  },
  {
    id: "map-museums",
    title: "Μουσεία της Χίου στον χάρτη",
    intro: "Τα τέσσερα από τα έξι μουσεία είναι κοντά μεταξύ τους με τα πόδια, στη Χώρα.",
    hub: { label: "Όλα τα μουσεία της Χίου", href: "/el/mouseia-xios/" },
    related: [
      { label: "Ο Κάμπος και τα περιβόλια του", href: "/el/chios/kampos-chios/" },
      { label: "Τι να δω στη Χίο", href: "/el/ti-na-do-sti-xio/" },
    ],
    items: listOf("museum", "el"),
  },
];

const faqEl: typeof faqEn = [
  {
    question: "Πού βρίσκεται η Χίος στον χάρτη;",
    answer:
      "Η Χίος είναι στο βορειοανατολικό Αιγαίο, απέναντι από τον Τσεσμέ. Η Χώρα, με το λιμάνι, είναι στη μέση της ανατολικής ακτής και ο Κάμπος αμέσως νότια.",
  },
  {
    question: "Ποια χωριά της Χίου βλέπω σε μία μέρα;",
    answer:
      "Στον νότο συνδυάζονται εύκολα τα Αρμόλια, το Πυργί, οι Ολύμποι και τα Μεστά. Στην κεντρική Χίο ταιριάζουν η Νέα Μονή, ο Ανάβατος και τα Αυγώνυμα. Βάλε όσα θέλεις στη μέρα σου και ο χάρτης τα βάζει σε σειρά.",
  },
  {
    question: "Πόσο μακριά είναι τα Μεστά και το Πυργί από τον Κάμπο;",
    answer:
      "Με το αυτοκίνητο από το Voulamandis House το Πυργί είναι περίπου 27 λεπτά και τα Μεστά περίπου 39.",
  },
  {
    question: "Πώς υπολογίζονται οι χρόνοι οδήγησης;",
    answer:
      "Είναι χρόνοι από το Google Maps με αφετηρία το Voulamandis House στον Κάμπο, χωρίς στάσεις. Από τη Χώρα ή το λιμάνι θα διαφέρουν λίγο.",
  },
];

/** Page content of the languages kept in content/chios-map/i18n/<lang>.json. */
function contentFrom(locale: TranslatedLocale) {
  const { page } = translated[locale];

  return {
    path: chiosMapPaths[locale],
    seo: { ...page.seo, image: seoEn.image },
    lists: page.lists.map(({ kind, ...list }) => ({ ...list, items: listOf(kind, locale) })),
    faq: page.faq,
    breadcrumbs: page.breadcrumbs,
    imageAlt: page.imageAlt,
    photoAlt: page.photoAlt,
    listName: page.listName,
    ui: {
      ...page.ui,
      distance: (min: number, km: number) =>
        page.ui.distance.replace("{min}", String(min)).replace("{km}", String(km).replace(".", ",")),
    },
  };
}

/** Everything the page and the list under the map need, per language. */
export const chiosMapContent = {
  en: {
    path: chiosMapPaths.en,
    seo: seoEn,
    lists: listsEn,
    faq: faqEn,
    breadcrumbs: [
      { name: "Chios Island", path: "/chios-island/" },
      { name: "Chios map", path: chiosMapPaths.en },
    ],
    imageAlt: "Interactive map of Chios with beaches, villages and sights",
    photoAlt: "Karfas beach, Chios",
    listName: "Places on the Chios map",
    ui: {
      roomsTitle: "Stay where your day on the map starts",
      roomsBefore: "Every drive time here starts from Voulamandis House, our citrus estate in",
      kampos: { label: "Kampos", href: "/chios/kampos-chios/" },
      roomsAfter: ". Karfas beach is 7 minutes away by car and Chios Town about a quarter of an hour.",
      allRooms: { label: "Compare all rooms and apartments", href: "/chios-rooms/" },
      rates: { label: "Check rates and availability", href: "/chios-hotels-rates/" },
      distance: (min: number, km: number) => `${min} min by car, ${km} km`,
      tip: "Local tip:",
      faqTitle: "Chios map: common questions",
    },
  },
  el: {
    path: chiosMapPaths.el,
    seo: seoEl,
    lists: listsEl,
    faq: faqEl,
    breadcrumbs: [
      { name: "Τι να δω στη Χίο", path: "/el/ti-na-do-sti-xio/" },
      { name: "Χάρτης Χίου", path: chiosMapPaths.el },
    ],
    imageAlt: "Διαδραστικός χάρτης της Χίου με παραλίες, χωριά και αξιοθέατα",
    photoAlt: "Παραλία Καρφάς, Χίος",
    listName: "Μέρη στον χάρτη της Χίου",
    ui: {
      roomsTitle: "Μείνε εκεί που ξεκινά η μέρα σου",
      roomsBefore: "Όλες οι διαδρομές εδώ ξεκινούν από το Voulamandis House, το κτήμα μας με τα εσπεριδοειδή στον",
      kampos: { label: "Κάμπο", href: "/el/chios/kampos-chios/" },
      roomsAfter: ". Ο Καρφάς είναι 7 λεπτά με το αυτοκίνητο και η Χώρα περίπου ένα τέταρτο.",
      allRooms: { label: "Σύγκρινε όλα τα δωμάτια και διαμερίσματα", href: "/el/domatia-xios/" },
      rates: { label: "Δες τιμές και διαθεσιμότητα", href: "/el/amesi-kratisi-voulamandis-house/" },
      distance: (min: number, km: number) => `${min} λεπτά με το αυτοκίνητο, ${String(km).replace(".", ",")} χλμ.`,
      tip: "Συμβουλή ντόπιων:",
      faqTitle: "Συχνές ερωτήσεις για τον χάρτη της Χίου",
    },
  },
  fr: contentFrom("fr"),
  de: contentFrom("de"),
  it: contentFrom("it"),
  es: contentFrom("es"),
  tr: contentFrom("tr"),
} satisfies Record<ChiosMapLocale, unknown>;
