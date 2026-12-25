"use client";

import { useEffect, useRef, useState } from "react";

const WIDE_SRC = "/images/hero/voulamandis-house-hero-loop-wide.mp4";
const TALL_SRC = "/images/hero/voulamandis-house-hero-loop-tall.mp4";
const START_DELAY_MS = 2500;

type NetworkInformation = { saveData?: boolean; effectiveType?: string };

type HeroVideoProps = {
  playLabel: string;
  pauseLabel: string;
};

// Decorative loop over the hero photo. The photo stays the LCP element: the
// video is only requested once the page has loaded, and never for visitors with
// reduced motion, data saver or a slow connection.
export function HeroVideo({ playLabel, pauseLabel }: HeroVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const pausedByVisitor = useRef(false);
  const [src, setSrc] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const { connection } = navigator as Navigator & { connection?: NetworkInformation };
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      connection?.saveData ||
      (connection?.effectiveType && connection.effectiveType !== "4g")
    ) {
      return;
    }

    let timer: number | undefined;
    const schedule = () => {
      timer = window.setTimeout(() => {
        setSrc(window.matchMedia("(min-width: 768px)").matches ? WIDE_SRC : TALL_SRC);
      }, START_DELAY_MS);
    };

    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });

    return () => {
      window.removeEventListener("load", schedule);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!src || !video) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
      else if (!pausedByVisitor.current) video.play().catch(() => {});
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [src]);

  if (!src) return null;

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    pausedByVisitor.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  return (
    <>
      <video
        ref={videoRef}
        src={src}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
        disablePictureInPicture
        onPlaying={() => {
          setVisible(true);
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)}
        className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${visible ? "opacity-100" : "opacity-0"}`}
      />
      {/* The courtyard shots are brighter than the photo: keep the text readable. */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-[linear-gradient(to_top,rgba(12,10,9,0.45)_0%,rgba(12,10,9,0.4)_40%,transparent_58%)] transition-opacity duration-700 md:bg-[linear-gradient(to_right,rgba(12,10,9,0.62)_0%,rgba(12,10,9,0.5)_30%,transparent_62%)] ${visible ? "opacity-100" : "opacity-0"}`}
      />
      {visible ? (
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? pauseLabel : playLabel}
          className="absolute left-4 top-4 z-20 md:top-24 inline-flex h-11 w-11 items-center justify-center rounded-full bg-stone-950/45 text-white transition hover:bg-stone-950/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5v14l11-7z" />}
          </svg>
        </button>
      ) : null}
    </>
  );
}
