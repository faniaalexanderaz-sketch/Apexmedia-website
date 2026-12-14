import { useId } from "react";

/**
 * Il timbro della casa: "Dal 1987 · Forno a legna · Alessandria".
 * Gira piano da solo (CSS); nella conferma "stampa" la prenotazione con il codice al centro.
 */
export function Timbro({
  className,
  centro,
  sotto,
  colore = "currentColor",
  gira = true,
}: {
  className?: string;
  centro?: string;
  sotto?: string;
  colore?: string;
  gira?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true" focusable="false" style={{ color: colore }}>
      <defs>
        <path id={`giro-${id}`} d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1 -148 0" />
      </defs>
      <g className={gira ? "timbro-gira" : undefined}>
        <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="4" />
        <circle cx="100" cy="100" r="88" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 4" />
        <text fontFamily="var(--f-display)" fontSize="19" fill="currentColor">
          <textPath href={`#giro-${id}`} startOffset="0" textLength="458" lengthAdjust="spacing">
            DAL 1987 ✦ FORNO A LEGNA ✦ ALESSANDRIA ✦ 450° ✦
          </textPath>
        </text>
      </g>
      <circle cx="100" cy="100" r="54" fill="none" stroke="currentColor" strokeWidth="3" />
      {centro ? (
        <>
          <text x="100" y={sotto ? 100 : 112} textAnchor="middle" fontFamily="var(--f-display)" fontSize={centro.length > 5 ? 26 : 34} fill="currentColor" letterSpacing="1">
            {centro}
          </text>
          {sotto && (
            <text x="100" y="124" textAnchor="middle" fontFamily="var(--f-mono)" fontSize="12" fill="currentColor">
              {sotto}
            </text>
          )}
        </>
      ) : (
        <g transform="translate(78 66) scale(.74)">
          <path d="M30 88C10 86 2 68 8 52C12 42 21 37 18 23C28 29 31 39 30 45C35 30 41 18 38 2C55 16 61 40 57 58C54 76 46 88 30 88Z" fill="currentColor" />
        </g>
      )}
    </svg>
  );
}
