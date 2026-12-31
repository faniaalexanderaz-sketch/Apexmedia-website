"use client";

import { cambiaModo, type Modo } from "@/lib/modo";
import { useStato } from "./Stato";

/** Tasti che aprono il cassetto (lista o tavolo) o cambiano modalità. Stanno qui per lasciare le sezioni sul server. */

export function TastoLista({ serata, className = "btn btn-azione", children }: { serata?: string; className?: string; children: React.ReactNode }) {
  const { apriLista } = useStato();
  return (
    <button type="button" className={className} onClick={() => apriLista(serata)}>
      {children}
    </button>
  );
}

export function TastoTavolo({ tipo, className = "btn btn-azione", children }: { tipo: "aperitivo" | "serata"; className?: string; children: React.ReactNode }) {
  const { apriTavolo } = useStato();
  return (
    <button type="button" className={className} onClick={() => apriTavolo(tipo)}>
      {children}
    </button>
  );
}

/** Cambia modalità e porta in cima (o a una sezione dell'altra anima). */
export function TastoModo({ verso, vai, className = "btn btn-linea", children }: { verso: Modo; vai?: string; className?: string; children: React.ReactNode }) {
  const premi = () => {
    const arriva = () => {
      window.removeEventListener("vetro:modo", arriva);
      requestAnimationFrame(() => {
        const el = vai ? document.getElementById(vai) : null;
        window.scrollTo({ top: el ? el.getBoundingClientRect().top + window.scrollY - 72 : 0, behavior: "auto" });
      });
    };
    window.addEventListener("vetro:modo", arriva);
    cambiaModo(verso);
  };
  return (
    <button type="button" className={className} onClick={premi}>
      {children}
    </button>
  );
}
