/**
 * Disegni dei servizi, nello stile delle grafiche Apex Media: contorni neri spessi,
 * campiture piene, niente sfumature. Tutto in SVG nel codice: niente foto, niente immagini generate.
 * Ogni disegno sta in un quadrato 240×240.
 */

const INK = "var(--ink)";
const CREMA = "var(--crema)";
const BLU = "var(--elettrico)";
const SOLE = "var(--sole)";
const ARANCIO = "var(--arancio)";
const ROSA = "var(--rosa)";
const LIME = "var(--lime)";

type P = { className?: string };

function Svg({ className, children }: P & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 240 240"
      className={className}
      fill="none"
      aria-hidden="true"
      focusable="false"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {children}
    </svg>
  );
}

/** Campagne: telefono con post sponsorizzato, barra di ricerca, colonne e freccia che sale. */
export function DisegnoCampagne({ className }: P) {
  return (
    <Svg className={className}>
      <rect x="34" y="16" width="112" height="196" rx="20" fill={INK} />
      <rect x="44" y="36" width="92" height="160" rx="5" fill={CREMA} />
      <rect x="80" y="24" width="20" height="4" rx="2" fill={CREMA} />
      <rect x="51" y="44" width="78" height="134" rx="4" stroke={INK} strokeWidth="2" />
      <circle cx="62" cy="55" r="6" fill={SOLE} stroke={INK} strokeWidth="2" />
      <rect x="72" y="51" width="34" height="4" fill={INK} />
      <rect x="72" y="58" width="22" height="3" fill={INK} opacity=".5" />
      <rect x="51" y="68" width="78" height="58" fill={SOLE} />
      <rect x="58" y="134" width="56" height="4" fill={INK} />
      <rect x="58" y="142" width="38" height="4" fill={INK} />
      <rect x="58" y="160" width="10" height="7" fill={INK} />
      <rect x="76" y="160" width="10" height="7" fill={INK} opacity=".5" />

      <rect x="104" y="86" width="126" height="28" rx="6" fill={CREMA} stroke={INK} strokeWidth="3" />
      <circle cx="119" cy="99" r="6" stroke={INK} strokeWidth="3" />
      <path d="M123.5 103.5 129 109" stroke={INK} strokeWidth="3" />
      <path d="M138 93v13" stroke={INK} strokeWidth="2" />
      <rect x="170" y="66" width="56" height="14" rx="4" fill={SOLE} stroke={INK} strokeWidth="2" />

      {[
        [128, 196, 32],
        [154, 178, 50],
        [180, 160, 68],
        [206, 136, 92],
      ].map(([x, y, h]) => (
        <rect key={x} x={x} y={y} width="20" height={h} fill={SOLE} stroke={INK} strokeWidth="3" />
      ))}
      <path d="M112 186 152 146 170 162 214 118" stroke={INK} strokeWidth="13" />
      <path d="M112 186 152 146 170 162 214 118" stroke={SOLE} strokeWidth="7" />
      <path d="M198 112 226 106 220 134Z" fill={SOLE} stroke={INK} strokeWidth="3" />
    </Svg>
  );
}

/** Siti: portatile, tablet con negozio e telefono, con il cursore sul pulsante. */
export function DisegnoSiti({ className }: P) {
  return (
    <Svg className={className}>
      <rect x="70" y="26" width="152" height="114" rx="6" fill={LIME} stroke={INK} strokeWidth="3" />
      <rect x="79" y="35" width="134" height="11" fill={BLU} />
      <circle cx="85" cy="40.5" r="2" fill={CREMA} />
      <circle cx="92" cy="40.5" r="2" fill={CREMA} />
      <rect x="82" y="52" width="24" height="7" rx="3.5" fill={ARANCIO} stroke={INK} strokeWidth="1.5" />
      <rect x="92" y="66" width="108" height="34" fill="#7fe0d2" stroke={INK} strokeWidth="2" />
      <rect x="128" y="78" width="36" height="9" rx="4.5" fill={SOLE} stroke={INK} strokeWidth="1.5" />
      <rect x="112" y="110" width="70" height="16" rx="8" fill={ARANCIO} stroke={INK} strokeWidth="2" />
      <path d="M56 140h176l-8 10H64Z" fill={LIME} stroke={INK} strokeWidth="3" />

      <rect x="14" y="82" width="82" height="114" rx="8" fill={LIME} stroke={INK} strokeWidth="3" />
      <rect x="22" y="92" width="66" height="7" fill={BLU} />
      {[0, 1, 2].flatMap((r) =>
        [0, 1, 2].map((c) => (
          <rect
            key={`${r}-${c}`}
            x={24 + c * 21}
            y={106 + r * 22}
            width="17"
            height="17"
            fill={r === 0 && c === 2 ? ARANCIO : BLU}
            stroke={INK}
            strokeWidth="1.5"
          />
        )),
      )}
      <circle cx="55" cy="186" r="4" stroke={INK} strokeWidth="2" />

      <rect x="186" y="112" width="44" height="82" rx="7" fill={LIME} stroke={INK} strokeWidth="3" />
      <rect x="192" y="122" width="32" height="5" fill={BLU} />
      <rect x="192" y="131" width="32" height="22" fill={BLU} />
      <rect x="192" y="158" width="24" height="3" fill={INK} />
      <rect x="192" y="174" width="32" height="8" fill={ARANCIO} stroke={INK} strokeWidth="1.5" />

      <path d="M168 114v26l7-6 6 12 5-2-6-12h9Z" fill={INK} stroke={CREMA} strokeWidth="1.5" />
    </Svg>
  );
}

/** App: calendario delle prenotazioni, notifica e scheda cliente. */
export function DisegnoApp({ className }: P) {
  const cella = (c: number, r: number, fill: string) => (
    <rect key={`${c}-${r}`} x={81 + c * 18} y={74 + r * 22} width="14" height="16" rx="2" fill={fill} />
  );
  return (
    <Svg className={className}>
      <rect x="72" y="10" width="110" height="220" rx="22" fill={INK} />
      <rect x="80" y="20" width="94" height="200" rx="15" fill="#fff" />
      <rect x="80" y="44" width="94" height="22" fill={BLU} />
      <text x="127" y="59" textAnchor="middle" fill={CREMA} fontSize="10" fontFamily="var(--font-display)" letterSpacing=".5">
        PRENOTAZIONI
      </text>
      {[96, 114, 132, 150].map((x) => (
        <path key={x} d={`M${x} 70v134`} stroke={INK} strokeWidth="1" opacity=".35" />
      ))}
      {[92, 114, 136, 158, 180].map((y) => (
        <path key={y} d={`M80 ${y}h94`} stroke={INK} strokeWidth="1" opacity=".35" />
      ))}
      {cella(1, 0, BLU)}
      {cella(2, 0, ARANCIO)}
      {cella(4, 0, ROSA)}
      {cella(0, 1, BLU)}
      {cella(2, 1, ARANCIO)}
      {cella(3, 1, ROSA)}
      {cella(1, 2, ARANCIO)}
      {cella(3, 2, BLU)}
      {cella(0, 3, ROSA)}
      {cella(2, 4, ROSA)}

      <rect x="6" y="74" width="98" height="38" rx="5" fill={CREMA} stroke={INK} strokeWidth="3" />
      <path d="M86 112 96 124l2-12" fill={CREMA} stroke={INK} strokeWidth="3" />
      <rect x="14" y="83" width="18" height="18" rx="3" fill={ARANCIO} />
      <text x="38" y="92" fill={INK} fontSize="9" fontFamily="var(--font-display)">PRENOTAZIONE</text>
      <text x="38" y="104" fill={INK} fontSize="8" fontFamily="system-ui, sans-serif">Oggi · 10:00</text>

      <rect x="146" y="128" width="88" height="74" rx="5" fill={CREMA} stroke={INK} strokeWidth="3" />
      <rect x="154" y="136" width="26" height="26" fill={SOLE} />
      <circle cx="167" cy="146" r="6" fill={INK} />
      <path d="M156 162c2-8 6-10 11-10s9 2 11 10Z" fill={INK} />
      <text x="186" y="146" fill={INK} fontSize="9" fontFamily="var(--font-display)">CLIENTE</text>
      <text x="186" y="158" fill={INK} fontSize="10" fontFamily="var(--font-display)">MARCO R.</text>
      <rect x="154" y="172" width="70" height="5" rx="2.5" fill={BLU} />
      <rect x="154" y="182" width="70" height="5" rx="2.5" fill={BLU} />
      <rect x="154" y="192" width="44" height="5" rx="2.5" fill={BLU} />
    </Svg>
  );
}

/** Funnel: persone che entrano in alto, fasce sempre più strette, il cliente esce in fondo. */
export function DisegnoFunnel({ className }: P) {
  const fasce: [number, number, string][] = [
    [18, 204, BLU],
    [34, 172, CREMA],
    [52, 136, BLU],
    [70, 100, CREMA],
  ];
  return (
    <Svg className={className}>
      {[34, 70, 106, 142, 178].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i % 2 ? 10 : 18})`}>
          <circle cx="12" cy="8" r="7" fill={CREMA} stroke={INK} strokeWidth="2.5" />
          <path d="M0 30c0-9 5-14 12-14s12 5 12 14Z" fill={[SOLE, BLU, ROSA, CREMA, SOLE][i]} stroke={INK} strokeWidth="2.5" />
        </g>
      ))}
      {fasce.map(([x, w, fill], i) => (
        <g key={i}>
          {i > 0 ? (
            <path
              d={`M${fasce[i - 1][0]} ${76 + (i - 1) * 34} L${x} ${50 + i * 34} L${x + w} ${50 + i * 34} L${fasce[i - 1][0] + fasce[i - 1][1]} ${76 + (i - 1) * 34}Z`}
              fill={INK}
            />
          ) : null}
          <rect x={x} y={50 + i * 34} width={w} height="26" fill={fill} stroke={INK} strokeWidth="3" />
        </g>
      ))}
      <path d="M70 178 L104 204 L136 204 L170 178Z" fill={INK} />
      <rect x="104" y="196" width="32" height="12" fill={BLU} stroke={INK} strokeWidth="3" />
      <circle cx="120" cy="222" r="15" fill={BLU} stroke={INK} strokeWidth="3" />
      <path d="M112 222l6 6 10-12" stroke={CREMA} strokeWidth="4" />
    </Svg>
  );
}

/** Social e video: telefono con un reel, cuore e commenti. */
export function DisegnoSocial({ className }: P) {
  return (
    <Svg className={className}>
      <rect x="70" y="26" width="112" height="204" rx="20" fill={INK} stroke={CREMA} strokeWidth="4" />
      <rect x="79" y="38" width="94" height="180" rx="12" fill={SOLE} />
      <rect x="79" y="38" width="94" height="96" rx="12" fill={CREMA} />
      <circle cx="126" cy="78" r="18" fill={ARANCIO} stroke={INK} strokeWidth="3" />
      <path d="M100 134c3-18 13-26 26-26s23 8 26 26Z" fill={BLU} stroke={INK} strokeWidth="3" />
      <rect x="89" y="196" width="74" height="5" rx="2.5" fill={INK} opacity=".25" />
      <rect x="89" y="196" width="40" height="5" rx="2.5" fill={INK} />
      <rect x="89" y="150" width="56" height="6" fill={INK} />
      <rect x="89" y="162" width="38" height="6" fill={INK} opacity=".55" />

      <path d="M24 30 L24 104 L84 67Z" fill={BLU} stroke={CREMA} strokeWidth="6" />

      <g transform="translate(168 18)">
        <rect width="62" height="50" rx="9" fill={SOLE} stroke={CREMA} strokeWidth="4" />
        <path d="M22 48 30 62 36 48" fill={SOLE} stroke={CREMA} strokeWidth="4" />
        <path d="M31 38s-15-9-15-18a7.5 7.5 0 0 1 15-2 7.5 7.5 0 0 1 15 2c0 9-15 18-15 18Z" fill={ROSA} />
      </g>
      <g transform="translate(176 140)">
        <rect width="56" height="40" rx="8" fill={SOLE} stroke={CREMA} strokeWidth="4" />
        <path d="M36 38 42 50 46 38" fill={SOLE} stroke={CREMA} strokeWidth="4" />
      </g>
      <g transform="translate(160 188)">
        <rect width="72" height="42" rx="8" fill={CREMA} stroke={CREMA} strokeWidth="4" />
        <rect x="12" y="13" width="40" height="5" rx="2.5" fill={INK} opacity=".4" />
        <rect x="12" y="23" width="26" height="5" rx="2.5" fill={INK} opacity=".4" />
      </g>
    </Svg>
  );
}

/** Analisi: la lente sopra il telefono, la freccia che indica il problema. */
export function DisegnoAnalisi({ className }: P) {
  return (
    <Svg className={className}>
      <circle cx="92" cy="62" r="40" fill={CREMA} />
      <path d="M10 150h22M10 172h22M10 194h22M10 216h22M14 146v74M36 146v74" stroke={CREMA} strokeWidth="1.5" opacity=".7" />
      <g transform="rotate(-10 120 130)">
        <rect x="70" y="40" width="104" height="176" rx="16" fill={INK} />
        <rect x="78" y="52" width="88" height="152" rx="9" fill={CREMA} />
        <rect x="86" y="62" width="72" height="8" rx="4" fill={INK} opacity=".2" />
        <rect x="86" y="82" width="62" height="9" fill={INK} />
        <rect x="86" y="96" width="48" height="9" fill={INK} />
        <rect x="86" y="114" width="68" height="4" fill={INK} opacity=".5" />
        <rect x="86" y="122" width="58" height="4" fill={INK} opacity=".5" />
        <rect x="86" y="130" width="64" height="4" fill={INK} opacity=".5" />
        <rect x="86" y="146" width="44" height="12" fill={ARANCIO} />
      </g>
      <path d="M22 108h46" stroke={ARANCIO} strokeWidth="5" />
      <path d="M56 96l14 12-14 12" stroke={ARANCIO} strokeWidth="5" />
      <path d="M170 144 214 196" stroke={CREMA} strokeWidth="24" />
      <path d="M170 144 214 196" stroke={INK} strokeWidth="16" />
      <circle cx="140" cy="110" r="44" fill={CREMA} fillOpacity=".35" stroke={INK} strokeWidth="9" />
      <circle cx="140" cy="110" r="44" stroke={CREMA} strokeWidth="2" />
    </Svg>
  );
}
