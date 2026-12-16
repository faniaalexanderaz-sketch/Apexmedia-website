"use client";
import { useState } from "react";
import type { Formato } from "@data/profumi";
import { useNegozio } from "@/lib/negozio";
import { vola } from "@/lib/volo";

type Props = {
  slug: string;
  formato: Formato | "set";
  sorgente?: string; // id dell'elemento che vola nel carrello
  children: React.ReactNode;
  className?: string;
  etichetta?: string;
};

export function Aggiungi({ slug, formato, sorgente, children, className = "tag tag--pieno", etichetta }: Props) {
  const aggiungi = useNegozio((s) => s.aggiungi);
  const [fatto, setFatto] = useState(false);
  return (
    <button
      type="button"
      className={className}
      data-cursore="aggiungi"
      onClick={() => {
        vola(sorgente ? document.getElementById(sorgente) : null);
        aggiungi(slug, formato);
        setFatto(true);
        setTimeout(() => setFatto(false), 1800);
      }}
    >
      {fatto ? (
        <span aria-live="polite">Aggiunto al carrello</span>
      ) : (
        <>
          {children}
          {etichetta && <span className="solo-lettori"> · {etichetta}</span>}
        </>
      )}
    </button>
  );
}
