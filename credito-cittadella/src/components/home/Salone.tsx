/**
 * Il salone delle volte di Palazzo Merlani, disegnato come una tavola d'architetto:
 * tre arcate che si allontanano, la volta a crociera, il bancone in noce e la finestra in fondo.
 * Sostituisce la foto finché non arrivano gli scatti veri (vedi README).
 */
const VP = { x: 240, y: 352 };

function arcata(xL: number, xR: number, yImposta: number, larg: number) {
  const r = (xR - xL) / 2;
  const cx = xL + r;
  return (
    <g>
      <rect x={xL - larg} y={yImposta} width={larg} height={640 - yImposta} fill="var(--c-notte)" />
      <rect x={xR} y={yImposta} width={larg} height={640 - yImposta} fill="var(--c-notte)" />
      <path d={`M${xL - larg} 640V${yImposta}M${xL} 640V${yImposta}M${xR} 640V${yImposta}M${xR + larg} 640V${yImposta}`} />
      <path d={`M${xL} ${yImposta}A${r} ${r} 0 0 1 ${xR} ${yImposta}`} />
      <path d={`M${xL - larg} ${yImposta}A${r + larg} ${r + larg} 0 0 1 ${xR + larg} ${yImposta}`} opacity="0.55" />
      <path d={`M${xL - larg - 6} ${yImposta}H${xL + 4}M${xR - 4} ${yImposta}H${xR + larg + 6}`} strokeWidth="1.6" />
      <circle cx={cx} cy={yImposta - r} r="2" fill="currentColor" stroke="none" />
    </g>
  );
}

export function Salone({ className = "" }: { className?: string }) {
  const pavimento = [640, 575, 527, 491, 463, 441, 424, 410, 398];
  return (
    <svg viewBox="0 0 480 640" className={className} role="img" aria-label="Disegno del salone delle volte di Palazzo Merlani: tre arcate in pietra, il bancone in noce e una finestra in fondo da cui entra la luce.">
      <defs>
        <linearGradient id="luce" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F7F3EA" stopOpacity="0.95" />
          <stop offset="1" stopColor="#C9A878" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id="fascio" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F7F3EA" stopOpacity="0.22" />
          <stop offset="1" stopColor="#F7F3EA" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="alone" cx="0.5" cy="0.42" r="0.6">
          <stop offset="0" stopColor="#1C3556" />
          <stop offset="1" stopColor="#0E1F34" />
        </radialGradient>
      </defs>
      <rect width="480" height="640" fill="url(#alone)" />
      <g data-parallasse>
        {/* parete di fondo e finestra */}
        <path d="M222 352V312A18 18 0 0 1 258 312V352Z" fill="url(#luce)" />
        <path d="M240 294V352M222 330H258" stroke="#12263F" strokeWidth="1.5" />
        <path d="M222 352L120 640H360L258 352Z" fill="url(#fascio)" />
        <g fill="none" stroke="#C9A878" strokeWidth="1" strokeLinecap="round">
          {/* pavimento in prospettiva */}
          {pavimento.map((y) => (
            <path key={y} d={`M0 ${y}H480`} opacity={0.18 + (640 - y) / 900} />
          ))}
          {[-480, -320, -160, -60, 40, 140, 240, 340, 440, 540, 640, 800, 960].map((x) => (
            <path key={x} d={`M${x} 640L${VP.x} ${VP.y}`} opacity="0.22" />
          ))}
          {/* volte a crociera: diagonali tra le arcate */}
          <path d="M60 210Q240 270 420 210M60 210Q160 300 240 300M420 210Q320 300 240 300" opacity="0.45" />
          <path d="M138 286Q240 318 342 286M138 286Q190 318 240 322M342 286Q290 318 240 322" opacity="0.4" />
          {arcata(186, 294, 318, 10)}
          {arcata(138, 342, 286, 16)}
          {arcata(60, 420, 210, 26)}
          {/* bancone in noce con corrimano d'ottone */}
          <path d="M150 470H330V512H150Z" fill="#2A1E14" stroke="#C9A878" />
          <path d="M146 466H334" strokeWidth="2" stroke="#B08D57" />
          <path d="M170 478V504M200 478V504M230 478V504M260 478V504M290 478V504M310 478V504" opacity="0.35" />
          {/* lampada a sospensione */}
          <path d="M240 120V250" opacity="0.6" />
          <path d="M226 250H254L248 262H232Z" fill="#B08D57" stroke="none" />
          <ellipse cx="240" cy="268" rx="22" ry="5" fill="#F7F3EA" opacity="0.18" stroke="none" />
        </g>
      </g>
    </svg>
  );
}
