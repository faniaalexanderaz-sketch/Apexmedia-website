"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { Lunghezza } from "@data/servizi";
import type { Tecnica } from "@data/colori";
import type { IdStylist, Prenotazione } from "@/lib/agenda";
import { oraRoma, type Ora } from "@/lib/tempo";

// Stato della demo: tutto nel browser (localStorage), niente server.

export type ColoreScelto = { da: string; a: string; tecnica: Tecnica; frase: string; titolo: string };
export type Consulenza = { codice: string; creata: number; nome: string; foto: number; colore?: string };

type Dati = {
  lunghezza: Lunghezza;
  prenotazioni: Prenotazione[];
  colore: ColoreScelto | null;
  consulenze: Consulenza[];
};

const CHIAVE = "studio-nove-demo";
const VUOTO: Dati = { lunghezza: "medi", prenotazioni: [], colore: null, consulenze: [] };

let cache: Dati | null = null;
const ascoltatori = new Set<() => void>();

function leggi(): Dati {
  if (cache) return cache;
  try {
    cache = { ...VUOTO, ...JSON.parse(localStorage.getItem(CHIAVE) ?? "{}") };
  } catch {
    cache = VUOTO;
  }
  return cache!;
}

function scrivi(f: (d: Dati) => Dati) {
  cache = f(leggi());
  try {
    localStorage.setItem(CHIAVE, JSON.stringify(cache));
  } catch {}
  ascoltatori.forEach((a) => a());
}

const iscrivi = (a: () => void) => {
  ascoltatori.add(a);
  const altrove = (e: StorageEvent) => {
    if (e.key === CHIAVE) {
      cache = null;
      a();
    }
  };
  window.addEventListener("storage", altrove);
  return () => {
    ascoltatori.delete(a);
    window.removeEventListener("storage", altrove);
  };
};

export type Preset = { servizi?: string[]; stylist?: IdStylist | "primo" };

type Contesto = Dati & {
  pronto: boolean;
  ora: Ora | null;
  setLunghezza: (l: Lunghezza) => void;
  aggiungiPrenotazione: (p: Prenotazione) => void;
  cancellaPrenotazione: (codice: string) => void;
  salvaColore: (c: ColoreScelto | null) => void;
  aggiungiConsulenza: (c: Consulenza) => void;
  cassetto: { aperto: boolean; preset: Preset; versione: number };
  apriCassetto: (p?: Preset) => void;
  chiudiCassetto: () => void;
};

const Ctx = createContext<Contesto | null>(null);

export function StatoProvider({ children }: { children: React.ReactNode }) {
  const dati = useSyncExternalStore(iscrivi, leggi, () => VUOTO);
  const pronto = useSyncExternalStore(iscrivi, () => true, () => false);
  const [ora, setOra] = useState<Ora | null>(null);
  const [cassetto, setCassetto] = useState({ aperto: false, preset: {} as Preset, versione: 0 });

  useEffect(() => {
    const t = () => setOra(oraRoma());
    t();
    const id = setInterval(t, 60_000);
    return () => clearInterval(id);
  }, []);

  const apriCassetto = useCallback((preset: Preset = {}) => setCassetto((c) => ({ aperto: true, preset, versione: c.versione + 1 })), []);
  const chiudiCassetto = useCallback(() => setCassetto((c) => ({ ...c, aperto: false })), []);

  const valore = useMemo<Contesto>(
    () => ({
      ...dati,
      pronto,
      ora,
      setLunghezza: (lunghezza) => scrivi((d) => ({ ...d, lunghezza })),
      aggiungiPrenotazione: (p) => scrivi((d) => ({ ...d, prenotazioni: [...d.prenotazioni, p] })),
      cancellaPrenotazione: (codice) => scrivi((d) => ({ ...d, prenotazioni: d.prenotazioni.filter((p) => p.codice !== codice) })),
      salvaColore: (colore) => scrivi((d) => ({ ...d, colore })),
      aggiungiConsulenza: (c) => scrivi((d) => ({ ...d, consulenze: [...d.consulenze, c] })),
      cassetto,
      apriCassetto,
      chiudiCassetto,
    }),
    [dati, pronto, ora, cassetto, apriCassetto, chiudiCassetto],
  );
  return <Ctx.Provider value={valore}>{children}</Ctx.Provider>;
}

export function useStato() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStato fuori da StatoProvider");
  return c;
}

export const euro = (n: number) => `${n.toLocaleString("it-IT")} €`;
export const durataTesto = (min: number) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${String(m).padStart(2, "0")}` : `${h} h`;
};
