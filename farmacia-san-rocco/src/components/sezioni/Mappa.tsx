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
        <g fill="#FFFFFF">
          <path d="M20 20h130v90H20zM180 20h150v90H180zM360 20h180v70H360zM20 140h100v110H20zM300 140h90v100H300zM420 120h120v130H420zM20 280h140v140H20zM190 300h120v120H190zM340 280h200v140H340z" />
        </g>
        {/* piazzetta e verde */}
        <path d="M150 140h120v110H150z" fill="#0A8F4E" />
        <circle cx="210" cy="195" r="26" fill="none" stroke="#FFFFFF" strokeOpacity=".55" strokeWidth="1.6" />
        {/* Via San Rocco evidenziata */}
        <path d="M285 125h120" stroke="#FFE566" strokeWidth="9" strokeLinecap="round" />
        {/* percorso dalla stazione, tratteggiato */}
        <path d="M285 430V125" fill="none" stroke="#14201A" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round" />
        {/* farmacia: la croce a led */}
        <g transform="translate(357 93)">
          <rect x="-5" y="-5" width="42" height="42" rx="6" fill="#06402B" />
          <g fill="#6DFFA8">
            {[0, 1, 2].map((r) =>
              [0, 1, 2].map((c) =>
                r === 1 || c === 1 ? <circle key={`${r}-${c}`} cx={5 + c * 11} cy={5 + r * 11} r="4.2" /> : null,
              ),
            )}
          </g>
        </g>
        {/* parcheggio */}
        <g transform="translate(232 150)">
          <rect width="26" height="26" rx="4" fill="#FFFFFF" stroke="#14201A" strokeWidth="2" />
          <path d="M9 20V7h5.2c2.6 0 4.1 1.5 4.1 3.8s-1.5 3.8-4.1 3.8H9" fill="none" stroke="#14201A" strokeWidth="2.4" />
        </g>
        {/* fermata bus */}
        <g transform="translate(470 146)">
          <circle r="14" fill="#FFE566" stroke="#14201A" strokeWidth="1.5" />
          <text y="5" textAnchor="middle" fontSize="14" fontWeight="700" fill="#14201A" fontFamily="var(--f-testo)">
            3
          </text>
        </g>
        {/* nomi */}
        <g fill="#14201A" fontFamily="var(--f-testo)" fontSize="15" fontWeight="600">
          <text x="300" y="158" fontWeight="800">
            Via San Rocco
          </text>
          <text x="279" y="400" transform="rotate(-90 279 400)">
            Corso Roma
          </text>
          <text x="160" y="240" fill="#FFFFFF">
            Piazzetta
          </text>
          <text x="40" y="270" fillOpacity=".7">
            Via Milano
          </text>
          <text x="300" y="432">
            Stazione, 9 min a piedi
          </text>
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
