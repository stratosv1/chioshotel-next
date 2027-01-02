import { notFound } from "next/navigation";
import { isLegalLanguage, LegalPolicyPage, legalMetadata } from "@/components/legal/LegalPolicyPage";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return isLegalLanguage(locale) ? legalMetadata(locale, "cookies") : {};
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLegalLanguage(locale)) notFound();
  return <LegalPolicyPage language={locale} kind="cookies" />;
}
