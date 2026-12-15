"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "@phosphor-icons/react";
import { useNegozio } from "@/lib/store";

/** Badge "Demo · Apex Media" in basso a sinistra. Si nasconde quando il carrello è aperto. */
export function BadgeApex() {
  const [aperto, setAperto] = useState(false);
  const carrello = useNegozio((s) => s.carrelloAperto);
  const bottone = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!aperto) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAperto(false);
        bottone.current?.focus();
      }
    };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [aperto]);

  if (carrello) return null;

  return (
    <div className="fixed left-3 z-30 md:left-5" style={{ bottom: "calc(var(--sicuro-basso) + 12px)" }}>
      {aperto && (
        <div
          id="apex-pannello"
          role="region"
          aria-label="Apex Media"
          className="absolute bottom-14 left-0 w-[min(330px,calc(100vw-24px))] rounded-lg border border-inchiostro bg-carta p-5 shadow-[0_18px_40px_-18px_rgb(28_23_20/0.5)]"
        >
          <button type="button" onClick={() => setAperto(false)} className="btn-icona absolute top-2 right-2 border-transparent" aria-label="Chiudi">
            <X size={18} weight="light" aria-hidden />
          </button>
          <p className="occhiello text-rosso">Demo · Apex Media</p>
          <p className="mt-2 pr-8 text-[1.05rem] leading-snug font-medium">
            E-commerce, prenotazioni e racconto del territorio in un solo sito. Lo facciamo per la tua cantina.
          </p>
          <a href="https://infoapex.eu" className="btn btn-rosso btn-piccolo mt-4 w-full" target="_blank" rel="noopener">
            Parliamo della tua cantina
          </a>
        </div>
      )}
      <button
        ref={bottone}
        type="button"
        onClick={() => setAperto((v) => !v)}
        aria-expanded={aperto}
        aria-controls="apex-pannello"
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-inchiostro/70 bg-carta py-2 pr-4 pl-3 text-[0.8125rem] font-medium text-inchiostro shadow-[0_6px_18px_-8px_rgb(28_23_20/0.45)]"
      >
        <span className="h-2 w-2 rounded-full bg-rosso" aria-hidden />
        Demo · Apex Media
      </button>
    </div>
  );
}
