"use client";

import { useState } from "react";
import type { BedSetup } from "@/lib/pyrgos/store";
import type { TodayStay } from "@/lib/pyrgos/today";

const BED_OPTIONS: { value: BedSetup; label: string }[] = [
  { value: "double", label: "Διπλό" },
  { value: "twin", label: "2 μονά χωριστά" },
  { value: "double_single", label: "Διπλό + 1 μονό" },
  { value: "double_two_singles", label: "Διπλό + 2 μονά" },
];

/** Beds and equipment of one booking; also written to its Beds24 notes. */
export default function ExtrasEditor({ stay, onClose, onSaved }: { stay: TodayStay; onClose: () => void; onSaved: (beds24ok: boolean) => void }) {
  const [bedSetup, setBedSetup] = useState<BedSetup | "">(stay.bedSetup ?? "");
  const [cot, setCot] = useState(stay.cot);
  const [rollaway, setRollaway] = useState(stay.rollaway);
  const [other, setOther] = useState(stay.other);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/staff/pyrgos/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "extras", bookingId: stay.bookingId, bedSetup: bedSetup || null, cot, rollaway, other }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      onSaved(json.beds24 === "ok");
    } catch {
      setError("Η αποθήκευση απέτυχε. Δοκίμασε ξανά.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-3 grid gap-3 rounded-xl border border-[#e3e9f0] bg-white p-3 sm:grid-cols-2">
      <label className="text-xs font-bold sm:col-span-2">
        Κρεβάτι
        <select value={bedSetup} onChange={(e) => setBedSetup(e.target.value as BedSetup | "")} className="mt-1 w-full rounded-lg border border-[#cfd9e4] px-3 py-2.5 text-base font-normal">
          <option value="">—</option>
          {BED_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </label>
      <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={cot} onChange={(e) => setCot(e.target.checked)} className="h-5 w-5" /> Κούνια
      </label>
      <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={rollaway} onChange={(e) => setRollaway(e.target.checked)} className="h-5 w-5" /> Ράντζο
      </label>
      <label className="text-xs font-bold sm:col-span-2">
        Άλλο <span className="font-normal text-[#5b6b80]">(π.χ. επιπλέον μαξιλάρια)</span>
        <input value={other} onChange={(e) => setOther(e.target.value)} maxLength={120} className="mt-1 w-full rounded-lg border border-[#cfd9e4] px-3 py-2.5 text-base font-normal" />
      </label>
      {error && <p className="text-sm font-semibold text-[#92400e] sm:col-span-2">{error}</p>}
      <div className="flex justify-end gap-2 sm:col-span-2">
        <button type="button" onClick={onClose} className="min-h-11 rounded-full px-4 text-sm font-bold text-[#4b5b70]">Άκυρο</button>
        <button type="button" disabled={saving} onClick={save} className="min-h-11 rounded-full bg-[#e9e4fe] px-5 text-sm font-bold text-[#3b2f8a] disabled:opacity-60">
          {saving ? "Αποθήκευση…" : "Αποθήκευση"}
        </button>
      </div>
    </div>
  );
}
