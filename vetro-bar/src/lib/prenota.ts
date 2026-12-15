import { SLOT_APERITIVO, SLOT_SERATA } from "@data/prenota";
import { aggiungiGiorni, chiuso, giornoDi, minuti, oraRoma, type Ora } from "./tempo";
import { SERATE_CHIUSE, SPECIALI } from "@data/serate";

export type Tipo = "aperitivo" | "serata";
export type Giorno = { data: string; giorno: number; disponibile: boolean; motivo?: string };

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 100;
}

const haSerata = (data: string) => {
  const md = data.slice(5);
  if (SPECIALI[md]) return true;
  if (SERATE_CHIUSE.includes(md)) return false;
  const g = giornoDi(data);
  return g === 5 || g === 6;
};

export function prossimiGiorni(tipo: Tipo, n = 14, o: Ora = oraRoma()): Giorno[] {
  return Array.from({ length: n }, (_, i) => {
    const data = aggiungiGiorni(o.data, i);
    const giorno = giornoDi(data);
    if (chiuso(data)) return { data, giorno, disponibile: false, motivo: "Chiuso" };
    if (tipo === "serata" && !haSerata(data)) return { data, giorno, disponibile: false, motivo: "Niente serata" };
    const slot = slotDi(tipo).filter((s) => statoSlot(tipo, data, s, o) === "libero");
    return { data, giorno, disponibile: slot.length > 0, motivo: slot.length ? undefined : "Tutto pieno" };
  });
}

export const slotDi = (tipo: Tipo) => (tipo === "aperitivo" ? SLOT_APERITIVO : SLOT_SERATA);

// Quanto è pieno ogni giorno (percentuale di slot occupati): il sabato quasi tutto.
const PIENEZZA_APERITIVO: Record<number, number> = { 0: 30, 1: 10, 2: 12, 3: 18, 4: 30, 5: 55, 6: 80 };
const PIENEZZA_SERATA: Record<number, number> = { 4: 60, 5: 50, 6: 82 };

export type StatoSlot = "libero" | "pieno" | "passato";

export function statoSlot(tipo: Tipo, data: string, ora: string, o: Ora = oraRoma()): StatoSlot {
  const m = minuti(ora) < 240 ? minuti(ora) + 1440 : minuti(ora);
  if (data === o.data && m < o.minuti + 30) return "passato";
  const g = giornoDi(data);
  const soglia = (tipo === "aperitivo" ? PIENEZZA_APERITIVO : PIENEZZA_SERATA)[g] ?? 40;
  return hash(`${tipo}|${data}|${ora}`) < soglia ? "pieno" : "libero";
}

/** Codice nuovo a ogni conferma (mescola l'istante). */
export const codiceNuovo = (seme: string) => codice(`${seme}|${Date.now()}`);

/** Un elemento a caso. */
export const aCaso = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

export function codice(seme: string) {
  const alfabeto = "ACDEFHJKLMNPRTUVWXY3479";
  let h = 7;
  for (let i = 0; i < seme.length; i++) h = (Math.imul(h, 31) + seme.charCodeAt(i)) >>> 0;
  let s = "";
  for (let i = 0; i < 6; i++) {
    s += alfabeto[h % alfabeto.length];
    h = Math.floor(h / alfabeto.length) + (i + 3) * 7919;
  }
  return `V-${s.slice(0, 3)}-${s.slice(3)}`;
}
