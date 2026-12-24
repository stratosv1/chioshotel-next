"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { dayMomentImages, type DayMomentsCopy } from "@/content/home-day-moments";
import styles from "@/components/home/DayMoments.module.css";

const COUNT = dayMomentImages.length;
const LAST = COUNT - 1;
const SWIPE_PX = 40;
/** Half of the sun's path, in degrees. Matches the arc drawn in the SVG. */
const HALF_ARC = 26.74;
const ARC = "M10 74.2A600 600 0 0 1 550 74.2";

type View = { current: number; previous: number | null };

export function DayMoments({ copy }: { copy: DayMomentsCopy }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const [view, setView] = useState<View>({ current: 0, previous: null });
  const [isInView, setIsInView] = useState(false);
  const [hasBeenSeen, setHasBeenSeen] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const { current, previous } = view;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
        if (entry.isIntersecting) setHasBeenSeen(true);
      },
      { threshold: 0.4 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  function show(index: number) {
    const next = (index + COUNT) % COUNT;
    setView((now) => (now.current === next ? now : { current: next, previous: now.current }));
  }

  function handlePointerDown(event: PointerEvent) {
    swipeStart.current = { x: event.clientX, y: event.clientY };
  }

  function handlePointerUp(event: PointerEvent) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(event.clientY - start.y)) return;
    show(dx < 0 ? current + 1 : current - 1);
  }

  // Only the first photo is requested up front; the neighbours follow once the
  // visitor reaches the section, so each one is ready before it opens.
  function needsPhoto(index: number) {
    if (index === current || index === previous) return true;
    return hasBeenSeen && (index === (current + 1) % COUNT || index === (current + LAST) % COUNT);
  }

  return (
    <div
      ref={stageRef}
      className={`${styles.stage} ${previous === null ? "" : styles.moving}`}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => { swipeStart.current = null; }}
    >
      <svg className={styles.sky} viewBox="0 0 560 84" aria-hidden="true">
        <path className={styles.path} d={ARC} />
        <path className={styles.walked} d={ARC} pathLength={100} style={{ strokeDashoffset: 100 - (100 * current) / LAST }} />
        <g className={styles.orb} style={{ transform: `rotate(${(current / LAST) * 2 * HALF_ARC - HALF_ARC}deg)` }}>
          <g className={styles.sun} opacity={current === LAST ? 0 : 1}>
            <circle cx="280" cy="10" r="22" fill="#fbbf24" opacity="0.28" />
            <circle cx="280" cy="10" r="11" fill="#fbbf24" />
          </g>
          <path className={styles.moon} opacity={current === LAST ? 1 : 0} d="M284 -2A12 12 0 1 0 292 15A10 10 0 0 1 284 -2Z" fill="#fef3c7" />
        </g>
      </svg>

      {copy.moments.map((moment, index) => {
        const image = dayMomentImages[index];
        const state = index === current ? "on" : index === previous ? "under" : "off";
        return (
          <article key={image.src} data-state={state} aria-hidden={index !== current} className={`${styles.slide} ${index === LAST ? styles.night : ""}`}>
            <div className={styles.photo}>
              {needsPhoto(index) ? (
                <>
                  {image.mobile ? (
                    <Image src={image.mobile.src} alt={moment.imageAlt} fill sizes="100vw" quality={62} loading="lazy" draggable={false} className="object-cover md:hidden" style={{ objectPosition: image.mobile.position }} />
                  ) : null}
                  <Image src={image.src} alt={moment.imageAlt} fill sizes="(max-width: 767px) 150vw, (max-width: 1280px) 100vw, 1280px" quality={62} loading="lazy" draggable={false} className={`object-cover ${image.mobile ? "max-md:hidden" : ""}`} style={{ objectPosition: image.position }} />
                </>
              ) : null}
            </div>
            <div className={styles.text}>
              <p className="text-base font-bold text-amber-300">{moment.time}</p>
              <h3 className="mt-1 max-w-[19ch] text-balance break-words text-[1.8rem] font-black leading-[1.08] tracking-[-0.03em] md:text-[3.1rem]">{moment.title}</h3>
              <p className="mt-2.5 max-w-xl text-base leading-6 text-white/90 md:text-xl md:leading-8">{moment.text}</p>
            </div>
          </article>
        );
      })}

      <div className={styles.controls}>
        {copy.moments.map((moment, index) => (
          <button key={moment.time} type="button" className={styles.step} aria-label={`${moment.time}: ${moment.title}`} aria-current={index === current ? "true" : undefined} onClick={() => show(index)}>
            <span className={styles.track}>
              <span
                className={styles.bar}
                data-fill={index < current ? "done" : index === current ? "run" : "none"}
                data-paused={isPaused || !isInView}
                onAnimationEnd={() => show(current + 1)}
              />
            </span>
          </button>
        ))}
        <button type="button" className={styles.toggle} aria-label={isPaused ? copy.play : copy.pause} onClick={() => setIsPaused((value) => !value)}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            {isPaused ? <path d="M4 2l10 6-10 6z" /> : <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" />}
          </svg>
        </button>
      </div>
    </div>
  );
}
