import type { Metadata } from "next";
import PayrollApp from "./PayrollApp";
import FinanceGate from "../FinanceGate";
import PyrgosShell from "../pyrgos/PyrgosShell";

export const metadata: Metadata = {
  title: "Μισθοδοσία | Staff Area",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function StaffPayrollPage() {
  return (
    <PyrgosShell>
      <FinanceGate title="Πληροφορίες">
        <PayrollApp />
      </FinanceGate>
    </PyrgosShell>
  );
}
