"use client";

import { useMemo, useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { PROFILI, type Categoria, type IdProfilo } from "@data/area";
import { generaMovimenti, type Movimento } from "./movimenti";

export type StatoCarta = { bloccata: boolean; persa: boolean; limiteSpesa: number; limitePrelievo: number; online: boolean; estero: boolean };
type DatiProfilo = {
  bonifici: Movimento[];
  categorie: Record<string, Categoria>;
  carte: Record<string, StatoCarta>;
  letti: string[];
};
export type Impostazioni = { sogliaSaldo: number; sogliaUscita: number; lingua: "it" | "en"; avvisiEmail: boolean };

const vuoto = (): DatiProfilo => ({ bonifici: [], categorie: {}, carte: {}, letti: [] });
const IMPOSTAZIONI: Impostazioni = { sogliaSaldo: 50_000, sogliaUscita: 100_000, lingua: "it", avvisiEmail: true };

type Stato = {
  /** giorno in cui la demo è "partita": i movimenti si generano fino a qui */
  inizio: string | null;
  sessione: { profilo: IdProfilo; dal: number } | null;
  /** perché si è usciti: lo legge la pagina di accesso */
  uscita: "1" | "inattivita" | null;
  nascondi: boolean;
  impostazioni: Impostazioni;
  dati: Record<IdProfilo, DatiProfilo>;
  entra: (p: IdProfilo, oggi: string) => void;
  esci: (motivo?: "1" | "inattivita") => void;
  setNascondi: (v: boolean) => void;
  aggiungiBonifico: (m: Movimento) => void;
  cambiaCategoria: (id: string, c: Categoria) => void;
  aggiornaCarta: (id: string, parz: Partial<StatoCarta>) => void;
  segnaLetti: (ids: string[]) => void;
  setImpostazioni: (p: Partial<Impostazioni>) => void;
  reset: (oggi: string) => void;
};

export const useArea = create<Stato>()(
  persist(
    (set) => ({
      inizio: null,
      sessione: null,
      uscita: null,
      nascondi: false,
      impostazioni: IMPOSTAZIONI,
      dati: { privato: vuoto(), impresa: vuoto() },
      entra: (profilo, oggi) => set({ sessione: { profilo, dal: Date.now() }, inizio: oggi, uscita: null }),
      esci: (motivo = "1") => set({ sessione: null, uscita: motivo }),
      setNascondi: (nascondi) => set({ nascondi }),
      aggiungiBonifico: (m) =>
        set((s) => {
          const p = s.sessione!.profilo;
          return { dati: { ...s.dati, [p]: { ...s.dati[p], bonifici: [m, ...s.dati[p].bonifici] } } };
        }),
      cambiaCategoria: (id, c) =>
        set((s) => {
          const p = s.sessione!.profilo;
          return { dati: { ...s.dati, [p]: { ...s.dati[p], categorie: { ...s.dati[p].categorie, [id]: c } } } };
        }),
      aggiornaCarta: (id, parz) =>
        set((s) => {
          const p = s.sessione!.profilo;
          const base = statoCartaIniziale(p, id);
          return { dati: { ...s.dati, [p]: { ...s.dati[p], carte: { ...s.dati[p].carte, [id]: { ...base, ...s.dati[p].carte[id], ...parz } } } } };
        }),
      segnaLetti: (ids) =>
        set((s) => {
          const p = s.sessione!.profilo;
          return { dati: { ...s.dati, [p]: { ...s.dati[p], letti: [...new Set([...s.dati[p].letti, ...ids])] } } };
        }),
      setImpostazioni: (p) => set((s) => ({ impostazioni: { ...s.impostazioni, ...p } })),
      reset: (oggi) => set((s) => ({ inizio: oggi, nascondi: false, impostazioni: IMPOSTAZIONI, dati: { privato: vuoto(), impresa: vuoto() }, sessione: s.sessione })),
    }),
    { name: "credito-cittadella-area", version: 1 },
  ),
);

export function statoCartaIniziale(p: IdProfilo, id: string): StatoCarta {
  const c = PROFILI[p].carte.find((x) => x.id === id)!;
  return { bloccata: false, persa: false, limiteSpesa: c.limiteSpesa, limitePrelievo: c.limitePrelievo, online: true, estero: c.tipo === "credito" };
}

export function useAreaCaricata() {
  return useSyncExternalStore(
    (cb) => useArea.persist.onFinishHydration(cb),
    () => useArea.persist.hasHydrated(),
    () => false,
  );
}

/** Tutto ciò che serve alle schermate, calcolato dal profilo attivo. */
export function useConto() {
  const sessione = useArea((s) => s.sessione);
  const inizio = useArea((s) => s.inizio);
  const dati = useArea((s) => (s.sessione ? s.dati[s.sessione.profilo] : null));
  return useMemo(() => {
    if (!sessione || !inizio || !dati) return null;
    const profilo = PROFILI[sessione.profilo];
    const base = generaMovimenti(sessione.profilo, inizio);
    const tuttiBase = base.map((m) => (dati.categorie[m.id] ? { ...m, categoria: dati.categorie[m.id] } : m));
    const bonifici = dati.bonifici.map((m) => (dati.categorie[m.id] ? { ...m, categoria: dati.categorie[m.id] } : m));
    const movimenti = [...bonifici.filter((b) => b.stato !== "programmato"), ...tuttiBase];
    const programmati = bonifici.filter((b) => b.stato === "programmato");
    const spesi = bonifici.filter((b) => b.stato !== "programmato").reduce((s, b) => s + b.importo, 0);
    const contabile = profilo.saldoFinale + spesi;
    const disponibile = contabile - profilo.inAttesa;
    const carte = Object.fromEntries(profilo.carte.map((c) => [c.id, { ...statoCartaIniziale(profilo.id, c.id), ...dati.carte[c.id] }]));
    return { profilo, movimenti, programmati, contabile, disponibile, carte, letti: dati.letti, oggi: inizio };
  }, [sessione, inizio, dati]);
}

