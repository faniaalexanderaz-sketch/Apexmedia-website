"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PERCORSI, offertaAttiva, rigaOfferta } from "@content/pacchetto-2027";

/** Il separatore è la freccia del logo Apex. */
function Freccia() {
  return (
    <svg viewBox="67 34 56.5 51.5" aria-hidden="true" className="ro-freccia">
      <path d="M67 57 82.5 85.5 114 53.5 118.5 57.5 123.5 34 100.5 44 105.8 47.5 87 67 77 49Z" fill="currentColor" />
    </svg>
  );
}

/**
 * La riga gialla dell'offerta, tutta un link a /pacchetto-2027. Il testo scorre in CSS (nessuno scatto: due copie uguali);
 * qui si cambia solo la velocità: un po' più svelta mentre scorri la pagina, rallenta fino a fermarsi se ci passi sopra.
 * Testi, prezzi e scadenza: content/pacchetto-2027.ts. Dopo la scadenza sparisce da sola.
 */
export function RigaOfferta() {
  const nastro = useRef<HTMLDivElement>(null);
  const sopra = useRef(false);
  const pausa = useRef(false);
  const [ferma, setFerma] = useState(false);
  const [scaduta, setScaduta] = useState(false);

  useEffect(() => {
    // Chi tiene la pagina aperta a cavallo della mezzanotte del 31 gennaio la vede sparire
    const controlla = () => setScaduta(!offertaAttiva());
    controlla();
    const t = window.setInterval(controlla, 30_000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    const el = nastro.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let velocita = 1;
    let y = window.scrollY;
    let prima = performance.now();
    const passo = (ora: number) => {
      const dt = Math.max(ora - prima, 1);
      prima = ora;
      const scorrimento = Math.abs(window.scrollY - y) / dt; // px al millisecondo
      y = window.scrollY;
      const meta = pausa.current || sopra.current ? 0 : 1 + Math.min(scorrimento, 1.6);
      velocita += (meta - velocita) * Math.min(dt / 260, 1);
      if (Math.abs(meta - velocita) < 0.01) velocita = meta;
      for (const a of el.getAnimations()) if (a.playbackRate !== velocita) a.playbackRate = velocita;
      raf = requestAnimationFrame(passo);
    };
    // Gira solo quando la riga è sullo schermo
    const io = new IntersectionObserver(([v]) => {
      cancelAnimationFrame(raf);
      if (!v.isIntersecting) return;
      prima = performance.now();
      y = window.scrollY;
      raf = requestAnimationFrame(passo);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [scaduta]);

  if (scaduta) return null;
  const pezzi = rigaOfferta();
  const giro = (
    <>
      {pezzi.map((p) => (
        <span key={p.prima} className="ro-pezzo">
          <span>
            {p.prima}
            {p.prezzo && <strong> {p.prezzo}</strong>}
            {p.dopo && ` ${p.dopo}`}
          </span>
          <Freccia />
        </span>
      ))}
    </>
  );
  return (
    <aside className="ro" aria-label="Offerta 2027" data-riga-offerta>
      <div className="ro-tela">
        <Link
          href={PERCORSI.landing}
          className="ro-link"
          data-track="offerta_click"
          onPointerEnter={() => (sopra.current = true)}
          onPointerLeave={() => (sopra.current = false)}
          onFocus={(e) => (sopra.current = e.currentTarget.matches(":focus-visible"))}
          onBlur={() => (sopra.current = false)}
        >
          <span className="sr-only">{pezzi.map((p) => [p.prima, p.prezzo, p.dopo].filter(Boolean).join(" ")).join(". ")}</span>
          <div ref={nastro} className="ro-nastro" aria-hidden="true">
            {[0, 1, 2, 3].map((n) => (
              <span key={n} className="ro-giro">
                {giro}
              </span>
            ))}
          </div>
        </Link>
        <button
          type="button"
          className="ro-pausa"
          aria-pressed={ferma}
          aria-label="Ferma il testo che scorre"
          onClick={() => {
            pausa.current = !ferma;
            setFerma(!ferma);
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={ferma ? "M4 2v12l10-6z" : "M3 2h3.5v12H3zM9.5 2H13v12H9.5z"} />
          </svg>
        </button>
      </div>
    </aside>
  );
}
