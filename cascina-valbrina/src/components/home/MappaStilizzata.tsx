/** Mappa del territorio, incisa: Vignale tra Casale, Asti e Alessandria. Posizioni approssimate. */
export function MappaStilizzata() {
  const citta = [
    { n: "Casale Monferrato", x: 300, y: 70, ancora: "start" },
    { n: "Asti", x: 70, y: 300, ancora: "start" },
    { n: "Alessandria", x: 400, y: 330, ancora: "end" },
    { n: "Moncalvo", x: 95, y: 150, ancora: "start" },
  ] as const;
  return (
    <figure className="cornice bg-carta">
      <svg viewBox="0 0 480 380" className="h-auto w-full" role="img" aria-label="Cascina Valbrina è a Vignale Monferrato, 14 km da Casale, 32 km da Alessandria e 38 km da Asti">
        <defs>
          <pattern id="trat" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <path d="M0 0v6" stroke="#1C1714" strokeOpacity=".22" strokeWidth=".7" />
          </pattern>
        </defs>
        {/* colline del Monferrato */}
        <path d="M60 200c40-70 120-120 200-110s150 40 170 110-40 120-120 120-160 20-210-20-60-50-40-100z" fill="url(#trat)" stroke="#1C1714" strokeOpacity=".4" strokeDasharray="2 3" />
        {/* Po */}
        <path d="M0 40c80 20 160 10 250 30s160 0 230-20" fill="none" stroke="#1C1714" strokeWidth="1.2" />
        <text x="440" y="40" fontFamily="var(--f-titolo)" fontStyle="italic" fontSize="12" fill="#4a3f37">
          Po
        </text>
        {/* Tanaro */}
        <path d="M0 340c90-20 170 10 260-10s150-40 220-30" fill="none" stroke="#1C1714" strokeWidth="1" />
        <text x="440" y="296" fontFamily="var(--f-titolo)" fontStyle="italic" fontSize="12" fill="#4a3f37">
          Tanaro
        </text>
        {/* strade */}
        <path d="M300 70L245 175L400 330M245 175L95 150M245 175L70 300" fill="none" stroke="#1C1714" strokeWidth=".8" strokeDasharray="5 3" />
        {citta.map((c) => (
          <g key={c.n}>
            <circle cx={c.x} cy={c.y} r="3.5" fill="#1C1714" />
            <text x={c.x + (c.ancora === "end" ? -9 : 9)} y={c.y + 4} textAnchor={c.ancora} fontFamily="var(--f-testo)" fontSize="12.5" fill="#1C1714">
              {c.n}
            </text>
          </g>
        ))}
        {/* la cascina */}
        <g transform="translate(245 175)">
          <circle r="15" fill="none" stroke="#5E1A24" strokeWidth="1" />
          <circle r="5.5" fill="#5E1A24" />
          <text x="22" y="-4" fontFamily="var(--f-titolo)" fontSize="15" fontWeight="500" fill="#5E1A24">
            Cascina Valbrina
          </text>
          <text x="22" y="12" fontFamily="var(--f-titolo)" fontStyle="italic" fontSize="12" fill="#4a3f37">
            Vignale Monferrato
          </text>
        </g>
        <g transform="translate(440 350)" fontFamily="var(--f-titolo)" fontStyle="italic" fontSize="10" fill="#1C1714">
          <path d="M0 -26L4 -12L0 -15L-4 -12Z" fill="#1C1714" />
          <text y="-30" textAnchor="middle">
            N
          </text>
        </g>
      </svg>
      <figcaption className="sr-only">Mappa stilizzata del Monferrato con la cascina al centro.</figcaption>
    </figure>
  );
}
