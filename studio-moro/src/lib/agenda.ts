import { CHIUSURE, ORARI_STUDIO } from "@data/studio";
import { EQUIPE, type Persona } from "@data/equipe";
import { motivo as trovaMotivo } from "@data/motivi";
import { aggiungiGiorni, giornoDi, type Ora } from "./tempo";

// Agenda dello studio. Funzioni pure: ricevono l'ora di adesso e le prenotazioni salvate,
// così si possono testare. Gli appuntamenti "già presi" sono finti ma stabili
// (hash di persona + giorno + ora), le prenotazioni fatte dal sito si sommano sopra.

export const PASSO = 15;
export const GIORNI_AGENDA = 21;
/** Preavviso minimo per prenotare oggi (minuti); per le urgenze è più corto. */
export const PREAVVISO = 60;
export const PREAVVISO_URGENZA = 20;

export type Blocco = { da: number; a: number };

export type Prenotazione = {
  codice: string;
  motivo: string;
  persona: string;
  data: string;
  inizio: number;
  durata: number;
  nome: string;
  telefono: string;
  email: string;
  primaVolta: boolean;
  note: string;
  creata: string;
};

export type Slot = { inizio: number; persona: string };

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

export const sovrapposti = (a: Blocco, b: Blocco) => a.da < b.a && b.da < a.a;

export function studioAperto(data: string) {
  return !CHIUSURE.includes(data) && ORARI_STUDIO[giornoDi(data)] !== null;
}

export function turni(p: Persona, data: string): Blocco[] {
  if (!studioAperto(data)) return [];
  return (p.turni[giornoDi(data)] ?? []).map(([da, a]) => ({ da, a }));
}

/**
 * Appuntamenti finti già in agenda. I giorni vicini sono più pieni di quelli lontani,
 * come in uno studio vero; `distanza` = giorni da oggi.
 */
export function giaPresi(p: Persona, data: string, distanza: number): Blocco[] {
  const pieno = distanza <= 1 ? 0.7 : distanza <= 5 ? 0.66 : distanza <= 12 ? 0.52 : 0.4;
  const out: Blocco[] = [];
  for (const t of turni(p, data)) {
    let m = t.da;
    while (m < t.a) {
      const h = hash(`${p.id}|${data}|${m}`);
      if (h < pieno) {
        const durata = h < pieno * 0.4 ? 30 : h < pieno * 0.75 ? 45 : 60;
        out.push({ da: m, a: Math.min(m + durata, t.a) });
        m += durata;
      } else m += PASSO;
    }
  }
  return out;
}

export function occupati(p: Persona, data: string, distanza: number, prenotazioni: Prenotazione[]): Blocco[] {
  return [
    ...giaPresi(p, data, distanza),
    ...prenotazioni.filter((x) => x.persona === p.id && x.data === data).map((x) => ({ da: x.inizio, a: x.inizio + x.durata })),
  ];
}

/** Orari d'inizio liberi per una persona in un giorno. */
export function liberi(p: Persona, data: string, durata: number, prenotazioni: Prenotazione[], ora: Ora, preavviso = PREAVVISO): number[] {
  const distanza = giorniTra(ora.data, data);
  if (distanza < 0) return [];
  const presi = occupati(p, data, distanza, prenotazioni);
  const minimo = distanza === 0 ? ora.minuti + preavviso : 0;
  const out: number[] = [];
  for (const t of turni(p, data)) {
    for (let m = t.da; m + durata <= t.a; m += PASSO) {
      if (m < minimo) continue;
      const b = { da: m, a: m + durata };
      if (!presi.some((x) => sovrapposti(x, b))) out.push(m);
    }
  }
  return out;
}

export function giorniTra(da: string, a: string) {
  return Math.round((Date.parse(a) - Date.parse(da)) / 86400000);
}

/** Chi può seguire un motivo di visita. */
export const professionisti = (motivo: string) => EQUIPE.filter((p) => p.segue.includes(motivo));

/** Slot di un giorno per motivo e persona ("primo" = il primo disponibile fra tutti). */
export function slotDelGiorno(motivo: string, chi: string, data: string, prenotazioni: Prenotazione[], ora: Ora): Slot[] {
  const m = trovaMotivo(motivo);
  const preavviso = motivo === "urgenza" ? PREAVVISO_URGENZA : PREAVVISO;
  const persone = chi === "primo" ? professionisti(motivo) : professionisti(motivo).filter((p) => p.id === chi);
  const perOra = new Map<number, string>();
  for (const p of persone) {
    for (const inizio of liberi(p, data, m.durata, prenotazioni, ora, preavviso)) if (!perOra.has(inizio)) perOra.set(inizio, p.id);
  }
  return [...perOra.entries()].sort((a, b) => a[0] - b[0]).map(([inizio, persona]) => ({ inizio, persona }));
}

export function giorniAgenda(ora: Ora, n = GIORNI_AGENDA) {
  return Array.from({ length: n }, (_, i) => aggiungiGiorni(ora.data, i));
}

export type Prossimo = { data: string; inizio: number; persona: string };

/** Il primo posto libero nei prossimi 21 giorni. */
export function prossimoLibero(motivo: string, chi: string, prenotazioni: Prenotazione[], ora: Ora): Prossimo | null {
  for (const data of giorniAgenda(ora)) {
    const s = slotDelGiorno(motivo, chi, data, prenotazioni, ora);
    if (s.length) return { data, ...s[0] };
  }
  return null;
}

const LETTERE = "ACDEFHJKLMNPRTUVWXY";
export function nuovoCodice(seme = Date.now()) {
  let n = Math.floor(seme / 1000);
  let s = "";
  for (let i = 0; i < 5; i++) {
    s += LETTERE[n % LETTERE.length];
    n = Math.floor(n / LETTERE.length);
  }
  return `MA-${s}`;
}
