import { redirect } from "next/navigation";

// The statistics now live inside «Σήμερα» (owner, 2026-12-13).
export default function StaffStatisticsPage() {
  redirect("/staff/pyrgos/#statistika");
}
