import type { Forma, Vino } from "@data/vini";

// Bottiglie disegnate nel codice, con l'etichetta della cascina: niente foto di marchi veri.
// La "rotazione" al passaggio del mouse è finta: l'etichetta scorre di lato dentro la sagoma
// e il riflesso va dalla parte opposta (classi .bottiglia-* in bottiglia.css).

const SAGOME: Record<Forma, { corpo: string; collo: [number, number]; etichetta: [number, number]; capsula: number }> = {
  bordolese: {
    corpo:
      "M42 14h16v7c0 3-1 4-1 6v76c0 10 4 15 12 22c8 7 11 13 11 24v196c0 6-3 9-9 9H29c-6 0-9-3-9-9V149c0-11 3-17 11-24c8-7 12-12 12-22V27c0-2-1-3-1-6z",
    collo: [40, 60],
    etichetta: [196, 292],
    capsula: 92,
  },
  borgognona: {
    corpo:
      "M42 14h16v7c0 3-1 4-1 6v58c0 18 6 30 14 44c7 12 11 21 11 34v181c0 6-3 9-9 9H27c-6 0-9-3-9-9V163c0-13 4-22 11-34c8-14 14-26 14-44V27c0-2-1-3-1-6z",
    collo: [40, 60],
    etichetta: [214, 300],
    capsula: 84,
  },
  renana: {
    corpo:
      "M43 8h14v7c0 3-1 4-1 6v82c0 22 5 38 10 56c3 11 5 19 5 30v155c0 5-3 8-8 8H37c-5 0-8-3-8-8V189c0-11 2-19 5-30c5-18 10-34 10-56V21c0-2-1-3-1-6z",
    collo: [41, 59],
    etichetta: [222, 300],
    capsula: 96,
  },
  champagnotta: {
    corpo:
      "M39 12h22v8c0 3-1 5-1 7v62c0 20 7 32 15 46c6 10 9 18 9 30v177c0 6-3 9-9 9H24c-6 0-9-3-9-9V165c0-12 3-20 9-30c8-14 15-26 15-46V27c0-2-1-4-1-7z",
    collo: [38, 62],
    etichetta: [216, 300],
    capsula: 104,
  },
};

export function Bottiglia({ vino, className = "", id }: { vino: Vino; className?: string; id?: string }) {
  const s = SAGOME[vino.forma];
  const k = `${vino.slug}${id ? `-${id}` : ""}`;
  const bianco = vino.forma === "renana";
  const [e0, e1] = s.etichetta;
  const meta = (e0 + e1) / 2;
  return (
    <svg viewBox="0 0 100 360" className={`bottiglia ${className}`} role="img" aria-label={`Bottiglia di ${vino.breve} ${vino.annata}`}>
      <defs>
        <linearGradient id={`vetro-${k}`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".55" />
          <stop offset=".22" stopColor="#000" stopOpacity="0" />
          <stop offset=".7" stopColor="#000" stopOpacity=".08" />
          <stop offset="1" stopColor="#000" stopOpacity=".6" />
        </linearGradient>
        <linearGradient id={`carta-${k}`} x1="0" x2="1">
          <stop offset="0" stopColor="#b9ab92" />
          <stop offset=".18" stopColor="#efe6d4" />
          <stop offset=".55" stopColor="#f6efe0" />
          <stop offset=".88" stopColor="#d9cdb6" />
          <stop offset="1" stopColor="#a99b82" />
        </linearGradient>
        <clipPath id={`sagoma-${k}`}>
          <path d={s.corpo} />
        </clipPath>
      </defs>

      {/* ombra a terra */}
      <ellipse cx="50" cy="352" rx="34" ry="4" fill="#1C1714" opacity=".18" />

      <g clipPath={`url(#sagoma-${k})`}>
        <rect width="100" height="360" fill={vino.vetro} />
        {bianco && <rect y="120" width="100" height="240" fill={vino.colore} opacity=".55" />}
        {/* capsula */}
        <rect y="0" width="100" height={s.capsula} fill={vino.capsula} />
        <path d={`M0 ${s.capsula - 3}h100M0 ${s.capsula - 6}h100`} stroke="#000" strokeOpacity=".25" strokeWidth=".6" />
        {/* etichetta: scorre di lato al passaggio del mouse */}
        <g className="bottiglia-etichetta">
          <rect x="-20" y={e0} width="140" height={e1 - e0} fill={`url(#carta-${k})`} />
          <path d={`M-20 ${e0 + 4}h140M-20 ${e1 - 4}h140`} stroke="#5E1A24" strokeWidth=".5" />
          <g transform={`translate(50 ${e0 + 22})`} fill="#1C1714">
            <circle r="9.5" fill="none" stroke="#5E1A24" strokeWidth=".7" />
            <text y="4" textAnchor="middle" fontFamily="var(--f-titolo)" fontStyle="italic" fontSize="12" fill="#5E1A24">
              CV
            </text>
          </g>
          <text x="50" y={meta + 8} textAnchor="middle" fontFamily="var(--f-titolo)" fontSize="10.5" fontWeight="500" fill="#1C1714">
            {vino.breve.length > 12 ? vino.breve.split(" ")[0] : vino.breve}
          </text>
          {vino.breve.length > 12 && (
            <text x="50" y={meta + 19} textAnchor="middle" fontFamily="var(--f-titolo)" fontStyle="italic" fontSize="8.5" fill="#1C1714">
              {vino.breve.split(" ").slice(1).join(" ")}
            </text>
          )}
          <text x="50" y={e1 - 10} textAnchor="middle" fontFamily="var(--f-titolo)" fontStyle="italic" fontSize="9" fill="#5E1A24" className="num">
            {vino.annata}
          </text>
        </g>
        {/* ombreggiatura cilindrica e riflesso (il riflesso si sposta all'opposto dell'etichetta) */}
        <rect width="100" height="360" fill={`url(#vetro-${k})`} />
        <rect className="bottiglia-riflesso" x="28" y="0" width="5" height="360" fill="#fff" opacity=".16" />
        <rect className="bottiglia-riflesso" x="35" y="0" width="1.5" height="360" fill="#fff" opacity=".12" />
      </g>
      <path d={s.corpo} fill="none" stroke="#000" strokeOpacity=".35" strokeWidth=".6" />
    </svg>
  );
}
