import { CookieSettingsButton } from "@/components/legal/CookieSettingsButton";
import { legalLinkLabels, legalPath, type LegalUiLanguage } from "@/content/legal-ui";

/** Row of legal links for the footers. */
export function LegalLinks({ language, dark = false }: { language: LegalUiLanguage; dark?: boolean }) {
  const t = legalLinkLabels[language];
  const item = `inline-flex min-h-11 items-center text-[13px] font-semibold underline underline-offset-4 sm:min-h-8 ${
    dark ? "text-white/75 decoration-white/30 hover:text-white" : "text-stone-700 decoration-amber-800/30 hover:text-stone-950"
  }`;

  return (
    <nav
      aria-label={t.nav}
      className={`relative flex flex-wrap gap-x-5 border-t px-3 py-2 sm:px-5 md:px-6 ${dark ? "border-white/10" : "border-amber-900/10"}`}
    >
      <a className={item} href={legalPath("terms", language)}>{t.terms}</a>
      <a className={item} href={legalPath("privacy", language)}>{t.privacy}</a>
      <a className={item} href={legalPath("cookies", language)}>{t.cookies}</a>
      <CookieSettingsButton label={t.settings} className={item} />
    </nav>
  );
}
