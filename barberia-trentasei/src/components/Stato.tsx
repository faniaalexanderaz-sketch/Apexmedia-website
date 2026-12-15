"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DURATA_BASE } from "@data/servizi";
import { prossimoPosto, statoBottega, type Prenotazione, type Scelta } from "@/lib/agenda";
import { oraRoma, type Ora } from "@/lib/tempo";

// Stato condiviso: l'ora di Alessandria (solo dopo il montaggio, così server e browser
// non litigano), le prenotazioni fatte in questa demo (localStorage) e il cassetto.

export type Preimpostato = { servizio?: string; barbiere?: Scelta };

type Valore = {
  ora: Ora | null;
  mie: Prenotazione[];
  aggiungi: (p: Prenotazione) => void;
  aperto: boolean;
  preimpostato: Preimpostato;
  apri: (p?: Preimpostato) => void;
  chiudi: () => void;
};

const Contesto = createContext<Valore | null>(null);
const CHIAVE = "trentasei-prenotazioni";

export function StatoProvider({ children }: { children: React.ReactNode }) {
  const [ora, setOra] = useState<Ora | null>(null);
  const [mie, setMie] = useState<Prenotazione[]>([]);
  const [aperto, setAperto] = useState(false);
  const [preimpostato, setPreimpostato] = useState<Preimpostato>({});

  useEffect(() => {
    const adesso = oraRoma();
    let salvate: Prenotazione[] = [];
    try {
      salvate = (JSON.parse(localStorage.getItem(CHIAVE) ?? "[]") as Prenotazione[]).filter((p) => p.data >= adesso.data);
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lettura una tantum dopo il montaggio
    setOra(adesso);
    setMie(salvate);
    const t = setInterval(() => setOra(oraRoma()), 30_000);
    return () => clearInterval(t);
  }, []);

  const aggiungi = useCallback((p: Prenotazione) => {
    setMie((m) => {
      const nuove = [...m, p];
      try {
        localStorage.setItem(CHIAVE, JSON.stringify(nuove));
      } catch {}
      return nuove;
    });
  }, []);

  const apri = useCallback((p: Preimpostato = {}) => {
    setPreimpostato(p);
    setAperto(true);
  }, []);
  const chiudi = useCallback(() => setAperto(false), []);

  const valore = useMemo(() => ({ ora, mie, aggiungi, aperto, preimpostato, apri, chiudi }), [ora, mie, aggiungi, aperto, preimpostato, apri, chiudi]);
  return <Contesto.Provider value={valore}>{children}</Contesto.Provider>;
}

export function useStato() {
  const v = useContext(Contesto);
  if (!v) throw new Error("useStato fuori da StatoProvider");
  return v;
}

/** Badge della bottega e prossimo posto, ricalcolati quando cambia l'ora o arriva una prenotazione. */
export function useDisponibilita() {
  const { ora, mie } = useStato();
  return useMemo(() => {
    if (!ora) return { stato: null, prossimo: null, perBarbiere: {} as Record<string, string | null> };
    return {
      stato: statoBottega(ora, mie, DURATA_BASE),
      prossimo: prossimoPosto("primo", DURATA_BASE, mie, ora),
      perBarbiere: {
        davide: prossimoPosto("davide", DURATA_BASE, mie, ora)?.testo ?? null,
        samir: prossimoPosto("samir", DURATA_BASE, mie, ora)?.testo ?? null,
      } as Record<string, string | null>,
    };
  }, [ora, mie]);
}
