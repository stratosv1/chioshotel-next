// Κεφάλαια της Βιολογίας Α΄ Γυμνασίου στο /sideris/viologia.
// Πρόσθεσε κεφάλαιο εδώ όταν υπάρχει η σελίδα του στο app/sideris/(private)/viologia/<slug>.

export type BiologySection = { id: string; code: string; title: string };
export type BiologyChapter = { number: number; slug: string; title: string; summary: string; sections: BiologySection[] };

export const BIOLOGY_CHAPTERS: BiologyChapter[] = [
  {
    number: 1,
    slug: "kefalaio-1",
    title: "Η οργάνωση της ζωής (1.1 – 1.2)",
    summary:
      "Τα 7 χαρακτηριστικά της ζωής, ζωντανά – νεκρά – άβια, το κύτταρο, ζωικό και φυτικό κύτταρο με τα οργανίδιά τους. Με κουίζ, αντιστοιχίσεις, κενά, σχήμα κυττάρου και διαγώνισμα σε δύο επίπεδα.",
    sections: [
      { id: "plano", code: "📋", title: "Πλάνο" },
      { id: "1", code: "1", title: "Ζωντανό ή όχι;" },
      { id: "2", code: "2", title: "Τα 7 χαρακτηριστικά" },
      { id: "3", code: "3", title: "Το κύτταρο" },
      { id: "4", code: "4", title: "Ζωικό – φυτικό κύτταρο" },
      { id: "vivlio", code: "📗", title: "Ασκήσεις βιβλίου" },
      { id: "exaskisi", code: "✏️", title: "Εξάσκηση" },
      { id: "kartes", code: "🃏", title: "Κάρτες" },
      { id: "test-a", code: "🅰️", title: "Διαγώνισμα Α (μέτριο)" },
      { id: "test-b", code: "🅱️", title: "Διαγώνισμα Β (δύσκολο)" },
    ],
  },
];

export function getBiologyChapter(slug: string) {
  return BIOLOGY_CHAPTERS.find((c) => c.slug === slug) ?? null;
}
