"use client";

import { useState } from "react";
import type { TodayData } from "@/lib/pyrgos/today";

// Notes of the day, shared by the dashboard and «Σήμερα».

const shortDate = (day: string) =>
  new Intl.DateTimeFormat("el-GR", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${day}T12:00:00Z`));
const roomName = (room: number) => (room === 11 ? "Apt 11" : room >= 8 ? `Διαμ. ${room}` : `Δωμ. ${room}`);

const card = "rounded-2xl border border-[#e3e9f0] bg-white p-5";

const FEED_PREVIEW = 5;

export function HoldsCard({ holds }: { holds: TodayData["holds"] }) {
  if (!holds?.length) return null;
  return (
    <section
      aria-labelledby="holds"
      className={`rounded-2xl border-2 border-dashed p-4 ${holds.some((h) => h.due) ? "border-[#e8a0a0] bg-[#fff1f1]" : "border-[#f2c66d] bg-[#fff8e8]"}`}
    >
      <h2 id="holds" className="text-lg font-black">
        ⏳ Κρατήσεις σε αναμονή
        {holds.some((h) => h.due) ? (
          <span className="ml-2 text-sm font-bold text-[#b42318]">{holds.filter((h) => h.due).length} θέλουν απόφαση: ισχύει ή διαγραφή;</span>
        ) : null}
      </h2>
      <p className="text-xs text-[#5b6b80]">Καταχωρημένες στο Beds24 (κλείνουν διαθεσιμότητα) αλλά δεν έχουν επιβεβαιωθεί.</p>
      <ul className="mt-2 divide-y divide-[#f0dfc0] text-sm">
        {holds.map((h) => (
          <li key={h.bookingId} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span>
              <strong>{h.name}</strong> · {h.room ? roomName(h.room) : "χωρίς δωμάτιο"} · {shortDate(h.checkin)} → {shortDate(h.checkout)}
              {h.note ? <span className="block text-xs text-[#5b6b80]">{h.note}</span> : null}
            </span>
            <span className="flex items-center gap-2">
              <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${h.due ? "bg-[#fde2e2] text-[#b42318]" : "bg-[#fdf0d2] text-[#7c4a03]"}`}>
                {h.due ? "Σήμερα απόφαση" : `Υπενθύμιση ${shortDate(h.remindOn)}`}
              </span>
              <a
                href={`/staff/pyrgos/plano?open=${encodeURIComponent(h.bookingId)}&from=${h.checkin}`}
                className="min-h-9 rounded-full bg-[#e9e4fe] px-3 py-1.5 text-xs font-bold text-[#3b2f8a]"
              >
                Άνοιγμα
              </a>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function RemindersCard({ reminders, day }: { reminders: TodayData["reminders"]; day: string }) {
  if (!reminders?.length) return null;
  return (
    <section
      aria-labelledby="reminders"
      className={`rounded-2xl border p-4 ${reminders.some((r) => r.overdue) ? "border-[#e8a0a0] bg-[#fff1f1]" : "border-[#f2c66d] bg-[#fffbeb]"}`}
    >
      <h2 id="reminders" className="text-lg font-black">
        🔔 Υπενθυμίσεις κρατήσεων
        {reminders.some((r) => r.overdue) ? (
          <span className="ml-2 text-sm font-bold text-[#b42318]">{reminders.filter((r) => r.overdue).length} για σήμερα</span>
        ) : null}
      </h2>
      <ul className="mt-2 divide-y divide-[#f0dfc0] text-sm">
        {reminders.map((r) => (
          <li key={r.reminderId} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span className="min-w-0">
              <strong className="text-[#1f2a3c]">{r.text}</strong>
              <span className="block text-xs text-[#5b6b80]">
                {r.name} · {r.room ? roomName(r.room) : "χωρίς δωμάτιο"} · {shortDate(r.checkin)} → {shortDate(r.checkout)}
              </span>
            </span>
            <span className="flex items-center gap-2">
              {r.due ? (
                <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${r.overdue ? "bg-[#fde2e2] text-[#b42318]" : "bg-[#fdf0d2] text-[#7c4a03]"}`}>
                  {r.overdue ? (r.due === day ? "Σήμερα" : `Από ${shortDate(r.due)}`) : shortDate(r.due)}
                </span>
              ) : null}
              <a
                href={`/staff/pyrgos/plano?open=${encodeURIComponent(r.bookingId)}&from=${r.checkin}`}
                className="min-h-9 rounded-full bg-[#e9e4fe] px-3 py-1.5 text-xs font-bold text-[#3b2f8a]"
              >
                Άνοιγμα
              </a>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function MissingCard({ items }: { items: TodayData["missing"] }) {
  return (
    <section aria-labelledby="miss" className={`${card} space-y-2`}>
      <h2 id="miss" className="text-lg font-black">
        Λείπουν στοιχεία <span className="text-sm font-semibold text-[#5b6b80]">· επόμενες 14 μέρες</span>
      </h2>
      {items.length === 0 && <p className="text-sm text-[#5b6b80]">Δεν λείπει τίποτα. 👍</p>}
      <ul className="divide-y divide-[#eef2f6]">
        {items.map((item) => (
          <li key={item.bookingIds.join("-")} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
            <span className="text-sm">
              <a href={`/staff/pyrgos/plano?open=${encodeURIComponent(item.bookingIds[0])}&from=${item.checkin}`} className="font-bold underline decoration-dotted underline-offset-2">{item.name}</a> · {item.channel} · {shortDate(item.checkin)}
              <br />
              <span className="text-xs text-[#92400e]">{item.missing.join(", ")}</span>
            </span>
            <a href="/staff/crm" className="rounded-full border border-[#cfd9e4] px-3 py-1.5 text-xs font-bold">Ζήτησέ το</a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function FeedCard({ feed }: { feed: TodayData["feed"] }) {
  const [feedOpen, setFeedOpen] = useState(false);
  return (
    <section aria-labelledby="feed" className={`${card} space-y-1`}>
      <h2 id="feed" className="text-lg font-black">Τι έγινε <span className="text-sm font-semibold text-[#5b6b80]">· 3 τελευταίες μέρες</span></h2>
      {feed.length === 0 && <p className="text-sm text-[#5b6b80]">Καμία αλλαγή.</p>}
      <ul className={`divide-y divide-[#eef2f6] ${feedOpen ? "max-h-[28rem] overflow-y-auto pr-1" : ""}`}>
        {(feedOpen ? feed : feed.slice(0, FEED_PREVIEW)).map((item, i) => (
          <li key={i}>
            {(() => {
              const body = (
                <>
                  <span className="pt-0.5 text-xs font-semibold text-[#5b6b80]">{item.time}</span>
                  <span className="min-w-0">
                    <strong className={item.tone === "cancel" ? "text-[#92400e]" : item.tone === "new" ? "text-[#1f6b3a]" : ""}>{item.title}</strong>
                    <span className="block truncate text-xs text-[#4b5b70]" title={item.detail}>{item.detail}</span>
                  </span>
                  {item.bookingId ? <span aria-hidden="true" className="self-center text-lg text-[#8a97a8]">›</span> : <span />}
                </>
              );
              const grid = "grid grid-cols-[4.75rem_minmax(0,1fr)_1rem] gap-2 py-2 text-sm";
              return item.bookingId ? (
                <a
                  href={`/staff/pyrgos/plano?open=${encodeURIComponent(item.bookingId)}${item.from ? `&from=${item.from}` : ""}`}
                  className={`${grid} -mx-2 rounded-xl px-2 hover:bg-[#f4f7fa] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5443c9]`}
                  aria-label={`Άνοιγμα κράτησης: ${item.title}, ${item.detail}`}
                >
                  {body}
                </a>
              ) : (
                <div className={grid}>{body}</div>
              );
            })()}
          </li>
        ))}
      </ul>
      {feed.length > FEED_PREVIEW && (
        <button type="button" onClick={() => setFeedOpen((open) => !open)} className="mt-1 min-h-9 rounded-full bg-[#f1f4f8] px-4 text-xs font-bold text-[#334155]">
          {feedOpen ? "Λιγότερα" : `Όλα (${feed.length})`}
        </button>
      )}
    </section>
  );
}
