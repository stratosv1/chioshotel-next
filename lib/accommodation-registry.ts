import type { LanguageCode } from "@/lib/languages";

// Greek Tourism Enterprise Registry numbers (ΜΗ.Τ.Ε.), copied exactly from the
// operating licences. Law 4276/2014, art. 7 par. 22 requires them to be clearly
// visible on the website. The "Κ" characters are Greek.
export const accommodationRegistryNumbers = {
  rooms: "0312Κ112Κ296500",
  furnishedResidences: "0312Κ91000228301",
} as const;

export const accommodationRegistryLabels: Record<LanguageCode | "pl", { rooms: string; furnishedResidences: string }> = {
  en: { rooms: "Rooms to let", furnishedResidences: "Furnished tourist residences" },
  el: { rooms: "Ενοικιαζόμενα δωμάτια", furnishedResidences: "Τουριστικές επιπλωμένες κατοικίες" },
  fr: { rooms: "Chambres à louer", furnishedResidences: "Résidences touristiques meublées" },
  de: { rooms: "Gästezimmer", furnishedResidences: "Möblierte Ferienwohnungen" },
  it: { rooms: "Camere in affitto", furnishedResidences: "Residenze turistiche arredate" },
  es: { rooms: "Habitaciones de alquiler", furnishedResidences: "Residencias turísticas amuebladas" },
  tr: { rooms: "Kiralık odalar", furnishedResidences: "Mobilyalı turistik konutlar" },
  pl: { rooms: "Pokoje do wynajęcia", furnishedResidences: "Umeblowane mieszkania turystyczne" },
};
