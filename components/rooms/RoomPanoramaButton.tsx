"use client";

import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import type { PanoramaLanguage } from "@/content/room-panoramas";

// Loaded only when a guest opens a 360° tour, so it adds nothing to the initial page.
const RoomPanoramaViewer = dynamic(() => import("@/components/rooms/RoomPanoramaViewer"), { ssr: false });

type RoomPanoramaButtonProps = {
  roomId: string;
  language: PanoramaLanguage;
  label: string;
  className: string;
  children: ReactNode;
};

/** Button that opens the full-screen 360° tour of a room. */
export function RoomPanoramaButton({ roomId, language, label, className, children }: RoomPanoramaButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={label} className={className}>{children}</button>
      {open ? <RoomPanoramaViewer roomId={roomId} language={language} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
