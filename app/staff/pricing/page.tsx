import type { Metadata } from "next";
import PricingApp from "./PricingApp";
import PyrgosShell from "../pyrgos/PyrgosShell";

export const metadata: Metadata = {
  title: "Προτάσεις τιμών | Staff",
  robots: { index: false, follow: false },
};

export default function PricingPage() {
  return (
    <PyrgosShell>
      <PricingApp />
    </PyrgosShell>
  );
}
