"use client";

/** Controllo a segmenti (radio group). Frecce sinistra/destra per cambiare. */
export function Segmenti<T extends string>({ valore, opzioni, onCambia, etichetta, piccolo }: {
  valore: T; opzioni: { valore: T; label: React.ReactNode; titolo?: string }[]; onCambia: (v: T) => void; etichetta: string; piccolo?: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={etichetta}
      className="inline-flex rounded-[var(--radius-s)] bg-pietra-scura p-0.5"
      onKeyDown={(e) => {
        const i = opzioni.findIndex((o) => o.valore === valore);
        if (e.key === "ArrowRight") onCambia(opzioni[(i + 1) % opzioni.length].valore);
        if (e.key === "ArrowLeft") onCambia(opzioni[(i - 1 + opzioni.length) % opzioni.length].valore);
      }}
    >
      {opzioni.map((o) => {
        const sel = o.valore === valore;
        return (
          <button
            key={o.valore}
            role="radio"
            aria-checked={sel}
            title={o.titolo}
            tabIndex={sel ? 0 : -1}
            onClick={() => onCambia(o.valore)}
            className={`inline-flex items-center gap-1.5 rounded-[5px] px-3 font-semibold transition-colors ${piccolo ? "min-h-8 text-[0.8rem]" : "min-h-9 text-[0.85rem]"} ${sel ? "bg-carta text-carbone shadow-[var(--ombra-s)]" : "text-carbone-2 hover:text-carbone"}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
