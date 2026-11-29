import type { Metadata } from "next";
import ItLesson from "./ItLesson";

export const metadata: Metadata = {
  title: { absolute: "Πληροφορική · Βασικές έννοιες αλγορίθμων" },
  description: "Διαδραστικό ιδιωτικό μάθημα Πληροφορικής Β΄ Λυκείου.",
  robots: { index: false, follow: false },
};

export default function ItPage() {
  return <ItLesson />;
}
