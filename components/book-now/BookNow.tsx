"use client";

import Image from "next/image";
import { ArrowLeft, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Lock, Minus, Plus, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { bookNowCopy, type BookNowLocale } from "./book-now-copy";
import { helpUrl, roomCardFacts, roomCopy, roomDetailsUrl } from "./room-texts";
import { BookNowCalendar } from "./BookNowCalendar";
import { PrivacyNotice } from "@/components/legal/PrivacyNotice";
import { MarkerText } from "@/components/effects/MarkerText";
import { AmenityIcon, BedIcon, CheckIcon, GuestsIcon } from "@/components/rooms/RoomCard";
import type { RoomCategoryId } from "@/lib/booking-core/category-from-prices";
import { amenityLabels, roomCardUi } from "@/lib/room-category-facts";
import { ROOM_CARD_CATALOG } from "@/lib/ai-assistant/room-card-catalog";
import { DeadlineText } from "@/components/booking/DeadlineText";
import { cancellationForStay } from "@/lib/cancellation-policy";
import { BREAKFAST_ADULT, BREAKFAST_CHILD, breakfastTotal, CITY_TAX_PER_NIGHT, MAX_ONLINE_GUESTS } from "@/lib/direct-booking/limits";

type Quote = {
  roomId: string;
  unitId: string;
  roomNumber: number;
  nights: number;
  originalTotal: number;
  directTotal: number;
  directDiscountPercent: number;
  nightlyPrices?: { effectivePrice: number }[];
};

type Search = { checkin: string; checkout: string; guests: number };
type Details = { firstName: string; lastName: string; email: string; phone: string; children: number; arrivalTime: string; message: string; breakfast: boolean; website: string };
/** A booking already made in this tab that still waits for its card. */
type Pending = { url: string; room: number; until: number };

const PENDING_KEY = "book-now-pending";
const EMPTY: Details = { firstName: "", lastName: "", email: "", phone: "", children: 0, arrivalTime: "", message: "", breakfast: false, website: "" };

function readPending(): Pending | null {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(PENDING_KEY) ?? "null") as Pending | null;
    return saved && saved.until > Date.now() && saved.url.startsWith("https://beds24.com/") ? saved : null;
  } catch {
    return null;
  }
}

const INTL: Record<BookNowLocale, string> = { en: "en-GB", el: "el-GR", fr: "fr-FR", de: "de-DE", it: "it-IT", es: "es-ES", tr: "tr-TR", pl: "pl-PL" };
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const catalog = new Map(ROOM_CARD_CATALOG.map((room) => [room.roomNumber, room]));
const primary = "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-[#9a3412] px-6 text-base font-bold !text-white transition hover:bg-[#7c2d12] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#9a3412]/30 disabled:opacity-60";

const athensToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Athens" }).format(new Date());

/** The homepage's one-line description of each room category. */
export type RoomDescriptions = Partial<Record<RoomCategoryId, string>>;

/** The page around it has the title. It is cached, so its `today` can be old: the browser corrects it. */
export function BookNow({ locale, today: renderedToday, descriptions }: { locale: BookNowLocale; today: string; descriptions: RoomDescriptions }) {
  const [today, setToday] = useState(renderedToday);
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
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState<Pending | null>(null);
  const [details, setDetails] = useState<Details>(EMPTY);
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
    const now = athensToday();
    setToday(now);
    const q = new URLSearchParams(window.location.search);
    const from = q.get("checkin") ?? "";
    const to = q.get("checkout") ?? "";
    const people = Math.min(5, Math.max(1, Number(q.get("guests")) || 2));
    if (!ISO.test(from) || !ISO.test(to) || from < now || to <= from) return;
    setCheckin(from);
    setCheckout(to);
    setGuests(people);
    setCalendarOpen(false);
    void search({ checkin: from, checkout: to, guests: people }, false);
  }, [search]);

  // The browser's back button can bring the page back exactly as it was left: free the button again.
  useEffect(() => {
    const reset = () => {
      setOpening(false);
      setPending(readPending());
    };
    reset();
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  async function reserve(total: number) {
    if (!selected || !result || opening) return;
    setOpening(true);
    setError("");
    setNotice("");
    const query: Search = { checkin: result.checkin, checkout: result.checkout, guests: result.guests };
    try {
      const response = await fetch("/api/booking/reserve/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...query, ...details, room: selected.roomNumber, lang: locale, expectedTotal: total, policyAccepted: true }),
      });
      const payload = await response.json().catch(() => null);
      if (payload?.ok && payload.url) {
        // Coming back without a card must lead to the same card page, not to a second inquiry.
        try {
          window.sessionStorage.setItem(PENDING_KEY, JSON.stringify({ url: payload.url, room: selected.roomNumber, until: Date.now() + 50 * 60_000 }));
        } catch {}
        window.location.assign(payload.url);
        return;
      }
      setOpening(false);
      if (payload?.ok && payload.dryRun) setNotice(t.dryRun(money(payload.total)));
      else if (payload?.code === "TAKEN" || payload?.code === "PRICE_CHANGED") {
        await search(query, false);
        setError(payload.code === "TAKEN" ? t.taken : t.priceChanged);
      } else if (payload?.code === "REQUEST_ONLY") window.location.assign(helpUrl(locale));
      else setError(payload?.code === "BAD_DETAILS" ? t.checkDetails : payload?.code === "TOO_MANY" ? t.tooMany : t.tryAgain);
    } catch {
      setOpening(false);
      setError(t.tryAgain);
    }
  }

  const ready = Boolean(checkin && checkout);
  const pendingRoom = pending ? catalog.get(pending.room) : undefined;
  const stale = Boolean(result && (result.checkin !== checkin || result.checkout !== checkout || result.guests !== guests));

  const resultPolicy = result ? cancellationForStay(locale, result.checkin, athensToday()) : null;

  return (
    <div className="mx-auto w-[min(1180px,calc(100%-32px))]">
      {pending ? (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#fbeee0] px-5 py-4 text-[#5b2a12]">
          <p className="text-[15px]">
            <strong className="block text-base">{t.finishTitle}</strong>
            {t.finishText(pendingRoom ? roomCopy(pendingRoom, locale).name : "")}
          </p>
          <a href={pending.url} className={`${primary} min-h-12`}>{t.finishButton}</a>
        </div>
      ) : null}

      <section className="rounded-3xl border border-[#eadfce] bg-white p-4 shadow-xl shadow-stone-900/5 md:p-6" aria-label={t.dates}>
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

      {error && !selected ? <p role="alert" className="mt-5 rounded-2xl bg-[#fdeceb] px-5 py-4 text-[15px] font-semibold text-[#8f2320]">{error}</p> : null}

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
              <RoomList key={`${result.checkin}|${result.checkout}|${result.guests}`} count={result.rooms.length} prevLabel={t.prevRoom} nextLabel={t.nextRoom} position={t.roomPosition}>
                {result.rooms.map((quote, index) => (
                  <RoomItem
                    key={quote.roomNumber}
                    quote={quote}
                    locale={locale}
                    descriptions={descriptions}
                    money={money}
                    eager={index < 3}
                    requestOnly={result.guests > MAX_ONLINE_GUESTS}
                    disabled={stale || loading}
                    onSelect={() => { setError(""); setNotice(""); setSelected(quote); }}
                  />
                ))}
              </RoomList>
            ) : (
              <a href={helpUrl(locale)} className={primary}>{t.noRoomsHelp}</a>
            )}
            {result.rooms.length && resultPolicy ? <p className="mt-5 text-center text-sm text-[#4a3b30]"><DeadlineText text={resultPolicy.short} date={resultPolicy.date} /></p> : null}
            {result.rooms.length ? <p className="mt-2 text-center text-sm text-[#5f4e41]">{t.codeNote}</p> : null}
          </>
        ) : null}
      </section>

      {selected && result ? (
        <Summary locale={locale} quote={selected} search={result} money={money} day={day} opening={opening} error={error} notice={notice} details={details} onDetails={setDetails} onClose={() => setSelected(null)} onReserve={reserve} />
      ) : null}
    </div>
  );
}

/** Phones swipe through the rooms one by one, with the next card peeking in; from tablets up it is a grid. */
function RoomList({ count, prevLabel, nextLabel, position, children }: { count: number; prevLabel: string; nextLabel: string; position: (n: number, total: number) => string; children: ReactNode }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [scrolledTo, setScrolledTo] = useState(0);
  const current = Math.min(scrolledTo, count - 1);
  const arrow = "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#d8cbb9] bg-white text-[#7c2d12] transition hover:bg-[#fbeee0] disabled:opacity-30";

  function onScroll() {
    const list = listRef.current;
    if (!list) return;
    const middle = list.getBoundingClientRect().left + list.clientWidth / 2;
    const distances = Array.from(list.children, (card) => {
      const box = card.getBoundingClientRect();
      return Math.abs(box.left + box.width / 2 - middle);
    });
    setScrolledTo(distances.indexOf(Math.min(...distances)));
  }

  function show(index: number) {
    const list = listRef.current;
    const card = list?.children[index];
    if (!list || !card) return;
    const box = card.getBoundingClientRect();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollBy({ left: box.left + box.width / 2 - (list.getBoundingClientRect().left + list.clientWidth / 2), behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <>
      <ul
        ref={listRef}
        onScroll={onScroll}
        className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-4 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:snap-none md:grid-cols-2 md:gap-4 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3 xl:-mx-[calc((min(1280px,100vw_-_48px)_-_1180px)_/_2)] xl:grid-cols-4 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>
      {count > 1 ? (
        <div className="mt-3 flex items-center justify-center gap-3 md:hidden">
          <button type="button" className={arrow} aria-label={prevLabel} disabled={current === 0} onClick={() => show(current - 1)}><ChevronLeft size={20} aria-hidden="true" /></button>
          <span className="min-w-32 text-center text-[15px] font-semibold tabular-nums text-[#4a3b30]" aria-live="polite">{position(current + 1, count)}</span>
          <button type="button" className={arrow} aria-label={nextLabel} disabled={current === count - 1} onClick={() => show(current + 1)}><ChevronRight size={20} aria-hidden="true" /></button>
        </div>
      ) : null}
    </>
  );
}

function RoomItem({ quote, locale, descriptions, money, eager, requestOnly, disabled, onSelect }: { quote: Quote; locale: BookNowLocale; descriptions: RoomDescriptions; money: (value: number) => string; eager: boolean; requestOnly: boolean; disabled: boolean; onSelect: () => void }) {
  const t = bookNowCopy[locale];
  const room = catalog.get(quote.roomNumber);
  const [photo, setPhoto] = useState(0);
  if (!room) return null;
  const copy = roomCopy(room, locale);
  const photos = room.gallery.length ? room.gallery : [room.image];
  const facts = roomCardFacts(room, locale);
  const description = facts.categoryId ? descriptions[facts.categoryId] : undefined;
  const arrow = "absolute top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#2f261f] shadow transition hover:bg-white";

  // Same look as the homepage room card (components/rooms/RoomCard.tsx), for one exact room and its price for these dates.
  return (
    <li className="group flex w-[88%] shrink-0 snap-center flex-col rounded-3xl border border-[#eadfce] bg-white p-2.5 shadow-[0_1px_2px_rgba(47,38,31,0.06)] md:w-auto transition duration-200 hover:shadow-[0_10px_30px_rgba(47,38,31,0.12)]">
      <div className="relative h-[180px] overflow-hidden rounded-[18px] bg-[#e8dccb] sm:h-[210px]">
        <Image src={photos[photo]} alt={`${copy.name} · ${copy.category}`} fill priority={eager} sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 88vw" className="object-cover transition duration-500 group-hover:scale-[1.03]" />
        <span aria-hidden="true" className="absolute left-3 top-3 inline-flex min-h-7 items-center rounded-full bg-white px-3 text-xs font-semibold text-[#2f261f] shadow-sm">{copy.name}</span>
        {facts.floorBadge ? <span aria-hidden="true" className="absolute right-3 top-3 inline-flex min-h-7 items-center rounded-full bg-white px-3 text-xs font-semibold text-[#2f261f] shadow-sm">{facts.floorBadge}</span> : null}
        {photos.length > 1 ? (
          <>
            <button type="button" className={`${arrow} left-3`} aria-label={t.prevPhoto} onClick={() => setPhoto((n) => (n + photos.length - 1) % photos.length)}><ChevronLeft size={18} aria-hidden="true" /></button>
            <button type="button" className={`${arrow} right-3`} aria-label={t.nextPhoto} onClick={() => setPhoto((n) => (n + 1) % photos.length)}><ChevronRight size={18} aria-hidden="true" /></button>
          </>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col px-2 pb-1.5 pt-3.5">
        <h3 className="max-md:-order-2 text-[19px] font-semibold leading-snug tracking-[-0.01em] text-[#2f261f]">
          <span className="sr-only">{copy.name} · </span>
          <MarkerText drawn>{copy.category}</MarkerText>
        </h3>
        {description ? <p className="mt-3 line-clamp-2 text-sm md:mt-1.5 md:line-clamp-3 leading-[1.5] text-[#5f4e41]">{description}</p> : null}
        <ul className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[13px] font-medium text-[#4a3b30]">
          {facts.bed ? (
            <li className="inline-flex items-center gap-1.5 rounded-lg bg-[#fbeee0] px-2 py-1 font-semibold leading-tight text-[#7c2d12]">
              <span className="shrink-0 text-[#9a3412]"><BedIcon /></span>
              <span className="sr-only">{roomCardUi[locale].bedAria}: </span>
              {facts.bed}
            </li>
          ) : null}
          <li className="inline-flex items-center gap-1.5"><span className="shrink-0 text-[#9a3412]"><GuestsIcon /></span>{facts.guests}</li>
          {facts.meta.map((item) => (
            <li key={item} className="inline-flex items-center gap-1.5"><span className="shrink-0 text-[#9a3412]"><CheckIcon /></span>{item}</li>
          ))}
        </ul>
        <ul className="mt-2.5 flex flex-wrap gap-1.5">
          {facts.amenities.map((amenity) => (
            <li key={amenity} className="inline-flex min-h-7 items-center gap-1 rounded-full bg-[#f7f1e8] px-2.5 text-xs text-[#4a3b30]">
              <span className="text-[#7a5f4b]"><AmenityIcon amenity={amenity} /></span>
              {amenityLabels[amenity][locale]}
            </li>
          ))}
        </ul>
        <a href={roomDetailsUrl(room, locale)} target="_blank" rel="noopener" className="mt-1.5 inline-flex min-h-10 w-fit items-center text-sm font-semibold text-[#9a3412] underline underline-offset-4">{t.details}<span className="sr-only">: {copy.name}</span></a>
        {/* On phones the price and the button come right under the title, so they are on screen while swiping. */}
        <div className="max-md:-order-1 md:mt-auto md:pt-2">
          <div className="flex items-end justify-between gap-2 border-[#f0e7da] max-md:border-b max-md:pb-3 max-md:pt-2 md:border-t md:pt-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#166534]">{t.discount(quote.directDiscountPercent)}</p>
              <p className="mt-0.5 text-[#2f261f]">
                <span className="whitespace-nowrap text-lg font-bold">{money(quote.directTotal)}</span>{" "}
                <s className="whitespace-nowrap text-xs text-[#6f6257]">{money(quote.originalTotal)}</s>
              </p>
              <p className="text-xs text-[#6f6257]">{t.nights(quote.nights)} · {money(Math.round(quote.directTotal / quote.nights))} {t.perNight}</p>
            </div>
            {requestOnly ? (
              <a href={helpUrl(locale)} className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-[#fbeee0] px-4 text-sm font-semibold !text-[#7c2d12] transition hover:bg-[#f7e0c8]">{t.request}</a>
            ) : (
              <button type="button" disabled={disabled} onClick={onSelect} aria-label={`${t.book}: ${copy.name}`} className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-[#9a3412] px-4 text-sm max-[359px]:px-3 font-semibold !text-white transition hover:bg-[#7c2d12] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#9a3412]/30 disabled:opacity-60">{t.book}</button>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

function Summary({ locale, quote, search, money, day, opening, error, notice, details, onDetails, onClose, onReserve }: { locale: BookNowLocale; quote: Quote; search: Search; money: (value: number) => string; day: (iso: string) => string; opening: boolean; error: string; notice: string; details: Details; onDetails: (details: Details) => void; onClose: () => void; onReserve: (total: number) => void }) {
  const t = bookNowCopy[locale];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const room = catalog.get(quote.roomNumber);
  const tax = CITY_TAX_PER_NIGHT * quote.nights;
  const children = Math.min(details.children, search.guests - 1);
  const breakfast = details.breakfast ? breakfastTotal(quote.nights, search.guests - children, children) : 0;
  const total = Math.round((quote.directTotal + tax + breakfast) * 100) / 100;
  const set = <K extends keyof Details>(key: K, value: Details[K]) => onDetails({ ...details, [key]: value });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (children !== details.children) set("children", children);
    onReserve(total);
  }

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
  const copy = roomCopy(room, locale);
  const cancellation = cancellationForStay(locale, search.checkin, athensToday());
  // How each amount comes out. Nights with the same price share a line; without a full set of nightly prices none is shown.
  const byPrice = new Map<number, number>();
  for (const { effectivePrice } of quote.nightlyPrices ?? []) byPrice.set(effectivePrice, (byPrice.get(effectivePrice) ?? 0) + 1);
  const nightlySum = [...byPrice].reduce((sum, [price, nights]) => sum + price * nights, 0);
  const stayLines = Math.abs(nightlySum - quote.originalTotal) < 0.01 ? [...byPrice].map(([price, nights]) => `${t.nights(nights)} × ${money(price)} ${t.perNight}`) : [];
  const adults = search.guests - children;
  const breakfastLines = [`${children ? t.adults(adults) : t.people(adults)} × ${money(BREAKFAST_ADULT)} × ${t.days(quote.nights)}`];
  if (children) breakfastLines.push(`${t.kids(children)} × ${money(BREAKFAST_CHILD)} × ${t.days(quote.nights)}`);
  const how = (lines: string[]) => lines.map((line) => <span key={line} className="block text-[13px] leading-5 text-[#6f6257]">{line}</span>);
  const row = "flex items-baseline justify-between gap-4 py-1.5 text-[15px]";
  const label = "grid content-start gap-1.5 text-sm font-semibold text-[#4a3b30]";
  const field = "min-h-12 w-full rounded-xl border border-[#cdbda8] bg-white px-3.5 text-base font-normal text-[#2f261f] focus:border-[#9a3412] focus:outline-none focus:ring-2 focus:ring-[#9a3412]/25";
  const check = "mt-4 flex cursor-pointer items-start gap-3 text-[15px] leading-6 text-[#2f261f]";
  const box = "mt-0.5 h-5 w-5 shrink-0 accent-[#9a3412]";
  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => event.target === dialogRef.current && dialogRef.current?.close()}
      aria-labelledby="book-now-summary"
      className="m-0 mt-auto max-h-[94dvh] w-full max-w-none overflow-hidden rounded-t-3xl bg-white p-0 text-[#2f261f] backdrop:bg-black/50 sm:m-auto sm:w-[min(560px,calc(100%-32px))] sm:rounded-3xl"
    >
      <div className="max-h-[94dvh] overflow-y-auto overscroll-contain p-5 sm:p-7">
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
        <form onSubmit={submit} className="mt-6 border-t border-[#f0e7da] pt-5">
          <h3 className="text-lg font-bold">{t.yourDetails}</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className={label}>{t.firstName}<input className={field} name="given-name" autoComplete="given-name" required maxLength={60} value={details.firstName} onChange={(e) => set("firstName", e.target.value)} /></label>
            <label className={label}>{t.lastName}<input className={field} name="family-name" autoComplete="family-name" required maxLength={60} value={details.lastName} onChange={(e) => set("lastName", e.target.value)} /></label>
            <label className={label}>{t.email}<input className={field} type="email" name="email" autoComplete="email" required maxLength={120} value={details.email} onChange={(e) => set("email", e.target.value)} /></label>
            <label className={label}>
              <span>{t.phone} <span className="font-normal text-[#6f6257]">({t.phoneHint})</span></span>
              <input className={field} type="tel" name="tel" autoComplete="tel" inputMode="tel" required minLength={8} maxLength={30} value={details.phone} onChange={(e) => set("phone", e.target.value)} />
            </label>
            {search.guests > 1 ? (
              <label className={label}>
                {t.children}
                <select className={field} value={children} onChange={(e) => set("children", Number(e.target.value))}>
                  {Array.from({ length: search.guests }, (_, n) => <option key={n} value={n}>{n || t.noChildren}</option>)}
                </select>
              </label>
            ) : null}
            <label className={label}>
              <span>{t.arrivalTime} <span className="font-normal text-[#6f6257]">({t.optional})</span></span>
              <input className={field} maxLength={30} value={details.arrivalTime} onChange={(e) => set("arrivalTime", e.target.value)} />
            </label>
            <label className={`${label} sm:col-span-2`}>
              <span>{t.message} <span className="font-normal text-[#6f6257]">({t.optional})</span></span>
              <textarea className={`${field} min-h-20 py-2.5`} rows={2} maxLength={500} value={details.message} onChange={(e) => set("message", e.target.value)} />
            </label>
            {/* Trap for form-filling robots: people never see or reach it. */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px" value={details.website} onChange={(e) => set("website", e.target.value)} />
          </div>
          <label className={check}>
            <input type="checkbox" className={box} checked={details.breakfast} onChange={(e) => set("breakfast", e.target.checked)} />
            <span><strong>{t.addBreakfast}</strong><span className="block text-sm text-[#5f4e41]">{t.breakfastPrices}</span></span>
          </label>
          {error ? <p role="alert" className="mt-3 text-[15px] font-semibold text-[#8f2320]">{error}</p> : null}
          {notice ? <p role="status" className="mt-3 rounded-2xl bg-[#e7f5ec] px-4 py-3 text-[15px] font-semibold text-[#14532d]">{notice}</p> : null}
          <dl className="mt-5 border-t border-[#f0e7da] pt-3">
            <div className={row}><dt>{t.roomPrice}{how(stayLines)}</dt><dd className="shrink-0">{money(quote.originalTotal)}</dd></div>
            <div className={`${row} text-[#166534]`}><dt>{t.discount(quote.directDiscountPercent)}</dt><dd>−{money(Math.round((quote.originalTotal - quote.directTotal) * 100) / 100)}</dd></div>
            <div className={row}><dt>{t.cityTax}{how([`${t.nights(quote.nights)} × ${money(CITY_TAX_PER_NIGHT)} ${t.perNight}`])}</dt><dd className="shrink-0">{money(tax)}</dd></div>
            {breakfast ? <div className={row}><dt>{t.breakfastLine}{how(breakfastLines)}</dt><dd className="shrink-0">{money(breakfast)}</dd></div> : null}
            <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-[#f0e7da] pt-3 text-xl font-bold"><dt>{t.total}</dt><dd>{money(total)}</dd></div>
          </dl>
          {cancellation ? (
            <div className="mt-5 rounded-2xl border border-[#eadfce] bg-[#fdfaf5] px-4 py-4 text-[#4a3b30]">
              <h3 className="text-base font-bold text-[#2f261f]">{cancellation.title}</h3>
              <p className="mt-1 text-[15px] leading-6"><DeadlineText text={cancellation.text} date={cancellation.date} /> {cancellation.noChargeNow}</p>
              <label className="mt-3 flex cursor-pointer items-start gap-3 border-t border-[#eadfce] pt-3 text-[15px] leading-6 text-[#2f261f]">
                <input type="checkbox" name="cancellation-policy" className={box} required />
                <span><DeadlineText text={cancellation.agree} date={cancellation.date} /></span>
              </label>
            </div>
          ) : null}
          <button type="submit" disabled={opening} className={`${primary} mt-5 w-full`}>
            <Lock size={17} aria-hidden="true" />
            {opening ? t.opening : `${t.next} · ${money(total)}`}
          </button>
          <p className="mt-3 text-center text-[13px] leading-5 text-[#6f6257]">{t.secure}</p>
          <PrivacyNotice language={locale} withTerms className="mt-2 text-center" />
        </form>
        <button type="button" onClick={() => dialogRef.current?.close()} className="mx-auto mt-2 flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#9a3412]"><ArrowLeft size={16} aria-hidden="true" />{t.back}</button>
      </div>
    </dialog>
  );
}
