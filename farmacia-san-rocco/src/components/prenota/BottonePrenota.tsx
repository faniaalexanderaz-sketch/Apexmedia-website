"use client";

import type { IdServizio } from "@/lib/dati";
import { usePrenotazione } from "./Contesto";

type Props = {
  servizio?: IdServizio;
  className?: string;
  children: React.ReactNode;
  etichetta?: string;
};

export function BottonePrenota({ servizio, className = "btn btn-corallo", children, etichetta }: Props) {
  const { apri } = usePrenotazione();
  return (
    <button
      type="button"
      className={className}
      aria-haspopup="dialog"
      aria-label={etichetta}
      onClick={(e) => apri(servizio, e.currentTarget)}
    >
      {children}
    </button>
  );
}
