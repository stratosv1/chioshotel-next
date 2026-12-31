// Spoken booking entry (owner, 2026-12-31): turns what the model heard into a checked draft.
// Pure functions only, no server access: dates and years are worked out here, not by the model.

export type SpokenDate = { day: number; month: number; year: number };

/** The model's answer. 0 and "" mean "not said". */
export type SpokenBooking = {
  intent: "new_booking" | "other";
  checkin: SpokenDate;
  checkout: SpokenDate;
  nights: number;
  rooms: number[];
  adults: number;
  children: number;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  price: number;
  priceKind: "night" | "total" | "none";
  breakfast: "yes" | "no" | "unsaid";
  deposit: number;
  notes: string;
};

export type VoiceDraft = {
  checkin: string;
  checkout: string;
  rooms: number[];
  /** 0 = not said. */
  adults: number;
  children: number;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  priceMode: "night" | "total" | null;
  price: number;
  breakfast: boolean;
  deposit: number;
  notes: string;
};

const iso = (y: number, m: number, d: number) => {
  const date = new Date(Date.UTC(y, m - 1, d, 12));
  // 31/4 or 30/2 would roll over to another day: treat it as not understood.
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d ? date.toISOString().slice(0, 10) : "";
};

/** Without a spoken year: the first such day on or after `notBefore`. */
export function resolveSpokenDate(value: SpokenDate | undefined, notBefore: string): string {
  const { day = 0, month = 0, year = 0 } = value ?? {};
  if (!day || !month) return "";
  if (year) return iso(year < 100 ? 2000 + year : year, month, day);
  const first = Number(notBefore.slice(0, 4));
  for (let y = first; y <= first + 4; y++) {
    const date = iso(y, month, day);
    if (date && date >= notBefore) return date;
  }
  return "";
}

const nextDay = (day: string, n: number) => new Date(Date.parse(`${day}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const amount = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
};
const whole = (value: unknown, max: number) => {
  const n = Math.trunc(Number(value));
  return n > 0 && n <= max ? n : 0;
};
const text = (value: unknown, max: number) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export function toVoiceDraft(spoken: SpokenBooking, today: string): VoiceDraft {
  const checkin = resolveSpokenDate(spoken.checkin, today);
  let checkout = checkin ? resolveSpokenDate(spoken.checkout, nextDay(checkin, 1)) : "";
  const nights = whole(spoken.nights, 90);
  if (checkin && !checkout && nights) checkout = nextDay(checkin, nights);
  if (checkout && checkout <= checkin) checkout = "";
  const price = amount(spoken.price);
  return {
    checkin,
    checkout,
    rooms: [...new Set((spoken.rooms ?? []).map(Number))].filter((n) => Number.isInteger(n) && n >= 1 && n <= 11),
    adults: whole(spoken.adults, 10),
    children: whole(spoken.children, 9),
    firstName: text(spoken.firstName, 60),
    lastName: text(spoken.lastName, 60),
    phone: text(spoken.phone, 30),
    email: text(spoken.email, 120),
    priceMode: price && spoken.priceKind !== "none" ? spoken.priceKind : null,
    price: spoken.priceKind !== "none" ? price : 0,
    breakfast: spoken.breakfast === "yes",
    deposit: amount(spoken.deposit),
    notes: text(spoken.notes, 500),
  };
}
