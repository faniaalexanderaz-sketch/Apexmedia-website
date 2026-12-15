/** Sparkline: una linea di 2px senza assi, con il punto finale evidenziato. Solo andamento, niente valori. */
export function Sparkline({ valori, w = 96, h = 28, colore = "var(--color-petrolio)", etichetta }: { valori: number[]; w?: number; h?: number; colore?: string; etichetta: string }) {
  if (valori.length < 2) return null;
  const min = Math.min(...valori);
  const max = Math.max(...valori);
  const span = max - min || 1;
  const pt = valori.map((v, i) => [2 + (i / (valori.length - 1)) * (w - 4), h - 3 - ((v - min) / span) * (h - 6)] as const);
  const d = pt.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const [lx, ly] = pt[pt.length - 1];
  return (
    <svg width={w} height={h} role="img" aria-label={etichetta} className="overflow-visible">
      <path d={`${d} L${lx} ${h} L2 ${h} Z`} fill={colore} opacity={0.08} />
      <path d={d} fill="none" stroke={colore} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={lx} cy={ly} r={3} fill={colore} stroke="var(--color-carta)" strokeWidth={1.5} />
    </svg>
  );
}
