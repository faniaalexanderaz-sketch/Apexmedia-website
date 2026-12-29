"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/**
 * Parte destra dell’hero, al posto del telefono 3D: un grafico che cresce e tre telefonini
 * con i siti fatti da noi. Tutto in CSS (solo transform e opacity, niente WebGL):
 * le animazioni si fermano quando l’hero esce dallo schermo o la scheda è nascosta.
 */

/** Ogni telefono alterna due siti del portfolio (schermate in public/work). */
const TELEFONI = [
  { siti: ["barberia", "officina"], nomi: ["Barberia Trentasei", "Officina Bormida"], classe: "hv-tel-1" },
  { siti: ["diottria", "netto"], nomi: ["Diottria", "Netto Barberia"], classe: "hv-tel-2" },
  { siti: ["marengo", "ago"], nomi: ["Autoscuola Marengo", "Ago & Carta"], classe: "hv-tel-3" },
];

/** Altezze delle colonne del grafico, in percentuale: salgono, con un piccolo calo realistico. */
const COLONNE = [22, 30, 27, 41, 52, 49, 66, 84];

export function HeroVisual() {
  const ref = useRef<HTMLDivElement>(null);

  // Fuori schermo o scheda nascosta: animazioni in pausa (niente lavoro inutile per il telefono)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let visibile = true;
    const aggiorna = () =>
      el.classList.toggle("hv-fermo", !visibile || document.visibilityState === "hidden");
    const io = new IntersectionObserver(([e]) => {
      visibile = e.isIntersecting;
      aggiorna();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", aggiorna);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", aggiorna);
    };
  }, []);

  return (
    <div ref={ref} className="hv" aria-hidden="true">
      {/* Grafico: le richieste che salgono mese dopo mese */}
      <div className="hv-grafico">
        <div className="flex items-start justify-between gap-3">
          <p className="font-display text-[clamp(1.1rem,0.8rem+1.2vw,1.75rem)] leading-none">Richieste dal sito</p>
          <span className="hv-bollino">In crescita ↑</span>
        </div>
        <div className="hv-area">
          {COLONNE.map((h, i) => (
            <span
              key={i}
              className="hv-col"
              style={{ height: `${h}%`, animationDelay: `${i * 0.12}s` }}
            />
          ))}
          <svg className="hv-linea" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path
              d="M 6 80 L 19 72 L 31 75 L 44 60 L 56 48 L 69 51 L 81 33 L 94 12"
              pathLength={1}
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
        <div className="mt-2 flex justify-between font-mono text-[10px] uppercase tracking-[0.1em] text-ink/50">
          <span>Mese 1</span>
          <span>Mese 8</span>
        </div>
      </div>

      {/* Notifica che arriva ogni tanto */}
      <div className="hv-notifica">
        <span className="size-2.5 shrink-0 rounded-full bg-verde" />
        <span>
          <b className="block text-[13px] leading-tight">Nuova richiesta</b>
          <span className="block text-[12px] leading-tight text-ink/60">Dal modulo del sito</span>
        </span>
      </div>

      {/* Tre telefonini con i nostri siti */}
      {TELEFONI.map((t) => (
        <div key={t.classe} className={`hv-tel ${t.classe}`}>
          <div className="hv-tel-corpo">
            <div className="hv-schermo">
              <Image
                src={`/work/${t.siti[0]}-mobile.webp`}
                alt=""
                fill
                loading="eager"
                sizes="(min-width: 1024px) 180px, (min-width: 640px) 250px, 130px"
                className="object-cover object-top"
              />
              <Image
                src={`/work/${t.siti[1]}-mobile.webp`}
                alt=""
                fill
                // Il secondo sito si vede solo dopo qualche secondo: non deve rubare banda al primo
                fetchPriority="low"
                sizes="(min-width: 1024px) 180px, (min-width: 640px) 250px, 130px"
                className="hv-secondo object-cover object-top"
              />
              <span className="hv-camera" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
