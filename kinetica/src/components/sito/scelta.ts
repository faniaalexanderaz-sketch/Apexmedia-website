"use client";

import { create } from "zustand";
import type { IdCorso } from "@/lib/tipi";

/** Corso e giorno scelti dal calendario: il modulo della prova gratuita li trova già compilati. */
export const useSceltaProva = create<{ corso?: IdCorso; giorno?: string; imposta: (c: IdCorso, g: string) => void }>((set) => ({
  imposta: (corso, giorno) => set({ corso, giorno }),
}));
