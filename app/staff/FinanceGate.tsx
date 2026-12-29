"use client";

import { Lock } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";

type PinState = { configured: boolean; unlocked: boolean; until: number | null };

const button = "min-h-11 rounded-full px-5 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5b3a29] disabled:opacity-50";

/** Shows its children only after the PIN. The numbers are also refused by the server (lib/pyrgos/finance-pin.ts). */
export default function FinanceGate({ title, children }: { title: string; children: ReactNode }) {
  const [state, setState] = useState<PinState | null>(null);
  const [changing, setChanging] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    const json = await fetch("/api/staff/finance-pin/", { cache: "no-store" }).then((r) => r.json()).catch(() => null);
    if (json?.ok) setState(json);
    else setError(json?.error || "Δεν φόρτωσε το κλείδωμα.");
  }, []);
  useEffect(() => void load(), [load]);

  // Close by itself when the hour is over.
  useEffect(() => {
    if (!state?.until) return;
    const timer = setTimeout(load, Math.max(0, state.until - Date.now()) + 500);
    return () => clearTimeout(timer);
  }, [state, load]);

  async function lock() {
    const json = await fetch("/api/staff/finance-pin/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "lock" }) }).then((r) => r.json()).catch(() => null);
    if (json?.ok) setState(json);
    else setError("Δεν κλείδωσε. Δοκίμασε ξανά.");
  }

  if (!state) {
    return error ? (
      <p role="alert" className="m-4 text-sm font-semibold text-[#9b2c1a]">{error} <button type="button" onClick={load} className="underline">Ξανά</button></p>
    ) : (
      <p className="m-4 text-sm text-[#6d5d4e]">Φόρτωση…</p>
    );
  }

  if (!state.unlocked) {
    return <PinForm key={state.configured ? "enter" : "new"} title={title} action={state.configured ? "enter" : "set"} onDone={setState} />;
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-end gap-2 px-1">
        {error && <p role="alert" className="text-sm font-semibold text-[#9b2c1a]">{error}</p>}
        <button type="button" onClick={() => setChanging((on) => !on)} aria-expanded={changing} className={`${button} text-[#5b3a29]`}>Αλλαγή PIN</button>
        <button type="button" onClick={lock} className={`${button} border border-[#e0d2bd] bg-white text-[#5b3a29]`}>Κλείδωμα</button>
      </div>
      {changing && <PinForm title="Νέο PIN" action="set" onDone={(next) => { setState(next); setChanging(false); }} />}
      {children}
    </>
  );
}

function PinForm({ title, action, onDone }: { title: string; action: "enter" | "set"; onDone: (state: PinState) => void }) {
  const [pin, setPin] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isNew = action === "set";

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (isNew && pin !== again) return setError("Τα δύο PIN δεν είναι ίδια.");
    setBusy(true);
    setError("");
    const json = await fetch("/api/staff/finance-pin/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, pin }) }).then((r) => r.json()).catch(() => null);
    setBusy(false);
    if (json?.ok) return onDone(json);
    setPin("");
    setAgain("");
    setError(json?.error || "Κάτι πήγε στραβά. Δοκίμασε ξανά.");
  }

  const field = (label: string, value: string, change: (v: string) => void) => (
    <label className="text-sm font-bold text-[#6d5d4e]">
      {label}
      <input type="password" inputMode="numeric" autoComplete="off" required minLength={4} maxLength={8} pattern="[0-9]{4,8}" title="4 έως 8 ψηφία" value={value} onChange={(e) => change(e.target.value.replace(/\D/g, ""))} className="mt-1 block h-11 w-40 rounded-xl border border-[#cdbb9f] bg-white px-3 text-lg tracking-[0.3em] text-[#2b2118]" />
    </label>
  );

  return (
    <form onSubmit={submit} className="my-3 flex flex-wrap items-end gap-3 rounded-2xl border border-[#eadfce] bg-white p-5">
      <div className="mr-2 flex items-center gap-3">
        <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f4eadb] text-[#5b3a29]"><Lock size={20} /></span>
        <div>
          <h2 className="text-lg font-black text-[#2b2118]">{title}</h2>
          <p className="text-sm text-[#6d5d4e]">{isNew ? "Διάλεξε ένα PIN με 4 έως 8 ψηφία." : "Γράψε το PIN για να ανοίξουν για 1 ώρα."}</p>
        </div>
      </div>
      {field("PIN", pin, setPin)}
      {isNew && field("Ξανά το PIN", again, setAgain)}
      <button type="submit" disabled={busy} className={`${button} bg-[#5b3a29] text-white`}>{busy ? "…" : isNew ? "Αποθήκευση" : "Άνοιγμα"}</button>
      {error && <p role="alert" className="w-full text-sm font-semibold text-[#9b2c1a]">{error}</p>}
    </form>
  );
}
