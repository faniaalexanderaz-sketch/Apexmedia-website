const SIGLE = ["T", "1", "2", "3", "M"];
/** Coordinate arrotondate: server e browser devono scrivere gli stessi numeri. */
const r2 = (n: number) => Math.round(n * 100) / 100;
export const ANGOLO_PRIMO = -68;
export const PASSO_ANGOLO = 34;

type Props = {
  /** Posizione della lancetta in piani (0 = T, 4 = M); frazioni ammesse. */
  posizione?: number;
  sigle?: string[];
  attivo?: number;
  className?: string;
  etichetta?: string;
};

/** Il quadrante d'ottone sopra la porta dell'ascensore, con la lancetta. */
export function Quadrante({ posizione = 0, sigle = SIGLE, attivo, className, etichetta = "Indicatore di piano" }: Props) {
  const cx = 88;
  const cy = 92;
  const r = 74;
  const angolo = ANGOLO_PRIMO + posizione * PASSO_ANGOLO;
  const passo = sigle.length > 1 ? (PASSO_ANGOLO * 4) / (sigle.length - 1) : 0;
  return (
    <svg className={`quadrante ${className ?? ""}`} viewBox="0 0 176 96" role="img" aria-label={etichetta}>
      <defs>
        <linearGradient id="ottone-q" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d8c08c" />
          <stop offset="0.45" stopColor="#a88a55" />
          <stop offset="1" stopColor="#7a6236" />
        </linearGradient>
      </defs>
      {/* piastra a mezzaluna */}
      <path d={`M ${cx - 86} ${cy} A 86 86 0 0 1 ${cx + 86} ${cy} Z`} fill="url(#ottone-q)" />
      <path d={`M ${cx - 80} ${cy} A 80 80 0 0 1 ${cx + 80} ${cy}`} fill="none" stroke="#5e4a26" strokeOpacity="0.5" />
      <path d={`M ${cx - 60} ${cy} A 60 60 0 0 1 ${cx + 60} ${cy} Z`} fill="#efe7da" />
      {/* tacche */}
      {Array.from({ length: 33 }, (_, i) => {
        const a = ((-80 + i * 5) * Math.PI) / 180;
        const lunga = i % 4 === 0;
        const r1 = lunga ? 52 : 56;
        return (
          <line
            key={i}
            x1={r2(cx + Math.sin(a) * r1)}
            y1={r2(cy - Math.cos(a) * r1)}
            x2={r2(cx + Math.sin(a) * 59)}
            y2={r2(cy - Math.cos(a) * 59)}
            stroke="#23211f"
            strokeWidth={lunga ? 1 : 0.5}
            strokeOpacity={lunga ? 0.8 : 0.45}
          />
        );
      })}
      {sigle.map((s, i) => {
        const a = ((ANGOLO_PRIMO + i * passo) * Math.PI) / 180;
        return (
          <text key={s + i} x={r2(cx + Math.sin(a) * (r - 4))} y={r2(cy - Math.cos(a) * (r - 4) + 4)} data-attivo={attivo === i}>
            {s}
          </text>
        );
      })}
      <g className="ago" style={{ transform: `rotate(${angolo}deg)` }}>
        <path d={`M ${cx - 2.2} ${cy} L ${cx} ${cy - 54} L ${cx + 2.2} ${cy} Z`} fill="#23211f" />
        <path d={`M ${cx - 1} ${cy} L ${cx} ${cy + 10} L ${cx + 1} ${cy} Z`} fill="#23211f" />
      </g>
      <circle cx={cx} cy={cy} r="6" fill="url(#ottone-q)" stroke="#23211f" strokeWidth="1" />
    </svg>
  );
}
