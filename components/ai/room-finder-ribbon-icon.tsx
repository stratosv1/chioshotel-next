import { DoorOpen, Flame, House, Leaf } from "lucide-react";
import type { RibbonKind } from "./room-finder-card-badges";

const RIBBON_ICONS = { popular: Flame, upper: Leaf, ground: DoorOpen, family: House } as const;

/** Small line icon in front of a card ribbon ("Lowest price" keeps the € sign). */
export function RibbonIcon({ kind }: { kind: RibbonKind }) {
  if (kind === "lowest") return <span aria-hidden="true">€</span>;
  const Icon = RIBBON_ICONS[kind];
  return <Icon className="-mt-0.5 inline h-3.5 w-3.5" aria-hidden="true" />;
}
