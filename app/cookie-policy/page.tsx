import { LegalPolicyPage, legalMetadata } from "@/components/legal/LegalPolicyPage";

export const metadata = legalMetadata("en", "cookies");

export default function Page() {
  return <LegalPolicyPage language="en" kind="cookies" />;
}
