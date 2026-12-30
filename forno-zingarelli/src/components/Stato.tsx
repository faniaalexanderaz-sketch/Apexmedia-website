"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { MENU } from "@/lib/dati";

export type Scheda = "tavolo" | "asporto";

type Stato = {
  aperto: boolean;
  scheda: Scheda;
  /** persone: apre la prenotazione con il numero già scelto (tasti della sezione "Prenota"). */
  apri: (s: Scheda, persone?: number) => void;
  personeIniziali: number | null;
  chiudi: () => void;
  setScheda: (s: Scheda) => void;
  carrello: Record<string, number>;
  pezzi: number;
  totale: number;
  aggiungi: (id: string) => void;
  togli: (id: string) => void;
  svuota: () => void;
  ultimoAggiunto: { id: string; n: number } | null;
};

const Ctx = createContext<Stato | null>(null);

export function useBanco() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useBanco fuori dal provider");
  return c;
}

export function StatoProvider({ children }: { children: React.ReactNode }) {
  const [aperto, setAperto] = useState(false);
  const [scheda, setScheda] = useState<Scheda>("tavolo");
  const [carrello, setCarrello] = useState<Record<string, number>>({});
  const [ultimoAggiunto, setUltimo] = useState<{ id: string; n: number } | null>(null);
  const [personeIniziali, setPersoneIniziali] = useState<number | null>(null);

  const apri = useCallback((s: Scheda, persone?: number) => {
    setPersoneIniziali(persone ?? null);
    setScheda(s);
    setAperto(true);
  }, []);
  const chiudi = useCallback(() => setAperto(false), []);

  const aggiungi = useCallback((id: string) => {
    setCarrello((c) => ({ ...c, [id]: Math.min((c[id] ?? 0) + 1, 20) }));
    setUltimo((u) => ({ id, n: (u?.n ?? 0) + 1 }));
  }, []);
  const togli = useCallback((id: string) => {
    setCarrello((c) => {
      const n = (c[id] ?? 0) - 1;
      const nuovo = { ...c };
      if (n <= 0) delete nuovo[id];
      else nuovo[id] = n;
      return nuovo;
    });
  }, []);
  const svuota = useCallback(() => setCarrello({}), []);

  const valore = useMemo(() => {
    let pezzi = 0;
    let totale = 0;
    for (const [id, n] of Object.entries(carrello)) {
      const v = MENU.find((m) => m.id === id);
      if (!v) continue;
      pezzi += n;
      totale += v.prezzo * n;
    }
    return { aperto, scheda, apri, personeIniziali, chiudi, setScheda, carrello, pezzi, totale, aggiungi, togli, svuota, ultimoAggiunto };
  }, [aperto, scheda, apri, personeIniziali, chiudi, carrello, aggiungi, togli, svuota, ultimoAggiunto]);

  return <Ctx.Provider value={valore}>{children}</Ctx.Provider>;
}
