import { vinoDa } from "@data/vini";

/**
 * Cassa di legno vista dall'alto, 2 × 3 scomparti. Ogni bottiglia è il suo tappo con la capsula.
 * Gli scomparti hanno data-posto per le animazioni.
 */
export function CassaIllustrata({ pieni, className = "", decorativa = false, onTogli }: { pieni: string[]; className?: string; decorativa?: boolean; onTogli?: (i: number) => void }) {
  const posti = Array.from({ length: 6 }, (_, i) => ({ i, col: i % 3, riga: Math.floor(i / 3) }));
  return (
    <div className={`relative ${className}`} aria-hidden={decorativa || undefined}>
      <svg viewBox="0 0 330 230" className="h-auto w-full">
        <defs>
          <pattern id="venatura" width="330" height="18" patternUnits="userSpaceOnUse">
            <path d="M0 5c60-3 120 3 180 0s110-3 150 1M0 12c50 2 110-3 170 0s120 3 160-1" fill="none" stroke="#8a6a44" strokeOpacity=".35" strokeWidth=".7" />
          </pattern>
        </defs>
        {/* fondo e bordi della cassa */}
        <rect x="4" y="4" width="322" height="222" rx="3" fill="#c9a57a" stroke="#1C1714" strokeWidth="1.2" />
        <rect x="4" y="4" width="322" height="222" rx="3" fill="url(#venatura)" />
        <rect x="16" y="16" width="298" height="198" fill="#a98458" stroke="#1C1714" strokeWidth=".8" />
        {/* divisori */}
        {[115, 215].map((x) => (
          <rect key={x} x={x - 2} y="16" width="4" height="198" fill="#c9a57a" stroke="#1C1714" strokeWidth=".6" />
        ))}
        <rect x="16" y="113" width="298" height="4" fill="#c9a57a" stroke="#1C1714" strokeWidth=".6" />
        {/* scritta a fuoco sul bordo */}
        <text x="165" y="223" textAnchor="middle" fontSize="7" letterSpacing="2.4" fontFamily="var(--f-testo)" fill="#1C1714" fillOpacity=".7">
          CASCINA VALBRINA · VIGNALE M.TO
        </text>
      </svg>
      <ol className="absolute inset-[7%_5%_7%_5%] grid grid-cols-3 grid-rows-2">
        {posti.map(({ i }) => {
          const slug = pieni[i];
          const v = slug ? vinoDa(slug) : null;
          const contenuto = v ? (
            <span data-posto={i} className="tappo relative grid aspect-square w-[58%] place-items-center rounded-full shadow-[inset_0_-4px_8px_rgb(0_0_0/0.35),0_2px_0_rgb(28_23_20/0.35)]" style={{ background: `radial-gradient(circle at 35% 30%, ${v.capsula}, ${v.vetro} 140%)` }}>
              <span className="grid aspect-square w-[52%] place-items-center rounded-full border border-black/30 font-[family-name:var(--f-titolo)] text-[0.7rem] italic" style={{ color: v.capsula === "#F2EBDD" ? "#1C1714" : "#F2EBDD" }}>
                CV
              </span>
            </span>
          ) : (
            <span data-posto={i} className="grid aspect-square w-[58%] place-items-center rounded-full border border-dashed border-inchiostro/45 text-[0.7rem] text-inchiostro/55">
              <span className="num">{i + 1}</span>
            </span>
          );
          return (
            <li key={i} className="grid place-items-center">
              {v && onTogli ? (
                <button type="button" onClick={() => onTogli(i)} className="grid h-full w-full place-items-center rounded-md" aria-label={`Togli ${v.breve} dal posto ${i + 1}`}>
                  {contenuto}
                </button>
              ) : (
                contenuto
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
