// Mappa stilizzata del centro, disegnata a mano: strade, il Tanaro, il parcheggio e Vetro.
// Si colora con le variabili della modalità.

export function Mappa() {
  return (
    <svg className="mappa" viewBox="0 0 480 400" role="img" aria-labelledby="mappa-titolo mappa-desc">
      <title id="mappa-titolo">Mappa: Vetro in Via Vochieri 58</title>
      <desc id="mappa-desc">
        Vetro sta in Via Vochieri, a sei minuti a piedi da Piazza della Libertà. Il parcheggio di Piazza Garibaldi è a 300 metri. Il fiume Tanaro scorre a ovest.
      </desc>
      <rect className="mappa-fondo" width="480" height="400" />
      <path className="mappa-fiume" d="M-10 60 C 40 120, 30 200, 70 260 S 60 360, 40 420" />
      <g className="mappa-strade">
        <path d="M80 40 L470 110" />
        <path d="M70 160 L470 210" />
        <path d="M90 300 L470 330" />
        <path d="M170 0 L140 400" />
        <path d="M300 0 L290 400" />
        <path d="M410 0 L430 400" />
        <path d="M140 130 L300 270" />
      </g>
      <g className="mappa-strade-grandi">
        <path d="M60 230 L480 270" />
        <path d="M230 0 L215 400" />
      </g>
      <rect className="mappa-piazza" x="236" y="118" width="56" height="44" rx="2" />
      <rect className="mappa-park" x="330" y="280" width="62" height="40" rx="2" />
      <g className="mappa-testi">
        <text x="244" y="110">P.za Libertà</text>
        <text x="328" y="342">P.za Garibaldi</text>
        <text x="352" y="305" className="mappa-p">P</text>
        <text x="16" y="196" transform="rotate(-70 16 196)">Tanaro</text>
        <text x="310" y="226" transform="rotate(7 310 226)">Via Vochieri</text>
      </g>
      <path className="mappa-percorso" data-luce pathLength={1} d="M264 162 L262 214 L330 222" />
      <g className="mappa-pin" transform="translate(338 222)">
        <polygon points="0,-30 14,-8 4,6 -12,-6" />
        <path d="M0,-30 L4,6" />
        <text x="18" y="-14">Vetro</text>
      </g>
    </svg>
  );
}
