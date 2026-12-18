"use client";

import { useEffect, useState } from "react";

/**
 * Floating «Πίσω στο τυπολόγιο» button. While an animation card (id k<n>) is on
 * screen, it shows that card's number; a click scrolls back to the same cell of
 * the poster (id t<n>) and makes it blink, so the reader finds it at once.
 * On wide screens it sits in the empty space to the right of the page; on phones
 * it is a small round button at the bottom right.
 */
export function BackToPoster({
  cardPrefix = "k",
  cardToCell,
  posterId,
}: {
  cardPrefix?: string;
  /** Card number → poster cell number, when they differ. Without a map, card n ↔ cell n. */
  cardToCell?: Record<number, number>;
  /** Cards that have no poster cell scroll to this element (the poster) instead. */
  posterId?: string;
}) {
  const [n, setN] = useState<number | null>(null);

  useEffect(() => {
    const re = new RegExp(`^${cardPrefix}(\\d+)$`);
    let raf = 0;
    let hovered: HTMLElement | null = null;
    const cardOf = (el: Element | null) => {
      for (let e = el; e; e = e.parentElement) if (e.id && re.test(e.id) && e.tagName !== "A") return e as HTMLElement;
      return null;
    };
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const shown = (el: HTMLElement) => {
        const r = el.getBoundingClientRect();
        return Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0)) * Math.max(0, r.width);
      };
      // The card under the mouse wins (two cards side by side); otherwise the one
      // that fills most of the screen. Cards appear lazily, so look them up each time.
      if (hovered && hovered.isConnected && shown(hovered) > 0) {
        setN(Number(re.exec(hovered.id)?.[1]));
        return;
      }
      let found: number | null = null;
      let best = 0;
      for (const el of document.querySelectorAll<HTMLElement>(`[id^="${cardPrefix}"]`)) {
        const m = re.exec(el.id);
        if (!m || el.tagName === "A") continue;
        const a = shown(el);
        if (a > best) [best, found] = [a, Number(m[1])];
      }
      setN(best > vh * 120 ? found : null);
    };
    const onOver = (e: PointerEvent) => {
      const c = cardOf(e.target as Element);
      if (c && c !== hovered) {
        hovered = c;
        onScroll();
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    document.addEventListener("pointerover", onOver, { passive: true });
    return () => {
      document.removeEventListener("pointerover", onOver);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [cardPrefix]);

  if (n === null) return null;
  const cellN = cardToCell ? (cardToCell[n] ?? null) : n;
  if (cellN === null && !posterId) return null;

  const go = () => {
    if (cellN === null) {
      document.getElementById(posterId!)?.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", `#${posterId}`);
      return;
    }
    const cell = document.getElementById(`t${cellN}`);
    if (!cell) return;
    cell.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
    cell.classList.remove("poster-cell-flash");
    void cell.offsetWidth;
    cell.classList.add("poster-cell-flash");
    history.replaceState(null, "", `#t${cellN}`);
  };

  return (
    <>
      <style>{`
        @keyframes posterCellFlash { 0%,100% { box-shadow: inset 0 0 0 0 rgba(201,130,47,0); background: transparent; } 20%,60% { box-shadow: inset 0 0 0 4px #c9822f; background: rgba(201,130,47,.18); } }
        .poster-cell-flash { animation: posterCellFlash 1.8s ease-in-out 0.35s 2; }
        .back-to-poster { position: fixed; z-index: 40; }
        @media (min-width: 1440px) { .back-to-poster { width: 118px; top: 50%; transform: translateY(-50%); left: calc(50% + 37.5rem); } }
        @media (max-width: 1439px) { .back-to-poster { right: 12px; bottom: 16px; padding: 6px 10px 6px 6px !important; flex-direction: row !important; border-radius: 999px !important; } .back-to-poster .btp-text { display: none; } .back-to-poster .btp-ic { width: 28px !important; height: 28px !important; font-size: 15px !important; } }
      `}</style>
      <button
        type="button"
        onClick={go}
        className="back-to-poster flex flex-col items-center gap-1 rounded-2xl border border-black/10 bg-white px-3 py-3 text-center font-semibold text-[#2c2825] shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
        aria-label={cellN === null ? "Επιστροφή στο τυπολόγιο" : `Επιστροφή στο κουτάκι ${cellN} του τυπολογίου`}
      >
        <span className="btp-ic flex h-9 w-9 items-center justify-center rounded-full text-lg text-white" style={{ backgroundColor: "#c9822f" }} aria-hidden>
          ↑
        </span>
        <span className="btp-text text-xs leading-4">Πίσω στο τυπολόγιο</span>
        {cellN !== null ? (
          <span className="rounded-full px-2 py-0.5 text-[11px] text-white" style={{ backgroundColor: "#2c2825" }}>
            <span className="btp-text">κουτάκι </span>
            {cellN}
          </span>
        ) : null}
      </button>
    </>
  );
}
