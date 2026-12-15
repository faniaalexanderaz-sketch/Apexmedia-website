// Linee cinetiche: tratti diagonali paralleli, come la scia di un movimento.
// Ogni tratto ha pathLength=1, così si può "disegnare" con stroke-dashoffset (CSS o GSAP).

type Tratto = { d: string; colore: string; spessore: number };

const VARIANTI: Record<string, { viewBox: string; tratti: Tratto[] }> = {
  hero: {
    viewBox: "0 0 900 600",
    tratti: [
      { d: "M40 560 L620 40", colore: "var(--color-arancio)", spessore: 14 },
      { d: "M160 590 L700 105", colore: "var(--color-cipria)", spessore: 6 },
      { d: "M300 600 L820 130", colore: "var(--color-arancio)", spessore: 6 },
      { d: "M470 590 L880 220", colore: "var(--color-gesso)", spessore: 2.5 },
    ],
  },
  sezione: {
    viewBox: "0 0 600 200",
    tratti: [
      { d: "M10 190 L330 10", colore: "var(--color-arancio)", spessore: 8 },
      { d: "M90 195 L400 22", colore: "var(--color-cobalto)", spessore: 3 },
      { d: "M200 196 L590 -24", colore: "var(--color-cipria)", spessore: 8 },
    ],
  },
  corta: {
    viewBox: "0 0 120 60",
    tratti: [
      { d: "M4 56 L60 4", colore: "var(--color-arancio)", spessore: 5 },
      { d: "M30 58 L84 8", colore: "var(--color-cipria)", spessore: 3 },
      { d: "M58 58 L116 6", colore: "currentColor", spessore: 1.5 },
    ],
  },
};

export function LineeCinetiche({ variante = "sezione", className = "", disegnate = true, scorre = false }: { variante?: keyof typeof VARIANTI; className?: string; disegnate?: boolean; scorre?: boolean }) {
  const v = VARIANTI[variante];
  return (
    <svg viewBox={v.viewBox} className={`linee-cinetiche pointer-events-none ${className}`} aria-hidden="true" data-linee={scorre ? "" : undefined} preserveAspectRatio="xMidYMid meet">
      {v.tratti.map((t, i) => (
        <path
          key={i}
          d={t.d}
          pathLength={1}
          stroke={t.colore}
          strokeWidth={t.spessore}
          strokeDasharray="1 1"
          strokeDashoffset={disegnate ? 0 : 1}
          data-linea=""
        />
      ))}
    </svg>
  );
}
