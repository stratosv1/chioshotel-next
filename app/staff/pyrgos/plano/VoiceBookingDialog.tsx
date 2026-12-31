"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CLIMATE_FEE_LABEL, CLIMATE_FEE_PER_NIGHT, PYRGOS_ROOMS, roomByNumber } from "@/lib/pyrgos/rooms";
import type { VoiceDraft } from "@/lib/pyrgos/voice-booking";

// Booking by voice (owner, 2026-12-31): one button, one sentence, one card to check.
// The browser turns speech into text; nothing is saved before «Καταχώρηση».

const BREAKFAST_PRICE = 12;
/** Silence after the last word that ends the sentence. */
const SILENCE_MS = 3_500;
const DAYS = ["Κυριακή", "Δευτέρα", "Τρίτη", "Τετάρτη", "Πέμπτη", "Παρασκευή", "Σάββατο"];
const MONTHS = ["Ιανουαρίου", "Φεβρουαρίου", "Μαρτίου", "Απριλίου", "Μαΐου", "Ιουνίου", "Ιουλίου", "Αυγούστου", "Σεπτεμβρίου", "Οκτωβρίου", "Νοεμβρίου", "Δεκεμβρίου"];
const longDate = (iso: string) => `${DAYS[new Date(`${iso}T12:00:00Z`).getUTCDay()]} ${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
const nightsOf = (a: string, b: string) => (a && b ? Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000) : 0);
const euro = (n: number) => `${n.toLocaleString("el-GR", { maximumFractionDigits: 2 })} €`;
const cents = (n: number) => Math.round(n * 100) / 100;

type Phase = "listening" | "thinking" | "review" | "idle";
type Api = (path: string, init?: RequestInit) => Promise<any>;

function Row({ label, children, note }: { label: string; children: ReactNode; note?: string }) {
  return (
  <div className="grid grid-cols-[6.5rem_1fr] items-baseline gap-2 border-b border-[#eef2f6] py-2.5">
    <dt className="text-sm font-semibold text-[#5b6b80]">{label}</dt>
    <dd className="text-lg font-black leading-snug text-[#1f2a3c]">
      {children}
      {note ? <span className="block text-sm font-semibold text-[#92400e]">{note}</span> : null}
    </dd>
  </div>
  );
}

export default function VoiceBookingDialog({
  api,
  onClose,
  onCreated,
  onEdit,
  dirtyRef,
}: {
  api: Api;
  onClose: () => void;
  onCreated: (text: string, checkin: string) => void;
  /** Opens the normal form with everything that was understood. */
  onEdit: (fields: Record<string, unknown>) => void;
  dirtyRef: { current: boolean };
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [heard, setHeard] = useState("");
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<VoiceDraft | null>(null);
  const [rooms, setRooms] = useState<{ key: string; free: number[]; closed: number[]; suggestion: number | null } | null>(null);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const stopRef = useRef<(use: boolean) => void>(() => undefined);
  const draftRef = useRef<VoiceDraft | null>(null);
  draftRef.current = draft;
  dirtyRef.current = Boolean(draft);

  async function understand(text: string) {
    setError("");
    setHeard(text);
    setPhase("thinking");
    const d = draftRef.current;
    const date = (iso: string) => (iso ? { day: Number(iso.slice(8, 10)), month: Number(iso.slice(5, 7)), year: Number(iso.slice(0, 4)) } : { day: 0, month: 0, year: 0 });
    const current = d && { ...d, checkin: date(d.checkin), checkout: date(d.checkout), priceKind: d.priceMode ?? "none", breakfast: d.breakfast ? "yes" : "unsaid" };
    const json = await api("/api/staff/pyrgos/voice/", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text, current }),
    }).catch(() => ({ ok: false, error: "Δεν υπάρχει σύνδεση. Δοκίμασε ξανά." }));
    if (json.ok) {
      setDraft(json.draft);
      setTyped("");
    } else setError(json.error || "Δοκίμασε ξανά.");
    setPhase(json.ok || d ? "review" : "idle");
  }

  function listen() {
    stopRef.current(false);
    setError("");
    setHeard("");
    const Recognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Recognition) {
      setError("Αυτός ο browser δεν ακούει φωνή. Άνοιξε τη σελίδα στον Chrome ή γράψε την κράτηση παρακάτω.");
      setPhase(draftRef.current ? "review" : "idle");
      return;
    }
    let done = false;
    let said = ""; // finished parts
    let part = ""; // the part being spoken
    let rec: any = null;
    let silence: ReturnType<typeof setTimeout> | undefined;
    let fallback: ReturnType<typeof setTimeout> | undefined;
    const all = () => `${said} ${part}`.replace(/\s+/g, " ").trim();
    const finish = (use: boolean, message = "") => {
      if (done) return;
      done = true;
      clearTimeout(silence);
      clearTimeout(fallback);
      stopRef.current = () => undefined;
      try {
        rec?.abort();
      } catch {}
      if (!use) return;
      const text = all();
      if (text) understand(text);
      else {
        setError(message || "Δεν άκουσα κάτι. Πάτησε το μικρόφωνο και μίλα ξανά.");
        setPhase(draftRef.current ? "review" : "idle");
      }
    };
    let ending = false;
    // Lets the browser deliver its final, better text before it is used.
    const end = () => {
      if (done || ending) return;
      ending = true;
      try {
        rec?.stop();
      } catch {}
      fallback = setTimeout(() => finish(true), 1_500);
    };
    stopRef.current = (use) => (use ? end() : finish(false));
    const start = () => {
      rec = new Recognition();
      rec.lang = "el-GR";
      rec.interimResults = true;
      // One phrase at a time, restarted below: "continuous" repeats words on Android.
      rec.continuous = false;
      rec.onresult = (e: any) => {
        if (done) return;
        part = Array.from(e.results as ArrayLike<any>).map((r: any) => r[0].transcript).join(" ");
        setHeard(all());
        clearTimeout(silence);
        silence = setTimeout(end, SILENCE_MS);
      };
      rec.onerror = (e: any) => {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          finish(true, "Το μικρόφωνο είναι κλειστό για αυτή τη σελίδα. Πάτησε το εικονίδιο αριστερά από τη διεύθυνση και επίτρεψε το μικρόφωνο.");
        } else if (e.error === "audio-capture") finish(true, "Δεν βρέθηκε μικρόφωνο.");
        else if (e.error === "network") finish(true, "Δεν υπάρχει σύνδεση για την αναγνώριση φωνής.");
        else if (e.error === "no-speech") finish(true);
      };
      rec.onend = () => {
        if (done) return;
        const had = Boolean(part);
        said = all();
        part = "";
        if (ending || !had) return finish(true);
        try {
          start(); // he only paused
        } catch {
          finish(true);
        }
      };
      rec.start();
    };
    setPhase("listening");
    try {
      start();
    } catch {
      finish(true);
    }
  }

  // The button that opened this dialog already asked to speak.
  useEffect(() => {
    listen();
    return () => stopRef.current(false);
  }, []);

  const checkin = draft?.checkin ?? "";
  const checkout = draft?.checkout ?? "";
  const room = draft?.rooms.length === 1 ? draft.rooms[0] : 0;
  const nights = nightsOf(checkin, checkout);
  const key = nights > 0 ? `${checkin}|${checkout}|${room}` : "";
  const [reload, setReload] = useState(0);
  const [availabilityFailed, setAvailabilityFailed] = useState(false);
  useEffect(() => {
    if (!key) return;
    let alive = true;
    setAvailabilityFailed(false);
    api(`/api/staff/pyrgos/plan/?free&from=${checkin}&to=${checkout}${room ? `&room=${room}` : ""}`)
      .catch(() => ({ ok: false }))
      .then((json) => {
        if (!alive) return;
        if (json.ok) setRooms({ key, free: json.free, closed: json.closed ?? [], suggestion: Number(json.suggestion) || null });
        else setAvailabilityFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [key, reload]);

  const known = rooms?.key === key ? rooms : null;
  const patch = (p: Partial<VoiceDraft>) => setDraft((d) => (d ? { ...d, ...p } : d));
  const many = (draft?.rooms.length ?? 0) > 1;
  const adults = draft?.adults || 2;
  const guests = adults + (draft?.children ?? 0);
  // Price: as spoken, otherwise the Beds24 rate, marked as such.
  const mode = draft?.priceMode ?? (known?.suggestion ? "night" : null);
  const price = draft?.priceMode ? draft.price : known?.suggestion ?? 0;
  const total = mode === "total" ? price : cents(price * nights);
  const night = mode === "night" ? price : nights > 0 ? cents(price / nights) : 0;
  const breakfast = draft?.breakfast ? guests * nights * BREAKFAST_PRICE : 0;
  const taken = Boolean(room && known && !known.free.includes(room));

  const problem = !draft
    ? ""
    : !checkin
      ? "Ποια μέρα έρχονται;"
      : !checkout
        ? "Ποια μέρα φεύγουν;"
        : many
          ? "Είπες πολλά δωμάτια. Συνέχισε στη φόρμα."
          : taken
            ? `Το ${roomByNumber(room)?.label} είναι πιασμένο αυτές τις μέρες. Διάλεξε άλλο.`
            : !room
              ? "Ποιο δωμάτιο;"
              : !draft.lastName && !draft.firstName
                ? "Ποιο είναι το επώνυμο;"
                : "";

  const fields = () => ({
    ...(checkin ? { checkin } : {}),
    ...(checkin && checkout ? { checkout } : {}),
    room: draft?.rooms[0] ?? 0,
    rooms: draft?.rooms ?? [],
    group: many,
    adults,
    children: draft?.children ?? 0,
    firstName: draft?.firstName ?? "",
    lastName: draft?.lastName ?? "",
    phone: draft?.phone ?? "",
    email: draft?.email ?? "",
    // With several rooms the form's price is for the whole group, so it is typed there.
    ...(mode && !many && nights > 0 ? { priceMode: mode, night: String(night), total: String(total) } : {}),
    deposit: draft?.deposit ? String(draft.deposit) : "",
    breakfast: Boolean(draft?.breakfast),
    charges: breakfast && !many ? [{ description: "Πρωινό", qty: guests * nights, unitPrice: BREAKFAST_PRICE }] : [],
    notes: draft?.notes ?? "",
  });

  async function save() {
    if (!draft || problem || !known || savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setError("");
    const f = fields();
    const json = await api("/api/staff/pyrgos/booking/", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...f,
        action: "create",
        rooms: [room],
        // One spoken name is the surname.
        lastName: draft.lastName || draft.firstName,
        firstName: draft.lastName ? draft.firstName : "",
        surnameOnly: true,
        nightPrice: String(night || ""),
        totalPrice: String(total || ""),
      }),
    }).catch(() => ({ ok: false, error: "Χάθηκε η σύνδεση. Δες πρώτα στο πλάνο αν μπήκε η κράτηση, πριν ξαναπατήσεις." }));
    savingRef.current = false;
    setSaving(false);
    if (!json.ok) return setError(json.error || "Η καταχώρηση απέτυχε.");
    onCreated(`Μπήκε: ${draft.lastName || draft.firstName} · ${roomByNumber(room)?.label} #${json.result.id} · Beds24 ✓`, checkin);
  }

  const micButton = (label: string) => (
    <button type="button" onClick={listen} disabled={saving} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#e9e4fe] px-4 text-lg font-black text-[#3b2f8a] disabled:opacity-50">
      <span aria-hidden="true">🎤</span> {label}
    </button>
  );
  const typeBox = (placeholder: string) => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (typed.trim().length > 2) understand(typed.trim());
      }}
      className="flex gap-2"
    >
      <input value={typed} onChange={(e) => setTyped(e.target.value)} disabled={saving} aria-label="Γράψε αντί να μιλήσεις" placeholder={placeholder} className="min-h-12 min-w-0 flex-1 rounded-xl border border-[#cfd9e4] bg-white px-3 text-base" />
      <button type="submit" disabled={saving || typed.trim().length < 3} className="min-h-12 rounded-xl border border-[#cfd9e4] px-4 text-base font-bold disabled:opacity-50">OK</button>
    </form>
  );

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-[#1f2a3c]/40 p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="voice-title">
      <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="voice-title" className="text-xl font-black">{phase === "review" ? "Έλεγξε την κράτηση" : "Πες την κράτηση"}</h2>
          <button type="button" onClick={onClose} disabled={saving} aria-label="Κλείσιμο" className="h-11 w-11 rounded-full bg-[#f4f7fa] text-xl">×</button>
        </div>

        {error && <p role="alert" className="mb-3 rounded-xl bg-[#fff4dc] px-3 py-2.5 text-base font-semibold text-[#92400e]">{error}</p>}

        {phase === "listening" && (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#fee2e2] text-5xl motion-safe:animate-pulse" aria-hidden="true">🎤</div>
            <p className="text-lg font-black text-[#991b1b]" role="status">Σε ακούω…</p>
            <p className="min-h-16 text-lg font-semibold text-[#1f2a3c]">
              {heard || <span className="font-normal text-[#5b6b80]">π.χ. «Check in 21 Μαΐου, check out 24 Μαΐου, στο νούμερο 3, Παπανικολάου, 50 ευρώ τη μέρα»</span>}
            </p>
            <button type="button" onClick={() => stopRef.current(true)} className="min-h-14 w-full rounded-2xl bg-[#5443c9] px-4 text-lg font-black text-white">Τελείωσα</button>
          </div>
        )}

        {phase === "thinking" && (
          <div className="space-y-3 py-6 text-center" role="status">
            <p className="text-lg font-black text-[#3b2f8a]">Ένα λεπτό, το γράφω…</p>
            <p className="text-base text-[#5b6b80]">«{heard}»</p>
          </div>
        )}

        {phase === "idle" && (
          <div className="space-y-3">
            {heard && <p className="text-base text-[#5b6b80]">Άκουσα: «{heard}»</p>}
            {micButton("Μίλα ξανά")}
            {typeBox("ή γράψε την κράτηση εδώ")}
          </div>
        )}

        {phase === "review" && draft && (
          <div className="space-y-3">
            {heard && <p className="text-sm text-[#5b6b80]">Άκουσα: «{heard}»</p>}
            <dl>
              <Row label="Επώνυμο">{[draft.lastName, draft.firstName].filter(Boolean).join(" ") || "—"}</Row>
              <Row label="Έρχονται">{checkin ? longDate(checkin) : "—"}</Row>
              <Row label="Φεύγουν">{checkout ? longDate(checkout) : "—"}</Row>
              {nights > 0 && <Row label="Νύχτες">{nights}</Row>}
              <Row label="Δωμάτιο" note={room && known?.closed.includes(room) && !taken ? "🔒 κλειστό στο Beds24, μπαίνει κανονικά" : undefined}>
                {draft.rooms.length ? draft.rooms.map((n) => roomByNumber(n)?.label).join(", ") : "—"}
              </Row>
              <Row label="Άτομα" note={draft.adults ? undefined : "Δεν το είπες, έβαλα 2"}>
                <span className="flex items-center gap-3">
                  <button type="button" aria-label="Ένας ενήλικας λιγότερος" disabled={saving || adults <= 1} onClick={() => patch({ adults: adults - 1 })} className="h-11 w-11 rounded-full border border-[#cfd9e4] text-xl disabled:opacity-40">−</button>
                  <span aria-live="polite">{adults}{draft.children ? ` + ${draft.children} παιδιά` : ""}</span>
                  <button type="button" aria-label="Ένας ενήλικας περισσότερος" disabled={saving || adults >= 8} onClick={() => patch({ adults: adults + 1 })} className="h-11 w-11 rounded-full border border-[#cfd9e4] text-xl disabled:opacity-40">+</button>
                </span>
              </Row>
              {!many && (
                <Row label="Διαμονή" note={draft.priceMode ? undefined : mode ? "Δεν είπες τιμή, αυτή είναι του Beds24" : "Χωρίς τιμή"}>
                  {mode && nights > 0 ? <>{euro(total)} <span className="text-sm font-semibold text-[#5b6b80]">({nights} × {euro(night)})</span></> : mode ? euro(price) : "—"}
                </Row>
              )}
              {draft.breakfast && nights > 0 && <Row label="Πρωινό">{euro(breakfast)} <span className="text-sm font-semibold text-[#5b6b80]">({guests} άτ. × {nights} × {euro(BREAKFAST_PRICE)}, επιπλέον)</span></Row>}
              {draft.deposit > 0 && <Row label="Προκαταβολή">{euro(draft.deposit)}</Row>}
              {draft.phone && <Row label="Τηλέφωνο">{draft.phone}</Row>}
              {draft.email && <Row label="Email"><span className="break-all">{draft.email}</span></Row>}
              {draft.notes && <Row label="Σημείωση">{draft.notes}</Row>}
            </dl>
            {nights > 0 && !many && <p className="text-sm text-[#5b6b80]">{CLIMATE_FEE_LABEL}: {euro(nights * CLIMATE_FEE_PER_NIGHT)}, μπαίνει μόνος του.</p>}

            {problem && <p role="status" className="rounded-xl bg-[#fff4dc] px-3 py-2.5 text-lg font-black text-[#92400e]">{problem}</p>}
            {!many && (taken || !room) && known && (
              known.free.length ? (
                <div className="grid grid-cols-3 gap-2">
                  {PYRGOS_ROOMS.filter((r) => known.free.includes(r.number)).map((r) => (
                    <button key={r.number} type="button" disabled={saving} onClick={() => patch({ rooms: [r.number] })} className="min-h-14 rounded-xl border border-[#cfd9e4] px-2 text-base font-black">
                      {r.label}
                      <span className="block text-xs font-normal text-[#5b6b80]">{r.categoryLabel}</span>
                    </button>
                  ))}
                </div>
              ) : <p className="text-base font-semibold text-[#92400e]">Κανένα ελεύθερο δωμάτιο αυτές τις μέρες.</p>
            )}
            {availabilityFailed && (
              <button type="button" onClick={() => setReload((n) => n + 1)} className="min-h-12 w-full rounded-xl bg-[#fff4dc] px-3 text-base font-bold text-[#92400e]">Δεν είδα αν είναι ελεύθερο. Πάτησε για ξανά.</button>
            )}

            {!problem && (
              <button type="button" onClick={save} disabled={saving || !known} className="min-h-16 w-full rounded-2xl bg-[#17663f] px-4 text-xl font-black text-white disabled:opacity-50">
                {saving ? "Περίμενε…" : known ? "✓ Καταχώρηση" : "Ελέγχω το δωμάτιο…"}
              </button>
            )}
            {micButton(problem ? "Πες το" : "Διόρθωσέ το με τη φωνή")}
            {typeBox("ή γράψε τη διόρθωση")}
            <button type="button" onClick={() => onEdit(fields())} disabled={saving} className="min-h-12 w-full rounded-full text-base font-bold text-[#4b5b70] underline">Άνοιγμα στη φόρμα</button>
          </div>
        )}
      </div>
    </div>
  );
}
