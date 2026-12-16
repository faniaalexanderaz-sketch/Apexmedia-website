"use client";
import { useEffect, useRef, useState } from "react";

/** Firma Apex Media: piccola, in basso a sinistra. Al clic racconta chi ha fatto il sito. */
export function Badge({ inLinea = false }: { inLinea?: boolean }) {
  const [aperto, setAperto] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!aperto) return;
    const fuori = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setAperto(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAperto(false);
    document.addEventListener("pointerdown", fuori);
    window.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fuori);
      window.removeEventListener("keydown", esc);
    };
  }, [aperto]);
  return (
    <div ref={box} className={`badge-apex${inLinea ? " in-linea" : ""}`}>
      {aperto && (
        <div className="badge-carta" role="dialog" aria-label="Apex Media">
          <p className="t-s">Una boutique online all&apos;altezza della tua vetrina.</p>
          <p className="piccolo">
            Apex Media ·{" "}
            <a className="azione sottolineata" href="https://infoapex.eu" target="_blank" rel="noreferrer">
              infoapex.eu
            </a>
          </p>
          <p className="piccolo secondario">Demo realizzata da Apex Media. Attività e collezione non reali.</p>
        </div>
      )}
      <button type="button" className="badge-tasto" aria-expanded={aperto} onClick={() => setAperto((v) => !v)}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <circle cx="12" cy="12" r="12" fill="#0F0F0E" />
          <path d="M7.2 17.2 L12 6.6 L16.8 17.2 M9.3 13.1 H13.2" fill="none" stroke="#F4F1EA" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M13.9 11.6 L17.6 7.9 M15.2 7.8 H17.7 V10.3" fill="none" stroke="#FFD84D" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="badge-testo">
          Demo · Apex Media
          <span className="badge-striscia" aria-hidden="true" />
        </span>
      </button>
    </div>
  );
}
