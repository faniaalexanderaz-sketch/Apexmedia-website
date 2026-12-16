/** L'unica icona del sito: una freccia sottile, tracciata a mano (curva appena irregolare). */
export function Freccia({ verso = "destra", className = "freccia" }: { verso?: "destra" | "sinistra" | "giu"; className?: string }) {
  const r = verso === "sinistra" ? 180 : verso === "giu" ? 90 : 0;
  return (
    <svg className={className} viewBox="0 0 30 10" aria-hidden="true" style={r ? { transform: `rotate(${r}deg)` } : undefined}>
      <path
        d="M0.6 5.2 C 7 4.7, 15 5.4, 28.6 4.9 M 24.2 1.1 C 25.6 2.6, 27.1 3.9, 28.8 4.95 C 27 5.9, 25.5 7.3, 24.4 8.9"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
