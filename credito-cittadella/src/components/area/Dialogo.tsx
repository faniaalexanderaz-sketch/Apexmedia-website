"use client";

import { useEffect, useRef } from "react";
import { X } from "@phosphor-icons/react";

/**
 * Finestra modale accessibile basata su <dialog>: blocca il focus, si chiude con Esc
 * e restituisce il focus a chi l'ha aperta. `lato` la trasforma in un cassetto laterale.
 */
export function Dialogo({ aperto, chiudi, titolo, children, lato = false, chiudibile = true }: { aperto: boolean; chiudi: () => void; titolo: string; children: React.ReactNode; lato?: boolean; chiudibile?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aperto && !d.open) d.showModal();
    if (!aperto && d.open) d.close();
  }, [aperto]);
  return (
    <dialog
      ref={ref}
      aria-label={titolo}
      onCancel={(e) => {
        e.preventDefault();
        if (chiudibile) chiudi();
      }}
      onClick={(e) => {
        if (chiudibile && e.target === ref.current) chiudi();
      }}
      className={`dialogo ${lato ? "dialogo-lato" : ""} bg-carta text-grafite`}
    >
      <div className="relative p-6 md:p-8">
        {chiudibile && (
          <button type="button" onClick={chiudi} aria-label="Chiudi" className="absolute top-3 right-3 grid h-11 w-11 place-items-center rounded-full hover:bg-pietra">
            <X size={22} weight="light" aria-hidden />
          </button>
        )}
        {children}
      </div>
    </dialog>
  );
}
