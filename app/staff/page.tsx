import type { Metadata } from "next";
import DashboardBoard from "./DashboardBoard";
import PyrgosNav from "./pyrgos/PyrgosNav";

export const metadata: Metadata = {
  title: "Dashboard | Staff Area",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export const dynamic = "force-dynamic";

export default function StaffDashboardPage() {
  return (
    <div className="min-h-screen bg-[#f7f1e7] lg:flex">
      <PyrgosNav />
      <div className="min-w-0 flex-1">
        <DashboardBoard />
      </div>
    </div>
  );
}
