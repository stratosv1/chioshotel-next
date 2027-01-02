import type { Metadata } from "next";
import { CookieSettingsButton } from "@/components/legal/CookieSettingsButton";
import { legalPages, legalShared } from "@/content/legal-pages";
import { legalPath, type LegalPageKind } from "@/content/legal-ui";
import { legalEntity } from "@/lib/legal-entity";
import { languages, type LanguageCode } from "@/lib/languages";
import { absoluteUrl } from "@/lib/seo";

const text = "mt-3 text-[17px] leading-7 text-[#574b3f]";
const heading = "text-2xl font-bold text-[#2f261f]";

export const isLegalLanguage = (value: string): value is LanguageCode => languages.some((language) => language.code === value);

export function legalMetadata(language: LanguageCode, kind: LegalPageKind): Metadata {
  const copy = legalPages[language][kind];
  return {
    title: copy.title,
    description: copy.description,
    alternates: { canonical: absoluteUrl(legalPath(kind, language)) },
    robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
  };
}

export function LegalPolicyPage({ language, kind }: { language: LanguageCode; kind: LegalPageKind }) {
  const copy = legalPages[language][kind];
  const shared = legalShared[language];
  const cookieRows = copy.sections.flatMap((section) => section.rows ?? []);
  const script = language === "el" ? "el" : "latin";
  const identity = [
    [shared.labels.name, `Voulamandis House, ${legalEntity.name[script]}`],
    [shared.labels.address, legalEntity.address[script]],
    [shared.labels.phone, legalEntity.phone.replace(/^\+30(\d{5})(\d+)$/, "+30 $1 $2")],
    [shared.labels.email, legalEntity.email],
    [shared.labels.vat, legalEntity.vatNumber],
    [shared.labels.gemi, legalEntity.gemiNumber],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <main className="mx-auto max-w-3xl px-5 pb-16 pt-10 text-[#2f261f] md:pt-14">
      <h1 className="text-balance text-3xl font-bold tracking-[-0.02em] md:text-4xl">{copy.title}</h1>
      <p className="mt-3 text-sm text-[#6f6257]">{shared.updated}</p>

      <section className="mt-10">
        <h2 className={heading}>{shared.business}</h2>
        <dl className="mt-3 text-[17px] leading-7 text-[#574b3f]">
          {identity.map(([label, value]) => (
            <div key={label} className="border-b border-[#eadfce] py-2 sm:flex sm:gap-4">
              <dt className="font-semibold text-[#2f261f] sm:w-56 sm:shrink-0">{label}</dt>
              <dd className="[overflow-wrap:anywhere]">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {copy.sections.map((section) => (
        <section key={section.title} className="mt-10">
          <h2 className={heading}>{section.title}</h2>
          {section.text.map((paragraph) => <p key={paragraph} className={text}>{paragraph}</p>)}
        </section>
      ))}

      {cookieRows.length ? (
        <details className="mt-10 rounded-2xl border border-[#eadfce] px-5">
          <summary className="min-h-12 cursor-pointer py-3 text-[17px] font-semibold text-[#2f261f]">{shared.list}</summary>
          <dl>
            {cookieRows.map(([name, purpose, duration]) => (
              <div key={name} className="border-t border-[#eadfce] py-3 text-[15px] leading-6 text-[#574b3f]">
                <dt className="font-mono text-[14px] text-[#2f261f] [overflow-wrap:anywhere]"><span className="sr-only">{shared.columns[0]}: </span>{name}</dt>
                <dd>{purpose}</dd>
                <dd>{shared.columns[2]}: {duration}</dd>
              </div>
            ))}
          </dl>
        </details>
      ) : null}

      {kind === "cookies" ? (
        <CookieSettingsButton label={shared.settings} className="mt-10 min-h-12 rounded-full bg-amber-800 px-6 text-[15px] font-bold text-white hover:bg-amber-900" />
      ) : null}
    </main>
  );
}
