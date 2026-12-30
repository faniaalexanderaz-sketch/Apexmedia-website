import type { CSSProperties } from "react";

/**
 * Riga di titolo "giustificata" come sui manifesti: il carattere cambia larghezza (asse wdth di Anybody)
 * e il corpo è calcolato perché la riga riempia da sola il contenitore (.giusta, container-type inline-size).
 * em = larghezza della parola in em a quella larghezza e peso 900, misurata nel browser: se cambi il testo va rimisurata.
 */
export function Riga({ testo, wdth, em, className }: { testo: string; wdth: number; em: number; className?: string }) {
  return (
    <span className={`riga${className ? ` ${className}` : ""}`} style={{ "--w": `${wdth}%`, "--em": em } as CSSProperties}>
      {testo}
    </span>
  );
}

export function Freccia({ className }: { className?: string }) {
  return (
    <svg className={`freccia${className ? ` ${className}` : ""}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M2 12h18M13 4l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="butt" />
    </svg>
  );
}
