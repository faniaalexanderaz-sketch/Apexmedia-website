import type { Clip, Progetto, Traccia } from "../../core/schema";
import { TRACCE_AUDIO } from "../../core/schema";

/** 75 fotogrammi a 30 fps → "00:02:15" (minuti, secondi, fotogrammi). */
export function tempo(f: number, fps: number): string {
  const s = Math.floor(f / fps);
  const due = (n: number) => String(n).padStart(2, "0");
  return `${due(Math.floor(s / 60))}:${due(s % 60)}:${due(f % fps)}`;
}

export function secondi(f: number, fps: number): string {
  return `${(f / fps).toFixed(f % fps === 0 ? 0 : 1).replace(".", ",")} s`;
}

export function peso(byte: number): string {
  if (byte >= 1e9) return `${(byte / 1e9).toFixed(1).replace(".", ",")} GB`;
  return `${Math.max(1, Math.round(byte / 1e6))} MB`;
}

export function tracciaDiTipo(doc: Progetto, tipo: Traccia["tipo"]): Traccia | undefined {
  return doc.tracce.find((t) => t.tipo === tipo);
}

export const eAudio = (t: Traccia): boolean => TRACCE_AUDIO.has(t.tipo);

export function clipDellaTraccia(doc: Progetto, traccia: string): Clip[] {
  return Object.values(doc.clip).filter((c) => c.traccia === traccia).sort((a, b) => a.inizio - b.inizio);
}

/** Primo punto libero sulla traccia, a partire da "da", dove ci sta una clip lunga "durata". */
export function primoPostoLibero(doc: Progetto, traccia: string, da: number, durata: number): number {
  let inizio = Math.max(0, da);
  for (const c of clipDellaTraccia(doc, traccia)) {
    if (c.inizio + c.durata <= inizio) continue;
    if (c.inizio >= inizio + durata) break;
    inizio = c.inizio + c.durata;
  }
  return inizio;
}

export function nelCampoDiTesto(): boolean {
  const el = document.activeElement;
  if (el instanceof HTMLInputElement) return !["range", "checkbox", "color", "button"].includes(el.type);
  return el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement;
}
