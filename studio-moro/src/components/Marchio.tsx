/** Monogramma M&A con la curva del sorriso sotto: sobrio, una sola linea. */
export function Monogramma({ className = "" }: { className?: string }) {
  return (
    <svg className={className} width="46" height="40" viewBox="0 0 46 40" aria-hidden>
      <text x="23" y="22" textAnchor="middle" fontFamily="var(--f-display), sans-serif" fontWeight="600" fontSize="19" letterSpacing="-0.5" fill="currentColor">
        M&amp;A
      </text>
      <path d="M7 29.5 Q23 39 39 29.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Forma organica salvia che respira: mai un dente, solo una curva morbida. */
export function Forma({ className = "", variante = 0 }: { className?: string; variante?: 0 | 1 }) {
  const d =
    variante === 0
      ? "M318 42c62 28 96 96 88 166-8 72-58 140-130 162-74 22-166-4-214-62C14 250 6 160 52 98 98 36 190-2 252 8c24 4 46 14 66 34Z"
      : "M60 120C80 50 170 10 250 30s150 90 140 170-90 150-180 150S30 300 30 230c0-40 12-70 30-110Z";
  return (
    <svg className={`forma ${className}`} viewBox="0 0 420 380" aria-hidden>
      <path d={d} fill="currentColor" />
    </svg>
  );
}

/** La curva del sorriso come linea sottile (separatori, titoli). */
export function Curva({ className = "", larghezza = 120 }: { className?: string; larghezza?: number }) {
  return (
    <svg className={className} width={larghezza} height={larghezza * 0.14} viewBox="0 0 120 17" aria-hidden>
      <path d="M2 3 Q60 26 118 3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
