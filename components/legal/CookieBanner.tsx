"use client";

import { useState } from "react";
import { consentCopy, legalPath, type LegalUiLanguage } from "@/content/legal-ui";
import type { ConsentChoice } from "@/lib/consent";

type Props = { language: LegalUiLanguage; current: ConsentChoice | null; onChoose: (choice: ConsentChoice) => void };

// Accept and reject look the same and need one click each (Hellenic DPA guidance, 25/2/2020).
const button =
  "min-h-11 flex-1 rounded-full border border-stone-800 bg-white px-4 text-[14px] font-bold text-stone-900 hover:bg-amber-50 sm:flex-none sm:px-6";
// On phones the banner sits above the sticky booking bar, so the booking button stays in reach.
const aboveBookingBar = "max-md:[body:has([data-mobile-bottom-bar],[data-mobile-sticky-contact])_&]:bottom-[calc(5.75rem+env(safe-area-inset-bottom))]";
const option = "flex items-start gap-3 text-[14px] leading-5 text-stone-700";

export function CookieBanner({ language, current, onChoose }: Props) {
  const t = consentCopy[language];
  const [details, setDetails] = useState(current !== null);
  const [stats, setStats] = useState(current?.stats ?? false);
  const [ads, setAds] = useState(current?.ads ?? false);

  return (
    <section
      aria-label={t.title}
      data-freshness="ignore"
      className={`fixed inset-x-2 bottom-2 z-[3000] mx-auto max-h-[85vh] max-w-3xl overflow-y-auto rounded-3xl border border-amber-900/15 bg-[#fffdfa] p-4 text-left shadow-2xl shadow-stone-900/30 sm:p-5 md:bottom-4 ${aboveBookingBar}`}
    >
      <h2 className="text-[17px] font-bold text-stone-900">{t.title}</h2>
      <p className="mt-1.5 text-[14px] leading-5 text-stone-700">
        {t.text}{" "}
        <a className="font-semibold underline underline-offset-2" href={legalPath("cookies", language)}>{t.more}</a>
      </p>
      {details ? (
        <div className="mt-3 grid gap-2.5">
          <label className={option}>
            <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0" checked disabled />
            <span>{t.necessary}</span>
          </label>
          <label className={option}>
            <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0" checked={stats} onChange={(event) => { setStats(event.target.checked); if (!event.target.checked) setAds(false); }} />
            <span>{t.stats}</span>
          </label>
          <label className={option}>
            <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0" checked={ads} disabled={!stats} onChange={(event) => setAds(event.target.checked)} />
            <span>{t.ads}</span>
          </label>
        </div>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={button} onClick={() => onChoose({ stats: false, ads: false })}>{t.reject}</button>
        <button type="button" className={button} onClick={() => onChoose({ stats: true, ads: true })}>{t.accept}</button>
        {details ? (
          <button type="button" className={button} onClick={() => onChoose({ stats, ads })}>{t.save}</button>
        ) : (
          <button type="button" className="min-h-11 px-3 text-[14px] font-semibold text-stone-700 underline underline-offset-2" onClick={() => setDetails(true)}>{t.choose}</button>
        )}
      </div>
    </section>
  );
}
