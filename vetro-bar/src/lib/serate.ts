import { SABATO, SERATE_CHIUSE, SPECIALI, VENERDI, type Format } from "@data/serate";
import { aggiungiGiorni, giornoDi, meseGiorno, minuti, oraRoma, type Ora } from "./tempo";

export type Serata = Format & { data: string; chiave: string; presi: number; stasera: boolean };

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Settimane da un lunedì fisso: serve a ruotare i format in modo stabile. */
function settimana(data: string) {
  const ms = Date.parse(data + "T00:00:00Z") - Date.parse("2024-01-01T00:00:00Z");
  return Math.floor(ms / (7 * 86400000));
}

/** Quanti posti in lista sono già presi: stabile per data, più pieno il sabato e quando la data è vicina. */
function presiStabili(data: string, f: Format, giorniMancanti: number) {
  const base = giornoDi(data) === 6 ? 0.62 : 0.45;
  const vicino = Math.max(0, 0.3 - giorniMancanti * 0.025);
  const caso = (hash(data + f.id) % 100) / 100 * 0.14;
  return Math.min(f.capienza - 4, Math.round(f.capienza * (base + vicino + caso)));
}

/**
 * Le prossime n serate a partire da "adesso". La serata di oggi resta in elenco fino alle 3 di notte
 * (fino a quel momento è "stasera").
 */
export function prossimeSerate(n = 6, o: Ora = oraRoma()): Serata[] {
  // dopo mezzanotte e prima delle 4 la serata "di stasera" è quella del giorno prima
  const partenza = o.minuti < 240 ? aggiungiGiorni(o.data, -1) : o.data;
  const out: Serata[] = [];
  for (let i = 0; out.length < n && i < 60; i++) {
    const data = aggiungiGiorni(partenza, i);
    const md = meseGiorno(data);
    const g = giornoDi(data);
    let f: Format | undefined = SPECIALI[md];
    if (!f && !SERATE_CHIUSE.includes(md)) {
      const w = settimana(data);
      if (g === 5) f = VENERDI[w % VENERDI.length];
      if (g === 6) f = SABATO[w % SABATO.length];
    }
    if (!f) continue;
    const stasera = i === 0;
    out.push({ ...f, data, chiave: `${data}-${f.id}`, presi: presiStabili(data, f, i), stasera });
  }
  return out;
}

export function serataDiOggi(o: Ora = oraRoma()) {
  const s = prossimeSerate(1, o)[0];
  return s?.stasera ? s : null;
}

/** Inizio serata come istante, per il conto alla rovescia. */
export function inizioSerata(s: Serata) {
  return { data: s.data, ora: s.inizio, minuti: minuti(s.inizio) };
}
