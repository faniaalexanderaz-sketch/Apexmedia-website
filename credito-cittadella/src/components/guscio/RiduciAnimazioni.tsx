"use client";

import { scriviPref, usePref } from "@/lib/preferenze";

export function RiduciAnimazioni() {
  const p = usePref();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={p.ridotto}
      onClick={() => {
        scriviPref({ ridotto: !p.ridotto });
        // le animazioni già impostate da GSAP si fermano al prossimo caricamento: ricarichiamo la vista
        window.location.reload();
      }}
      className="group inline-flex items-center gap-3 text-left font-semibold text-avorio"
    >
      <span className="relative h-7 w-12 shrink-0 rounded-full border border-ottone-chiaro bg-notte-2 transition-colors group-aria-checked:bg-ottone">
        <span className="absolute top-[3px] left-[3px] h-[20px] w-[20px] rounded-full bg-avorio transition-transform group-aria-checked:translate-x-5" />
      </span>
      Riduci animazioni
      <span className="sr-only">{p.ridotto ? "(attivo)" : "(non attivo)"}</span>
    </button>
  );
}
