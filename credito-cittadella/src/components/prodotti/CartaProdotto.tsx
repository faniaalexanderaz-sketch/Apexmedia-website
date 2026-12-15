import type { ProdottoCarta } from "@data/prodotti";
import { monogramma, stella } from "@/lib/pianta";

const [C1, C2] = monogramma(7);

const TINTE = {
  notte: { fondo: "#12263F", testo: "#F7F3EA", segno: "#C9A878", trama: 0.22 },
  ottone: { fondo: "#B08D57", testo: "#12263F", segno: "#12263F", trama: 0.2 },
  grafite: { fondo: "#2A2A2A", testo: "#F7F3EA", segno: "#C9A878", trama: 0.2 },
  platino: { fondo: "url(#platino)", testo: "#12263F", segno: "#7A5F33", trama: 0.3 },
} as const;

const NOMI: Record<ProdottoCarta["id"], string> = { debito: "DEBITO", rivellino: "RIVELLINO · PREPAGATA", bastione: "BASTIONE · CREDITO", platinum: "PLATINUM · CREDITO" };

/** La carta disegnata: nessun circuito reale, il motivo a stella della Cittadella. */
export function CartaProdotto({ c, className = "", nascosta = false }: { c: Pick<ProdottoCarta, "id" | "nome" | "colore">; className?: string; nascosta?: boolean }) {
  const t = TINTE[c.colore];
  const stelle: [number, number][] = [];
  for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) stelle.push([30 + i * 48 + (j % 2) * 24, 22 + j * 46]);
  return (
    <svg viewBox="0 0 340 214" className={`block h-auto w-full ${className}`} role={nascosta ? undefined : "img"} aria-hidden={nascosta || undefined} aria-label={nascosta ? undefined : `${c.nome}, carta illustrata`}>
      <defs>
        <linearGradient id="platino" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F1EEE8" />
          <stop offset="0.45" stopColor="#D5D1C8" />
          <stop offset="0.62" stopColor="#ECE9E2" />
          <stop offset="1" stopColor="#BDB8AD" />
        </linearGradient>
        <clipPath id={`cp-${c.id}`}>
          <rect width="340" height="214" rx="14" />
        </clipPath>
      </defs>
      <g clipPath={`url(#cp-${c.id})`}>
        <rect width="340" height="214" fill={t.fondo} />
        <g fill="none" stroke={t.segno} strokeWidth="0.6" opacity={t.trama}>
          {stelle.map(([x, y], i) => (
            <path key={i} d={stella(14)} transform={`translate(${x} ${y})`} />
          ))}
        </g>
        <path d={stella(120)} transform="translate(300 40)" fill="none" stroke={t.segno} strokeWidth="1" opacity="0.5" />
        <rect x="26" y="78" width="40" height="30" rx="5" fill={c.colore === "ottone" ? "#E9DCC3" : "#C9A878"} />
        <path d="M26 93H66M46 78V108M36 78V86M56 100V108" stroke="#8E6F3F" strokeWidth="1" />
        <g transform="translate(34 34)" fill="none" strokeWidth="2">
          <path d={C1} stroke={t.testo} />
          <path d={C2} stroke={t.segno} />
        </g>
        <text x="52" y="39" style={{ font: "500 14px var(--f-serif)", fill: t.testo }}>Credito Cittadella</text>
        <text x="314" y="40" textAnchor="end" style={{ font: "600 8.5px var(--f-sans)", letterSpacing: "0.16em", fill: t.segno }}>
          {NOMI[c.id]}
        </text>
        <text x="26" y="146" style={{ font: "500 19px var(--f-sans)", letterSpacing: "0.12em", fill: t.testo }}>
          ••••  ••••  ••••  0000
        </text>
        <text x="26" y="184" style={{ font: "500 10.5px var(--f-sans)", letterSpacing: "0.1em", fill: t.testo }}>NOME COGNOME</text>
        <text x="314" y="200" textAnchor="end" style={{ font: "700 8px var(--f-sans)", letterSpacing: "0.3em", fill: t.segno, opacity: 0.85 }}>DEMO</text>
      </g>
    </svg>
  );
}
