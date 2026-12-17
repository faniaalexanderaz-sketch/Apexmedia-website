"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Specie } from "@data/tappe";
import { impostaAudio } from "@/lib/audio";
import { etaDi, type Eta } from "@/lib/eta";

export type Scheda = { nome: string; nascita: string; peso: string; microchip: string };

export type Prenotazione = {
  codice: string;
  giorno: string;
  ora: string;
  minuti: number;
  motivoId: string;
  vetId: string;
  animale: string;
  specie: Specie;
  proprietario: string;
  telefono: string;
};

type Salvato = { scheda: Scheda | null; specie: Specie; audio: boolean | null; prenotazioni: Prenotazione[] };

const CHIAVE = "clinica-rossetti-demo";
const VUOTA: Scheda = { nome: "", nascita: "", peso: "", microchip: "" };

type Richiesta = { motivo?: string; vet?: string; n: number };

type Valore = {
  /** true dopo la lettura di localStorage. */
  pronto: boolean;
  oggi: Date | null;
  specie: Specie;
  cambiaSpecie: (s: Specie) => void;
  bozza: Scheda;
  aggiornaBozza: (campi: Partial<Scheda>) => void;
  scheda: Scheda | null;
  salvaScheda: () => void;
  cancellaScheda: () => void;
  eta: Eta | null;
  audio: boolean | null;
  scegliAudio: (si: boolean) => void;
  prenotazioni: Prenotazione[];
  aggiungiPrenotazione: (p: Prenotazione) => void;
  richiesta: Richiesta;
  prenota: (motivo?: string, vet?: string) => void;
  vaiA: (id: string) => void;
  registraNavigazione: (fn: (id: string) => void) => void;
  calendarioAperto: boolean;
  apriCalendario: (si: boolean) => void;
};

const Contesto = createContext<Valore | null>(null);

export function useStato(): Valore {
  const v = useContext(Contesto);
  if (!v) throw new Error("Stato non disponibile");
  return v;
}

export function StatoProvider({ children }: { children: React.ReactNode }) {
  const [pronto, setPronto] = useState(false);
  const [oggi, setOggi] = useState<Date | null>(null);
  const [specie, setSpecie] = useState<Specie>("cane");
  const [bozza, setBozza] = useState<Scheda>(VUOTA);
  const [scheda, setScheda] = useState<Scheda | null>(null);
  const [audio, setAudio] = useState<boolean | null>(null);
  const [prenotazioni, setPrenotazioni] = useState<Prenotazione[]>([]);
  const [richiesta, setRichiesta] = useState<Richiesta>({ n: 0 });
  const [calendarioAperto, apriCalendario] = useState(false);
  const naviga = useRef<(id: string) => void>(() => {});

  useEffect(() => {
    /* Lettura unica all'avvio: i dati restano solo in questo browser. */
    /* eslint-disable react-hooks/set-state-in-effect */
    setOggi(new Date());
    try {
      const grezzo = localStorage.getItem(CHIAVE);
      if (grezzo) {
        const s = JSON.parse(grezzo) as Partial<Salvato>;
        if (s.specie === "gatto" || s.specie === "cane") setSpecie(s.specie);
        if (s.scheda) {
          setScheda(s.scheda);
          setBozza(s.scheda);
        }
        if (typeof s.audio === "boolean") setAudio(s.audio);
        if (Array.isArray(s.prenotazioni)) setPrenotazioni(s.prenotazioni);
      }
    } catch {}
    setPronto(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!pronto) return;
    try {
      const s: Salvato = { scheda, specie, audio, prenotazioni };
      localStorage.setItem(CHIAVE, JSON.stringify(s));
    } catch {}
  }, [pronto, scheda, specie, audio, prenotazioni]);

  // L'audio salvato riparte al primo gesto: i browser non lo permettono prima.
  useEffect(() => {
    if (audio !== true) return;
    const avvia = () => impostaAudio(true);
    window.addEventListener("pointerdown", avvia, { once: true });
    window.addEventListener("keydown", avvia, { once: true });
    return () => {
      window.removeEventListener("pointerdown", avvia);
      window.removeEventListener("keydown", avvia);
    };
  }, [audio]);

  const scegliAudio = useCallback((si: boolean) => {
    setAudio(si);
    impostaAudio(si);
  }, []);

  const aggiornaBozza = useCallback((campi: Partial<Scheda>) => setBozza((b) => ({ ...b, ...campi })), []);
  const salvaScheda = useCallback(() => setScheda({ ...bozza, nome: bozza.nome.trim() }), [bozza]);
  const cancellaScheda = useCallback(() => {
    setScheda(null);
    setBozza(VUOTA);
  }, []);
  const aggiungiPrenotazione = useCallback((p: Prenotazione) => setPrenotazioni((l) => [...l, p]), []);
  const vaiA = useCallback((id: string) => naviga.current(id), []);
  const registraNavigazione = useCallback((fn: (id: string) => void) => {
    naviga.current = fn;
  }, []);
  const prenota = useCallback((motivo?: string, vet?: string) => {
    setRichiesta((r) => ({ motivo, vet, n: r.n + 1 }));
    naviga.current("prenota");
  }, []);

  const eta = useMemo(() => (scheda?.nascita && oggi ? etaDi(scheda.nascita, oggi) : null), [scheda, oggi]);

  const valore: Valore = {
    pronto, oggi, specie, cambiaSpecie: setSpecie, bozza, aggiornaBozza, scheda, salvaScheda, cancellaScheda, eta,
    audio, scegliAudio, prenotazioni, aggiungiPrenotazione, richiesta, prenota, vaiA, registraNavigazione,
    calendarioAperto, apriCalendario,
  };
  return <Contesto.Provider value={valore}>{children}</Contesto.Provider>;
}
