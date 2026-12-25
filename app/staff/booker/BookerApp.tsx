"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { RoomFinderCalmMotion } from "@/components/ai/RoomFinderCalmMotion";
import { RoomCarousel, type RoomOffer } from "@/components/ai/room-finder-carousel";
import { ROOM_FINDER_COPY } from "@/components/ai/room-finder-copy";
import { TypingIndicator } from "@/components/ai/room-finder-typing-indicator";

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
};

type Draft = {
  checkin: string;
  checkout: string;
  nights: number | null;
  totalGuests: number | null;
  adults: number | null;
  children: number | null;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  language: string;
  totalPrice: number | null;
  /** Breakfast is a separate charge line; totalPrice is the stay only. */
  breakfast: boolean;
  breakfastPrice: number | null;
  comments: string;
  notes: string;
};

type IntakeFields = {
  checkin: string | null;
  checkout: string | null;
  nights: number | null;
  totalGuests: number | null;
  adults: number | null;
  children: number | null;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  language: string | null;
  totalPrice: number | null;
  breakfastIncluded?: boolean | null;
  breakfastPrice?: number | null;
  grandTotal?: number | null;
  comments: string | null;
  notes: string | null;
};

type IntakeResult = {
  fields: IntakeFields;
  clearFields: Array<"email" | "phone" | "comments" | "notes">;
  sourceSummary: string;
  clarification: string | null;
  message?: string;
};

type BookingResult = {
  message?: string;
  breakfast?: { extras: string; charge: string; note: string } | null;
  bookingId?: string | number;
  roomLabel?: string;
  categoryLabel?: string;
  internalNoteFailed?: boolean;
  whatsappUrl?: string;
};

type Capability = {
  apiReady: boolean;
  propertyReady: boolean;
};

type AwaitingField = "checkin" | "checkout" | "adults" | "children" | "firstName" | "lastName" | "email" | "phone" | "language" | "price" | "breakfast" | "breakfastPrice" | "comments" | null;
type Mode = "collecting" | "rooms" | "confirm" | "details" | "review" | "done";

/** Optional questions that staff already answered, also with "none". */
type Answered = { email: boolean; phone: boolean; breakfast: boolean; breakfastPrice: boolean; comments: boolean };
const NOTHING_ANSWERED: Answered = { email: false, phone: false, breakfast: false, breakfastPrice: false, comments: false };

/** What the AI read from a message or screenshot. It enters the booking only when staff accept it (owner, 2026-12-24). */
type Reading = { draft: Draft; answered: Answered; returnMode: Mode };

// All units, for staff bookings into rooms he closed in Beds24 (owner, 2026-11-19).
// Same room/unit mapping as app/api/staff/booker/create.
const STAFF_ROOMS = [
  { roomId: 267788, unitId: 1, roomNumber: 1, name: "Δωμάτιο 1", category: "First Floor" },
  { roomId: 268803, unitId: 1, roomNumber: 2, name: "Δωμάτιο 2", category: "Economy" },
  { roomId: 267788, unitId: 2, roomNumber: 3, name: "Δωμάτιο 3", category: "First Floor" },
  { roomId: 267788, unitId: 3, roomNumber: 4, name: "Δωμάτιο 4", category: "First Floor" },
  { roomId: 626129, unitId: 1, roomNumber: 5, name: "Δωμάτιο 5", category: "Ground Floor" },
  { roomId: 268803, unitId: 2, roomNumber: 6, name: "Δωμάτιο 6", category: "Economy" },
  { roomId: 626129, unitId: 2, roomNumber: 7, name: "Δωμάτιο 7", category: "Ground Floor" },
  { roomId: 265595, unitId: 1, roomNumber: 8, name: "Διαμέρισμα 8", category: "Family Apartment" },
  { roomId: 265595, unitId: 2, roomNumber: 9, name: "Διαμέρισμα 9", category: "Family Apartment" },
  { roomId: 265595, unitId: 3, roomNumber: 10, name: "Διαμέρισμα 10", category: "Family Apartment" },
] as const;

function manualOffer(roomNumber: number, nights: number): RoomOffer | null {
  const room = STAFF_ROOMS.find((item) => item.roomNumber === roomNumber);
  if (!room) return null;
  return {
    roomId: String(room.roomId),
    unitId: String(room.unitId),
    roomNumber: room.roomNumber,
    name: room.name,
    category: room.category,
    floor: "",
    maxGuests: 5,
    features: [],
    image: "/images/welcome/voulamandis-welcome-hero.webp",
    nights,
    originalTotal: 0,
    directTotal: 0,
    saving: 0,
  };
}

// "βάλε την κράτηση στο δωμάτιο 6", "δωμάτιο 6", "room 6", "διαμέρισμα 9"
function requestedRoomNumber(text: string): number | null {
  if (text.length > 80) return null;
  const match = /(?:δωμ[άα]τιο|δωμ\.?|διαμ[έε]ρισμα|room|apt|apartment)\s*(?:no\.?\s*)?(\d{1,2})\b/i.exec(text);
  if (!match) return null;
  const number = Number(match[1]);
  return number >= 1 && number <= 10 ? number : null;
}

const copy = ROOM_FINDER_COPY.el;

const LANGUAGE_OPTIONS = [
  { code: "el", label: "Ελληνικά" },
  { code: "en", label: "Αγγλικά" },
  { code: "de", label: "Γερμανικά" },
  { code: "fr", label: "Γαλλικά" },
  { code: "it", label: "Ιταλικά" },
  { code: "es", label: "Ισπανικά" },
  { code: "tr", label: "Τουρκικά" },
] as const;

function languageLabel(code: string) {
  return LANGUAGE_OPTIONS.find((option) => option.code === code.toLowerCase())?.label || code.toUpperCase();
}

// Best-effort guess of the guest language from the phone prefix.
function guessLanguageFromPhone(raw: string): string | null {
  const phone = raw.replace(/[\s().-]/g, "").replace(/^00/, "+");
  if (!phone) return null;
  if (/^(\+30|69\d{8}$|2\d{9}$)/.test(phone)) return "el";
  if (/^\+(44|1|61|64|353|27)/.test(phone)) return "en";
  if (/^\+(49|43|41)/.test(phone)) return "de";
  if (/^\+(33|32|352)/.test(phone)) return "fr";
  if (/^\+39/.test(phone)) return "it";
  if (/^\+34/.test(phone)) return "es";
  if (/^\+90/.test(phone)) return "tr";
  return null;
}

function parsePrice(value: string) {
  let text = value.replace(/\s|€|ευρώ/gi, "");
  // Greek thousands: "1.200" and "1.200,50" are not 1.2.
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(text)) text = text.replace(/\./g, "");
  const number = Number(text.replace(",", "."));
  return value.trim() && Number.isFinite(number) && number >= 0 ? number : null;
}
const EMPTY_DRAFT: Draft = {
  checkin: "",
  checkout: "",
  nights: null,
  totalGuests: null,
  adults: null,
  children: null,
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  language: "",
  totalPrice: null,
  breakfast: false,
  breakfastPrice: null,
  comments: "",
  notes: "",
};

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function assistant(text: string): ChatMessage {
  return { id: makeId(), role: "assistant", text };
}

function user(text: string): ChatMessage {
  return { id: makeId(), role: "user", text };
}

function initialMessages(): ChatMessage[] {
  return [
    assistant("Νέα κράτηση. Διάλεξε ημερομηνία άφιξης — ή κάνε επικόλληση email/μηνύματος ή screenshot και τα συμπληρώνω μόνος μου."),
  ];
}

function money(value: number) {
  return new Intl.NumberFormat("el-GR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function prettyDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return value;
  return new Intl.DateTimeFormat("el-GR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

function nightsBetween(checkin: string, checkout: string) {
  const start = new Date(`${checkin}T00:00:00Z`).getTime();
  const end = new Date(`${checkout}T00:00:00Z`).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 0;
  return Math.round((end - start) / 86400000);
}

function addDays(date: string, days: number) {
  const [year, month, day] = date.split("-").map(Number);
  if (!year || !month || !day || !Number.isFinite(days)) return "";
  const value = new Date(Date.UTC(year, month - 1, day + days));
  return value.toISOString().slice(0, 10);
}

function normalizeDraft(value: Draft): Draft {
  const next = { ...value };

  if (next.checkin && next.checkout) {
    const calculatedNights = nightsBetween(next.checkin, next.checkout);
    if (calculatedNights > 0) next.nights = calculatedNights;
  } else if (next.checkin && next.nights && next.nights > 0) {
    next.checkout = addDays(next.checkin, next.nights);
  }

  if (next.adults !== null && next.children !== null) {
    next.totalGuests = next.adults + next.children;
  } else if (next.totalGuests !== null && next.adults !== null && next.children === null) {
    const children = next.totalGuests - next.adults;
    if (children >= 0) next.children = children;
  } else if (next.totalGuests !== null && next.children !== null && next.adults === null) {
    const adults = next.totalGuests - next.children;
    if (adults >= 1) next.adults = adults;
  }

  return next;
}

function mergeIntake(current: Draft, result: IntakeResult) {
  const next = { ...current };
  const fields = result.fields || ({} as IntakeFields);
  const assignString = (key: keyof Pick<Draft, "checkin" | "checkout" | "firstName" | "lastName" | "email" | "phone" | "language" | "comments" | "notes">, value: string | null) => {
    if (value !== null && typeof value !== "undefined") next[key] = String(value).trim();
  };
  const assignNumber = (key: keyof Pick<Draft, "nights" | "totalGuests" | "adults" | "children" | "totalPrice">, value: number | null) => {
    if (value !== null && typeof value !== "undefined" && Number.isFinite(Number(value))) next[key] = Number(value);
  };

  assignString("checkin", fields.checkin);
  assignString("checkout", fields.checkout);
  assignNumber("nights", fields.nights);
  // "4 νύχτες" corrects a stay whose check-out is already known.
  if (fields.nights && !fields.checkout && Number(fields.nights) !== current.nights) next.checkout = "";
  // The interpreter sometimes returns 0 for "not mentioned"; a booking always has ≥1 adult.
  if (fields.totalGuests === null || fields.totalGuests === undefined || Number(fields.totalGuests) >= 1) assignNumber("totalGuests", fields.totalGuests);
  if (fields.adults === null || fields.adults === undefined || Number(fields.adults) >= 1) assignNumber("adults", fields.adults);
  assignNumber("children", fields.children);
  // "3 άτομα" corrects a party whose adults and children are already known.
  if (fields.totalGuests && fields.adults === null && fields.children === null && Number(fields.totalGuests) !== current.totalGuests) {
    next.adults = null;
    next.children = null;
  }
  assignString("firstName", fields.firstName);
  assignString("lastName", fields.lastName);
  assignString("email", fields.email);
  assignString("phone", fields.phone);
  assignString("language", fields.language);
  assignNumber("totalPrice", fields.totalPrice);
  if (typeof fields.breakfastIncluded === "boolean") {
    next.breakfast = fields.breakfastIncluded;
    if (!fields.breakfastIncluded) next.breakfastPrice = null;
  }
  if (fields.breakfastPrice !== null && fields.breakfastPrice !== undefined && Number.isFinite(Number(fields.breakfastPrice)) && Number(fields.breakfastPrice) > 0) {
    next.breakfast = true;
    next.breakfastPrice = Number(fields.breakfastPrice);
  }
  assignString("comments", fields.comments);
  assignString("notes", fields.notes);

  for (const field of result.clearFields || []) {
    if (field === "email" || field === "phone" || field === "comments" || field === "notes") next[field] = "";
  }

  return normalizeDraft(next);
}

function coreChanged(before: Draft, after: Draft) {
  return before.checkin !== after.checkin
    || before.checkout !== after.checkout
    || before.adults !== after.adults
    || before.children !== after.children;
}

function nextMissing(draft: Draft, hasRoom: boolean, answered: Answered): AwaitingField {
  if (!draft.checkin) return "checkin";
  if (!draft.checkout) return "checkout";
  if (draft.adults === null) return "adults";
  if (draft.children === null) return "children";
  if (!hasRoom) return null;
  if (!draft.firstName) return "firstName";
  if (!draft.lastName) return "lastName";
  if (!draft.email && !answered.email) return "email";
  if (!draft.phone && !answered.phone) return "phone";
  if (!draft.language) return "language";
  if (draft.totalPrice === null) return "price";
  if (!draft.breakfast && !answered.breakfast) return "breakfast";
  if (draft.breakfast && draft.breakfastPrice === null && !answered.breakfastPrice) return "breakfastPrice";
  if (!draft.comments && !answered.comments) return "comments";
  return null;
}

function questionFor(field: AwaitingField) {
  const questions: Record<Exclude<AwaitingField, null>, string> = {
    checkin: "Ημερομηνία άφιξης;",
    checkout: "Πόσες νύχτες;",
    adults: "Πόσοι ενήλικες;",
    children: "Πόσα παιδιά;",
    firstName: "Όνομα πελάτη;",
    lastName: "Επώνυμο πελάτη;",
    email: "Email πελάτη;",
    phone: "Τηλέφωνο πελάτη;",
    language: "Γλώσσα πελάτη;",
    price: "Συνολική τιμή διαμονής, χωρίς πρωινό;",
    breakfast: "Θα έχει πρωινό;",
    breakfastPrice: "Συνολική τιμή πρωινού;",
    comments: "Σχόλια πελάτη; Π.χ. ώρα άφιξης.",
  };
  return field ? questions[field] : "";
}

type LocalAnswer = { patch?: Partial<Draft>; answered?: Partial<Answered> };

const NONE_ANSWER = /^(όχι|οχι|κανένα|κανενα|τίποτα|τιποτα|no|-|δεν (έχει|εχει|έχω|εχω|υπάρχει|υπαρχει|θέλει|θελει)( (email|e-mail|mail|τηλέφωνο|τηλεφωνο|πρωινό|πρωινο|σχόλια|σχολια))?|(χωρίς|χωρις) (email|e-mail|mail|τηλέφωνο|τηλεφωνο|πρωινό|πρωινο|σχόλια|σχολια|ποσό|ποσο))$/i;
const CORRECTION_WORDS = /(άλλαξ|αλλαξ|αλλαγ|λάθος|λαθος|διόρθω|διορθω|όχι|οχι|δωμάτι|δωματι|κράτησ|κρατησ|όνομα|ονομα|επώνυμο|επωνυμο)/i;

// A plain typed answer to the current question. Null means "let the AI read it".
function localAnswer(field: AwaitingField, text: string): LocalAnswer | null {
  if (field === "firstName" || field === "lastName") {
    const words = text.split(/\s+/).length;
    const plain = text.length <= 40 && /^[\p{L}\p{M}'’. -]+$/u.test(text) && !CORRECTION_WORDS.test(text);
    // Two words as a first name may be the full name, so the AI reads it and staff accept.
    return plain && words <= (field === "firstName" ? 1 : 3) ? { patch: { [field]: text } } : null;
  }
  if (field === "email") {
    if (NONE_ANSWER.test(text)) return { answered: { email: true } };
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) ? { patch: { email: text } } : null;
  }
  if (field === "phone") {
    if (NONE_ANSWER.test(text)) return { answered: { phone: true } };
    return /^\+?[\d\s().-]{7,24}$/.test(text) ? { patch: { phone: text } } : null;
  }
  if (field === "language") {
    const option = LANGUAGE_OPTIONS.find((item) => item.label.toLowerCase() === text.toLowerCase() || item.code === text.toLowerCase());
    return option ? { patch: { language: option.code } } : null;
  }
  if (field === "price") {
    const price = parsePrice(text);
    return price !== null ? { patch: { totalPrice: price } } : null;
  }
  if (field === "breakfast") {
    if (NONE_ANSWER.test(text)) return { patch: { breakfast: false, breakfastPrice: null }, answered: { breakfast: true } };
    return /^(ναι|ναί|με πρωινό|με πρωινο|yes)$/i.test(text) ? { patch: { breakfast: true }, answered: { breakfast: true } } : null;
  }
  if (field === "breakfastPrice") {
    if (NONE_ANSWER.test(text)) return { answered: { breakfastPrice: true } };
    const price = parsePrice(text);
    return price ? { patch: { breakfastPrice: price } } : null;
  }
  if (field === "comments") {
    if (NONE_ANSWER.test(text)) return { answered: { comments: true } };
    return /^(άλλαξ|αλλαξ|λάθος|λαθος|διόρθω|διορθω|όχι|οχι)/i.test(text) ? null : { patch: { comments: text } };
  }
  return null;
}

function guestsText(draft: Draft) {
  const parts = [
    draft.adults !== null ? `${draft.adults} ${draft.adults === 1 ? "ενήλικας" : "ενήλικες"}` : "",
    draft.children !== null ? `${draft.children} ${draft.children === 1 ? "παιδί" : "παιδιά"}` : "",
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : draft.totalGuests ? `${draft.totalGuests} άτομα` : "";
}

function breakfastText(draft: Draft, answered: Answered) {
  if (draft.breakfast) return `Ναι${draft.breakfastPrice ? ` · ${money(draft.breakfastPrice)}` : ""}`;
  return answered.breakfast ? "Χωρίς πρωινό" : "";
}

type ReadingRow = { label: string; value: string; before: string };

// The booking fields a reading would change, from the actual values and not from the AI's own summary.
function readingRows(draft: Draft, answered: Answered, reading: Reading): ReadingRow[] {
  const describe = (value: Draft, done: Answered) => ({
    "Άφιξη": value.checkin ? prettyDate(value.checkin) : "",
    "Αναχώρηση": value.checkout ? prettyDate(value.checkout) : "",
    "Νύχτες": value.nights ? String(value.nights) : "",
    "Επισκέπτες": guestsText(value),
    "Όνομα": value.firstName,
    "Επώνυμο": value.lastName,
    "Email": value.email || (done.email ? "Χωρίς email" : ""),
    "Τηλέφωνο": value.phone || (done.phone ? "Χωρίς τηλέφωνο" : ""),
    "Γλώσσα": value.language ? languageLabel(value.language) : "",
    "Τιμή διαμονής": value.totalPrice !== null ? money(value.totalPrice) : "",
    "Πρωινό": breakfastText(value, done),
    "Σχόλια πελάτη": value.comments || (done.comments ? "Χωρίς σχόλια" : ""),
    "Εσωτερική σημείωση": value.notes,
  });
  const before: Record<string, string> = describe(draft, answered);
  return Object.entries(describe(reading.draft, reading.answered))
    .filter(([label, value]) => value !== before[label])
    .map(([label, value]) => ({ label, value: value || "—", before: before[label] }));
}

function displayUserText(value: string) {
  const trimmed = value.trim();
  if (trimmed.length <= 1800) return trimmed;
  return `${trimmed.slice(0, 1800)}\n… [το υπόλοιπο κείμενο αναλύθηκε κανονικά]`;
}

function todayInAthens() {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Athens", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const value = (type: string) => parts.find((part) => part.type === type)?.value || "";
  return `${value("year")}-${value("month")}-${value("day")}`;
}

const NETWORK_ERROR = "Η σύνδεση κόπηκε πριν πάρω απάντηση. Τα στοιχεία που έχεις γράψει κρατήθηκαν — δοκίμασε ξανά.";

// Vercel Functions reject request bodies over 4.5 MB, and phone screenshots
// often exceed that. Downscale to a size that keeps text readable for OCR.
const MAX_UPLOAD_BYTES = 3.5 * 1024 * 1024;
const MAX_IMAGE_SIDE = 2200;

async function prepareScreenshot(file: File): Promise<File> {
  if (typeof createImageBitmap !== "function") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= MAX_UPLOAD_BYTES) {
      bitmap.close();
      return file;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    if (!context) {
      bitmap.close();
      return file;
    }
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    for (const quality of [0.88, 0.75, 0.6]) {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
      if (blob && blob.size <= MAX_UPLOAD_BYTES) {
        return new File([blob], file.name.replace(/\.[a-z0-9]+$/i, "") + ".jpg", { type: "image/jpeg" });
      }
    }
    return file;
  } catch {
    return file;
  }
}

function StaffMessage({ message }: { message: ChatMessage }) {
  return (
    <div className={`msg flex items-end gap-2 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
      {message.role === "assistant" && (
        <div className="relative mb-1 h-8 w-8 shrink-0 overflow-hidden rounded-full ring-1 ring-[#d7cdc0]">
          <Image src="/images/welcome/voulamandis-welcome-hero.webp" alt="" fill sizes="32px" className="object-cover" />
        </div>
      )}
      <div className="max-w-[84%]">
        <div className={`whitespace-pre-line px-4 py-3 text-[15px] leading-6 shadow-sm ${message.role === "user"
          ? "rounded-[20px] rounded-br-[6px] bg-[#6b604f] text-white"
          : "rounded-[20px] rounded-bl-[6px] border border-[#dfd6ca] bg-white"
        }`}>
          {message.text}
        </div>
      </div>
    </div>
  );
}

function Chip({ label, onClick, active = false, disabled = false }: { label: string; onClick: () => void; active?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`min-h-11 min-w-11 shrink-0 rounded-full border px-4 text-sm font-bold disabled:opacity-40 ${active
        ? "border-[#66714f] bg-[#66714f] text-white"
        : "border-[#ddd3c6] bg-white text-[#3f3a33]"
      }`}
    >
      {label}
    </button>
  );
}

function DatePick({ min, onPick, label = "📅 Ημερολόγιο" }: { min: string; onPick: (date: string) => void; label?: string }) {
  // Picking a date in the phone's calendar is the answer: no extra OK tap.
  return (
    <label className="relative inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-full border border-[#66714f] bg-[#66714f] px-4 text-sm font-bold text-white">
      {label}
      <input
        type="date"
        aria-label="Ημερομηνία"
        min={min}
        onChange={(event) => {
          const value = event.target.value;
          if (value && value >= min) onPick(value);
        }}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </label>
  );
}

type DetailsValues = Pick<Draft, "firstName" | "lastName" | "email" | "phone" | "language" | "totalPrice" | "breakfast" | "breakfastPrice" | "comments">;

function DetailsForm({ draft, suggestedPrice, suggestedBreakfast, summary, onSubmit }: { draft: Draft; suggestedPrice: number | null; suggestedBreakfast: number | null; summary: string; onSubmit: (values: DetailsValues) => void }) {
  const [firstName, setFirstName] = useState(draft.firstName);
  const [lastName, setLastName] = useState(draft.lastName);
  const [email, setEmail] = useState(draft.email);
  const [phone, setPhone] = useState(draft.phone);
  const [language, setLanguage] = useState(draft.language || guessLanguageFromPhone(draft.phone) || "");
  const [languageTouched, setLanguageTouched] = useState(Boolean(draft.language));
  const [price, setPrice] = useState(draft.totalPrice !== null ? String(draft.totalPrice) : suggestedPrice !== null ? String(suggestedPrice) : "");
  const [breakfast, setBreakfast] = useState(draft.breakfast);
  const [breakfastPrice, setBreakfastPrice] = useState(draft.breakfastPrice !== null ? String(draft.breakfastPrice) : "");
  const [comments, setComments] = useState(draft.comments);
  const parsedPrice = parsePrice(price);
  const parsedBreakfast = breakfast ? parsePrice(breakfastPrice) : null;
  const grandTotal = parsedPrice !== null ? Math.round((parsedPrice + (parsedBreakfast ?? 0)) * 100) / 100 : null;
  const ready = Boolean(firstName.trim() && lastName.trim() && language && parsedPrice !== null);
  const input = "min-h-11 w-full rounded-xl border border-[#ddd3c6] bg-[#fbf9f6] px-3 text-[16px] outline-none focus:border-[#66714f]";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || parsedPrice === null) return;
    onSubmit({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      language,
      totalPrice: parsedPrice,
      breakfast,
      breakfastPrice: parsedBreakfast,
      comments: comments.trim(),
    });
  }

  return (
    <form onSubmit={submit} className="msg rounded-[24px] border border-[#dcd2c5] bg-white p-4 shadow-sm sm:ml-10">
      <p className="text-[11px] font-black uppercase tracking-[.18em] text-[#8a6f50]">Στοιχεία πελάτη</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <input aria-label="Όνομα" placeholder="Όνομα *" value={firstName} onChange={(event) => setFirstName(event.target.value)} autoComplete="off" className={input} />
        <input aria-label="Επώνυμο" placeholder="Επώνυμο *" value={lastName} onChange={(event) => setLastName(event.target.value)} autoComplete="off" className={input} />
        <input
          aria-label="Τηλέφωνο"
          placeholder="Τηλέφωνο"
          type="tel"
          inputMode="tel"
          value={phone}
          onChange={(event) => {
            setPhone(event.target.value);
            if (!languageTouched) setLanguage(guessLanguageFromPhone(event.target.value) || "");
          }}
          autoComplete="off"
          className={`${input} col-span-2`}
        />
        <input aria-label="Email" placeholder="Email" type="email" inputMode="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="off" className={`${input} col-span-2`} />
      </div>
      <p className="mt-3 text-xs font-bold text-[#8a7f72]">Γλώσσα *</p>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {LANGUAGE_OPTIONS.map((option) => (
          <Chip key={option.code} label={option.label} active={language === option.code} onClick={() => { setLanguage(option.code); setLanguageTouched(true); }} />
        ))}
      </div>
      <p className="mt-3 text-xs font-bold text-[#8a7f72]">Τιμή διαμονής χωρίς πρωινό (€) *</p>
      <div className="mt-1.5 flex items-center gap-2">
        <input aria-label="Τιμή διαμονής" inputMode="decimal" value={price} onChange={(event) => setPrice(event.target.value)} className={`${input} flex-1`} />
        {suggestedPrice !== null && parsePrice(price) !== suggestedPrice && <Chip label={`Προτεινόμενη ${money(suggestedPrice)}`} onClick={() => setPrice(String(suggestedPrice))} />}
      </div>
      <label className="mt-3 flex min-h-11 items-center gap-2 text-sm font-bold">
        <input
          type="checkbox"
          className="h-5 w-5"
          checked={breakfast}
          onChange={(event) => {
            setBreakfast(event.target.checked);
            if (event.target.checked && !breakfastPrice && suggestedBreakfast) setBreakfastPrice(String(suggestedBreakfast));
          }}
        />
        Πρωινό περιλαμβάνεται
      </label>
      {breakfast && (
        <div className="mt-1.5 flex items-center gap-2">
          <input aria-label="Τιμή πρωινού" placeholder="Τιμή πρωινού (€)" inputMode="decimal" value={breakfastPrice} onChange={(event) => setBreakfastPrice(event.target.value)} className={`${input} flex-1`} />
          {suggestedBreakfast !== null && parsePrice(breakfastPrice) !== suggestedBreakfast && <Chip label={`Προτεινόμενη ${money(suggestedBreakfast)}`} onClick={() => setBreakfastPrice(String(suggestedBreakfast))} />}
        </div>
      )}
      <textarea aria-label="Σχόλια" placeholder="Σχόλια (π.χ. ώρα άφιξης)" rows={2} value={comments} onChange={(event) => setComments(event.target.value)} className={`${input} mt-3 resize-none py-2.5`} />
      <p className="mt-3 rounded-2xl bg-[#f8f5f0] px-3 py-2.5 text-sm font-bold text-[#4a443c]">{summary} · {parsedPrice !== null ? money(parsedPrice) : "—"}{breakfast ? ` + πρωινό ${parsedBreakfast !== null ? money(parsedBreakfast) : "(χωρίς ποσό)"} = ${grandTotal !== null ? money(grandTotal) : "—"}` : ""}</p>
      <button type="submit" disabled={!ready} className="mt-3 min-h-12 w-full rounded-2xl bg-[#66714f] px-5 font-black text-white disabled:bg-[#b8b2a9]">
        Αποθήκευση και έλεγχος
      </button>
    </form>
  );
}

export default function BookerApp() {
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [mode, setMode] = useState<Mode>("collecting");
  const [awaiting, setAwaiting] = useState<AwaitingField>("checkin");
  const [detailsKey, setDetailsKey] = useState(0);
  const [offers, setOffers] = useState<RoomOffer[]>([]);
  const [selectedOffer, setSelectedOffer] = useState<RoomOffer | null>(null);
  const [detail, setDetail] = useState<RoomOffer | null>(null);
  const [composer, setComposer] = useState("");
  const [interpreting, setInterpreting] = useState(false);
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [answered, setAnswered] = useState<Answered>(NOTHING_ANSWERED);
  const [reading, setReading] = useState<Reading | null>(null);
  const [withChildren, setWithChildren] = useState(false);
  // Staff-only: book a room even though Booking Core shows it unavailable (closed in Beds24).
  const [overrideRoom, setOverrideRoom] = useState(false);
  const [showClosedRooms, setShowClosedRooms] = useState(false);
  const [capability, setCapability] = useState<Capability | null>(null);
  const [result, setResult] = useState<BookingResult | null>(null);
  const shellRef = useRef<HTMLElement>(null);
  const feedRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);

  const nights = useMemo(() => draft.checkin && draft.checkout ? nightsBetween(draft.checkin, draft.checkout) : 0, [draft.checkin, draft.checkout]);
  const totalGuests = (draft.adults ?? 0) + (draft.children ?? 0);
  // Beds24 is reached only from the final check card.
  const bookingReady = Boolean(
    mode === "review"
      && !reading
      && selectedOffer
      && nextMissing(draft, true, answered) === null
      && capability?.apiReady
      && capability?.propertyReady,
  );
  // "3 άτομα" is known, but not how many of them are adults.
  const knownTotal = draft.adults === null && draft.children === null && draft.totalGuests && draft.totalGuests <= 5 ? draft.totalGuests : null;

  function push(...items: ChatMessage[]) {
    setMessages((current) => [...current, ...items]);
  }

  // Ask for the next missing field, one short chat question at a time.
  function ask(field: Exclude<AwaitingField, null>, current: Draft = draft) {
    setAwaiting(field);
    setMode("collecting");
    if (field === "adults" && current.children === null && current.totalGuests && current.totalGuests <= 5) {
      push(assistant(`${current.totalGuests} άτομα. Πόσοι είναι ενήλικες;`));
      return;
    }
    push(assistant(field === "adults" && !withChildren ? "Πόσα άτομα;" : questionFor(field)));
  }

  function showReview() {
    setAwaiting(null);
    setMode("review");
    push(assistant("Έλεγξε τη σύνοψη και πάτησε «Καταχώρηση στο Beds24»."));
  }

  // Chip / quick-input answers: update the draft locally, no AI call.
  async function applyLocal(patch: Partial<Draft>, label: string, answeredPatch: Partial<Answered> = {}) {
    if (interpreting || searching || saving) return;
    push(user(label));
    const nextDraft = normalizeDraft({ ...draft, ...patch });
    const nextAnswered = { ...answered, ...answeredPatch };
    const changed = coreChanged(draft, nextDraft);
    setDraft(nextDraft);
    setAnswered(nextAnswered);
    setResult(null);
    await advance(nextDraft, changed, nextAnswered);
  }

  function submitDetails(values: DetailsValues) {
    setDraft((current) => ({ ...current, ...values }));
    setAnswered({ email: true, phone: true, breakfast: true, breakfastPrice: true, comments: true });
    push(user("Άλλαξα τα στοιχεία πελάτη"));
    showReview();
  }

  async function acceptReading() {
    if (!reading || interpreting || searching || saving) return;
    const accepted = reading;
    const changed = coreChanged(draft, accepted.draft);
    push(user("Σωστά"));
    setReading(null);
    setDraft(accepted.draft);
    setAnswered(accepted.answered);
    setResult(null);
    setMode(accepted.returnMode);
    await advance(accepted.draft, changed, accepted.answered);
  }

  function discardReading() {
    if (!reading) return;
    push(user("Άκυρο"), assistant("Εντάξει, δεν τα πέρασα στην κράτηση."));
    setReading(null);
    if (reading.returnMode === "collecting" && awaiting) ask(awaiting);
    else setMode(reading.returnMode);
  }

  useEffect(() => {
    void fetch("/api/staff/booker/create/", { cache: "no-store", credentials: "same-origin" })
      .then(async (response) => {
        if (!response.ok) throw new Error("capability");
        return response.json() as Promise<Capability>;
      })
      .then(setCapability)
      .catch(() => setCapability({ apiReady: false, propertyReady: false }));
  }, []);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    const visualViewport = window.visualViewport;
    let frame: number | null = null;
    const sync = () => {
      frame = null;
      const viewport = window.visualViewport;
      const visibleHeight = Math.max(320, Math.round(viewport?.height ?? window.innerHeight));
      const offsetTop = Math.max(0, Math.round(viewport?.offsetTop ?? 0));
      const layoutHeight = Math.max(window.innerHeight, document.documentElement.clientHeight);
      shell.style.setProperty("--rf-visual-height", `${visibleHeight}px`);
      shell.style.setProperty("--rf-visual-offset-top", `${offsetTop}px`);
      shell.dataset.keyboardOpen = viewport && layoutHeight - viewport.height > 120 ? "true" : "false";
    };
    const schedule = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(sync);
    };
    sync();
    visualViewport?.addEventListener("resize", schedule);
    visualViewport?.addEventListener("scroll", schedule);
    window.addEventListener("resize", schedule);
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      visualViewport?.removeEventListener("resize", schedule);
      visualViewport?.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  useEffect(() => {
    if (mode === "rooms" && offers.length) {
      const frame = requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
      return () => cancelAnimationFrame(frame);
    }
    const toEnd = (behavior: ScrollBehavior) => feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior });
    const frame = requestAnimationFrame(() => toEnd("smooth"));
    // A smooth scroll can be cut short when answers come quickly, which would hide the next question.
    const settle = window.setTimeout(() => toEnd("auto"), 450);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
    };
  }, [messages, mode, offers.length, interpreting, searching, saving]);

  function resetChat() {
    setDraft(EMPTY_DRAFT);
    setMessages(initialMessages());
    setMode("collecting");
    setAwaiting("checkin");
    setOffers([]);
    setSelectedOffer(null);
    setDetail(null);
    setComposer("");
    setAnswered(NOTHING_ANSWERED);
    setReading(null);
    setWithChildren(false);
    setOverrideRoom(false);
    setShowClosedRooms(false);
    setResult(null);
  }

  async function findRooms(nextDraft: Draft) {
    if (!nextDraft.checkin || !nextDraft.checkout || nextDraft.adults === null || nextDraft.children === null) return;
    const guests = nextDraft.adults + nextDraft.children;
    if (guests < 1 || guests > 5) {
      push(assistant("Ένα δωμάτιο χωράει έως 5 άτομα. Διόρθωσε ενήλικες/παιδιά."));
      setDraft((current) => ({ ...current, adults: null, children: null, totalGuests: null }));
      setAwaiting("adults");
      setMode("collecting");
      return;
    }

    setSearching(true);
    setMode("collecting");
    setOffers([]);
    setSelectedOffer(null);
    setOverrideRoom(false);
    setShowClosedRooms(false);
    push(assistant("Ελέγχω διαθεσιμότητα και τιμές…"));

    const query = new URLSearchParams({
      checkin: nextDraft.checkin,
      checkout: nextDraft.checkout,
      guests: String(guests),
      lang: "el",
      allowSplit: "0",
    });

    let response: Response;
    try {
      response = await fetch(`/api/ai-room-finder/availability/?${query.toString()}`, {
        cache: "no-store",
        credentials: "same-origin",
      });
    } catch {
      setSearching(false);
      push(assistant(`${NETWORK_ERROR} Γράψε «έλεγξε ξανά» για νέα αναζήτηση διαθεσιμότητας.`));
      return;
    }
    const data = await response.json().catch(() => null);
    setSearching(false);

    if (!response.ok || !data?.success) {
      push(assistant(data?.message || "Δεν μπόρεσα να ελέγξω τη διαθεσιμότητα."));
      return;
    }

    const nextOffers = (data.offers || []) as RoomOffer[];
    if (!nextOffers.length) {
      push(assistant("Δεν υπάρχει ελεύθερο δωμάτιο στο Beds24 για όλη τη διαμονή. Αν το δωμάτιο το έχεις κλείσει εσύ, διάλεξέ το παρακάτω και θα καταχωρηθεί χωρίς έλεγχο διαθεσιμότητας — ή άλλαξε ημερομηνία."));
      setOffers([]);
      setShowClosedRooms(true);
      setAwaiting("checkin");
      setMode("collecting");
      return;
    }

    setOffers(nextOffers);
    setMode("rooms");
    setAwaiting(null);
    push(assistant(`${nextOffers.length} διαθέσιμα. Διάλεξε δωμάτιο.`));
  }

  async function advance(nextDraft: Draft, changedCore: boolean, nextAnswered: Answered) {
    if (nextDraft.checkin && nextDraft.checkout && nextDraft.checkout <= nextDraft.checkin) {
      setAwaiting("checkout");
      setMode("collecting");
      push(assistant("Το check-out πρέπει να είναι μετά το check-in. Ποια είναι η σωστή ημερομηνία check-out;"));
      return;
    }

    if (nextDraft.checkin && nextDraft.checkin < todayInAthens()) {
      setAwaiting("checkin");
      setMode("collecting");
      push(assistant(`Το check-in ${prettyDate(nextDraft.checkin)} είναι στο παρελθόν — ίσως λάθος έτος. Ποια είναι η σωστή ημερομηνία check-in;`));
      return;
    }

    const missingCore = nextMissing(nextDraft, false, nextAnswered);
    if (missingCore && ["checkin", "checkout", "adults", "children"].includes(missingCore)) {
      ask(missingCore, nextDraft);
      return;
    }

    if (changedCore) {
      // The price belonged to the previous stay and room: ask for it again.
      if (selectedOffer && draft.totalPrice !== null && nextDraft.totalPrice === draft.totalPrice) {
        setDraft({ ...nextDraft, totalPrice: null, breakfastPrice: null });
        setAnswered({ ...nextAnswered, breakfastPrice: false });
      }
      setSelectedOffer(null);
      setOffers([]);
      await findRooms(nextDraft);
      return;
    }

    if (!selectedOffer) {
      if (offers.length) {
        setMode("rooms");
        push(assistant("Διάλεξε δωμάτιο από τα διαθέσιμα."));
        return;
      }
      await findRooms(nextDraft);
      return;
    }

    const missing = nextMissing(nextDraft, true, nextAnswered);
    if (missing) {
      ask(missing, nextDraft);
      return;
    }

    showReview();
  }

  async function submitIntake(message: string, image?: File) {
    if (interpreting || searching || saving) return;
    const text = message.trim();
    if (!text && !image) return;

    if (!image && reading) {
      if (/^(ναι|ναί|σωστά|σωστα|ok|οκ|εντάξει|ενταξει|yes)[.!]?$/i.test(text)) {
        setComposer("");
        await acceptReading();
        return;
      }
      if (/^(όχι|οχι|λάθος|λαθος|no)[.!]?$/i.test(text)) {
        setComposer("");
        push(user(text), assistant("Γράψε μου τι να διορθώσω."));
        return;
      }
    }

    // A plain answer to the question on screen needs no AI; it is shown again in the final check.
    const plainAnswer = !image && !reading && mode === "collecting" ? localAnswer(awaiting, text) : null;
    if (plainAnswer) {
      setComposer("");
      await applyLocal(plainAnswer.patch || {}, displayUserText(text), plainAnswer.answered);
      return;
    }

    // A bare number answering the guest-count question needs no AI.
    if (!image && !reading && /^\d{1,2}$/.test(text) && (awaiting === "adults" || awaiting === "children")) {
      const count = Number(text);
      if (awaiting === "adults" ? count >= 1 : count >= 0) {
        setComposer("");
        await applyLocal(
          awaiting === "adults"
            ? (withChildren || (knownTotal && count <= knownTotal) ? { adults: count } : { adults: count, children: 0 })
            : { children: count },
          text,
        );
        return;
      }
    }

    // A bare year ("2027") after the past-date warning fixes the year of the dates already given.
    const bareYear = !image && !reading && /^(20\d{2})$/.exec(text);
    if (bareYear && draft.checkin) {
      const year = Number(bareYear[1]);
      const nightsCount = draft.checkout ? nightsBetween(draft.checkin, draft.checkout) : null;
      const checkin = `${year}${draft.checkin.slice(4)}`;
      setComposer("");
      await applyLocal(
        nightsCount ? { checkin, checkout: addDays(checkin, nightsCount), nights: nightsCount } : { checkin },
        text,
      );
      return;
    }

    // "Βάλε την κράτηση στο δωμάτιο 6" once dates and guests are known → that room, even if closed.
    const roomAsked = !image && !reading && !selectedOffer ? requestedRoomNumber(text) : null;
    if (roomAsked && draft.checkin && draft.checkout && draft.adults !== null && draft.children !== null && (draft.adults + draft.children) >= 1) {
      setComposer("");
      chooseClosedRoom(roomAsked, text);
      return;
    }

    if (image) {
      push(user(`📎 Screenshot: ${image.name}${text ? `\n${displayUserText(text)}` : ""}`));
    } else {
      push(user(displayUserText(text)));
    }

    setComposer("");
    setInterpreting(true);
    const upload = image ? await prepareScreenshot(image) : undefined;
    // A correction is read on top of what is waiting to be accepted.
    const baseDraft = reading?.draft ?? draft;
    const baseAnswered = reading?.answered ?? answered;
    const form = new FormData();
    form.set("message", text);
    form.set("context", JSON.stringify({
      ...baseDraft,
      currentQuestion: awaiting,
      selectedRoomNumber: selectedOffer?.roomNumber ?? null,
      emailSkipped: baseAnswered.email,
      phoneSkipped: baseAnswered.phone,
    }));
    if (upload) form.set("image", upload);

    let response: Response;
    try {
      response = await fetch("/api/staff/booker/interpret/", {
        method: "POST",
        credentials: "same-origin",
        body: form,
      });
    } catch {
      setInterpreting(false);
      if (text) setComposer(text);
      push(assistant(NETWORK_ERROR));
      return;
    }
    const data = (await response.json().catch(() => null)) as IntakeResult | null;
    setInterpreting(false);

    if (response.status === 413) {
      push(assistant("Το screenshot είναι πολύ μεγάλο για αποστολή. Κάνε crop μόνο το κομμάτι με τα στοιχεία της κράτησης και ξαναδοκίμασε."));
      return;
    }

    if (!response.ok || !data?.fields) {
      push(assistant(data?.message || "Δεν μπόρεσα να αναλύσω αυτό το μήνυμα. Δοκίμασε ξανά."));
      return;
    }

    const nextDraft = mergeIntake(baseDraft, data);
    const cleared = (field: IntakeResult["clearFields"][number]) => Boolean(data.clearFields?.includes(field));
    const nextReading: Reading = {
      draft: nextDraft,
      answered: {
        email: cleared("email") || (!nextDraft.email && baseAnswered.email),
        phone: cleared("phone") || (!nextDraft.phone && baseAnswered.phone),
        breakfast: baseAnswered.breakfast || nextDraft.breakfast || typeof data.fields.breakfastIncluded === "boolean",
        breakfastPrice: baseAnswered.breakfastPrice,
        comments: cleared("comments") || (!nextDraft.comments && baseAnswered.comments),
      },
      returnMode: reading?.returnMode ?? mode,
    };

    if (readingRows(draft, answered, nextReading).length) {
      setReading(nextReading);
      setMode("confirm");
      push(assistant(data.clarification
        ? `Αυτά διάβασα. ${data.clarification}`
        : "Αυτά διάβασα. Είναι σωστά;"));
      return;
    }

    // Nothing new to accept.
    if (reading) {
      setReading(null);
      setMode(reading.returnMode);
    }
    if (data.clarification) {
      push(assistant(data.clarification));
      return;
    }
    await advance(draft, false, answered);
  }

  function chooseClosedRoom(roomNumber: number, label?: string) {
    const offer = manualOffer(roomNumber, nights);
    if (!offer) return;
    // If the room is actually free, take the normal offer (with its price).
    const live = offers.find((item) => item.roomNumber === roomNumber);
    if (live) {
      if (label) push(user(label));
      chooseOffer(live);
      return;
    }
    setOverrideRoom(true);
    setShowClosedRooms(false);
    setSelectedOffer(offer);
    setOffers([]);
    push(user(label || `${offer.name} (κλειστό)`));
    push(assistant(`${offer.name}: θα καταχωρηθεί χωρίς έλεγχο διαθεσιμότητας. Ελέγχω μόνο ζωντανά στο Beds24 ότι δεν υπάρχει ήδη άλλη κράτηση στο ίδιο δωμάτιο.`));
    const missing = nextMissing(draft, true, answered);
    if (missing) ask(missing);
    else showReview();
  }

  function chooseOffer(offer: RoomOffer) {
    setOverrideRoom(false);
    setShowClosedRooms(false);
    setSelectedOffer(offer);
    setOffers([]);
    push(user(`${offer.name} · ${money(offer.directTotal)}`));

    const missing = nextMissing(draft, true, answered);
    if (missing) ask(missing);
    else showReview();
  }

  function pickCheckin(date: string) {
    const keepCheckout = Boolean(draft.checkout && draft.checkout > date);
    void applyLocal({
      checkin: date,
      checkout: keepCheckout ? draft.checkout : "",
      nights: keepCheckout ? draft.nights : null,
    }, prettyDate(date));
  }

  function pickNights(nightsCount: number) {
    void applyLocal({ checkout: addDays(draft.checkin, nightsCount), nights: nightsCount }, `${nightsCount} ${nightsCount === 1 ? "νύχτα" : "νύχτες"}`);
  }

  function editDetails() {
    setDetailsKey((key) => key + 1);
    setAwaiting(null);
    setMode("details");
  }

  async function createBooking() {
    if (!bookingReady || !selectedOffer || saving) return;
    setSaving(true);
    push(assistant(overrideRoom
      ? "Καταχωρώ την κράτηση στο Beds24 (κλειστό δωμάτιο, χωρίς έλεγχο διαθεσιμότητας)…"
      : "Ελέγχω ξανά τη διαθεσιμότητα και καταχωρώ την κράτηση στο Beds24…"));

    let response: Response;
    try {
      response = await fetch("/api/staff/booker/create/", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: Number(selectedOffer.roomId),
          unitId: Number(selectedOffer.unitId),
          arrival: draft.checkin,
          departure: draft.checkout,
          firstName: draft.firstName,
          lastName: draft.lastName,
          email: draft.email,
          phone: draft.phone,
          language: draft.language,
          adults: draft.adults,
          children: draft.children,
          price: draft.totalPrice,
          breakfast: draft.breakfast,
          breakfastPrice: draft.breakfast ? draft.breakfastPrice : null,
          comments: draft.comments,
          notes: draft.notes,
          overrideAvailability: overrideRoom,
        }),
      });
    } catch {
      setSaving(false);
      push(assistant("⚠️ Η σύνδεση κόπηκε πριν πάρω απάντηση από το Beds24. Η κράτηση ΜΠΟΡΕΙ να έχει δημιουργηθεί. Έλεγξε πρώτα στο Beds24. Αν πατήσεις ξανά «Καταχώρηση», το σύστημα ελέγχει ζωντανά το Beds24 και δεν θα περάσει δεύτερη κράτηση στο ίδιο δωμάτιο."));
      return;
    }
    const data = (await response.json().catch(() => null)) as BookingResult | null;
    setSaving(false);

    if (!response.ok || !data?.bookingId) {
      push(assistant(data?.message || "Η κράτηση δεν δημιουργήθηκε. Δεν έγινε καμία δεύτερη προσπάθεια αυτόματα."));
      return;
    }

    setResult(data);
    setMode("done");
    push(assistant(`✓ Η κράτηση δημιουργήθηκε στο Beds24 (#${data.bookingId}).`));
    if (data.internalNoteFailed) push(assistant("⚠️ Η εσωτερική σημείωση δεν μπήκε στο Beds24. Πέρασέ την από τον Πύργο."));
    if (data.breakfast) {
      const failed = [
        data.breakfast.extras === "failed" ? "το τικ «Πρωινό» στον Πύργο" : "",
        data.breakfast.charge === "failed" ? "η γραμμή χρέωσης πρωινού" : "",
        data.breakfast.note === "failed" ? "η σημείωση πρωινού στο Beds24" : "",
      ].filter(Boolean);
      push(assistant(failed.length
        ? `⚠️ Πρωινό: δεν πέρασε ${failed.join(", ")}. Έλεγξέ το στον Πύργο.`
        : `✓ Πρωινό: τικ στον Πύργο${data.breakfast.charge === "ok" ? ", ξεχωριστή γραμμή χρέωσης" : ""} και σημείωση στο Beds24.`));
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitIntake(composer);
  }

  function handleImage(file?: File | null) {
    if (!file) return;
    // Text already typed goes together with the screenshot.
    void submitIntake(composer, file);
    if (fileRef.current) fileRef.current.value = "";
  }

  const summary = [
    draft.checkin && draft.checkout ? `${prettyDate(draft.checkin)} → ${prettyDate(draft.checkout)}` : "",
    draft.adults !== null && draft.children !== null ? `${draft.adults + draft.children} άτομα` : "",
    selectedOffer?.name || "",
  ].filter(Boolean).join(" · ");

  const suggestedPrice = selectedOffer && !overrideRoom ? selectedOffer.directTotal : null;
  const suggestedBreakfast = selectedOffer && !overrideRoom ? Number(selectedOffer.breakfastTotalIfAdded) || null : null;
  const busy = interpreting || searching || saving;
  const today = todayInAthens();
  const placeholder = reading
    ? "Γράψε τι να διορθώσω…"
    : mode === "review" || mode === "details"
    ? "Γράψε διόρθωση…"
    : "Ή γράψε / επικόλλησε στοιχεία…";

  return (
    <main
      ref={shellRef}
      data-room-finder-shell="true"
      data-keyboard-open="false"
      className="fixed inset-x-0 top-0 flex min-h-0 w-full flex-col overflow-hidden bg-[#f6f2eb] text-[#29251f]"
      style={{ height: "var(--rf-visual-height, 100dvh)", top: "var(--rf-visual-offset-top, 0px)" }}
    >
      <RoomFinderCalmMotion />
      <style jsx global>{`
        :root { --mandarin: #c66a34; }
        .typing-dot { display:block; width:6px; height:6px; border-radius:9999px; background:#746b60; }
        [data-room-finder-shell="true"] { overscroll-behavior:none; }
        .room-finder-composer { padding:.75rem; padding-bottom:max(.75rem, env(safe-area-inset-bottom)); }
        [data-room-finder-shell="true"][data-keyboard-open="true"] .room-finder-composer { padding-bottom:.75rem; }
        .hide-scroll { scrollbar-width:none; }
        .hide-scroll::-webkit-scrollbar { display:none; }
      `}</style>

      <header className="shrink-0 border-b border-[#ddd4c8] bg-[#fbf8f3]/95 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-[64px] max-w-3xl items-center gap-1.5 px-2.5">
          <Link href="/staff" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[26px] font-semibold text-[#625b52] hover:bg-white/70" aria-label="Πίσω">←</Link>
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-white">
            <Image src="/images/welcome/voulamandis-welcome-hero.webp" alt="Voulamandis House" fill sizes="40px" className="object-cover" />
          </div>
          <div className="min-w-0 flex-1 pl-1">
            <h1 className="truncate text-[15px] font-bold leading-tight">Νέα κράτηση</h1>
            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#746b60]">
              <span className={`h-2 w-2 rounded-full ${capability?.apiReady && capability?.propertyReady ? "bg-[#718b52]" : "bg-amber-500"}`} />
              {capability?.apiReady && capability?.propertyReady ? "Beds24 συνδεδεμένο" : "Beds24 μη διαθέσιμο"}
            </div>
          </div>
          <button type="button" onClick={resetChat} disabled={busy} aria-label="Νέα κράτηση" className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full border border-[#d8cec1] bg-white text-[30px] font-black leading-none text-[#5f574d] shadow-sm disabled:opacity-50">↻</button>
        </div>
      </header>

      {summary && (
        <div className="shrink-0 border-b border-[#e5ddd2] bg-[#f9f5ef] px-3 py-2">
          <div className="mx-auto max-w-3xl">
            <div className="relative flex h-8 min-w-0 items-center rounded-full border border-dashed border-[#d8cec1] bg-white px-4 text-xs font-semibold text-[#625b52] shadow-[0_6px_16px_rgba(70,55,35,.06)]">
              <span className="truncate">{summary}</span>
            </div>
          </div>
        </div>
      )}

      <div ref={feedRef} role="log" aria-live="polite" aria-busy={busy} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex min-h-full max-w-3xl flex-col px-3 pb-7 pt-5">
          <div className="space-y-3.5">
            {messages.map((message) => <StaffMessage key={message.id} message={message} />)}
            {(interpreting || searching || saving) && <TypingIndicator />}

            {mode === "rooms" && offers.length > 0 && (
              <div ref={resultsRef} data-room-results-start="true" className="space-y-3.5 scroll-mt-2">
                <RoomCarousel
                  offers={offers}
                  copy={copy}
                  language="el"
                  money={(value) => money(value)}
                  onDetails={setDetail}
                  onSelect={chooseOffer}
                />
              </div>
            )}

            {mode === "rooms" && offers.length > 0 && !busy && !showClosedRooms && (
              <div className="msg ml-10 flex flex-wrap gap-2">
                <Chip label="🔒 Κλειστό δωμάτιο…" onClick={() => setShowClosedRooms(true)} />
              </div>
            )}

            {showClosedRooms && !busy && (mode === "collecting" || mode === "rooms") && draft.checkin && draft.checkout && (
              <div className="msg ml-10 rounded-2xl border border-dashed border-amber-300 bg-amber-50/60 p-3">
                <p className="mb-2 text-xs font-bold text-amber-800">Καταχώρηση σε κλειστό δωμάτιο (χωρίς έλεγχο διαθεσιμότητας):</p>
                <div className="flex flex-wrap gap-2">
                  {STAFF_ROOMS.map((room) => (
                    <Chip key={room.roomNumber} label={String(room.roomNumber)} onClick={() => chooseClosedRoom(room.roomNumber, `${room.name} (κλειστό)`)} />
                  ))}
                </div>
              </div>
            )}

            {mode === "collecting" && !busy && awaiting === "checkin" && (
              <div className="msg ml-10 flex flex-wrap items-center gap-2">
                <Chip label="Σήμερα" onClick={() => pickCheckin(today)} />
                <Chip label="Αύριο" onClick={() => pickCheckin(addDays(today, 1))} />
                <DatePick min={today} onPick={pickCheckin} />
              </div>
            )}

            {mode === "collecting" && !busy && awaiting === "checkout" && draft.checkin && (
              <div className="msg ml-10 flex flex-wrap items-center gap-2">
                {[1, 2, 3, 4, 5, 6, 7].map((count) => <Chip key={count} label={String(count)} onClick={() => pickNights(count)} />)}
                <DatePick label="📅 Αναχώρηση" min={addDays(draft.checkin, 1)} onPick={(date) => void applyLocal({ checkout: date }, `Αναχώρηση ${prettyDate(date)}`)} />
              </div>
            )}

            {mode === "collecting" && !busy && awaiting === "adults" && knownTotal && (
              <div className="msg ml-10 flex flex-wrap gap-2">
                {Array.from({ length: knownTotal }, (_, index) => index + 1).map((count) => (
                  <Chip key={count} label={String(count)} onClick={() => void applyLocal({ adults: count }, `${count} ενήλ.`)} />
                ))}
              </div>
            )}

            {mode === "collecting" && !busy && awaiting === "adults" && !knownTotal && (
              <div className="msg ml-10 flex flex-wrap gap-2">
                {withChildren
                  ? [1, 2, 3, 4].map((count) => <Chip key={count} label={String(count)} onClick={() => void applyLocal({ adults: count }, `${count} ενήλ.`)} />)
                  : [1, 2, 3, 4, 5].map((count) => <Chip key={count} label={String(count)} onClick={() => void applyLocal({ adults: count, children: 0 }, `${count} ${count === 1 ? "άτομο" : "άτομα"}`)} />)}
                {!withChildren && (
                  <Chip label="Με παιδιά" onClick={() => { setWithChildren(true); push(user("Με παιδιά"), assistant("Πόσοι ενήλικες;")); }} />
                )}
              </div>
            )}

            {mode === "collecting" && !busy && awaiting === "children" && (
              <div className="msg ml-10 flex flex-wrap gap-2">
                {Array.from({ length: Math.max(0, Math.min(4, 5 - (draft.adults ?? 1))) + 1 }, (_, count) => (
                  <Chip key={count} label={String(count)} onClick={() => void applyLocal({ children: count }, `${count} παιδιά`)} />
                ))}
              </div>
            )}

            {mode === "collecting" && !busy && awaiting === "email" && (
              <div className="msg ml-10 flex flex-wrap gap-2">
                <Chip label="Χωρίς email" onClick={() => void applyLocal({}, "Χωρίς email", { email: true })} />
              </div>
            )}

            {mode === "collecting" && !busy && awaiting === "phone" && (
              <div className="msg ml-10 flex flex-wrap gap-2">
                <Chip label="Χωρίς τηλέφωνο" onClick={() => void applyLocal({}, "Χωρίς τηλέφωνο", { phone: true })} />
              </div>
            )}

            {mode === "collecting" && !busy && awaiting === "language" && (
              <div className="msg ml-10 flex flex-wrap gap-2">
                {LANGUAGE_OPTIONS.map((option) => (
                  <Chip key={option.code} label={option.label} active={guessLanguageFromPhone(draft.phone) === option.code} onClick={() => void applyLocal({ language: option.code }, option.label)} />
                ))}
              </div>
            )}

            {mode === "collecting" && !busy && awaiting === "price" && suggestedPrice !== null && (
              <div className="msg ml-10 flex flex-wrap gap-2">
                <Chip label={`Προτεινόμενη ${money(suggestedPrice)}`} onClick={() => void applyLocal({ totalPrice: suggestedPrice }, money(suggestedPrice))} />
              </div>
            )}

            {mode === "collecting" && !busy && awaiting === "breakfast" && (
              <div className="msg ml-10 flex flex-wrap gap-2">
                <Chip label="Χωρίς πρωινό" onClick={() => void applyLocal({ breakfast: false, breakfastPrice: null }, "Χωρίς πρωινό", { breakfast: true })} />
                <Chip label="Με πρωινό" onClick={() => void applyLocal({ breakfast: true }, "Με πρωινό", { breakfast: true })} />
              </div>
            )}

            {mode === "collecting" && !busy && awaiting === "breakfastPrice" && (
              <div className="msg ml-10 flex flex-wrap gap-2">
                {suggestedBreakfast !== null && <Chip label={`Προτεινόμενη ${money(suggestedBreakfast)}`} onClick={() => void applyLocal({ breakfastPrice: suggestedBreakfast }, money(suggestedBreakfast))} />}
                <Chip label="Χωρίς ποσό" onClick={() => void applyLocal({}, "Χωρίς ποσό", { breakfastPrice: true })} />
              </div>
            )}

            {mode === "collecting" && !busy && awaiting === "comments" && (
              <div className="msg ml-10 flex flex-wrap gap-2">
                <Chip label="Χωρίς σχόλια" onClick={() => void applyLocal({}, "Χωρίς σχόλια", { comments: true })} />
              </div>
            )}

            {mode === "confirm" && reading && !busy && (
              <section aria-label="Τι διάβασα" className="msg rounded-[24px] border border-[#dcd2c5] bg-white p-4 shadow-sm sm:ml-10">
                <dl className="divide-y divide-[#eee7dd]">
                  {readingRows(draft, answered, reading).map((row) => (
                    <div key={row.label} className="flex items-baseline justify-between gap-4 py-2">
                      <dt className="shrink-0 text-sm text-[#746b60]">{row.label}</dt>
                      <dd className="min-w-0 whitespace-pre-line break-words text-right text-[15px] font-bold">
                        {row.value}
                        {row.before && <span className="block text-xs font-normal text-[#746b60]">πριν: {row.before}</span>}
                      </dd>
                    </div>
                  ))}
                </dl>
                <button type="button" onClick={() => void acceptReading()} className="mt-3 min-h-12 w-full rounded-2xl bg-[#66714f] px-5 font-black text-white">Σωστά, συνέχισε</button>
                <button type="button" onClick={discardReading} className="mt-2 min-h-11 w-full rounded-2xl border border-[#ddd3c6] bg-white px-4 text-sm font-bold">Άκυρο, μην τα περάσεις</button>
                <p className="mt-2 text-center text-xs text-[#746b60]">Αν κάτι είναι λάθος, γράψε κάτω τη διόρθωση.</p>
              </section>
            )}

            {mode === "details" && selectedOffer && !busy && (
              <DetailsForm
                key={detailsKey}
                draft={draft}
                suggestedPrice={suggestedPrice}
                suggestedBreakfast={suggestedBreakfast}
                summary={`${prettyDate(draft.checkin)} → ${prettyDate(draft.checkout)} · ${nights} ${nights === 1 ? "νύχτα" : "νύχτες"} · ${totalGuests} ${totalGuests === 1 ? "άτομο" : "άτομα"} · ${selectedOffer.name}`}
                onSubmit={submitDetails}
              />
            )}

            {mode === "review" && selectedOffer && (
              <section className="msg relative rounded-[26px] border border-[#dcd2c5] bg-white shadow-[0_16px_45px_rgba(70,55,35,.10)] sm:ml-10">
                <div className="rounded-t-[26px] bg-[#faf7f2] p-4">
                  <p className="text-[11px] font-black uppercase tracking-[.18em] text-[#8a6f50]">Τελικός έλεγχος</p>
                  <h2 className="mt-1 text-lg font-black">Έτοιμη για καταχώρηση</h2>
                  <button type="button" onClick={editDetails} className="mt-2 min-h-11 rounded-full border border-[#ddd3c6] bg-white px-4 text-sm font-bold">Αλλαγή στοιχείων πελάτη</button>
                </div>
                <div className="grid gap-2 p-4 sm:grid-cols-2">
                  <div className="rounded-2xl bg-[#f8f5f0] p-3"><span className="text-xs text-[#8a7f72]">Διαμονή</span><strong className="mt-1 block text-sm">{prettyDate(draft.checkin)} → {prettyDate(draft.checkout)} · {nights} νύχτες</strong></div>
                  <div className="rounded-2xl bg-[#f8f5f0] p-3"><span className="text-xs text-[#8a7f72]">Επισκέπτες</span><strong className="mt-1 block text-sm">{draft.adults} ενήλικες · {draft.children} παιδιά</strong></div>
                  <div className="rounded-2xl bg-[#f8f5f0] p-3"><span className="text-xs text-[#8a7f72]">Δωμάτιο</span><strong className="mt-1 block text-sm">{selectedOffer.name}</strong>{overrideRoom && <span className="mt-1 block text-xs font-bold text-amber-700">Κλειστό δωμάτιο · χωρίς έλεγχο διαθεσιμότητας</span>}</div>
                  <div className="rounded-2xl bg-[#f8f5f0] p-3"><span className="text-xs text-[#8a7f72]">Τιμή</span>{draft.breakfast ? (<><span className="mt-1 block text-sm">Διαμονή {money(draft.totalPrice || 0)}</span><span className="block text-sm">Πρωινό {draft.breakfastPrice ? money(draft.breakfastPrice) : "(χωρίς ποσό)"}</span><strong className="mt-1 block text-lg text-[#5f7448]">Σύνολο {money((draft.totalPrice || 0) + (draft.breakfastPrice || 0))}</strong></>) : <><strong className="mt-1 block text-lg text-[#5f7448]">{money(draft.totalPrice || 0)}</strong><span className="block text-xs text-[#746b60]">Χωρίς πρωινό</span></>}</div>
                  <div className="rounded-2xl bg-[#f8f5f0] p-3"><span className="text-xs text-[#8a7f72]">Πελάτης</span><strong className="mt-1 block text-sm">{draft.firstName} {draft.lastName}</strong><span className="mt-1 block text-xs text-[#746b60]">Γλώσσα: {languageLabel(draft.language)}</span></div>
                  <div className="rounded-2xl bg-[#f8f5f0] p-3"><span className="text-xs text-[#8a7f72]">Επικοινωνία</span><strong className="mt-1 block break-all text-sm">{draft.email || "Χωρίς email"}</strong><span className="mt-1 block text-sm">{draft.phone || "Χωρίς τηλέφωνο"}</span></div>
                  {(draft.comments || draft.notes) && <div className="rounded-2xl bg-[#f8f5f0] p-3 sm:col-span-2"><span className="text-xs text-[#8a7f72]">Σημειώσεις</span>{draft.comments && <p className="mt-1 text-sm"><b>Πελάτης:</b> {draft.comments}</p>}{draft.notes && <p className="mt-1 text-sm"><b>Εσωτερικό:</b> {draft.notes}</p>}</div>}
                </div>
                <div className="border-t border-[#eee7dd] p-4">
                  <button type="button" onClick={() => void createBooking()} disabled={!bookingReady || saving} className="min-h-12 w-full rounded-2xl bg-[#66714f] px-5 font-black text-white shadow-sm disabled:cursor-not-allowed disabled:bg-[#b8b2a9]">
                    {saving ? "Καταχώρηση…" : "Καταχώρηση στο Beds24"}
                  </button>
                  {!capability?.apiReady || !capability?.propertyReady ? <p className="mt-2 text-center text-xs font-semibold text-amber-700">Η σύνδεση με το Beds24 δεν είναι έτοιμη — η καταχώρηση είναι προσωρινά κλειστή.</p> : null}
                </div>
              </section>
            )}

            {mode === "done" && result?.bookingId && (
              <section className="msg rounded-[24px] border border-[#b9c6aa] bg-[#eef4e7] p-4 sm:ml-10">
                <p className="text-lg font-black text-[#4f6539]">✓ Κράτηση #{result.bookingId}</p>
                <p className="mt-1 text-sm text-[#56644a]">Η κράτηση δημιουργήθηκε επιτυχώς στο Beds24.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {result.whatsappUrl && <a href={result.whatsappUrl} target="_blank" rel="noreferrer" className="rounded-full bg-[#287d4f] px-4 py-2.5 text-sm font-bold text-white">WhatsApp πελάτη</a>}
                  <button type="button" onClick={resetChat} className="rounded-full border border-[#aebc9e] bg-white px-4 py-2.5 text-sm font-bold">Νέα κράτηση</button>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="room-finder-composer shrink-0 border-t border-[#e2d9cd] bg-[#fbf8f3]/95">
        <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-[24px] border border-[#d8cec1] bg-white p-2 shadow-sm">
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => handleImage(event.target.files?.[0])} />
          <button type="button" onClick={() => fileRef.current?.click()} disabled={busy || mode === "done"} aria-label="Screenshot" title="Screenshot" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#ddd3c6] bg-[#faf7f2] text-xl font-bold disabled:opacity-40">＋</button>
          <label htmlFor="staff-booking-message" className="sr-only">{placeholder}</label>
          <textarea
            ref={composerRef}
            id="staff-booking-message"
            rows={1}
            value={composer}
            disabled={busy || mode === "done"}
            onChange={(event) => setComposer(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                if (composer.trim() && !busy) event.currentTarget.form?.requestSubmit();
              }
            }}
            onPaste={(event) => {
              const image = Array.from(event.clipboardData.files).find((file) => file.type.startsWith("image/"));
              if (image) {
                event.preventDefault();
                handleImage(image);
              }
            }}
            placeholder={busy ? "Αναλύω…" : placeholder}
            className="max-h-28 min-h-11 min-w-0 flex-1 resize-none bg-transparent px-2 py-2.5 text-[16px] leading-6 outline-none disabled:opacity-50"
          />
          <button type="submit" disabled={busy || mode === "done" || !composer.trim()} aria-label="Αποστολή" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#6b604f] text-white disabled:bg-[#d7d0c6]">↑</button>
        </div>
        <p className="mx-auto mt-1.5 max-w-3xl px-2 text-center text-[10px] leading-4 text-[#8a8176]">Η κράτηση καταχωρείται μόνο με το τελικό κουμπί.</p>
      </form>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/35 p-3 sm:items-center sm:justify-center" onClick={(event) => { if (event.target === event.currentTarget) setDetail(null); }}>
          <section role="dialog" aria-modal="true" className="flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[26px] bg-white sm:max-w-xl sm:rounded-[26px]">
            <div className="relative h-60 shrink-0">
              <Image src={detail.image} alt={detail.name} fill sizes="600px" className="object-cover" />
              <button type="button" onClick={() => setDetail(null)} className="absolute right-3 top-3 h-11 w-11 rounded-full bg-white/90 text-xl shadow-sm" aria-label="Κλείσιμο">×</button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-5">
              <h2 className="text-2xl font-black">{detail.name}</h2>
              <p className="mt-1 text-sm text-[#746b60]">{detail.category} · {detail.floor}</p>
              <div className="mt-3 flex flex-wrap gap-2">{(detail.features || []).map((feature) => <span key={feature} className="rounded-full bg-[#f1ede7] px-3 py-1.5 text-xs font-semibold">{feature}</span>)}</div>
            </div>
            <div className="shrink-0 border-t border-[#e5ddd2] bg-white p-4">
              <button type="button" onClick={() => { const offer = detail; setDetail(null); chooseOffer(offer); }} className="min-h-12 w-full rounded-2xl bg-[#66714f] p-3.5 font-black text-white">Επιλογή</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
