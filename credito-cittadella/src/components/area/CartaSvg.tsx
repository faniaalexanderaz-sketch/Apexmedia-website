import type { Carta } from "@data/area";
import { monogramma, stella } from "@/lib/pianta";

const [C1, C2] = monogramma(7);

/** Carta illustrata con il motivo a stella. Nessun circuito reale: solo "DEBITO" o "CREDITO". */
export function CartaSvg({ c, spenta = false, className = "" }: { c: Carta; spenta?: boolean; className?: string }) {
  const credito = c.tipo === "credito";
  const fondo = credito ? "#2A2A2A" : "#12263F";
  const stelle: [number, number, number][] = [];
  for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) stelle.push([30 + i * 48 + (j % 2) * 24, 22 + j * 46, 0.95]);
  return (
    <svg viewBox="0 0 340 214" className={`carta-svg ${spenta ? "spenta" : ""} ${className}`} role="img" aria-label={`${c.nome}, numero che termina con ${c.ultime}${spenta ? ", bloccata" : ""}`}>
      <defs>
        <clipPath id={`cc-${c.id}`}>
          <rect width="340" height="214" rx="14" />
        </clipPath>
      </defs>
      <g clipPath={`url(#cc-${c.id})`}>
        <rect width="340" height="214" fill={fondo} />
        <g fill="none" stroke="#B08D57" strokeWidth="0.6" opacity="0.22">
          {stelle.map(([x, y], i) => (
            <path key={i} d={stella(14)} transform={`translate(${x} ${y})`} />
          ))}
        </g>
        <path d={stella(120)} transform="translate(300 40)" fill="none" stroke="#C9A878" strokeWidth="1" opacity="0.5" />
        {/* chip generico */}
        <rect x="26" y="78" width="40" height="30" rx="5" fill="#C9A878" />
        <path d="M26 93H66M46 78V108M36 78V86M56 100V108" stroke="#8E6F3F" strokeWidth="1" />
        <g transform="translate(34 34)" fill="none" strokeWidth="2">
          <path d={C1} stroke="#F7F3EA" />
          <path d={C2} stroke="#C9A878" />
        </g>
        <text x="52" y="39" style={{ font: "500 14px var(--f-serif)", fill: "#F7F3EA" }}>Credito Cittadella</text>
        <text x="314" y="40" textAnchor="end" style={{ font: "600 9px var(--f-sans)", letterSpacing: "0.16em", fill: "#C9A878" }}>
          {credito ? "CREDITO" : "DEBITO"}
        </text>
        <text x="26" y="146" style={{ font: "500 19px var(--f-sans)", letterSpacing: "0.12em", fill: "#F7F3EA" }}>
          ••••  ••••  ••••  {c.ultime}
        </text>
        <text x="26" y="184" style={{ font: "500 10.5px var(--f-sans)", letterSpacing: "0.1em", fill: "#F7F3EA" }}>{c.intestatario}</text>
        <text x="314" y="184" textAnchor="end" style={{ font: "500 10.5px var(--f-sans)", fill: "#F7F3EA" }}>{c.scadenza}</text>
        <text x="314" y="200" textAnchor="end" style={{ font: "700 8px var(--f-sans)", letterSpacing: "0.3em", fill: "#C9A878", opacity: 0.8 }}>DEMO</text>
      </g>
    </svg>
  );
}
