"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Shared window «Από πού βγαίνει» for every money figure. Native dialog: Esc and focus come free. */
export default function MoneyDialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && ref.current?.close()}
      className="m-auto mb-0 max-h-[92dvh] w-full max-w-3xl overflow-hidden rounded-t-2xl bg-white p-0 text-left text-base font-normal text-[#1f2a3c] shadow-xl backdrop:bg-black/40 sm:mb-auto sm:rounded-2xl"
    >
      <div className="flex max-h-[92dvh] flex-col">
        <div className="flex items-start justify-between gap-3 border-b border-[#eef2f6] p-4 sm:px-5">
          <div>
            <p className="text-xs font-bold text-[#5443c9]">Από πού βγαίνει</p>
            <h2 className="text-lg font-black sm:text-xl">{title}</h2>
          </div>
          <button type="button" onClick={() => ref.current?.close()} aria-label="Κλείσιμο" className="h-11 w-11 shrink-0 rounded-full bg-[#f4f7fa] text-xl">×</button>
        </div>
        <div className="min-h-0 space-y-4 overflow-y-auto p-4 sm:px-5">{children}</div>
      </div>
    </dialog>
  );
}
