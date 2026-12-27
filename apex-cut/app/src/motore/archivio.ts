// Salvataggio dei progetti su disco: scrittura atomica, versioni precedenti, recupero.
// Regola: non si perde mai lavoro e non si tocca mai un video originale.
import fs from "node:fs";
import path from "node:path";
import { Progetto, VERSIONE_DOCUMENTO, problemiDelDocumento, serializza } from "../core/schema";

export const FILE_PROGETTO = "progetto.json";
export const CARTELLA_VERSIONI = "versioni";
export const CARTELLE = ["proxy", "maschere", "cache", "esportazioni", CARTELLA_VERSIONI] as const;
export const VERSIONI_DA_TENERE = 40;

export class ErroreArchivio extends Error {
  constructor(messaggio: string, readonly cosaFare: string) { super(messaggio); this.name = "ErroreArchivio"; }
}

/** Scrive un file in modo che sul disco ci sia sempre o il vecchio o il nuovo, mai uno a meta'. */
export function scriviAtomico(file: string, contenuto: string): void {
  const tmp = `${file}.tmp-${process.pid}`;
  let fd: number | null = null;
  try {
    fd = fs.openSync(tmp, "w");
    fs.writeSync(fd, contenuto);
    fs.fsyncSync(fd);
    fs.closeSync(fd);
    fd = null;
    fs.renameSync(tmp, file);
  } catch (e) {
    if (fd !== null) try { fs.closeSync(fd); } catch { /* gia' chiuso */ }
    try { fs.rmSync(tmp, { force: true }); } catch { /* niente da togliere */ }
    const codice = (e as NodeJS.ErrnoException).code;
    if (codice === "ENOSPC") throw new ErroreArchivio("Il disco è pieno: non riesco a salvare.", "Libera spazio (per esempio svuotando la cache del progetto) e riprova. Il lavoro fatto finora è ancora in memoria.");
    if (codice === "EACCES" || codice === "EPERM") throw new ErroreArchivio("Non ho il permesso di scrivere nella cartella del progetto.", "Controlla i permessi della cartella oppure sposta il progetto in Filmati.");
    throw new ErroreArchivio("Non riesco a salvare il progetto.", "Controlla che il disco sia collegato e riprova.");
  }
}

export function creaCartelle(cartella: string): void {
  for (const c of CARTELLE) fs.mkdirSync(path.join(cartella, c), { recursive: true });
}

export function salva(cartella: string, doc: Progetto): void {
  scriviAtomico(path.join(cartella, FILE_PROGETTO), serializza(doc, 1));
}

/** Salva una copia datata del documento. `etichetta` deve essere unica e ordinabile (es. numero del comando). */
export function salvaVersione(cartella: string, doc: Progetto, etichetta: string): string {
  const dir = path.join(cartella, CARTELLA_VERSIONI);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${etichetta.replace(/[^0-9A-Za-z_-]/g, "-")}.json`);
  scriviAtomico(file, serializza(doc, 1));
  const tutte = elencoVersioni(cartella);
  for (const vecchia of tutte.slice(VERSIONI_DA_TENERE)) fs.rmSync(vecchia.file, { force: true });
  return file;
}

/** Versioni salvate, dalla piu' recente. */
export function elencoVersioni(cartella: string): { nome: string; file: string; quando: number }[] {
  const dir = path.join(cartella, CARTELLA_VERSIONI);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((n) => n.endsWith(".json"))
    .map((n) => ({ nome: n.slice(0, -5), file: path.join(dir, n), quando: fs.statSync(path.join(dir, n)).mtimeMs }))
    .sort((a, b) => b.quando - a.quando || b.nome.localeCompare(a.nome));
}

function leggiValido(file: string): Progetto | null {
  try {
    const dati: unknown = JSON.parse(fs.readFileSync(file, "utf8"));
    const letto = Progetto.safeParse(dati);
    if (!letto.success) return null;
    return problemiDelDocumento(letto.data).length === 0 ? letto.data : null;
  } catch {
    return null;
  }
}

export interface Apertura {
  doc: Progetto;
  /** Vero se il file principale era rovinato e si e' ripartiti da una versione precedente. */
  recuperato: boolean;
  messaggio: string | null;
}

/**
 * Apre un progetto. Se il file principale e' rovinato (chiusura improvvisa, disco pieno)
 * riparte dalla versione valida piu' recente e mette da parte il file rovinato, senza cancellarlo.
 */
export function apri(cartella: string): Apertura {
  const file = path.join(cartella, FILE_PROGETTO);
  if (!fs.existsSync(cartella)) throw new ErroreArchivio("La cartella del progetto non esiste più.", "Se l'hai spostata, aprila dalla nuova posizione con Archivio > Apri.");
  // resti di un salvataggio interrotto
  for (const n of fs.readdirSync(cartella)) if (n.startsWith(`${FILE_PROGETTO}.tmp-`)) fs.rmSync(path.join(cartella, n), { force: true });

  if (fs.existsSync(file)) {
    let grezzo: unknown = null;
    try { grezzo = JSON.parse(fs.readFileSync(file, "utf8")); } catch { grezzo = null; }
    const versione = (grezzo as { versione?: unknown } | null)?.versione;
    if (typeof versione === "number" && versione > VERSIONE_DOCUMENTO) {
      throw new ErroreArchivio("Questo progetto è stato salvato con una versione più recente di Apex Cut.", "Aggiorna Apex Cut e riapri il progetto. Il file non è stato toccato.");
    }
    const doc = leggiValido(file);
    if (doc) return { doc, recuperato: false, messaggio: null };
  }

  for (const v of elencoVersioni(cartella)) {
    const doc = leggiValido(v.file);
    if (!doc) continue;
    if (fs.existsSync(file)) fs.renameSync(file, path.join(cartella, `progetto.rovinato-${v.nome}.json`));
    salva(cartella, doc);
    return { doc, recuperato: true, messaggio: "Il file del progetto era rovinato: ho ripreso l'ultima versione salvata. Potrebbe mancare l'ultima modifica." };
  }
  throw new ErroreArchivio("Non riesco a leggere questo progetto e non ci sono versioni precedenti.", "Il file è stato lasciato dov'era. Usa \"Copia dettagli errore\" nelle Impostazioni e incollali a Claude.");
}

/** Spazio occupato da una cartella, in byte. */
export function spazioOccupato(cartella: string): number {
  if (!fs.existsSync(cartella)) return 0;
  let totale = 0;
  for (const v of fs.readdirSync(cartella, { withFileTypes: true })) {
    const p = path.join(cartella, v.name);
    if (v.isDirectory()) totale += spazioOccupato(p);
    else if (v.isFile()) totale += fs.statSync(p).size;
  }
  return totale;
}

/** Svuota solo cio' che si puo' rigenerare (proxy e cache). Mai originali, versioni o esportazioni. */
export function svuotaCache(cartella: string): number {
  let liberati = 0;
  for (const c of ["proxy", "cache"]) {
    const dir = path.join(cartella, c);
    liberati += spazioOccupato(dir);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
  }
  return liberati;
}
