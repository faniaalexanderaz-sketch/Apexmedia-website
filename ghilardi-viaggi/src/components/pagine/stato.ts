"use client";
/* Scelte passate da una pagina all'altra (non salvate): con chi e come fissare il colloquio. */
import { create } from "zustand";
import type { IdConsulente } from "@data/agenzia";
import type { Modalita } from "@/lib/agenda";

export const TEMI = ["Viaggio su misura", "Viaggio di nozze", "Tour di gruppo", "Crociera", "Biglietteria"] as const;

type Scelte = { consulente: IdConsulente; modo: Modalita; tema: string };

export const usaAppuntamento = create<Scelte & { imposta: (p: Partial<Scelte>) => void }>((set) => ({
  consulente: "laura",
  modo: "agenzia",
  tema: TEMI[0],
  imposta: (p) => set(p),
}));
