"use client";

import { useState } from "react";
import { PORTFOLIO } from "@/lib/portfolio";
import { Anteprima } from "./VideoDemo";

/** Il muro di video del portfolio nell'apertura: due colonne che scorrono piano (si ferma al passaggio). */
export default function Muro() {
  const [pausa, setPausa] = useState(false);
  const a = PORTFOLIO.filter((_, i) => i % 2 === 0);
  const b = PORTFOLIO.filter((_, i) => i % 2 === 1);

  return (
    <div className="muro relative h-full" data-pausa={pausa ? "1" : "0"}>
      <div className="grid h-full grid-cols-2 gap-4 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_90%,transparent)]">
        {[a, b].map((col, k) => (
          <div key={k} className={`muro-colonna flex flex-col gap-4 ${k ? "lenta pt-24" : ""}`}>
            {[...col, ...col].map((s, i) => (
              <div key={`${s.slug}-${i}`} className="telefono">
                <Anteprima src={`/portfolio/${s.slug}-anteprima.mp4`} poster={`/portfolio/${s.slug}.jpg`} titolo={s.titolo} />
              </div>
            ))}
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setPausa((p) => !p)}
        className="absolute bottom-3 right-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-ink/80 text-panna ring-1 ring-panna/20 backdrop-blur transition-transform duration-150 hover:scale-105 active:scale-95"
        aria-label={pausa ? "Fai ripartire il muro di video" : "Ferma il muro di video"}
        aria-pressed={pausa}
      >
        {pausa ? (
          <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden>
            <path d="M6 4l10 6-10 6z" fill="currentColor" />
          </svg>
        ) : (
          <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden>
            <path d="M5 4h3.5v12H5zM11.5 4H15v12h-3.5z" fill="currentColor" />
          </svg>
        )}
      </button>
    </div>
  );
}
