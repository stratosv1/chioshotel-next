"use client";

import { TE } from "@/components/mixalis/pedio/kitE";

/** Colours of the gravity lesson: g green, F red, υ blue, energy orange, Moon violet. */
export const GC = {
  g: "#1f9d55",
  F: "#d9342b",
  v: "#1f6fd1",
  U: "#e08a1e",
  moon: "#7a5cc2",
  sea: "#2f6fb0",
  land: "#4f9a5c",
  body: "#8a6d3b",
};

/** Planet drawn as a blue disc with two patches of land. */
export function Planet({ x, y, r, label = "Γη", color = GC.sea }: { x: number; y: number; r: number; label?: string; color?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={color} stroke="#1f4f86" strokeWidth={1.2} />
      {r > 14 ? (
        <g fill={GC.land} opacity={0.85}>
          <ellipse cx={x - r * 0.28} cy={y - r * 0.18} rx={r * 0.26} ry={r * 0.16} transform={`rotate(30 ${x - r * 0.28} ${y - r * 0.18})`} />
          <ellipse cx={x + r * 0.3} cy={y + r * 0.26} rx={r * 0.2} ry={r * 0.12} transform={`rotate(-25 ${x + r * 0.3} ${y + r * 0.26})`} />
        </g>
      ) : null}
      {label && r > 12 ? <TE x={x} y={y + 4} s={label} size={Math.min(12, r * 0.45)} color="#ffffff" /> : null}
    </g>
  );
}

export function Moon({ x, y, r, label }: { x: number; y: number; r: number; label?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#d4cfe0" stroke={GC.moon} strokeWidth={1.2} />
      {label ? <TE x={x} y={y - r - 5} s={label} size={10} color={GC.moon} /> : null}
    </g>
  );
}

export function Body({ x, y, r = 6, color = GC.body, label, labelDy }: { x: number; y: number; r?: number; color?: string; label?: string; labelDy?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={color} stroke="#2b3545" strokeWidth={0.8} />
      {label ? <TE x={x} y={y + (labelDy ?? -r - 4)} s={label} size={9.5} /> : null}
    </g>
  );
}

/** Dashed circular orbit. */
export function Orbit({ x, y, r }: { x: number; y: number; r: number }) {
  return <circle cx={x} cy={y} r={r} fill="none" stroke="#b9bfca" strokeWidth={1} strokeDasharray="3 4" />;
}

/** Greek number formatting: fmt(5.657, 2) → "5,66". */
export const fmt = (v: number, d = 1) => v.toFixed(d).replace(".", ",");
