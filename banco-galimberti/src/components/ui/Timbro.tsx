"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";

export type TipoTimbro = "PAGATA" | "SCARTATA" | "CONSEGNATA" | "CHIUSA" | "ANNULLATO" | "DEMO" | "BOZZA" | "NON CONSEGNATA";

const colori: Record<TipoTimbro, string> = {
  PAGATA: "#2F7A55",
  SCARTATA: "#D2402F",
  CONSEGNATA: "#1D2E6B",
  CHIUSA: "#7A1F2B",
  ANNULLATO: "#D2402F",
  DEMO: "#7A1F2B",
  BOZZA: "#8A8A85",
  "NON CONSEGNATA": "#B3311F",
};

/**
 * Timbro a inchiostro: bordo doppio, inchiostro irregolare (filtro SVG), piccola rotazione casuale.
 * Si "stampa" con un colpo breve; con prefers-reduced-motion appare e basta.
 */
export function Timbro({ tipo, sotto, size = 1, className = "", anima = true }: { tipo: TipoTimbro; sotto?: string; size?: number; className?: string; anima?: boolean }) {
  const riduci = useReducedMotion();
  const [rot] = useState(() => Math.round((Math.random() * 14 - 9) * 10) / 10);
  const c = colori[tipo];
  const largo = Math.max(150, tipo.length * 17 + 44);
  const id = `inchiostro-${tipo.replace(/\s/g, "")}`;
  return (
    <motion.div
      className={`pointer-events-none select-none ${className}`}
      initial={anima && !riduci ? { scale: 1.7, opacity: 0, rotate: rot - 6 } : false}
      animate={{ scale: 1, opacity: 0.88, rotate: rot }}
      transition={{ type: "spring", stiffness: 700, damping: 26, mass: 0.6 }}
      style={{ width: largo * size, mixBlendMode: "multiply" }}
      role="img"
      aria-label={`Timbro: ${tipo}${sotto ? `, ${sotto}` : ""}`}
    >
      <svg viewBox={`0 0 ${largo} ${sotto ? 74 : 58}`} width="100%">
        <defs>
          <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={tipo.length} result="t" />
            <feColorMatrix in="t" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.25" result="m" />
            <feComposite in="SourceGraphic" in2="m" operator="in" />
          </filter>
        </defs>
        <g filter={`url(#${id})`} fill="none" stroke={c}>
          <rect x="3" y="3" width={largo - 6} height={sotto ? 68 : 52} rx="7" strokeWidth="3.2" />
          <rect x="9" y="9" width={largo - 18} height={sotto ? 56 : 40} rx="4" strokeWidth="1.3" />
          <text x={largo / 2} y={sotto ? 38 : 37} textAnchor="middle" fill={c} stroke="none" fontFamily="var(--f-spline)" fontWeight="700" fontSize="23" letterSpacing="3">
            {tipo}
          </text>
          {sotto && (
            <text x={largo / 2} y="57" textAnchor="middle" fill={c} stroke="none" fontFamily="var(--f-mono)" fontSize="11" letterSpacing="1">
              {sotto}
            </text>
          )}
        </g>
      </svg>
    </motion.div>
  );
}
