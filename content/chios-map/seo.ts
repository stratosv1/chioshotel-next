import "server-only";
import data from "@/public/chios-map/places.json";

// Intent: a tool, "plan your day trip". Target queries: "chios map", "map of chios".
// "chios beaches", "chios villages" and "what to see" belong to their own guide pages.
export const chiosMapSeo = {
  title: "Chios Map {{seasonYear}}: Plan Your Day Trip with Local Tips",
  description:
    "Plan your day trip in Chios with tips from locals: the best beaches, villages and tavernas on one map, in the best driving order, with today's sea. Free.",
  image: "/images/chios-map/karfas.webp",
  /** Replaces the <h1> of the generated markup, so regenerating the map keeps it. */
  headingHtml: "<h1>Chios map: <span>plan your day trip</span></h1>",
  /** Replaces the intro paragraph right after the <h1>. */
  introHtml:
    "<p>We live here, and these are the places we send our own guests to: the best beaches, villages, tavernas and sights of Chios, with our own local tips. Tap the ones you like and we put them in the best driving order, starting from our gate in Kampos.</p>",
} as const;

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

const ownSite = "https://chioshotel.gr";

function listOf(kind: string): ChiosMapListItem[] {
  return (data.beaches as MapPlace[])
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

export const chiosMapLists = [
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

export const chiosMapFaq = [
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
