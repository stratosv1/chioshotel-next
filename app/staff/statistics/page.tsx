import { redirect } from "next/navigation";

// The statistics now live inside the dashboard, behind the PIN (owner, 2026-12-29).
export default function StaffStatisticsPage() {
  redirect("/staff/#statistika");
}
