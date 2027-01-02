import { LegalPolicyPage, legalMetadata } from "@/components/legal/LegalPolicyPage";

export const metadata = legalMetadata("en", "terms");

export default function Page() {
  return <LegalPolicyPage language="en" kind="terms" />;
}
