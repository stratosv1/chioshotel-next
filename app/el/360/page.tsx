import type { Metadata } from "next";
import { RoomTourFeature } from "@/components/rooms/RoomTourFeature";

// Working page for the 360° tours: not linked from the site, not in the sitemap, not indexed.
export const metadata: Metadata = {
  title: { absolute: "Εικονική περιήγηση 360° | Voulamandis House" },
  description: "Δείτε τα δωμάτια του Voulamandis House στη Χίο σε 360°.",
  robots: {
    index: false,
    follow: false,
    noimageindex: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
};

const tours = [
  { roomId: "room-1", detailsHref: "/el/domatia-xios/diklina-triklina-domatia/" },
  { roomId: "room-2", detailsHref: "/el/domatia-xios/oikonomiko-diklino-domatio/" },
  { roomId: "room-3", detailsHref: "/el/domatia-xios/diklina-triklina-domatia/" },
  { roomId: "room-4", detailsHref: "/el/domatia-xios/diklina-triklina-domatia/" },
  { roomId: "room-5", detailsHref: "/el/domatia-xios/isogeia-domatia/" },
  { roomId: "room-6", detailsHref: "/el/domatia-xios/oikonomiko-diklino-domatio/" },
];

export default function RoomTours360Page() {
  return (
    <main className="pb-10 pt-8 md:pt-12">
      <header className="mx-auto max-w-3xl px-4 text-center">
        <h1 className="text-balance text-[2.1rem] font-extrabold leading-tight tracking-[-0.02em] text-stone-900 md:text-[3rem]">Τα δωμάτιά μας σε 360°</h1>
        <p className="mt-4 text-base leading-7 text-stone-600 md:text-lg">Ανοίξτε ένα δωμάτιο και γυρίστε την εικόνα με το ποντίκι ή το δάχτυλο, σαν να είστε μέσα.</p>
      </header>
      {tours.map((tour) => (
        <RoomTourFeature key={tour.roomId} roomId={tour.roomId} language="el" detailsHref={tour.detailsHref} />
      ))}
    </main>
  );
}
