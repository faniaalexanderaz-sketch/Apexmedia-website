"use client";

import { useId } from "react";

export function controllaNome(v: string, cosa: "il tavolo" | "l'ordine" = "il tavolo") {
  const t = v.trim();
  if (!t) return `Scrivi il nome a cui intestare ${cosa}.`;
  if (t.length < 2) return "Il nome è troppo corto: bastano nome e iniziale del cognome.";
  return "";
}

export function controllaTelefono(v: string) {
  const pulito = v.replace(/[\s.\-/()]/g, "").replace(/^(\+39|0039)/, "");
  if (!pulito) return "Scrivi un numero di telefono: ti chiamiamo solo se c'è un imprevisto.";
  if (/[^\d]/.test(pulito)) return "Nel numero ci vanno solo cifre (il +39 all'inizio va bene).";
  if (!/^[03]/.test(pulito) || pulito.length < 9 || pulito.length > 11)
    return "Questo numero non torna: controlla le cifre, per esempio 347 123 4567.";
  return "";
}

export function Campo({
  etichetta,
  aiuto,
  errore,
  valore,
  onChange,
  onBlur,
  tipo = "text",
  autoComplete,
  inputMode,
  id: idDato,
}: {
  etichetta: string;
  aiuto?: string;
  errore?: string;
  valore: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  tipo?: string;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  id?: string;
}) {
  const auto = useId();
  const id = idDato ?? auto;
  const descr = [aiuto ? `${id}-aiuto` : "", errore ? `${id}-errore` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`campo${errore ? " campo-errore" : ""}`}>
      <label htmlFor={id}>{etichetta}</label>
      {aiuto && (
        <p id={`${id}-aiuto`} className="campo-aiuto">
          {aiuto}
        </p>
      )}
      <input
        id={id}
        type={tipo}
        value={valore}
        autoComplete={autoComplete}
        inputMode={inputMode}
        aria-invalid={errore ? true : undefined}
        aria-describedby={descr}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
      />
      {errore && (
        <p id={`${id}-errore`} className="campo-messaggio" role="alert">
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <circle cx="8" cy="8" r="7" fill="currentColor" />
            <path d="M8 4v5M8 11.2v.1" stroke="var(--farina)" strokeWidth="2" strokeLinecap="round" />
          </svg>
          {errore}
        </p>
      )}
    </div>
  );
}

/** Scarica un testo come file (per il .ics). */
export function scarica(nome: string, testo: string, tipo: string) {
  const url = URL.createObjectURL(new Blob([testo], { type: tipo }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
