"use client";
import { useEffect, useState } from "react";
import { nuovaChiave } from "@/lib/client";

/** Campi salvati nella scheda del browser: se la rete cade o la pagina si ricarica non si perde niente. */
export function useModulo<T extends object>(nome: string, vuoto: T) {
  const [v, setV] = useState<T & { chiave: string }>({ ...vuoto, chiave: "" });
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    let s: Partial<T & { chiave: string }> = {};
    try { s = JSON.parse(sessionStorage.getItem(nome) ?? "{}"); } catch {}
    setV((x) => ({ ...x, ...s, chiave: s.chiave || nuovaChiave() }));
    setPronto(true);
  }, [nome]);
  useEffect(() => { if (pronto) sessionStorage.setItem(nome, JSON.stringify(v)); }, [nome, v, pronto]);
  const svuota = () => { sessionStorage.removeItem(nome); };
  return { v, set: (p: Partial<T>) => setV((x) => ({ ...x, ...p })), svuota, nuovo: () => setV({ ...vuoto, chiave: nuovaChiave() }) };
}
export const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
/** Porta l'occhio e il cursore sul primo campo da correggere */
export const primoErrore = () => requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
