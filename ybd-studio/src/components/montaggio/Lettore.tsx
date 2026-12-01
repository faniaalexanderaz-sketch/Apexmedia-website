"use client";

import { useEffect, useRef } from "react";
import type { Lavoro } from "@/lib/portfolio";

/** Il video intero, con l'audio, in una finestra sopra la pagina. */
export default function Lettore({ lavoro, onChiudi }: { lavoro: Lavoro | null; onChiudi: () => void }) {
  const d = useRef<HTMLDialogElement>(null);
  const v = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (lavoro && d.current && !d.current.open) d.current.showModal();
  }, [lavoro]);

  const chiudi = () => {
    v.current?.pause();
    d.current?.close();
  };

  return (
    <dialog
      ref={d}
      onClose={() => {
        v.current?.pause();
        onChiudi();
      }}
      onClick={(e) => e.target === d.current && chiudi()}
      aria-label={lavoro ? lavoro.titolo : "Video"}
      className="m-auto max-h-[100dvh] w-full max-w-[min(440px,100vw)] bg-transparent p-3 backdrop:bg-ink/85 backdrop:backdrop-blur-sm"
    >
      {lavoro ? (
        <div className="pannello">
          <div className="pannello-testa">
            <span className="rec" aria-hidden />
            <span className="etichetta truncate text-panna/80">{lavoro.slug}.mp4</span>
            <button type="button" onClick={chiudi} className="etichetta ml-auto min-h-9 px-2 text-panna/80 hover:text-lime" autoFocus>
              Chiudi ✕
            </button>
          </div>
          <video
            ref={v}
            key={lavoro.slug}
            src={`/portfolio/${lavoro.slug}.mp4`}
            poster={`/portfolio/${lavoro.slug}.jpg`}
            controls
            autoPlay
            playsInline
            className="block aspect-[9/16] max-h-[calc(100dvh-110px)] w-full bg-ink object-contain"
          />
          <p className="px-3 py-3 font-display text-[17px] font-bold leading-tight">{lavoro.titolo}</p>
        </div>
      ) : null}
    </dialog>
  );
}
