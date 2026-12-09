import type { Metadata } from "next";
import { KardamylaSheet } from "@/components/mixalis/pedio/KardamylaSheet";

export const metadata: Metadata = {
  title: { absolute: "Φυλλάδιο Καρδάμυλα · Ηλεκτρικό πεδίο · Physics Workspace" },
  description: "Το φυλλάδιο «1.3 Δυναμικό» (ασκήσεις 1–22) για να το ξαναλύσει ο Μιχάλης, με «Το κατάλαβα / Δεν το κατάλαβα» και λίστα επανάληψης.",
  robots: { index: false, follow: false },
};

export default function KardamylaPage() {
  return <KardamylaSheet />;
}
