// Il parlato: parole con i loro tempi, dove stanno sulla timeline, e cosa si puo' togliere
// (pause, esitazioni, ripetizioni, false partenze). Tutto puro: stessi dati, stesso risultato.
// I tempi delle parole sono in millisecondi del file sorgente; la timeline e' in fotogrammi.
import type { Clip, Parola, Progetto } from "./schema";

export const RITMI = ["naturale", "serrato", "molto_serrato"] as const;
export type Ritmo = (typeof RITMI)[number];
export const NOMI_RITMI: Record<Ritmo, string> = { naturale: "Naturale", serrato: "Serrato", molto_serrato: "Molto serrato" };

/** Per ogni ritmo: la pausa piu' lunga che resta com'e', quanto ne resta quando la accorcio, e quanto silenzio lascio in testa e in coda (ms). */
const PAUSE: Record<Ritmo, { oltre: number; resta: number; testa: number; coda: number }> = {
  naturale: { oltre: 700, resta: 400, testa: 200, coda: 400 },
  serrato: { oltre: 400, resta: 220, testa: 120, coda: 300 },
  molto_serrato: { oltre: 250, resta: 120, testa: 80, coda: 200 },
};

/** Margine attorno a un taglio fatto sulle parole: mai a meta' parola (ms). */
export const MARGINE = 60;

/** Suoni di esitazione: si propongono sempre. */
const ESITAZIONI = new Set(["ehm", "ehmm", "emm", "em", "mmm", "mm", "mh", "mhm", "uhm", "uhmm", "um", "uh", "ehh", "eeh"]);
/** Intercalari: si propongono solo nei ritmi serrati, perche' a volte servono al senso. */
const INTERCALARI = new Set(["cioè", "cioé", "cioe", "diciamo", "insomma", "praticamente"]);

export type Motivo = "pausa" | "esitazione" | "ripetizione" | "falsa partenza";

export interface Proposta {
  motivo: Motivo;
  /** Tratto del file sorgente da togliere (ms). */
  da: number;
  a: number;
  /** Le parole tolte (indici, estremi compresi), se il taglio toglie parole. */
  parole: [number, number] | null;
  /** Quello che si toglie, da mostrare. */
  testo: string;
}

/** Una parola senza maiuscole ne' punteggiatura, per i confronti. */
export function nuda(t: string): string {
  return t.toLowerCase().replace(/[^\p{L}\p{N}']+/gu, "");
}

const chiude = (t: string): boolean => /[.!?…]["»)]*$/.test(t.trim());

/**
 * Whisper da' parole attaccate una all'altra: le pause finiscono dentro la parola vicina.
 * Con i silenzi misurati sull'audio si rimettono a posto: una parola non comprende mai un silenzio.
 */
export function rifinisci(parole: Parola[], silenzi: ReadonlyArray<readonly [number, number]>): Parola[] {
  const minima = 80; // una parola non scende mai sotto questa durata
  return parole.map((p) => {
    let { da, a } = p;
    for (const [s, e] of silenzi) {
      if (e <= da || s >= a) continue;
      if (s <= da && e >= a) continue; // tutta nel silenzio: tempi inaffidabili, la lascio
      if (s <= da) da = Math.min(e, a - minima); // silenzio in testa
      else if (e >= a) a = Math.max(s, da + minima); // silenzio in coda
      else if (a - e < s - da) a = Math.max(s, da + minima); // silenzio in mezzo: tengo il pezzo piu' lungo
      else da = Math.min(e, a - minima);
    }
    return { ...p, da: Math.round(da), a: Math.round(Math.max(a, da + 1)) };
  });
}

/** Le frasi: gruppi di parole fino al punto (indici, estremi compresi). */
export function frasi(parole: ReadonlyArray<Parola>): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  let da = 0;
  for (let i = 0; i < parole.length; i++) {
    const lunga = i - da >= 24; // senza punteggiatura spezzo comunque, alla prima pausa
    const pausa = i + 1 < parole.length && parole[i + 1]!.da - parole[i]!.a > 500;
    if (chiude(parole[i]!.t) || i === parole.length - 1 || (lunga && pausa)) { out.push([da, i]); da = i + 1; }
  }
  return out;
}

/** Il tratto di sorgente da togliere per eliminare le parole da i a j: i tagli stanno tra le parole, con un piccolo margine. */
export function trattoDelleParole(parole: ReadonlyArray<Parola>, i: number, j: number, fine: number): [number, number] {
  const prima = i > 0 ? parole[i - 1]! : null, dopo = j < parole.length - 1 ? parole[j + 1]! : null;
  const da = prima ? prima.a + Math.min(MARGINE, Math.max(0, parole[i]!.da - prima.a) / 2) : 0;
  const a = dopo ? dopo.da - Math.min(MARGINE, Math.max(0, dopo.da - parole[j]!.a) / 2) : fine;
  return [Math.round(da), Math.round(Math.max(a, da))];
}

function testoDi(parole: ReadonlyArray<Parola>, i: number, j: number): string {
  return parole.slice(i, j + 1).map((p) => p.t).join(" ");
}

/** Quanto si somigliano due frasi (0..1): parole in comune nello stesso ordine sulla piu' lunga. */
function somiglianza(a: string[], b: string[]): number {
  if (!a.length || !b.length) return 0;
  const riga = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    let diag = 0;
    for (let j = 1; j <= b.length; j++) {
      const sopra = riga[j]!;
      riga[j] = a[i - 1] === b[j - 1] ? diag + 1 : Math.max(sopra, riga[j - 1]!);
      diag = sopra;
    }
  }
  return riga[b.length]! / Math.max(a.length, b.length);
}

/**
 * Cosa si puo' togliere dal parlato con questo ritmo. Sono proposte: decido io quali applicare,
 * e ogni taglio resta recuperabile. `fine` e' la durata del file in ms.
 */
export function proposte(parole: ReadonlyArray<Parola>, ritmo: Ritmo, fine: number, solo?: ReadonlySet<Motivo>): Proposta[] {
  const out: Proposta[] = [];
  if (!parole.length) return out;
  const via = new Set<number>(); // parole gia' tolte da una proposta
  const togli = (motivo: Motivo, i: number, j: number): void => {
    // un tipo di taglio non richiesto non si propone e non "copre" gli altri: l'«ehm» dentro una frase ripetuta resta da togliere
    if (solo && !solo.has(motivo)) return;
    for (let k = i; k <= j; k++) via.add(k);
    const [da, a] = trattoDelleParole(parole, i, j, fine);
    if (a > da) out.push({ motivo, da, a, parole: [i, j], testo: testoDi(parole, i, j) });
  };

  // 1. frasi ripetute e false partenze: tengo la versione migliore (a parita', l'ultima detta)
  const gruppi = frasi(parole);
  // per il confronto le esitazioni non contano: «ehm, oggi ti spiego» e «oggi ti spiego» sono la stessa frase
  const nude = gruppi.map(([i, j]) => parole.slice(i, j + 1).map((p) => nuda(p.t)).filter((p) => p && !ESITAZIONI.has(p)));
  const voto = (k: number): number => {
    const [i, j] = gruppi[k]!;
    const pezzi = parole.slice(i, j + 1);
    const sicurezza = pezzi.reduce((s, p) => s + (p.p ?? 0.8), 0) / pezzi.length;
    return sicurezza - 0.1 * pezzi.filter((p) => ESITAZIONI.has(nuda(p.t))).length - (chiude(pezzi.at(-1)!.t) ? 0 : 0.15);
  };
  for (let k = 0; k < gruppi.length; k++) {
    if (via.has(gruppi[k]![0])) continue;
    for (let m = k + 1; m <= Math.min(k + 3, gruppi.length - 1); m++) {
      if (via.has(gruppi[m]![0])) continue;
      const a = nude[k]!, b = nude[m]!;
      // falsa partenza: un inizio lasciato a meta' e subito ripreso
      const inizio = Math.min(a.length, b.length);
      if (m === k + 1 && a.length >= 2 && a.length < b.length && a.length <= 6 && a.every((p, x) => p === b[x]) && inizio >= 2) { togli("falsa partenza", gruppi[k]![0], gruppi[k]![1]); break; }
      // nelle frasi lunghe tollero qualche parola diversa in piu': due riprese non vengono mai trascritte identiche
      if (a.length >= 3 && b.length >= 3 && somiglianza(a, b) >= (inizio >= 6 ? 0.72 : 0.8)) {
        // la stessa frase due volte: tolgo la peggiore
        const peggiore = voto(k) > voto(m) + 0.03 ? m : k;
        togli("ripetizione", gruppi[peggiore]![0], gruppi[peggiore]![1]);
        if (peggiore === k) break;
      }
    }
  }

  // 2. parole o piccoli gruppi ripetuti di fila ("che che", "oggi ti oggi ti spiego"): tolgo la prima volta
  for (let n = 3; n >= 1; n--) {
    for (let i = 0; i + 2 * n <= parole.length; i++) {
      let uguali = true;
      for (let k = 0; k < n && uguali; k++) {
        const x = nuda(parole[i + k]!.t), y = nuda(parole[i + n + k]!.t);
        if (!x || x !== y || via.has(i + k) || via.has(i + n + k)) uguali = false;
      }
      // una parola sola ripetuta conta solo se e' corta o un'esitazione: "no, no" e "molto molto" restano
      if (uguali && n === 1 && nuda(parole[i]!.t).length > 3) uguali = false;
      if (uguali && n === 1 && /[,.!?]$/.test(parole[i]!.t)) uguali = false;
      if (uguali) { togli("ripetizione", i, i + n - 1); i += n - 1; }
    }
  }

  // 3. esitazioni
  for (let i = 0; i < parole.length; i++) {
    if (via.has(i)) continue;
    const p = nuda(parole[i]!.t);
    if (ESITAZIONI.has(p) || (ritmo !== "naturale" && INTERCALARI.has(p))) togli("esitazione", i, i);
  }

  // 4. pause: tra le parole che restano, in testa e in coda
  const regola = PAUSE[ritmo];
  const restano = parole.map((p, i) => ({ p, i })).filter((x) => !via.has(x.i));
  const pausa = (da: number, a: number, resta: number, dove: "testa" | "mezzo" | "coda"): void => {
    const lunga = a - da;
    if (lunga <= (dove === "mezzo" ? regola.oltre : resta + 100)) return;
    // il silenzio che resta sta meta' prima e meta' dopo il taglio (in testa tutto dopo, in coda tutto prima)
    const taglioDa = dove === "testa" ? da : da + (dove === "coda" ? resta : resta / 2);
    const taglioA = dove === "coda" ? a : a - (dove === "testa" ? resta : resta / 2);
    // se il tratto tocca un taglio di parole gia' proposto, basta quello
    if (taglioA - taglioDa < 40 || out.some((o) => o.da < taglioA && o.a > taglioDa)) return;
    out.push({ motivo: "pausa", da: Math.round(taglioDa), a: Math.round(taglioA), parole: null, testo: `${((taglioA - taglioDa) / 1000).toFixed(1).replace(".", ",")} s di silenzio` });
  };
  if (restano.length && (!solo || solo.has("pausa"))) {
    pausa(0, restano[0]!.p.da, regola.testa, "testa");
    for (let k = 0; k + 1 < restano.length; k++) {
      // solo tra parole vicine: se in mezzo ho tolto parole, la pausa la decide gia' quel taglio
      if (restano[k + 1]!.i === restano[k]!.i + 1) pausa(restano[k]!.p.a, restano[k + 1]!.p.da, regola.resta, "mezzo");
    }
    pausa(restano.at(-1)!.p.a, fine, regola.coda, "coda");
  }
  return out.sort((x, y) => x.da - y.da);
}

/** Unisce tratti che si toccano o si sovrappongono. */
export function unisci(tratti: ReadonlyArray<readonly [number, number]>): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (const [da, a] of [...tratti].sort((x, y) => x[0] - y[0])) {
    const ultimo = out.at(-1);
    if (ultimo && da <= ultimo[1]) ultimo[1] = Math.max(ultimo[1], a);
    else if (a > da) out.push([da, a]);
  }
  return out;
}

// ---------- dalla sorgente alla timeline ----------

/** Un pezzo di sorgente che si sente nel video: da quale fotogramma della timeline, per quanti, da quale fotogramma del file. */
export interface Pezzo { clip: string; inizio: number; durata: number; da: number }

/** Le clip che fanno sentire questo media (l'audio sulla traccia Voce; se non c'e', il video), in ordine di tempo. */
export function pezziDi(doc: Progetto, media: string): Pezzo[] {
  const di = (ok: (c: Clip) => boolean): Pezzo[] => Object.values(doc.clip).filter((c) => c.sorgente?.media === media && ok(c))
    .map((c) => ({ clip: c.id, inizio: c.inizio, durata: c.durata, da: c.sorgente!.da })).sort((a, b) => a.inizio - b.inizio);
  const voce = new Set(doc.tracce.filter((t) => t.tipo === "voce").map((t) => t.id)); // la musica non e' parlato, anche se usa lo stesso file
  const audio = di((c) => c.tipo === "audio" && voce.has(c.traccia));
  return audio.length ? audio : di((c) => c.tipo === "video" || c.tipo === "persona");
}

/** Il fotogramma della timeline in cui si sente questo istante del file (ms), o null se e' stato tagliato. */
export function sulVideo(pezzi: ReadonlyArray<Pezzo>, ms: number, fps: number): number | null {
  const f = (ms / 1000) * fps;
  for (const p of pezzi) if (f >= p.da && f < p.da + p.durata) return Math.round(p.inizio + f - p.da);
  return null;
}

/** Una parola c'e' nel video se si sente almeno per meta'. */
export function presente(pezzi: ReadonlyArray<Pezzo>, parola: Parola, fps: number): boolean {
  const da = (parola.da / 1000) * fps, a = (parola.a / 1000) * fps;
  let dentro = 0;
  for (const p of pezzi) dentro += Math.max(0, Math.min(a, p.da + p.durata) - Math.max(da, p.da));
  return dentro >= (a - da) / 2;
}

/** I tratti della timeline (fotogrammi) dove si sente il tratto di sorgente [da, a) in ms. */
export function trattiSulVideo(pezzi: ReadonlyArray<Pezzo>, da: number, a: number, fps: number): Array<[number, number]> {
  const fDa = (da / 1000) * fps, fA = (a / 1000) * fps;
  const out: Array<[number, number]> = [];
  for (const p of pezzi) {
    const x = Math.max(fDa, p.da), y = Math.min(fA, p.da + p.durata);
    if (y - x < 1) continue;
    out.push([Math.round(p.inizio + x - p.da), Math.round(p.inizio + y - p.da)]);
  }
  return unisci(out).filter(([x, y]) => y > x);
}

/**
 * I comandi per rimettere il pezzo tagliato che contiene questo istante del file (ms): si riapre lo spazio
 * e le clip accanto si riallungano sulla stessa sorgente. null se quell'istante si sente gia' (o il file non e' nella timeline).
 */
export function rimetti(doc: Progetto, media: string, ms: number): Array<
  | { tipo: "apri_spazio"; da: number; durata: number }
  | { tipo: "ridimensiona_clip"; clip: string; lato: "inizio" | "fine"; fotogramma: number }
> | null {
  const fps = doc.impostazioni.fps, f = (ms / 1000) * fps;
  const pezzi = pezziDi(doc, media);
  const m = doc.media[media];
  if (!pezzi.length || !m || pezzi.some((p) => f >= p.da && f < p.da + p.durata)) return null;
  const tutte = Object.values(doc.clip).filter((c) => c.sorgente?.media === media);
  const prima = [...pezzi].reverse().find((p) => p.da + p.durata <= f), dopo = pezzi.find((p) => p.da > f);
  if (prima) {
    // il buco sta dopo `prima`: fino all'inizio del pezzo seguente, o fino alla fine del file
    const fineSorgente = prima.da + prima.durata, n = (dopo ? dopo.da : m.durata) - fineSorgente, qui = prima.inizio + prima.durata;
    if (n < 1) return null;
    const daAllungare = tutte.filter((c) => c.inizio + c.durata === qui && c.sorgente!.da + c.durata === fineSorgente);
    return [{ tipo: "apri_spazio", da: qui, durata: n }, ...daAllungare.map((c) => ({ tipo: "ridimensiona_clip" as const, clip: c.id, lato: "fine" as const, fotogramma: qui + n }))];
  }
  if (!dopo) return null;
  // il buco sta in testa: prima del primo pezzo
  const n = dopo.da, qui = dopo.inizio;
  if (n < 1) return null;
  const daAllungare = tutte.filter((c) => c.inizio === qui && c.sorgente!.da === dopo.da);
  return [{ tipo: "apri_spazio", da: qui, durata: n }, ...daAllungare.map((c) => ({ tipo: "ridimensiona_clip" as const, clip: c.id, lato: "inizio" as const, fotogramma: qui }))];
}

/** I comandi per togliere dal video dei tratti del file (ms): dal fondo verso l'inizio, cosi' i tempi non si spostano sotto i piedi. */
export function comandiTaglio(doc: Progetto, media: string, tratti: ReadonlyArray<readonly [number, number]>): Array<{ tipo: "togli_tratto"; da: number; a: number }> {
  const pezzi = pezziDi(doc, media), fps = doc.impostazioni.fps;
  const sulTempo = unisci(tratti).flatMap(([da, a]) => trattiSulVideo(pezzi, da, a, fps));
  return unisci(sulTempo).sort((x, y) => y[0] - x[0]).map(([da, a]) => ({ tipo: "togli_tratto" as const, da, a }));
}
