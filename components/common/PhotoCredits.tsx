import { photoCredits } from "@/content/photo-credits";

const labels: Record<string, { photos: string; modified: string }> = {
  en: { photos: "Photos", modified: "modified" },
  el: { photos: "Φωτογραφίες", modified: "τροποποιημένη" },
  fr: { photos: "Photos", modified: "modifiée" },
  de: { photos: "Fotos", modified: "bearbeitet" },
  it: { photos: "Foto", modified: "modificata" },
  es: { photos: "Fotos", modified: "modificada" },
  tr: { photos: "Fotoğraflar", modified: "değiştirildi" },
  pl: { photos: "Zdjęcia", modified: "zmodyfikowane" },
};

type PhotoCreditsProps = {
  /** Every image path the page shows; those that need no credit are ignored. */
  images: readonly (string | null | undefined)[];
  /** Page path or language code, for example "/el/..." or "el". */
  path: string;
};

/** Visible credit line for the Creative Commons photos shown on a page. */
export function PhotoCredits({ images, path }: PhotoCreditsProps) {
  const credits = [
    ...new Map(
      images.flatMap((image) => {
        const credit = image ? photoCredits[image] : undefined;
        return credit ? [[credit.sourceUrl, credit] as const] : [];
      }),
    ).values(),
  ];

  if (credits.length === 0) return null;

  const label = labels[path.split("/").filter(Boolean)[0]] ?? labels.en;

  return (
    <p className="mx-auto max-w-7xl px-4 py-5 text-center text-xs leading-6 text-stone-600 md:px-8">
      {label.photos}:{" "}
      {credits.map((credit, index) => (
        <span key={credit.sourceUrl}>
          {index > 0 ? " · " : null}
          <a className="underline" href={credit.sourceUrl} rel="noreferrer" target="_blank">
            {credit.subject}, {credit.author}
          </a>
          , Wikimedia Commons,{" "}
          <a className="underline" href={credit.licenseUrl} rel="license noreferrer" target="_blank">
            {credit.license}
          </a>
          , {label.modified}
        </span>
      ))}
    </p>
  );
}
