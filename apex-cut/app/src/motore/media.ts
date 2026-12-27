// Lettura dei file video e creazione delle copie leggere (proxy) con FFmpeg.
import { execFile, spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export interface InfoMedia {
  tipo: "video" | "audio" | "immagine";
  secondi: number;
  larghezza: number;
  altezza: number;
  haAudio: boolean;
  hdr: boolean;
}

export class ErroreMedia extends Error {
  constructor(messaggio: string, readonly cosaFare: string) { super(messaggio); this.name = "ErroreMedia"; }
}

function esegui(comando: string, args: string[]): Promise<string> {
  return new Promise((ok, no) => {
    execFile(comando, args, { maxBuffer: 16 * 1024 * 1024 }, (e, stdout) => (e ? no(e) : ok(stdout)));
  });
}

export async function versione(comando: "ffmpeg" | "ffprobe"): Promise<string | null> {
  try { return (await esegui(comando, ["-version"])).split("\n")[0]!.replace(/ Copyright.*/, "").trim(); } catch { return null; }
}

export async function haCodificaHardware(): Promise<boolean> {
  try { return (await esegui("ffmpeg", ["-hide_banner", "-encoders"])).includes("h264_videotoolbox"); } catch { return false; }
}

const IMMAGINI = new Set([".png", ".jpg", ".jpeg", ".webp", ".heic", ".gif", ".tiff"]);

export async function leggi(file: string): Promise<InfoMedia> {
  if (!fs.existsSync(file)) throw new ErroreMedia(`Non trovo il file "${path.basename(file)}".`, "Forse è stato spostato o il disco è scollegato. Rimettilo al suo posto e riprova.");
  let dati: { streams?: Record<string, unknown>[]; format?: { duration?: string } };
  try {
    dati = JSON.parse(await esegui("ffprobe", ["-v", "error", "-print_format", "json", "-show_format", "-show_streams", file]));
  } catch {
    throw new ErroreMedia(`Non riesco a leggere "${path.basename(file)}".`, "Il file potrebbe essere rovinato o in un formato non supportato. Prova a riesportarlo dal telefono o da QuickTime.");
  }
  const flussi = dati.streams ?? [];
  const video = flussi.find((s) => s.codec_type === "video" && (s.disposition as { attached_pic?: number } | undefined)?.attached_pic !== 1);
  const audio = flussi.find((s) => s.codec_type === "audio");
  const secondi = Number(dati.format?.duration ?? 0) || 0;
  if (!video && !audio) throw new ErroreMedia(`"${path.basename(file)}" non contiene né video né audio.`, "Scegli un file MP4, MOV, MP3, WAV o un'immagine.");
  if (!video) return { tipo: "audio", secondi, larghezza: 0, altezza: 0, haAudio: true, hdr: false };

  let larghezza = Number(video.width) || 0, altezza = Number(video.height) || 0;
  // i video dell'iPhone sono spesso registrati "sdraiati" con un'indicazione di rotazione
  const lati = (video.side_data_list as { rotation?: number }[] | undefined) ?? [];
  const rot = Math.abs(Number(lati.find((l) => l.rotation !== undefined)?.rotation ?? (video.tags as { rotate?: string } | undefined)?.rotate ?? 0));
  if (rot === 90 || rot === 270) [larghezza, altezza] = [altezza, larghezza];
  const immagine = IMMAGINI.has(path.extname(file).toLowerCase()) || (secondi < 0.05 && !audio);
  const trc = String(video.color_transfer ?? "");
  return { tipo: immagine ? "immagine" : "video", secondi: immagine ? 0 : secondi, larghezza, altezza, haAudio: !!audio, hdr: trc === "smpte2084" || trc === "arib-std-b67" };
}

export interface ProcessoProxy { promessa: Promise<void>; annulla: () => void }

/**
 * Crea la copia leggera: larga 540 pixel, frequenza costante, colori SDR, audio AAC.
 * L'originale viene solo letto.
 */
export function creaProxy(origine: string, destinazione: string, info: InfoMedia, fps: number, suAvanzamento: (v: number) => void): ProcessoProxy {
  const filtri = [`fps=${fps}`];
  if (info.hdr) filtri.push("zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv");
  filtri.push("scale=540:-2:flags=bicubic", "format=yuv420p");
  const tmp = `${destinazione}.parziale.mp4`;
  const args = ["-v", "error", "-y", "-i", origine, "-vf", filtri.join(","), "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-g", String(fps),
    ...(info.haAudio ? ["-c:a", "aac", "-b:a", "128k", "-ac", "2"] : ["-an"]), "-movflags", "+faststart", "-progress", "pipe:1", "-nostats", tmp];
  let figlio: ChildProcess | null = null;
  let annullato = false;
  const promessa = new Promise<void>((ok, no) => {
    figlio = spawn("ffmpeg", args, { stdio: ["ignore", "pipe", "pipe"] });
    let errori = "";
    figlio.stdout!.on("data", (b: Buffer) => {
      const m = /out_time_us=(\d+)/.exec(b.toString());
      if (m && info.secondi > 0) suAvanzamento(Math.min(0.99, Number(m[1]) / 1e6 / info.secondi));
    });
    figlio.stderr!.on("data", (b: Buffer) => { errori = (errori + b.toString()).slice(-2000); });
    figlio.on("error", () => no(new ErroreMedia("FFmpeg non è installato o non parte.", "Installa FFmpeg con: brew install ffmpeg")));
    figlio.on("close", (codice) => {
      if (annullato) { fs.rmSync(tmp, { force: true }); return no(new ErroreMedia("Annullato.", "")); }
      if (codice !== 0) {
        fs.rmSync(tmp, { force: true });
        if (/No space left/i.test(errori)) return no(new ErroreMedia("Il disco è pieno: non riesco a creare la copia leggera.", "Libera spazio, per esempio svuotando la cache dei vecchi progetti."));
        return no(new ErroreMedia(`Non riesco a preparare "${path.basename(origine)}".`, "Il file potrebbe essere rovinato. Prova a riesportarlo e a importarlo di nuovo."));
      }
      fs.renameSync(tmp, destinazione);
      suAvanzamento(1);
      ok();
    });
  });
  return { promessa, annulla: () => { annullato = true; figlio?.kill("SIGTERM"); } };
}
