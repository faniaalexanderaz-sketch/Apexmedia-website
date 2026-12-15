"use client";

import { useRef, useState } from "react";

/** Due pannelli affiancati con divisore trascinabile (anche da tastiera con le frecce). */
export function Divisore({ sinistra, destra, iniziale = 0.58, min = 0.3, max = 0.75, etichetta }: { sinistra: React.ReactNode; destra: React.ReactNode; iniziale?: number; min?: number; max?: number; etichetta: string }) {
  const [q, setQ] = useState(iniziale);
  const box = useRef<HTMLDivElement>(null);
  const attivo = useRef(false);
  return (
    <div ref={box} className="flex h-full min-h-0 w-full">
      <div className="min-h-0 min-w-0" style={{ flexBasis: `${q * 100}%` }}>{sinistra}</div>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={etichetta}
        aria-valuenow={Math.round(q * 100)}
        aria-valuemin={Math.round(min * 100)}
        aria-valuemax={Math.round(max * 100)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setQ((x) => Math.max(min, x - 0.04));
          if (e.key === "ArrowRight") setQ((x) => Math.min(max, x + 0.04));
        }}
        onPointerDown={(e) => { attivo.current = true; (e.target as HTMLElement).setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => {
          if (!attivo.current || !box.current) return;
          const r = box.current.getBoundingClientRect();
          setQ(Math.max(min, Math.min(max, (e.clientX - r.left) / r.width)));
        }}
        onPointerUp={() => (attivo.current = false)}
        className="group relative z-10 w-3 shrink-0 cursor-col-resize touch-none"
      >
        <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-linea transition-colors group-hover:bg-petrolio group-focus-visible:bg-petrolio" />
        <span className="absolute left-1/2 top-1/2 h-8 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-linea-forte group-hover:bg-petrolio" />
      </div>
      <div className="min-h-0 min-w-0 flex-1">{destra}</div>
    </div>
  );
}
