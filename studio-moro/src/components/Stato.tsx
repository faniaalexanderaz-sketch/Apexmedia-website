"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { prossimoLibero, type Prenotazione, type Prossimo } from "@/lib/agenda";
import { oraRoma, type Ora } from "@/lib/tempo";

// Stato della demo: tutto nel browser (localStorage), niente server.
// Le prenotazioni fatte qui occupano lo slot in tutto il sito.

type Dati = { prenotazioni: Prenotazione[]; riduci: boolean };

const CHIAVE = "studio-moro-demo";
const VUOTO: Dati = { prenotazioni: [], riduci: false };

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

export type Preset = { motivo?: string; persona?: string; data?: string; inizio?: number; nota?: string };

type Contesto = Dati & {
  pronto: boolean;
  ora: Ora | null;
  /** Il prossimo posto libero per una prima visita, con chiunque. */
  prossimo: Prossimo | null;
  aggiungiPrenotazione: (p: Prenotazione) => void;
  setRiduci: (v: boolean) => void;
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

  useEffect(() => {
    if (dati.riduci) document.documentElement.dataset.movimento = "ridotto";
    else delete document.documentElement.dataset.movimento;
  }, [dati.riduci]);

  const prossimo = useMemo(() => (ora ? prossimoLibero("prima", "primo", dati.prenotazioni, ora) : null), [ora, dati.prenotazioni]);

  const apriCassetto = useCallback((preset: Preset = {}) => setCassetto((c) => ({ aperto: true, preset, versione: c.versione + 1 })), []);
  const chiudiCassetto = useCallback(() => setCassetto((c) => ({ ...c, aperto: false })), []);

  const valore = useMemo<Contesto>(
    () => ({
      ...dati,
      pronto,
      ora,
      prossimo,
      aggiungiPrenotazione: (p) => scrivi((d) => ({ ...d, prenotazioni: [...d.prenotazioni, p] })),
      setRiduci: (riduci) => scrivi((d) => ({ ...d, riduci })),
      cassetto,
      apriCassetto,
      chiudiCassetto,
    }),
    [dati, pronto, ora, prossimo, cassetto, apriCassetto, chiudiCassetto],
  );
  return <Ctx.Provider value={valore}>{children}</Ctx.Provider>;
}

export function useStato() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStato fuori da StatoProvider");
  return c;
}
