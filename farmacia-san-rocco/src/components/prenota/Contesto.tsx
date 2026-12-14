"use client";

import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { IdServizio } from "@/lib/dati";

export type Passo = 1 | 2 | 3 | 4 | 5;

export type StatoPrenotazione = {
  passo: Passo;
  servizio: IdServizio | null;
  giorno: string | null; // chiave YYYY-MM-DD
  ora: string | null;
  nome: string;
  telefono: string;
  note: string;
  privacy: boolean;
  codice: string | null;
};

const INIZIALE: StatoPrenotazione = {
  passo: 1,
  servizio: null,
  giorno: null,
  ora: null,
  nome: "",
  telefono: "",
  note: "",
  privacy: false,
  codice: null,
};

type Ctx = {
  aperto: boolean;
  stato: StatoPrenotazione;
  aggiorna: (p: Partial<StatoPrenotazione>) => void;
  apri: (servizio?: IdServizio, origine?: HTMLElement | null) => void;
  chiudi: () => void;
  ricomincia: () => void;
  origine: React.RefObject<HTMLElement | null>;
};

const Contesto = createContext<Ctx | null>(null);

// Il cassetto si scarica solo al primo clic: la pagina resta leggera.
const Cassetto = dynamic(() => import("./Cassetto").then((m) => m.Cassetto), { ssr: false });

export function PrenotazioneProvider({ children }: { children: React.ReactNode }) {
  const [aperto, setAperto] = useState(false);
  const [usato, setUsato] = useState(false);
  const [stato, setStato] = useState<StatoPrenotazione>(INIZIALE);
  const origine = useRef<HTMLElement | null>(null);

  const aggiorna = useCallback((p: Partial<StatoPrenotazione>) => setStato((s) => ({ ...s, ...p })), []);

  const apri = useCallback((servizio?: IdServizio, da?: HTMLElement | null) => {
    origine.current = da ?? (document.activeElement as HTMLElement | null);
    setStato((s) => {
      // Dopo una conferma si riparte puliti, ma teniamo nome e telefono.
      const base = s.codice ? { ...INIZIALE, nome: s.nome, telefono: s.telefono, privacy: s.privacy } : s;
      if (!servizio) return base;
      if (servizio === base.servizio) return { ...base, passo: base.passo === 1 ? 2 : base.passo };
      return { ...base, servizio, giorno: null, ora: null, passo: 2 };
    });
    setUsato(true);
    setAperto(true);
  }, []);

  const chiudi = useCallback(() => setAperto(false), []);
  const ricomincia = useCallback(() => setStato((s) => ({ ...INIZIALE, nome: s.nome, telefono: s.telefono, privacy: s.privacy })), []);

  const valore = useMemo(
    () => ({ aperto, stato, aggiorna, apri, chiudi, ricomincia, origine }),
    [aperto, stato, aggiorna, apri, chiudi, ricomincia],
  );

  return (
    <Contesto.Provider value={valore}>
      {children}
      {usato && <Cassetto />}
    </Contesto.Provider>
  );
}

export function usePrenotazione() {
  const c = useContext(Contesto);
  if (!c) throw new Error("usePrenotazione fuori dal provider");
  return c;
}
