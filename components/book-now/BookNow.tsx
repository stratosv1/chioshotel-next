"use client";

import Image from "next/image";
import { ArrowLeft, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Lock, Minus, Plus, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { bookNowCopy, type BookNowLocale } from "./book-now-copy";
import { BookNowCalendar } from "./BookNowCalendar";
import { ROOM_CARD_CATALOG } from "@/lib/ai-assistant/room-card-catalog";
import { CITY_TAX_PER_NIGHT, MAX_ONLINE_GUESTS } from "@/lib/direct-booking/limits";
import { ROOM_FINDER_HREFS } from "@/lib/room-finder-cta-routing";

type Quote = {
  roomId: string;
  unitId: string;
  roomNumber: number;
  nights: number;
  originalTotal: number;
  directTotal: number;
  directDiscountPercent: number;
};

type Search = { checkin: string; checkout: string; guests: number };

const INTL: Record<BookNowLocale, string> = { en: "en-GB", el: "el-GR", fr: "fr-FR", de: "de-DE", it: "it-IT", es: "es-ES", tr: "tr-TR" };
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const catalog = new Map(ROOM_CARD_CATALOG.map((room) => [room.roomNumber, room]));
const primary = "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-[#9a3412] px-6 text-base font-bold !text-white transition hover:bg-[#7c2d12] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#9a3412]/30 disabled:opacity-60";

export function BookNow({ locale, today }: { locale: BookNowLocale; today: string }) {
  const t = bookNowCopy[locale];
  const intl = INTL[locale];
  const money = useCallback(
    (value: number) => new Intl.NumberFormat(intl, { style: "currency", currency: "EUR", minimumFractionDigits: Number.isInteger(value) ? 0 : 2 }).format(value),
    [intl],
  );
  const day = (iso: string) => new Intl.DateTimeFormat(intl, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

  const [checkin, setCheckin] = useState("");
  const [checkout, setCheckout] = useState("");
  const [guests, setGuests] = useState(2);
  const [calendarOpen, setCalendarOpen] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<(Search & { rooms: Quote[] }) | null>(null);
  const [selected, setSelected] = useState<Quote | null>(null);
  const [opening, setOpening] = useState(false);
  const resultsRef = useRef<HTMLElement>(null);
  const requestId = useRef(0);

  const search = useCallback(
    async (query: Search, scroll = true) => {
      const id = ++requestId.current;
      setLoading(true);
      setError("");
      setSelected(null);
      try {
        const params = new URLSearchParams({ checkin: query.checkin, checkout: query.checkout, guests: String(query.guests) });
        const response = await fetch(`/api/booking/search-range/?${params}`, { cache: "no-store" });
        const payload = await response.json().catch(() => null);
        if (id !== requestId.current) return;
        if (!response.ok || !payload?.success) throw new Error("search");
        const rooms = [...(payload.rooms?.available ?? [])] as Quote[];
        rooms.sort((a, b) => a.directTotal - b.directTotal || a.roomNumber - b.roomNumber);
        setResult({ ...query, rooms });
        // Coming back from Beds24 (or sharing the link) shows the same rooms again.
        const url = new URL(window.location.href);
        for (const [key, value] of params) url.searchParams.set(key, value);
        window.history.replaceState(null, "", url);
        if (scroll) window.setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      } catch {
        if (id !== requestId.current) return;
        setResult(null);
        setError(t.tryAgain);
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    [t.tryAgain],
  );

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const from = q.get("checkin") ?? "";
    const to = q.get("checkout") ?? "";
    const people = Math.min(5, Math.max(1, Number(q.get("guests")) || 2));
    if (!ISO.test(from) || !ISO.test(to) || from < today || to <= from) return;
    setCheckin(from);
    setCheckout(to);
    setGuests(people);
    setCalendarOpen(false);
    void search({ checkin: from, checkout: to, guests: people }, false);
  }, [search, today]);

  // The browser's back button can bring the page back exactly as it was left: free the button again.
  useEffect(() => {
    const reset = () => setOpening(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  async function continueToCard() {
    if (!selected || !result) return;
    setOpening(true);
    setError("");
    try {
      const params = new URLSearchParams({ room: String(selected.roomNumber), checkin: result.checkin, checkout: result.checkout, guests: String(result.guests), lang: locale });
      const response = await fetch(`/api/booking/checkout/?${params}`, { cache: "no-store" });
      const payload = await response.json().catch(() => null);
      if (payload?.ok && payload.url) {
        window.location.assign(payload.url);
        return;
      }
      setOpening(false);
      if (payload?.code === "TAKEN") {
        await search({ checkin: result.checkin, checkout: result.checkout, guests: result.guests }, false);
        setError(t.taken);
      } else if (payload?.code === "REQUEST_ONLY") {
        window.location.assign(ROOM_FINDER_HREFS[locale]);
      } else setError(t.tryAgain);
    } catch {
      setOpening(false);
      setError(t.tryAgain);
    }
  }

  const ready = Boolean(checkin && checkout);
  const stale = Boolean(result && (result.checkin !== checkin || result.checkout !== checkout || result.guests !== guests));

  return (
    <div className="mx-auto w-[min(1180px,calc(100%-32px))] pb-24 pt-8 md:pt-12">
      <header className="max-w-[720px]">
        <h1 className="text-[clamp(32px,5vw,52px)] font-bold leading-[1.08] tracking-[-0.03em] text-[#2f261f]">{t.title}</h1>
        <p className="mt-3 text-base leading-7 text-[#5f4e41] md:text-lg">{t.intro}</p>
      </header>

      <section className="mt-7 rounded-3xl border border-[#eadfce] bg-white p-4 md:p-6" aria-label={t.dates}>
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto] md:items-stretch">
          <button
            type="button"
            aria-expanded={calendarOpen}
            onClick={() => setCalendarOpen((open) => !open)}
            className="flex min-h-[64px] items-center gap-3 rounded-2xl border border-[#d8cbb9] px-4 text-left transition hover:border-[#9a3412] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9a3412]"
          >
            <CalendarDays size={22} className="shrink-0 text-[#9a3412]" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] text-[#6f6257]">{t.checkin} – {t.checkout}</span>
              <span className="block truncate text-base font-bold text-[#2f261f]">
                {ready ? `${day(checkin)} – ${day(checkout)}` : checkin ? `${day(checkin)} – …` : t.pickDates}
              </span>
            </span>
            <ChevronDown size={18} className={`shrink-0 text-[#6f6257] transition ${calendarOpen ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>

          <div className="flex min-h-[64px] items-center justify-between gap-4 rounded-2xl border border-[#d8cbb9] px-4" role="group" aria-label={t.guests}>
            <span>
              <span className="block text-[13px] text-[#6f6257]">{t.guests} · {t.guestsHint}</span>
              <span className="block text-base font-bold text-[#2f261f]" aria-live="polite">{guests}</span>
            </span>
            <span className="flex gap-2">
              {[-1, 1].map((step) => (
                <button
                  key={step}
                  type="button"
                  aria-label={`${t.guests} ${step > 0 ? "+" : "−"}1`}
                  disabled={step < 0 ? guests <= 1 : guests >= 5}
                  onClick={() => setGuests((n) => n + step)}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#d8cbb9] text-[#7c2d12] transition hover:bg-[#fbeee0] disabled:opacity-30"
                >
                  {step > 0 ? <Plus size={18} aria-hidden="true" /> : <Minus size={18} aria-hidden="true" />}
                </button>
              ))}
            </span>
          </div>

          <button
            type="button"
            disabled={!ready || loading}
            onClick={() => {
              setCalendarOpen(false);
              void search({ checkin, checkout, guests });
            }}
            className={`${primary} min-h-[64px] md:px-8`}
          >
            {loading ? t.searching : t.search}
          </button>
        </div>

        {calendarOpen ? (
          <div className="mt-5 border-t border-[#f0e7da] pt-5">
            {checkin && !checkout ? <p className="mb-4 text-center text-sm font-semibold text-[#9a3412]" aria-live="polite">{t.pickCheckout}</p> : null}
            <BookNowCalendar
              today={today}
              checkin={checkin}
              checkout={checkout}
              intl={intl}
              copy={t}
              onChange={(from, to) => {
                setCheckin(from);
                setCheckout(to);
              }}
            />
          </div>
        ) : null}
      </section>

      {error ? <p role="alert" className="mt-5 rounded-2xl bg-[#fdeceb] px-5 py-4 text-[15px] font-semibold text-[#8f2320]">{error}</p> : null}

      <section ref={resultsRef} className={`scroll-mt-28 transition-opacity ${loading || stale ? "opacity-50" : ""}`} aria-live="polite" aria-busy={loading}>
        {result ? (
          <>
            <div className="mb-5 mt-10 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#2f261f] md:text-3xl">{result.rooms.length ? t.roomsFree(result.rooms.length) : t.noRooms}</h2>
              <p className="text-[15px] text-[#5f4e41]">
                {day(result.checkin)} – {day(result.checkout)}
                {result.rooms[0] ? ` · ${t.nights(result.rooms[0].nights)}` : ""}
              </p>
            </div>
            {result.guests > MAX_ONLINE_GUESTS && result.rooms.length ? <p className="mb-5 rounded-2xl bg-[#fbeee0] px-5 py-4 text-[15px] text-[#5b2a12]">{t.requestNote}</p> : null}
            {result.rooms.length ? (
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {result.rooms.map((quote, index) => (
                  <RoomItem
                    key={quote.roomNumber}
                    quote={quote}
                    locale={locale}
                    money={money}
                    eager={index < 3}
                    requestOnly={result.guests > MAX_ONLINE_GUESTS}
                    disabled={stale || loading}
                    onSelect={() => setSelected(quote)}
                  />
                ))}
              </ul>
            ) : (
              <a href={ROOM_FINDER_HREFS[locale]} className={primary}>{t.noRoomsHelp}</a>
            )}
          </>
        ) : null}
      </section>

      {selected && result ? (
        <Summary locale={locale} quote={selected} search={result} money={money} day={day} opening={opening} error={error} onClose={() => setSelected(null)} onContinue={continueToCard} />
      ) : null}
    </div>
  );
}

function RoomItem({ quote, locale, money, eager, requestOnly, disabled, onSelect }: { quote: Quote; locale: BookNowLocale; money: (value: number) => string; eager: boolean; requestOnly: boolean; disabled: boolean; onSelect: () => void }) {
  const t = bookNowCopy[locale];
  const room = catalog.get(quote.roomNumber);
  const [photo, setPhoto] = useState(0);
  if (!room) return null;
  const copy = room.copy[locale];
  const photos = room.gallery.length ? room.gallery : [room.image];
  const arrow = "absolute top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#2f261f] shadow transition hover:bg-white";

  return (
    <li className="flex flex-col overflow-hidden rounded-3xl border border-[#eadfce] bg-white">
      <div className="relative h-[220px] bg-[#e8dccb]">
        <Image src={photos[photo]} alt={`${copy.name} · ${copy.category}`} fill priority={eager} sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
        {photos.length > 1 ? (
          <>
            <button type="button" className={`${arrow} left-3`} aria-label={t.prevPhoto} onClick={() => setPhoto((n) => (n + photos.length - 1) % photos.length)}><ChevronLeft size={18} aria-hidden="true" /></button>
            <button type="button" className={`${arrow} right-3`} aria-label={t.nextPhoto} onClick={() => setPhoto((n) => (n + 1) % photos.length)}><ChevronRight size={18} aria-hidden="true" /></button>
          </>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl font-bold tracking-[-0.01em] text-[#2f261f]">{copy.name}</h3>
        <p className="mt-0.5 text-[15px] text-[#5f4e41]">{copy.category}</p>
        <p className="mt-3 text-sm font-semibold text-[#4a3b30]">{copy.floor}</p>
        <p className="mt-1 text-sm leading-6 text-[#5f4e41]">{copy.features.join(" · ")}</p>
        <a href={room.detailsUrl[locale]} target="_blank" rel="noopener" className="mt-2 inline-flex min-h-10 w-fit items-center text-sm font-semibold text-[#9a3412] underline underline-offset-4">{t.details}</a>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#f0e7da] pt-4">
          <div>
            <p className="text-[13px] font-semibold text-[#166534]">{t.discount(quote.directDiscountPercent)}</p>
            <p className="text-[#2f261f]">
              <span className="text-2xl font-bold">{money(quote.directTotal)}</span>{" "}
              <s className="text-sm text-[#6f6257]">{money(quote.originalTotal)}</s>
            </p>
            <p className="text-[13px] text-[#6f6257]">{t.nights(quote.nights)} · {money(Math.round(quote.directTotal / quote.nights))} {t.perNight}</p>
          </div>
          {requestOnly ? (
            <a href={ROOM_FINDER_HREFS[locale]} className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-[#fbeee0] px-5 text-[15px] font-bold !text-[#7c2d12] transition hover:bg-[#f7e0c8]">{t.request}</a>
          ) : (
            <button type="button" disabled={disabled} onClick={onSelect} className={`${primary} min-h-12 shrink-0`}>{t.book}</button>
          )}
        </div>
      </div>
    </li>
  );
}

function Summary({ locale, quote, search, money, day, opening, error, onClose, onContinue }: { locale: BookNowLocale; quote: Quote; search: Search; money: (value: number) => string; day: (iso: string) => string; opening: boolean; error: string; onClose: () => void; onContinue: () => void }) {
  const t = bookNowCopy[locale];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const room = catalog.get(quote.roomNumber);
  const tax = CITY_TAX_PER_NIGHT * quote.nights;
  const total = useMemo(() => Math.round((quote.directTotal + tax) * 100) / 100, [quote.directTotal, tax]);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  if (!room) return null;
  const copy = room.copy[locale];
  const row = "flex items-baseline justify-between gap-4 py-1.5 text-[15px]";
  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => event.target === dialogRef.current && dialogRef.current?.close()}
      aria-labelledby="book-now-summary"
      className="m-0 mt-auto max-h-[94dvh] w-full max-w-none overflow-y-auto rounded-t-3xl bg-white p-0 text-[#2f261f] backdrop:bg-black/50 sm:m-auto sm:w-[min(560px,calc(100%-32px))] sm:rounded-3xl"
    >
      <div className="p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <h2 id="book-now-summary" className="text-2xl font-bold tracking-[-0.02em]">{t.yourBooking}</h2>
          <button type="button" onClick={() => dialogRef.current?.close()} aria-label={t.back} className="-mr-2 -mt-1 inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#f7f1e8]"><X size={20} aria-hidden="true" /></button>
        </div>
        <div className="mt-4 flex gap-4">
          <span className="relative h-24 w-28 shrink-0 overflow-hidden rounded-2xl bg-[#e8dccb]"><Image src={room.image} alt="" fill sizes="112px" className="object-cover" /></span>
          <div>
            <p className="text-lg font-bold">{copy.name}</p>
            <p className="text-sm text-[#5f4e41]">{copy.category}</p>
            <p className="mt-1.5 text-sm font-semibold">{day(search.checkin)} – {day(search.checkout)}</p>
            <p className="text-sm text-[#5f4e41]">{t.nights(quote.nights)} · {t.guests}: {search.guests}</p>
          </div>
        </div>
        <dl className="mt-5 border-t border-[#f0e7da] pt-3">
          <div className={row}><dt>{t.roomPrice}</dt><dd>{money(quote.originalTotal)}</dd></div>
          <div className={`${row} text-[#166534]`}><dt>{t.discount(quote.directDiscountPercent)}</dt><dd>−{money(Math.round((quote.originalTotal - quote.directTotal) * 100) / 100)}</dd></div>
          <div className={row}><dt>{t.cityTax}</dt><dd>{money(tax)}</dd></div>
          <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-[#f0e7da] pt-3 text-xl font-bold"><dt>{t.total}</dt><dd>{money(total)}</dd></div>
        </dl>
        <p className="mt-4 text-sm leading-6 text-[#5f4e41]">{t.categoryNote(copy.name)}</p>
        <p className="text-sm leading-6 text-[#5f4e41]">{t.breakfast}</p>
        <p className="text-sm font-semibold leading-6 text-[#4a3b30]">{t.policy}</p>
        {error ? <p role="alert" className="mt-3 text-[15px] font-semibold text-[#8f2320]">{error}</p> : null}
        <button type="button" onClick={onContinue} disabled={opening} className={`${primary} mt-5 w-full`}>
          <Lock size={17} aria-hidden="true" />
          {opening ? t.opening : t.next}
        </button>
        <p className="mt-3 text-center text-[13px] leading-5 text-[#6f6257]">{t.secure}</p>
        <button type="button" onClick={() => dialogRef.current?.close()} className="mx-auto mt-2 flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#9a3412]"><ArrowLeft size={16} aria-hidden="true" />{t.back}</button>
      </div>
    </dialog>
  );
}
