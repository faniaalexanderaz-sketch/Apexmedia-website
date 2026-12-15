"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Consegna, Riga } from "./carrello";
import type { Giorno } from "./date";

export type Prenotazione = {
  codice: string;
  esperienza: string;
  data: Giorno;
  ora: string;
  persone: number;
  bambini: number;
  lingua: "it" | "en";
  intolleranze: string;
  nome: string;
  email: string;
  telefono: string;
  creata: string;
};

export type Ordine = {
  codice: string;
  righe: Riga[];
  consegna: Consegna;
  data: Giorno | null;
  regalo: string;
  totale: number;
  nome: string;
  creato: string;
};

export type Iscrizione = { codice: string; formula: string; preferenza: string; nome: string; email: string; creata: string };

type Stato = {
  righe: Riga[];
  consegna: Consegna;
  dataConsegna: Giorno | null;
  regalo: string;
  prenotazioni: Prenotazione[];
  ordini: Ordine[];
  club: Iscrizione | null;
  /** cassa in composizione (non ancora nel carrello) */
  cassa: string[];
  carrelloAperto: boolean;
  aggiungi: (slug: string, qta?: number) => void;
  cambiaQta: (slug: string, qta: number) => void;
  togli: (indice: number) => void;
  mettiCassa: (bottiglie: string[]) => void;
  svuota: () => void;
  setConsegna: (c: Consegna) => void;
  setData: (d: Giorno | null) => void;
  setRegalo: (s: string) => void;
  setCassa: (b: string[]) => void;
  apriCarrello: (v: boolean) => void;
  aggiungiPrenotazione: (p: Prenotazione) => void;
  aggiungiOrdine: (o: Ordine) => void;
  iscrivi: (i: Iscrizione) => void;
};

export const useNegozio = create<Stato>()(
  persist(
    (set) => ({
      righe: [],
      consegna: "spedizione",
      dataConsegna: null,
      regalo: "",
      prenotazioni: [],
      ordini: [],
      club: null,
      cassa: [],
      carrelloAperto: false,
      aggiungi: (slug, qta = 1) =>
        set((s) => {
          const i = s.righe.findIndex((r) => r.tipo === "bottiglia" && r.slug === slug);
          if (i === -1) return { righe: [...s.righe, { tipo: "bottiglia", slug, qta }] };
          const righe = [...s.righe];
          const r = righe[i];
          if (r.tipo === "bottiglia") righe[i] = { ...r, qta: Math.min(36, r.qta + qta) };
          return { righe };
        }),
      cambiaQta: (slug, qta) =>
        set((s) => ({
          righe: s.righe
            .map((r) => (r.tipo === "bottiglia" && r.slug === slug ? { ...r, qta: Math.max(0, Math.min(36, qta)) } : r))
            .filter((r) => r.tipo !== "bottiglia" || r.qta > 0),
        })),
      togli: (indice) => set((s) => ({ righe: s.righe.filter((_, i) => i !== indice) })),
      mettiCassa: (bottiglie) =>
        set((s) => ({ righe: [...s.righe, { tipo: "cassa", id: `cassa-${Date.now().toString(36)}`, bottiglie }], cassa: [] })),
      svuota: () => set({ righe: [], regalo: "", dataConsegna: null }),
      setConsegna: (consegna) => set({ consegna }),
      setData: (dataConsegna) => set({ dataConsegna }),
      setRegalo: (regalo) => set({ regalo: regalo.slice(0, 240) }),
      setCassa: (cassa) => set({ cassa: cassa.slice(0, 6) }),
      apriCarrello: (carrelloAperto) => set({ carrelloAperto }),
      aggiungiPrenotazione: (p) => set((s) => ({ prenotazioni: [p, ...s.prenotazioni] })),
      aggiungiOrdine: (o) => set((s) => ({ ordini: [o, ...s.ordini] })),
      iscrivi: (club) => set({ club }),
    }),
    {
      name: "cascina-valbrina-demo",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      partialize: ({ carrelloAperto, ...resto }) => resto,
      skipHydration: true,
    },
  ),
);

/** true dopo che lo stato salvato è stato letto: prima il carrello si mostra vuoto, senza salti. */
export const useIdratato = create<{ pronto: boolean }>(() => ({ pronto: false }));

/* ---------- preferenze: movimento ridotto ---------- */

export const usePreferenze = create<{ ridotto: boolean; setRidotto: (v: boolean) => void }>((set) => ({
  ridotto: false,
  setRidotto: (ridotto) => {
    try {
      localStorage.setItem("cv-movimento", ridotto ? "ridotto" : "pieno");
    } catch {}
    document.documentElement.dataset.movimento = ridotto ? "ridotto" : "pieno";
    set({ ridotto });
  },
}));
