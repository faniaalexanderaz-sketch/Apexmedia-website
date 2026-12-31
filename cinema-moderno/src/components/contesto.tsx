"use client";
import { createContext, useContext, useEffect, useState } from "react";

export type Azioni = {
  /** Apre la biglietteria: con uno spettacolo già scelto si parte dalla pianta dei posti. */
  apriBiglietti: (proiezione?: string, modo?: "biglietti" | "dieci") => void;
  /** Istante "adesso": quello del server alla prima lettura, poi aggiornato ogni mezzo minuto. */
  adesso: number;
};

export const Contesto = createContext<Azioni | null>(null);
export const useCinema = () => {
  const c = useContext(Contesto);
  if (!c) throw new Error("fuori dalla sala");
  return c;
};

/** Parte dall'ora letta sul server, così la pagina è identica prima e dopo l'avvio dello script. */
export function useAdesso(iniziale?: number) {
  const [t, setT] = useState(() => iniziale ?? Date.now());
  useEffect(() => {
    const aggiorna = () => setT(Date.now());
    const primo = setTimeout(aggiorna, 0);
    const id = setInterval(aggiorna, 30000);
    return () => {
      clearTimeout(primo);
      clearInterval(id);
    };
  }, []);
  return t;
}
