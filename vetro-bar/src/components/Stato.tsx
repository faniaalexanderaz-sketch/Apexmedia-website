"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Flusso = "lista" | "tavolo";
type Cassetto = { aperto: boolean; flusso: Flusso; serata?: string; tipo?: "aperitivo" | "serata" };

type Valore = {
  cassetto: Cassetto;
  apriLista: (serata?: string) => void;
  apriTavolo: (tipo?: "aperitivo" | "serata") => void;
  chiudi: () => void;
  /** Ingressi messi in lista da chi guarda, per serata (stato locale, resta nel browser). */
  inLista: Record<string, number>;
  aggiungiInLista: (serata: string, n: number) => void;
  suono: boolean;
  setSuono: (s: boolean) => void;
};

const Ctx = createContext<Valore | null>(null);
const CHIAVE = "vetro-in-lista";

export function StatoProvider({ children }: { children: React.ReactNode }) {
  const [cassetto, setCassetto] = useState<Cassetto>({ aperto: false, flusso: "lista" });
  const [inLista, setInLista] = useState<Record<string, number>>({});
  const [suono, setSuono] = useState(false);

  // dopo il primo disegno recupera le liste già fatte in questo browser
  useEffect(() => {
    try {
      const s = localStorage.getItem(CHIAVE);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- dato del browser, si legge solo dopo l'idratazione
      if (s) setInLista(JSON.parse(s));
    } catch {}
  }, []);

  const aggiungiInLista = useCallback((serata: string, n: number) => {
    setInLista((p) => {
      const nuovo = { ...p, [serata]: (p[serata] ?? 0) + n };
      try {
        localStorage.setItem(CHIAVE, JSON.stringify(nuovo));
      } catch {}
      return nuovo;
    });
  }, []);

  const apriLista = useCallback((serata?: string) => setCassetto({ aperto: true, flusso: "lista", serata }), []);
  const apriTavolo = useCallback((tipo?: "aperitivo" | "serata") => setCassetto({ aperto: true, flusso: "tavolo", tipo }), []);
  const chiudi = useCallback(() => setCassetto((c) => ({ ...c, aperto: false })), []);

  const valore = useMemo(
    () => ({ cassetto, apriLista, apriTavolo, chiudi, inLista, aggiungiInLista, suono, setSuono }),
    [cassetto, apriLista, apriTavolo, chiudi, inLista, aggiungiInLista, suono],
  );
  return <Ctx.Provider value={valore}>{children}</Ctx.Provider>;
}

export function useStato() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStato fuori da StatoProvider");
  return v;
}
