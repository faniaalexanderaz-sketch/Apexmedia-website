"use client";

import type { ReactNode } from "react";

/** Cifra in mono; con `evidenzia` l'evidenziatore giallo si disegna dietro. */
export function Cifra({ children, evidenzia, className = "", ritardo }: { children: ReactNode; evidenzia?: boolean; className?: string; ritardo?: number }) {
  return (
    <span className={`num ${evidenzia ? "evidenzia" : ""} ${className}`} style={ritardo ? ({ "--ritardo": `${ritardo}ms` } as React.CSSProperties) : undefined}>
      {children}
    </span>
  );
}

/** Stato vuoto: una riga che dice cosa succede e cosa fare. */
export function Vuoto({ titolo, testo, azione }: { titolo: string; testo?: string; azione?: ReactNode }) {
  return (
    <div className="registro flex flex-col items-start gap-2 rounded-l border border-dashed border-riga-forte px-6 py-8">
      <p className="text-[16px] font-semibold text-inchiostro">{titolo}</p>
      {testo && <p className="max-w-md text-[14px] text-grafite">{testo}</p>}
      {azione && <div className="mt-2">{azione}</div>}
    </div>
  );
}

/** Striscia DEMO obbligatoria su ogni documento. */
export function StrisciaDemo({ className = "" }: { className?: string }) {
  return (
    <p className={`mono border-y border-dashed border-bordeaux/60 py-1 text-center text-[11px] font-semibold uppercase tracking-[0.08em] text-bordeaux ${className}`}>
      DEMO – documento senza valore fiscale
    </p>
  );
}

export function Pastiglia({ children, tono = "neutro" }: { children: ReactNode; tono?: "neutro" | "verde" | "rosso" | "giallo" | "inchiostro" | "bordeaux" }) {
  const t = {
    neutro: "bg-carta-3 text-grafite",
    verde: "bg-verde-velo text-verde",
    rosso: "bg-rosso-velo text-rosso-testo",
    giallo: "bg-giallo-velo text-[#6B5410]",
    inchiostro: "bg-inchiostro-velo text-inchiostro",
    bordeaux: "bg-bordeaux-velo text-bordeaux",
  }[tono];
  return <span className={`inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-[12px] font-medium ${t}`}>{children}</span>;
}

export function TitoloPagina({ titolo, sotto, azioni }: { titolo: string; sotto?: ReactNode; azioni?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.025em] text-inchiostro md:text-[32px]">{titolo}</h1>
        {sotto && <p className="mt-1 text-[14.5px] text-grafite">{sotto}</p>}
      </div>
      {azioni && <div className="flex flex-wrap gap-2">{azioni}</div>}
    </header>
  );
}
