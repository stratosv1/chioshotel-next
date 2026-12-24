"use client";

import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import type { TourLanguage } from "@/content/room-tour-covers";

// Loaded only when a guest opens a 360° tour, so it adds nothing to the initial page.
const RoomTourViewer = dynamic(() => import("@/components/rooms/RoomTourViewer"), { ssr: false });

type RoomTourButtonProps = {
  roomId: string;
  language: TourLanguage;
  label: string;
  className: string;
  children: ReactNode;
};

/** Button that opens the full-screen 360° tour of a room. */
export function RoomTourButton({ roomId, language, label, className, children }: RoomTourButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={label} className={className}>{children}</button>
      {open ? <RoomTourViewer roomId={roomId} language={language} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
