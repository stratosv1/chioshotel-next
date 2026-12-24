import Image from "next/image";
import { MarkerText } from "@/components/effects/MarkerText";
import { RoomPanoramaButton } from "@/components/rooms/RoomPanoramaButton";
import { roomPanoramas, type PanoramaLanguage } from "@/content/room-panoramas";

type RoomPanoramaFeatureProps = {
  roomId: string;
  language: PanoramaLanguage;
  /** The room's own page, for links from other pages. */
  detailsHref?: string;
};

/** Cover photo that opens a room's 360° tour, with what the tour shows as ordinary text. */
export function RoomPanoramaFeature({ roomId, language, detailsHref }: RoomPanoramaFeatureProps) {
  const panorama = roomPanoramas[roomId];
  if (!panorama) return null;
  const copy = panorama.copy[language];
  const titleId = `${roomId}-360-title`;

  return (
    <section id={`${roomId}-360`} className="scroll-mt-24 px-4 py-8 md:px-8 md:py-11" aria-labelledby={titleId}>
      <div className="mx-auto grid max-w-7xl overflow-hidden rounded-[1.5rem] bg-white shadow-lg shadow-stone-900/5 ring-1 ring-amber-900/10 md:rounded-[2rem] lg:grid-cols-[1.45fr_1fr]">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#e8dccb] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[440px]">
          <Image src={panorama.cover.src} alt={copy.alt} fill sizes="(min-width: 1280px) 760px, (min-width: 1024px) 58vw, 100vw" className="object-cover" />
          <RoomPanoramaButton
            roomId={roomId}
            language={language}
            label={`${copy.open} – ${copy.title}`}
            className="group absolute inset-0 flex h-full w-full cursor-pointer touch-manipulation items-center justify-center bg-black/10 transition hover:bg-black/20 focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-amber-400"
          >
            <span className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-[#2f261f]/85 text-white shadow-[0_0_0_6px_rgba(255,255,255,0.35)] transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none">
              <span className="text-2xl font-extrabold leading-none">360°</span>
              <svg aria-hidden="true" viewBox="0 0 64 24" className="mt-1.5 h-6 w-16 fill-none stroke-current" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 19.5C10 18 4 15 4 11.500C4 7 16.500 3.500 32 3.500S60 7 60 11.500c0 4.500-9.500 7.500-22 8.200" /><path d="M43 14.500l-5.500 5.200 6 4" /></svg>
            </span>
          </RoomPanoramaButton>
        </div>
        <div className="flex flex-col justify-center p-6 md:p-9">
          <p className="text-sm font-semibold text-amber-800">{copy.kicker}</p>
          <h2 id={titleId} className="mt-2 text-balance break-words text-[1.8rem] font-extrabold leading-tight tracking-[-0.02em] text-stone-900 md:text-[2.25rem]"><MarkerText>{copy.title}</MarkerText></h2>
          <p className="mt-4 text-base leading-7 text-stone-600">{copy.text}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <RoomPanoramaButton
              roomId={roomId}
              language={language}
              label={`${copy.open} – ${copy.title}`}
              className="inline-flex min-h-12 touch-manipulation items-center justify-center rounded-full bg-amber-700 px-6 text-sm font-semibold text-white shadow-lg shadow-amber-900/20 transition hover:bg-amber-800 focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400"
            >
              {copy.open}
            </RoomPanoramaButton>
            {detailsHref ? <a href={detailsHref} className="inline-flex min-h-11 items-center text-sm font-semibold text-[#7c2d12] underline decoration-amber-300 underline-offset-4">{copy.details}</a> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
