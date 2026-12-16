"use client";
import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";

export type Azioni = {
  vai: (id: string) => void;
  apriBiglietti: (proiezione?: string, modo?: "biglietti" | "dieci") => void;
  apriSala: () => void;
  apriMenu: () => void;
  attivo: string;
};

export const Contesto = createContext<Azioni | null>(null);
export const useCinema = () => {
  const c = useContext(Contesto);
  if (!c) throw new Error("fuori dalla sala");
  return c;
};

const iscrivi = () => () => {};
/** true solo nel browser, dopo l'idratazione: per tutto ciò che dipende dalla data di oggi. */
export const useMontato = () => useSyncExternalStore(iscrivi, () => true, () => false);

/** "Adesso", aggiornato ogni tot millisecondi (per orari passati e conti alla rovescia). */
export function useAdesso(ogni = 30000) {
  const [t, setT] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setT(Date.now()), ogni);
    return () => clearInterval(id);
  }, [ogni]);
  return t;
}

export const RULLI = [
  { id: "stasera", nome: "Stasera" },
  { id: "programma", nome: "Programma" },
  { id: "rassegne", nome: "Rassegne" },
  { id: "cineforum", nome: "Cineforum" },
  { id: "scuole", nome: "Matinée" },
  { id: "biglietti", nome: "Biglietti" },
] as const;
