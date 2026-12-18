"use client";

import { useEffect, useState } from "react";

/**
 * Κουμπί «← Πίσω» για τη σελίδα του βαρυτικού.
 *
 * Όταν ο μαθητής πατά έναν σύνδεσμο μέσα στη σελίδα (π.χ. μια λυμένη άσκηση Θ7
 * από ένα στάδιο ιστορίας, ή «Δες ξανά» από ένα τεστ), θυμόμαστε από πού έφυγε.
 * Εμφανίζεται τότε ένα κουμπί κάτω αριστερά που τον γυρίζει ακριβώς εκεί:
 * στην ίδια ιστορία και στο ίδιο στάδιο, ή στο ίδιο σημείο της σελίδας.
 *
 * Όποιο στοιχείο έχει data-back-origin ορίζει την ετικέτα (data-back-label) και,
 * για τις ιστορίες, την ιστορία (data-back-story) και το στάδιο (data-back-scene).
 */

type Spot = { y: number; label: string; story?: string; scene?: number };

const KEY = "mixalis-varytiko-back-v1";
export const STORY_GOTO_EVENT = "mixalis-story-goto";

function load(): Spot | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Spot) : null;
  } catch {
    return null;
  }
}

function save(s: Spot | null) {
  try {
    if (s) sessionStorage.setItem(KEY, JSON.stringify(s));
    else sessionStorage.removeItem(KEY);
  } catch {
    /* χωρίς αποθήκευση: το κουμπί δουλεύει μόνο σε αυτή τη σελίδα */
  }
}

export function BackToStory() {
  const [spot, setSpot] = useState<Spot | null>(null);
  const [away, setAway] = useState(false);

  useEffect(() => {
    setSpot(load());

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href^='#']") as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      if (href.length < 2) return;
      const origin = a.closest<HTMLElement>("[data-back-origin]");
      // Από το τυπολόγιο υπάρχει ήδη το δικό του κουμπί επιστροφής.
      if (!origin && (a.closest("#typologio") || !/^#(k\d|vivlio)/.test(href))) return;
      const next: Spot = {
        y: window.scrollY,
        label: origin?.dataset.backLabel ?? "εκεί που ήμουν",
        story: origin?.dataset.backStory,
        scene: origin?.dataset.backScene !== undefined ? Number(origin.dataset.backScene) : undefined,
      };
      save(next);
      setSpot(next);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (!spot) return;
    let raf = 0;
    const check = () => {
      raf = 0;
      setAway(Math.abs(window.scrollY - spot.y) > window.innerHeight * 0.6);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [spot]);

  if (!spot || !away) return null;

  const goBack = () => {
    const s = spot;
    save(null);
    setSpot(null);
    if (s.story) {
      window.dispatchEvent(new CustomEvent(STORY_GOTO_EVENT, { detail: { id: s.story, scene: s.scene ?? 0 } }));
      history.replaceState(null, "", `#${s.story}`);
      return;
    }
    window.scrollTo({ top: s.y, behavior: "smooth" });
  };

  return (
    <div className="fixed bottom-4 left-3 z-50 flex max-w-[calc(100vw-5.5rem)] items-center gap-1 rounded-full bg-[#2c2825] py-1 pl-1 pr-1 text-white shadow-lg">
      <button
        type="button"
        onClick={goBack}
        className="truncate rounded-full bg-[#c9822f] px-3.5 py-2 text-[15px] font-semibold"
        aria-label={`Πίσω: ${spot.label}`}
      >
        ← Πίσω: {spot.label}
      </button>
      <button
        type="button"
        onClick={() => {
          save(null);
          setSpot(null);
        }}
        className="rounded-full px-2 py-1 text-lg leading-none text-white/80"
        aria-label="Κλείσε το κουμπί επιστροφής"
      >
        ×
      </button>
    </div>
  );
}
