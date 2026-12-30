"use client";

import { FORMATO_TARGA, pulisciTarga } from "@/data/auto";

/** Campo con l'aspetto di una targa italiana. Accetta spazi e minuscole, salva AA000AA. */
export default function CampoTarga({
  id,
  valore,
  onCambia,
  errore,
  onInvio,
  nome,
  etichetta = "Targa",
  aiuto = "Due lettere, tre numeri, due lettere. Gli spazi non servono.",
}: {
  id: string;
  valore: string;
  onCambia: (t: string) => void;
  errore?: string | null;
  onInvio?: () => void;
  /** se c'è, il campo viaggia nel modulo anche senza script */
  nome?: string;
  etichetta?: string;
  aiuto?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="t-etichetta mb-2 block !text-[15px]">
        {etichetta}
      </label>
      <div className="targa" data-errore={errore ? "true" : "false"}>
        <span className="targa-banda" aria-hidden="true">
          <svg viewBox="0 0 20 20" className="mb-1 size-4" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i * 30 * Math.PI) / 180;
              return <circle key={i} cx={+(10 + 7 * Math.cos(a)).toFixed(2)} cy={+(10 + 7 * Math.sin(a)).toFixed(2)} r={1.1} fill="#FFC400" />;
            })}
          </svg>
          I
        </span>
        <input
          id={id}
          name={nome}
          value={valore}
          onChange={(e) => onCambia(pulisciTarga(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === "Enter" && onInvio) {
              e.preventDefault();
              onInvio();
            }
          }}
          inputMode="text"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          maxLength={9}
          placeholder="AB123CD"
          aria-invalid={errore ? "true" : "false"}
          aria-describedby={`${id}-aiuto${errore ? ` ${id}-errore` : ""}`}
        />
        <span className="targa-banda-dx" aria-hidden="true" />
      </div>
      <p id={`${id}-aiuto`} className="mt-2 text-[15px] text-grafite">
        {aiuto}
      </p>
      {errore ? (
        <p id={`${id}-errore`} className="errore" role="alert">
          {errore}
        </p>
      ) : null}
    </div>
  );
}

export function erroreTarga(t: string): string | null {
  if (!t) return "Scrivi la targa per continuare.";
  if (t.length < 7) return `Mancano ${7 - t.length} caratteri: la targa ne ha 7, come AB123CD.`;
  if (!FORMATO_TARGA.test(t))
    return "Questa targa non ha il formato italiano (due lettere, tre numeri, due lettere; niente I, O, Q, U).";
  return null;
}
