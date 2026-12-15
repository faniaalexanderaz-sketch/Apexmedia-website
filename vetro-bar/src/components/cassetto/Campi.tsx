"use client";

import { useId } from "react";

export function Campo(p: {
  etichetta: string;
  valore: string;
  cambia: (v: string) => void;
  esci?: () => void;
  errore?: string;
  aiuto?: string;
  tipo?: string;
  auto?: string;
  modo?: "text" | "tel" | "email";
  primo?: boolean;
}) {
  const id = useId();
  const desc = [p.errore ? `${id}-e` : "", p.aiuto ? `${id}-a` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`campo${p.errore ? " ha-errore" : ""}`}>
      <label htmlFor={id}>{p.etichetta}</label>
      <input
        id={id}
        type={p.tipo ?? "text"}
        value={p.valore}
        onChange={(e) => p.cambia(e.target.value)}
        onBlur={p.esci}
        autoComplete={p.auto}
        inputMode={p.modo}
        aria-invalid={!!p.errore}
        aria-describedby={desc}
        data-primo={p.primo ? "" : undefined}
      />
      {p.aiuto && !p.errore && <p className="campo-aiuto" id={`${id}-a`}>{p.aiuto}</p>}
      {p.errore && <p className="errore" id={`${id}-e`}>{p.errore}</p>}
    </div>
  );
}

export function Contatore(p: { etichetta: string; valore: number; min: number; max: number; cambia: (n: number) => void; nota?: string }) {
  const id = useId();
  return (
    <div className="contatore" role="group" aria-labelledby={id}>
      <p className="contatore-etichetta" id={id}>{p.etichetta}</p>
      <div className="contatore-riga">
        <button type="button" onClick={() => p.cambia(p.valore - 1)} disabled={p.valore <= p.min} aria-label="Una persona in meno">−</button>
        <output aria-live="polite">{p.valore}</output>
        <button type="button" onClick={() => p.cambia(p.valore + 1)} disabled={p.valore >= p.max} aria-label="Una persona in più">+</button>
      </div>
      {p.nota && <p className="campo-aiuto">{p.nota}</p>}
    </div>
  );
}

export function Avanzamento({ passo, totale, nomi }: { passo: number; totale: number; nomi: string[] }) {
  return (
    <div className="avanzamento">
      <p className="avanzamento-testo">
        Passo {Math.min(passo + 1, totale)} di {totale} · {nomi[Math.min(passo, totale - 1)]}
      </p>
      <div className="avanzamento-barra" aria-hidden="true">
        {Array.from({ length: totale }, (_, i) => (
          <span key={i} className={i <= passo ? "fatto" : ""} />
        ))}
      </div>
    </div>
  );
}

/** Regole condivise di validazione. */
export const valida = {
  nome: (v: string, cosa = "il nome") => (v.trim().length < 2 ? `Scrivi ${cosa}: ci serve per trovarti in lista.` : ""),
  telefono: (v: string) => {
    const cifre = v.replace(/[\s.\-+()]/g, "").replace(/^0039|^39(?=3)/, "");
    if (!cifre) return "Scrivi il telefono: ti mandiamo un SMS se la serata cambia.";
    if (!/^\d+$/.test(cifre)) return "Nel telefono vanno solo numeri (spazi e + vanno bene).";
    if (cifre.length < 9 || cifre.length > 11) return "Il numero sembra corto o lungo: un cellulare ha 10 cifre.";
    return "";
  },
};
