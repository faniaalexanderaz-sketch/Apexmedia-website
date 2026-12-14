/**
 * Mappa stilizzata del quartiere, disegnata a mano in SVG: niente servizi esterni, niente cookie.
 * Le strade sono semplificate: serve a orientarsi, non a navigare.
 */
export function Mappa() {
  return (
    <figure className="mappa">
      <svg viewBox="0 0 560 440" role="img" aria-labelledby="mappa-titolo mappa-desc">
        <title id="mappa-titolo">Mappa della zona intorno alla farmacia</title>
        <desc id="mappa-desc">
          La farmacia è in Via San Rocco 18, all’angolo con Corso Roma. Il parcheggio della piazzetta è a 80 metri,
          la fermata della linea 3 è davanti alla vetrina, la stazione è a 9 minuti a piedi verso sud.
        </desc>
        {/* isolati */}
        <g fill="#2A2A27">
          <path d="M20 20h130v90H20zM180 20h150v90H180zM360 20h180v70H360zM20 140h100v110H20zM300 140h90v100H300zM420 120h120v130H420zM20 280h140v140H20zM190 300h120v120H190zM340 280h200v140H340z" />
        </g>
        {/* piazzetta e verde */}
        <path d="M150 140h120v110H150z" fill="#2F5D50" />
        <g fill="none" stroke="#FAF6EF" strokeOpacity=".22" strokeWidth="1.2">
          <circle cx="210" cy="195" r="26" />
        </g>
        {/* strade principali */}
        <g fill="none" stroke="#FAF6EF" strokeLinecap="round">
          <path d="M0 125h560" strokeWidth="14" strokeOpacity=".14" />
          <path d="M285 0v440" strokeWidth="18" strokeOpacity=".2" />
          <path d="M0 265h560" strokeWidth="10" strokeOpacity=".12" />
        </g>
        {/* Via San Rocco evidenziata */}
        <path d="M285 125h120" stroke="#F4D58D" strokeWidth="6" strokeLinecap="round" />
        {/* percorso dalla stazione, tratteggiato */}
        <path
          d="M285 430V270c0-6 0-10 0-145"
          fill="none"
          stroke="#F4D58D"
          strokeWidth="2.2"
          strokeDasharray="2 7"
          strokeLinecap="round"
        />
        {/* farmacia: la croce, piccola */}
        <g transform="translate(360 96)">
          <rect x="-4" y="-4" width="38" height="38" fill="#1C1C1A" />
          <g fill="#E8735A">
            <rect x="10.5" y="0" width="9" height="9" />
            <rect x="0" y="10.5" width="9" height="9" />
            <rect x="10.5" y="10.5" width="9" height="9" />
            <rect x="21" y="10.5" width="9" height="9" />
            <rect x="10.5" y="21" width="9" height="9" />
          </g>
        </g>
        {/* parcheggio */}
        <g transform="translate(232 150)">
          <rect width="26" height="26" rx="3" fill="#FAF6EF" />
          <path d="M9 20V7h5.2c2.6 0 4.1 1.5 4.1 3.8s-1.5 3.8-4.1 3.8H9" fill="none" stroke="#2F5D50" strokeWidth="2.4" />
        </g>
        {/* fermata bus */}
        <g transform="translate(470 146)">
          <circle r="13" fill="#F4D58D" />
          <text y="5" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1C1C1A" fontFamily="var(--f-testo)">
            3
          </text>
        </g>
        {/* nomi */}
        <g fill="#FAF6EF" fontFamily="var(--f-testo)" fontSize="16" letterSpacing=".03em">
          <text x="298" y="155" fill="#F4D58D" fontWeight="600">VIA SAN ROCCO</text>
          <text x="294" y="380" transform="rotate(-90 294 380)" fillOpacity=".75">CORSO ROMA</text>
          <text x="160" y="236" fillOpacity=".85">Piazzetta</text>
          <text x="40" y="258" fillOpacity=".55">VIA MILANO</text>
          <text x="300" y="428" fillOpacity=".75">↓ Stazione, 9 min</text>
        </g>
      </svg>
      <figcaption className="mappa-legenda">
        <span>
          <i className="leg leg-farmacia" aria-hidden /> Farmacia
        </span>
        <span>
          <i className="leg leg-p" aria-hidden /> Parcheggio
        </span>
        <span>
          <i className="leg leg-bus" aria-hidden /> Bus 3
        </span>
        <span>
          <i className="leg leg-piedi" aria-hidden /> A piedi dalla stazione
        </span>
      </figcaption>
    </figure>
  );
}
