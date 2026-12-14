import type { Forma } from "@/lib/negozio";

/**
 * Confezioni disegnate in SVG: niente foto di marchi reali, tutto nello stile della farmacia.
 * Ogni prodotto ha una forma, un colore e due righe di etichetta.
 */

type Props = {
  forma: Forma;
  colore: string;
  etichetta: [string, string];
  className?: string;
};

function mescola(hex: string, con: string, quanto: number) {
  const a = parseInt(hex.slice(1), 16);
  const b = parseInt(con.slice(1), 16);
  const c = (s: number) => {
    const x = (a >> s) & 255;
    const y = (b >> s) & 255;
    return Math.round(x + (y - x) * quanto);
  };
  return `#${((c(16) << 16) | (c(8) << 8) | c(0)).toString(16).padStart(6, "0")}`;
}
const scuro = (h: string, q = 0.25) => mescola(h, "#000000", q);
const chiaro = (h: string, q = 0.3) => mescola(h, "#ffffff", q);

/** Dimensione del testo perché la riga stia nella larghezza dell'etichetta. */
const misura = (testo: string, larghezza: number, max: number) =>
  Math.min(max, larghezza / (testo.length * 0.56));

function Etichetta({ x, y, w, h, righe, colore }: { x: number; y: number; w: number; h: number; righe: [string, string]; colore: string }) {
  const cx = x + w / 2;
  const s1 = misura(righe[0], w - 10, 12);
  const s2 = misura(righe[1], w - 10, 9);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#FFFDF8" />
      <text x={cx} y={y + h / 2 - 1} textAnchor="middle" fontSize={s1} fontWeight={700} fill="#1C1C1A">
        {righe[0]}
      </text>
      <text x={cx} y={y + h / 2 + s2 + 2} textAnchor="middle" fontSize={s2} fill={scuro(colore, 0.15)}>
        {righe[1]}
      </text>
    </g>
  );
}

function Crocetta({ x, y, s = 9, fill = "#FFFDF8" }: { x: number; y: number; s?: number; fill?: string }) {
  const u = s / 3;
  return (
    <g fill={fill}>
      <rect x={x + u} y={y} width={u - 0.4} height={u - 0.4} />
      <rect x={x} y={y + u} width={u - 0.4} height={u - 0.4} />
      <rect x={x + u} y={y + u} width={u - 0.4} height={u - 0.4} />
      <rect x={x + 2 * u} y={y + u} width={u - 0.4} height={u - 0.4} />
      <rect x={x + u} y={y + 2 * u} width={u - 0.4} height={u - 0.4} />
    </g>
  );
}

function Marca({ x, y, fill = "#FFFDF8" }: { x: number; y: number; fill?: string }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={6.4} letterSpacing={1.2} fontWeight={700} fill={fill}>
      SAN ROCCO
    </text>
  );
}

export function Confezione({ forma, colore, etichetta, className = "" }: Props) {
  return (
    <svg viewBox="0 0 200 200" className={`confezione ${className}`} aria-hidden focusable="false">
      <ellipse cx="100" cy="178" rx="58" ry="7" fill="#1C1C1A" opacity="0.08" />
      {forma === "scatola" && (
        <g>
          <polygon points="138,58 158,46 158,160 138,172" fill={scuro(colore, 0.28)} />
          <polygon points="56,58 76,46 158,46 138,58" fill={chiaro(colore, 0.25)} />
          <rect x="56" y="58" width="82" height="114" fill={colore} />
          <rect x="56" y="58" width="8" height="114" fill={chiaro(colore, 0.12)} />
          <Crocetta x={65} y={66} />
          <Etichetta x={56} y={98} w={82} h={42} righe={etichetta} colore={colore} />
          <Marca x={97} y={160} />
        </g>
      )}
      {forma === "flacone" && (
        <g>
          <rect x="84" y="30" width="32" height="26" rx="4" fill="#1C1C1A" />
          <rect x="84" y="30" width="7" height="26" rx="3" fill="#3A3A36" />
          <rect x="89" y="54" width="22" height="14" fill={scuro(colore, 0.2)} />
          <path d="M70 92 Q70 68 92 66 L108 66 Q130 68 130 92 L130 166 Q130 172 124 172 L76 172 Q70 172 70 166 Z" fill={colore} />
          <path d="M70 92 Q70 68 92 66 L96 66 Q80 70 79 92 L79 172 L76 172 Q70 172 70 166 Z" fill={chiaro(colore, 0.18)} />
          <Etichetta x={70} y={104} w={60} h={44} righe={etichetta} colore={colore} />
          <Crocetta x={95.5} y={84} s={9} />
          <Marca x={100} y={162} />
        </g>
      )}
      {forma === "tubo" && (
        <g>
          <rect x="60" y="34" width="80" height="8" fill={scuro(colore, 0.2)} />
          <path d="M60 42 L140 42 L120 150 L80 150 Z" fill={colore} />
          <path d="M60 42 L72 42 L88 150 L80 150 Z" fill={chiaro(colore, 0.2)} />
          <rect x="80" y="148" width="40" height="26" rx="4" fill="#FFFDF8" />
          <rect x="80" y="148" width="40" height="5" fill={scuro(colore, 0.1)} opacity="0.3" />
          <Marca x={100} y={60} />
          <Etichetta x={67} y={74} w={66} h={40} righe={etichetta} colore={colore} />
          <Crocetta x={95.5} y={124} s={9} />
        </g>
      )}
      {forma === "barattolo" && (
        <g>
          <rect x="52" y="66" width="96" height="24" rx="6" fill="#FFFDF8" />
          <rect x="52" y="82" width="96" height="8" fill="#E8E1D3" />
          <rect x="56" y="88" width="88" height="84" rx="10" fill={colore} />
          <rect x="56" y="88" width="12" height="84" rx="6" fill={chiaro(colore, 0.18)} />
          <Etichetta x={56} y={106} w={88} h={42} righe={etichetta} colore={colore} />
          <Marca x={100} y={162} />
        </g>
      )}
      {forma === "spray" && (
        <g>
          <rect x="88" y="34" width="28" height="22" rx="4" fill="#FFFDF8" />
          <rect x="112" y="40" width="14" height="6" rx="2" fill="#FFFDF8" />
          <rect x="92" y="54" width="20" height="14" fill="#E8E1D3" />
          <rect x="78" y="66" width="48" height="108" rx="14" fill={colore} />
          <rect x="78" y="66" width="10" height="108" rx="6" fill={chiaro(colore, 0.2)} />
          <Etichetta x={78} y={100} w={48} h={44} righe={etichetta} colore={colore} />
          <Crocetta x={97.5} y={80} s={9} />
          <Crocetta x={97.5} y={156} s={9} />
        </g>
      )}
      {forma === "termometro" && (
        <g transform="rotate(-28 100 104)">
          <rect x="88" y="22" width="24" height="150" rx="12" fill="#FFFDF8" stroke={colore} strokeWidth="3" />
          <rect x="93" y="58" width="14" height="34" rx="3" fill="#24493F" />
          <text x="100" y="80" textAnchor="middle" fontSize="7" fill="#F4D58D" transform="rotate(90 100 76)">
            36,6
          </text>
          <circle cx="100" cy="110" r="5" fill={colore} />
          <rect x="94" y="150" width="12" height="22" rx="6" fill="#B9B4AA" />
          <rect x="88" y="22" width="24" height="26" rx="12" fill={colore} />
        </g>
      )}
      {forma === "misuratore" && (
        <g>
          {etichetta[0] === "Pressione" && (
            <g>
              <path d="M150 128 Q178 134 170 160" fill="none" stroke="#B9B4AA" strokeWidth="5" strokeLinecap="round" />
              <rect x="140" y="150" width="48" height="26" rx="6" fill={colore} />
              <rect x="140" y="150" width="48" height="6" rx="3" fill={chiaro(colore, 0.25)} />
            </g>
          )}
          <rect x="40" y="60" width="112" height="100" rx="22" fill="#FFFDF8" />
          <rect x="40" y="60" width="112" height="100" rx="22" fill="none" stroke="#E0D8C8" strokeWidth="2" />
          <rect x="54" y="74" width="84" height="48" rx="8" fill="#24493F" />
          {etichetta[0] === "Pressione" ? (
            <>
              <text x="92" y="96" textAnchor="middle" fontSize="16" fontWeight={700} fill="#F4D58D">
                120
              </text>
              <text x="92" y="114" textAnchor="middle" fontSize="12" fill="#DDE8E2">
                80 · 68 ♥
              </text>
            </>
          ) : (
            <>
              <text x="96" y="104" textAnchor="middle" fontSize="20" fontWeight={700} fill="#F4D58D">
                98%
              </text>
            </>
          )}
          <circle cx="96" cy="142" r="9" fill={colore} />
          <Crocetta x={58} y={136} s={9} fill={colore} />
        </g>
      )}
    </svg>
  );
}
