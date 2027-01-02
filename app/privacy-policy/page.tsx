import { LegalPolicyPage, legalMetadata } from "@/components/legal/LegalPolicyPage";

export const metadata = legalMetadata("en", "privacy");

export default function Page() {
  return <LegalPolicyPage language="en" kind="privacy" />;
}
