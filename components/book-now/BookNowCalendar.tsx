"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { monthGrid } from "@/components/ai/room-finder-date-pick";
import type { BookNowCopy } from "./book-now-copy";

const MONTHS_AHEAD = 18;

type MonthKey = { year: number; month: number };
const shift = (key: MonthKey, by: number): MonthKey => {
  const total = key.year * 12 + key.month + by;
  return { year: Math.floor(total / 12), month: total % 12 };
};

/** Two months on wide screens, one on phones. First tap = arrival, second = departure. Opens on the current month. */
export function BookNowCalendar({
  today,
  checkin,
  checkout,
  intl,
  copy,
  onChange,
}: {
  today: string;
  checkin: string;
  checkout: string;
  intl: string;
  copy: BookNowCopy;
  onChange: (checkin: string, checkout: string) => void;
}) {
  const [offset, setOffset] = useState(() => {
    if (!checkin) return 0;
    return Math.max(0, (Number(checkin.slice(0, 4)) - Number(today.slice(0, 4))) * 12 + Number(checkin.slice(5, 7)) - Number(today.slice(5, 7)));
  });
  const first: MonthKey = { year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) - 1 };
  const weekday = new Intl.DateTimeFormat(intl, { weekday: "short", timeZone: "UTC" });
  const weekdays = Array.from({ length: 7 }, (_, i) => weekday.format(new Date(Date.UTC(2024, 0, 1 + i))));
  const dayName = new Intl.DateTimeFormat(intl, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const monthName = new Intl.DateTimeFormat(intl, { month: "long", year: "numeric", timeZone: "UTC" });
  const choosingCheckout = Boolean(checkin && !checkout);

  function pick(iso: string) {
    if (choosingCheckout && iso > checkin) onChange(checkin, iso);
    else onChange(iso, "");
  }

  const month = (key: MonthKey, className: string) => (
    <div className={className} key={`${key.year}-${key.month}`}>
      <p className="mb-3 text-center text-base font-bold text-[#2f261f] first-letter:uppercase">{monthName.format(new Date(Date.UTC(key.year, key.month, 15)))}</p>
      <div className="grid grid-cols-7 text-center text-xs font-semibold text-[#6f6257]" aria-hidden="true">
        {weekdays.map((name) => <span key={name} className="py-1">{name}</span>)}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-y-1">
        {monthGrid(key).map((iso, index) => {
          if (!iso) return <span key={`p${index}`} />;
          const past = iso < today;
          const edge = iso === checkin || iso === checkout;
          const between = Boolean(checkin && checkout && iso > checkin && iso < checkout);
          return (
            <button
              key={iso}
              type="button"
              disabled={past}
              onClick={() => pick(iso)}
              aria-label={dayName.format(new Date(`${iso}T12:00:00Z`))}
              aria-pressed={edge}
              className={`h-11 text-[15px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9a3412] ${
                edge
                  ? "rounded-xl bg-[#9a3412] text-white"
                  : between
                    ? "bg-[#fbeee0] text-[#7c2d12]"
                    : past
                      ? "text-[#cfc6ba]"
                      : "rounded-xl text-[#2f261f] hover:bg-[#fbeee0]"
              }`}
            >
              {Number(iso.slice(8))}
            </button>
          );
        })}
      </div>
    </div>
  );

  const arrow = "absolute top-0 inline-flex h-10 w-10 items-center justify-center rounded-full text-[#7c2d12] transition hover:bg-[#fbeee0] disabled:opacity-25";
  return (
    <div className="relative">
      <button type="button" className={`${arrow} left-0`} aria-label={copy.prevMonth} disabled={offset === 0} onClick={() => setOffset((v) => v - 1)}>
        <ChevronLeft size={20} aria-hidden="true" />
      </button>
      <button type="button" className={`${arrow} right-0`} aria-label={copy.nextMonth} disabled={offset >= MONTHS_AHEAD} onClick={() => setOffset((v) => v + 1)}>
        <ChevronRight size={20} aria-hidden="true" />
      </button>
      <div className="grid gap-8 pt-2 md:grid-cols-2">
        {month(shift(first, offset), "")}
        {month(shift(first, offset + 1), "hidden md:block")}
      </div>
    </div>
  );
}
