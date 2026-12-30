import { useId } from "react";

/** Il timbro delle conferme: il codice (o l'ora del ritiro) al centro, il nome del forno attorno. */
export function Timbro({
  className,
  centro,
  sotto,
  colore = "currentColor",
}: {
  className?: string;
  centro: string;
  sotto?: string;
  colore?: string;
  /** resta per compatibilità: il timbro non gira più */
  gira?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true" focusable="false" style={{ color: colore }}>
      <defs>
        <path id={`giro-${id}`} d="M100 100m-76 0a76 76 0 1 1 152 0a76 76 0 1 1 -152 0" />
      </defs>
      <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="4" />
      <text fontFamily="var(--f-testi)" fontWeight="800" fontSize="15" fill="currentColor">
        <textPath href={`#giro-${id}`} startOffset="0" textLength="470" lengthAdjust="spacing">
          FORNO ZINGARELLI · VIA MILANO 41 · ALESSANDRIA ·
        </textPath>
      </text>
      <circle cx="100" cy="100" r="58" fill="none" stroke="currentColor" strokeWidth="3" />
      <text x="100" y={sotto ? 100 : 111} textAnchor="middle" fontFamily="var(--f-titoli)" fontSize={centro.length > 5 ? 22 : 28} fill="currentColor">
        {centro}
      </text>
      {sotto && (
        <text x="100" y="123" textAnchor="middle" fontFamily="var(--f-testi)" fontWeight="800" fontSize="11.5" letterSpacing="1" fill="currentColor">
          {sotto}
        </text>
      )}
    </svg>
  );
}
