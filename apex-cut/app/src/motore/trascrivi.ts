// Trascrizione sul computer con whisper.cpp (licenza MIT; i modelli Whisper di OpenAI sono MIT):
// niente va in rete, a parte il primo scaricamento del modello, che parte solo quando lo chiedo io.
import { execFile, spawn, type ChildProcess } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { rifinisci } from "../core/parlato";
import type { Parola, Trascrizione } from "../core/schema";

export type QualeModello = "veloce" | "preciso";

export interface Modello { file: string; byte: number; sha256: string; nome: string }

/** I due modelli tra cui scegliere. Dimensione e impronta sono fisse: un file diverso viene rifiutato. */
export const MODELLI: Record<QualeModello, Modello> = {
  veloce: { file: "ggml-small-q5_1.bin", byte: 190085487, sha256: "ae85e4a935d7a567bd102fe55afc16bb595bdb618e11b2fc7591bc08120411bb", nome: "Veloce" },
  preciso: { file: "ggml-large-v3-turbo-q5_0.bin", byte: 574041195, sha256: "394221709cd5ad1f40c46e6031ca61bce88931e6e088c188294c6d5a55ffa7e2", nome: "Preciso" },
};

/** Da dove si scaricano i modelli (il deposito ufficiale di whisper.cpp). */
export const ORIGINE_MODELLI = "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/";

export class ErroreTrascrizione extends Error {
  constructor(messaggio: string, readonly cosaFare: string | null = null) { super(messaggio); this.name = "ErroreTrascrizione"; }
}

/** Il programma di whisper.cpp sul computer, o null se non e' installato. */
export function trovaWhisper(indicato?: string | null): string | null {
  if (indicato) return fs.existsSync(indicato) ? indicato : null;
  const cartelle = [...(process.env["PATH"] ?? "").split(path.delimiter), "/usr/local/bin", "/opt/homebrew/bin"];
  for (const nome of ["whisper-cli", "whisper-cpp"]) {
    for (const c of cartelle) {
      if (!c) continue;
      const f = path.join(c, nome);
      try { fs.accessSync(f, fs.constants.X_OK); return f; } catch { /* non qui */ }
    }
  }
  return null;
}

/**
 * Scarica un modello nella cartella dell'app. Scrive su un file provvisorio, controlla dimensione e impronta,
 * e solo allora lo mette al suo posto: un file a meta' o diverso da quello atteso non viene mai usato.
 */
export async function scaricaModello(
  cartella: string, quale: QualeModello,
  op: { suAvanzamento: (v: number) => void; segnale: AbortSignal; origine?: string; modelli?: Record<QualeModello, Modello> },
): Promise<string> {
  const m = (op.modelli ?? MODELLI)[quale];
  fs.mkdirSync(cartella, { recursive: true });
  const fine = path.join(cartella, m.file), parziale = `${fine}.parziale`;
  let risposta: Response;
  try { risposta = await fetch((op.origine ?? ORIGINE_MODELLI) + m.file, { signal: op.segnale, redirect: "follow" }); }
  catch (e) {
    if (op.segnale.aborted) throw e;
    throw new ErroreTrascrizione("Non riesco a scaricare il modello.", "Controlla la connessione a Internet e riprova.");
  }
  if (!risposta.ok || !risposta.body) throw new ErroreTrascrizione(`Il modello non si scarica (risposta ${risposta.status}).`, "Riprova tra poco.");
  const impronta = crypto.createHash("sha256"), uscita = fs.createWriteStream(parziale);
  let scritti = 0;
  try {
    for await (const pezzo of risposta.body as unknown as AsyncIterable<Uint8Array>) {
      impronta.update(pezzo); scritti += pezzo.byteLength;
      if (scritti > m.byte) throw new ErroreTrascrizione("Il file scaricato è più grande del previsto: non lo uso.");
      if (!uscita.write(pezzo)) await new Promise<void>((ok) => uscita.once("drain", ok));
      op.suAvanzamento(Math.min(0.99, scritti / m.byte));
    }
    await new Promise<void>((ok, no) => uscita.end((e?: Error | null) => (e ? no(e) : ok())));
    if (scritti !== m.byte || impronta.digest("hex") !== m.sha256) throw new ErroreTrascrizione("Il file scaricato non è quello atteso: non lo uso.", "Riprova a scaricarlo.");
    fs.renameSync(parziale, fine);
    return fine;
  } catch (e) {
    uscita.destroy();
    fs.rmSync(parziale, { force: true });
    throw e;
  }
}

function ffmpeg(args: string[]): Promise<string> {
  return new Promise((ok, no) => execFile("ffmpeg", ["-hide_banner", "-nostdin", ...args], { maxBuffer: 32 * 1024 * 1024 }, (e, _out, err) => (e ? no(e) : ok(err))));
}

function ffprobe(file: string): Promise<string> {
  return new Promise((ok, no) => execFile("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], (e, out) => (e ? no(e) : ok(out))));
}

/** I silenzi dell'audio (ms): tratti almeno 35 dB sotto il punto piu' forte, lunghi almeno 0,18 s. */
export async function silenzi(wav: string): Promise<Array<[number, number]>> {
  const livelli = await ffmpeg(["-v", "info", "-i", wav, "-af", "volumedetect", "-f", "null", "-"]);
  const massimo = Number(/max_volume: (-?[\d.]+) dB/.exec(livelli)?.[1] ?? "-20");
  const soglia = Math.max(-60, Math.min(-25, massimo - 35));
  const uscita = await ffmpeg(["-v", "info", "-i", wav, "-af", `silencedetect=noise=${soglia}dB:d=0.18`, "-f", "null", "-"]);
  const out: Array<[number, number]> = [];
  let da: number | null = null;
  for (const riga of uscita.split("\n")) {
    const s = /silence_start: (-?[\d.]+)/.exec(riga), e = /silence_end: (-?[\d.]+)/.exec(riga);
    if (s) da = Math.max(0, Math.round(Number(s[1]) * 1000));
    if (e && da !== null) { out.push([da, Math.round(Number(e[1]) * 1000)]); da = null; }
  }
  if (da !== null) out.push([da, Number.MAX_SAFE_INTEGER]); // silenzio fino in fondo
  return out;
}

/**
 * Spezza l'audio nei silenzi lunghi (ms). Whisper, su un audio unico, tende a saltare una frase detta due volte:
 * a pezzi separati ogni ripresa viene scritta, ed e' proprio quello che serve per proporre la versione migliore.
 * Ogni pezzo tiene un po' di silenzio ai bordi; quelli troppo corti si uniscono al vicino.
 */
export function spezza(pause: ReadonlyArray<readonly [number, number]>, durata: number): Array<[number, number]> {
  const LUNGO = 700, BORDO = 150, CORTO = 1200;
  const tagli = pause.filter(([s, e]) => Math.min(e, durata) - s >= LUNGO && s < durata);
  const pezzi: Array<[number, number]> = [];
  let da = 0;
  for (const [s, e] of tagli) {
    const fine = Math.min(durata, s + BORDO);
    if (s > da) pezzi.push([da, fine]); // se il file comincia con un silenzio non c'e' niente prima
    da = Math.max(0, Math.min(e, durata) - BORDO);
  }
  if (durata - da > BORDO * 2) pezzi.push([da, durata]);
  // i pezzi troppo corti si attaccano a quello dopo (o a quello prima, se sono gli ultimi)
  const out: Array<[number, number]> = [];
  for (const p of pezzi) {
    const ultimo = out.at(-1);
    if (ultimo && ultimo[1] - ultimo[0] < CORTO) ultimo[1] = p[1];
    else out.push([p[0], p[1]]);
  }
  if (out.length > 1 && out.at(-1)![1] - out.at(-1)![0] < CORTO) { const coda = out.pop()!; out.at(-1)![1] = coda[1]; }
  return out.length ? out : [[0, durata]];
}

/** Dal file JSON di whisper.cpp alle parole. Il testo e' contenuto: qui non viene mai interpretato. */
export function paroleDaWhisper(json: unknown, sposta = 0): Parola[] {
  const pezzi = (json as { transcription?: Array<{ text?: string; offsets?: { from?: number; to?: number }; tokens?: Array<{ text?: string; p?: number }> }> }).transcription ?? [];
  const out: Parola[] = [];
  for (const s of pezzi) {
    const testo = String(s.text ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
    const da = Math.max(0, Math.round(Number(s.offsets?.from ?? 0))) + sposta, a = Math.round(Number(s.offsets?.to ?? 0)) + sposta;
    if (!testo || !Number.isFinite(da) || !Number.isFinite(a)) continue;
    if (/^[[(].*[\])]$/.test(testo) || /^\*.*\*$/.test(testo)) continue; // [MUSICA], (risate): non sono parole dette
    const ultimo = out.at(-1);
    if (!/[\p{L}\p{N}]/u.test(testo)) { // solo punteggiatura: si attacca alla parola prima
      if (ultimo && (ultimo.t + testo).length <= 80) ultimo.t += testo;
      continue;
    }
    const sicurezze = (s.tokens ?? []).filter((t) => !String(t.text ?? "").startsWith("[_") && typeof t.p === "number").map((t) => t.p!);
    const inizio = Math.max(da, ultimo ? Math.min(ultimo.a, a - 1) : 0);
    out.push({ t: testo, da: inizio, a: Math.max(a, inizio + 1), ...(sicurezze.length ? { p: Math.max(0, Math.min(1, sicurezze.reduce((x, y) => x + y, 0) / sicurezze.length)) } : {}) });
  }
  return out;
}

export interface LavoroTrascrizione { promessa: Promise<{ trascrizione: Trascrizione; secondi: number }>; annulla: () => void }

/**
 * Trascrive l'audio di un file. Il file originale viene solo letto: si lavora su una copia audio provvisoria.
 * `dizionario` sono nomi e termini miei (Apex Media, clienti): aiutano a scriverli giusti.
 */
export function trascrivi(op: {
  whisper: string; modello: string; nomeModello: string; file: string; lingua: string; dizionario: string[];
  suAvanzamento: (v: number) => void;
}): LavoroTrascrizione {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "apex-trascrivi-"));
  let figlio: ChildProcess | null = null, fermato = false;
  const promessa = (async () => {
    const inizio = performance.now();
    try {
      const wav = path.join(temp, "audio.wav");
      try { await ffmpeg(["-v", "error", "-y", "-i", op.file, "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", wav]); }
      catch { throw new ErroreTrascrizione("Non riesco a leggere l'audio di questo file.", "Controlla che il video abbia l'audio."); }
      if (fermato) throw new ErroreTrascrizione("Trascrizione fermata.");
      const pause = await silenzi(wav).catch(() => []);
      const fili = Math.max(2, Math.min(8, os.cpus().length - 1));
      // il dizionario passa come esempio di testo: nomi separati da virgole, niente istruzioni
      const esempio = op.dizionario.map((d) => d.replace(/[\r\n"]+/g, " ").trim()).filter(Boolean).join(", ").slice(0, 600);
      // un file per ogni pezzo di parlato, trascritti in un solo avvio (il modello si carica una volta)
      const durata = Math.round(Number((await ffprobe(wav)).trim()) * 1000);
      const pezzi = spezza(pause, durata);
      const file = pezzi.map((_, i) => path.join(temp, `pezzo${i}.wav`));
      await ffmpeg(["-v", "error", "-y", "-i", wav, ...pezzi.flatMap(([da, a], i) => ["-ss", (da / 1000).toFixed(3), "-to", (a / 1000).toFixed(3), "-c:a", "pcm_s16le", file[i]!])]);
      if (fermato) throw new ErroreTrascrizione("Trascrizione fermata.");
      const args = ["-m", op.modello, "-l", op.lingua, "-ml", "1", "-sow", "-oj", "-ojf", "-pp", "-t", String(fili), ...(esempio ? ["--prompt", `${esempio}.`] : []), ...file];
      await new Promise<void>((ok, no) => {
        figlio = spawn(op.whisper, args, { stdio: ["ignore", "ignore", "pipe"] });
        let coda = "", fatti = 0, prima = 0;
        figlio.stderr!.on("data", (b: Buffer) => {
          coda += b.toString();
          for (const m of coda.matchAll(/progress\s*=\s*(\d+)%/g)) {
            const v = Number(m[1]) / 100;
            if (v < prima) fatti = Math.min(fatti + 1, file.length - 1); // la percentuale riparte: e' cominciato il pezzo dopo
            prima = v;
            op.suAvanzamento(Math.min(0.98, (fatti + v) / file.length));
          }
          coda = coda.slice(coda.lastIndexOf("\n") + 1).slice(-500);
        });
        figlio.on("error", () => no(new ErroreTrascrizione("Non riesco ad avviare il programma di trascrizione.", "Installa whisper.cpp: nel Terminale scrivi «brew install whisper-cpp».")));
        figlio.on("close", (codice) => (fermato ? no(new ErroreTrascrizione("Trascrizione fermata.")) : codice === 0 ? ok() : no(new ErroreTrascrizione("La trascrizione non è riuscita.", "Riprova; se succede ancora, scegli l'altro modello."))));
      });
      const grezze = pezzi.flatMap(([da], i) => paroleDaWhisper(JSON.parse(fs.readFileSync(`${file[i]!}.json`, "utf8")) as unknown, da));
      // in ordine e mai accavallate, anche ai bordi tra un pezzo e l'altro
      for (let i = 1; i < grezze.length; i++) { const p = grezze[i]!, q = grezze[i - 1]!; if (p.da < q.a) { p.da = Math.min(q.a, p.a - 1); if (p.da < q.a) q.a = p.da; } }
      const parole = rifinisci(grezze.filter((p) => p.a > p.da), pause);
      return { trascrizione: { modello: op.nomeModello, lingua: op.lingua, parole }, secondi: (performance.now() - inizio) / 1000 };
    } finally { fs.rmSync(temp, { recursive: true, force: true }); }
  })();
  return { promessa, annulla: () => { fermato = true; figlio?.kill("SIGTERM"); } };
}
