/**
 * Small square photos (192x192) for the sea-conditions list, in public/images/beaches/thumbs.
 * Beaches not listed here have no photo large enough yet and get a neutral tile instead.
 */
const beachThumbIds = new Set<string>([
  "agia-dynami",
  "agia-fotia",
  "agia-markella",
  "avlonia",
  "daskalopetra",
  "elinta",
  "glaroi",
  "karfas",
  "kato-fana",
  "komi",
  "lefkathia",
  "limnos-volissos",
  "lithi",
  "managros",
  "mavra-volia",
  "nagos",
  "salagona",
  "tigani",
  "trachili-west",
  "vroulidia",
]);

export function beachThumb(id: string): string | null {
  return beachThumbIds.has(id) ? `/images/beaches/thumbs/${id}.webp` : null;
}
