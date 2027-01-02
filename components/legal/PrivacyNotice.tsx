import { formNotice, legalPath, type LegalUiLanguage } from "@/content/legal-ui";

/** One line under a form that asks for personal details. */
export function PrivacyNotice({ language, withTerms = false, className = "" }: { language: LegalUiLanguage; withTerms?: boolean; className?: string }) {
  const t = formNotice[language] ?? formNotice.en;
  const link = "font-semibold underline underline-offset-2";

  return (
    <p className={`text-[13px] leading-5 text-stone-600 ${className}`}>
      {t.text}{" "}
      <a className={link} href={legalPath("privacy", language)} target="_blank">{t.privacy}</a>
      {withTerms ? <>{" · "}<a className={link} href={legalPath("terms", language)} target="_blank">{t.terms}</a></> : null}
    </p>
  );
}
