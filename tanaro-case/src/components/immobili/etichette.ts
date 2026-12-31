import type { StatoImmobile } from "@/lib/tipi";

export const STATO_IMMOBILE: Record<StatoImmobile, { nome: string; chip: string }> = {
  disponibile: { nome: "Disponibile", chip: "chip-ok" },
  inTrattativa: { nome: "In trattativa", chip: "chip-neutro" },
  venduto: { nome: "Venduto", chip: "chip-neutro" },
  ritirato: { nome: "Ritirato", chip: "chip-neutro" },
};
