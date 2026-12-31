"use client";
// Stato del banco del profumiere (non salvato): profumo acceso, materia guardata, cassetto aperto, accordo in composizione.
import { create } from "zustand";
import type { Gradino } from "@data/materie";

export type Cassetto = "componi" | "campioni" | "regalo" | "bottega" | "prova";

type Banco = {
  scelto: string | null;
  materia: string | null;
  fissa: boolean; // la scheda resta aperta (tocco o clic), non solo al passaggio
  cassetto: Cassetto | null;
  accordo: Record<Gradino, string | null>;
  scegli: (slug: string | null) => void;
  guarda: (id: string | null, fissa?: boolean) => void;
  apriCassetto: (c: Cassetto | null) => void;
  metti: (g: Gradino, id: string | null) => void;
  svuota: () => void;
};

export const useBanco = create<Banco>()((set) => ({
  scelto: "prima-nebbia",
  materia: null,
  fissa: false,
  cassetto: null,
  accordo: { testa: null, cuore: null, fondo: null },
  scegli: (scelto) => set({ scelto, materia: null, fissa: false }),
  guarda: (materia, fissa = false) => set((s) => (s.fissa && !fissa && materia !== null ? {} : { materia, fissa: materia ? fissa : false })),
  apriCassetto: (cassetto) => set({ cassetto, materia: null, fissa: false }),
  metti: (g, id) => set((s) => ({ accordo: { ...s.accordo, [g]: id } })),
  svuota: () => set({ accordo: { testa: null, cuore: null, fondo: null } }),
}));
