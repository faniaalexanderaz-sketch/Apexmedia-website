import { execFile } from "node:child_process";
import fs from "node:fs";

/** Il volume a cui esce ogni video: quello che chiedono Instagram, TikTok e YouTube. */
export const VOLUME_FINALE = { lufs: -14, picco: -1 };

export interface Volume { lufs: number; picco: number }

function ffmpeg(args: string[]): Promise<string> {
  return new Promise((ok, no) => execFile("ffmpeg", ["-hide_banner", "-nostdin", ...args], { maxBuffer: 16 * 1024 * 1024 }, (e, _out, err) => (e ? no(e) : ok(err))));
}

/** Volume percepito (LUFS) e picco vero (dBTP) dell'audio di un file. null se non c'e' audio o e' tutto silenzio. */
export async function misuraVolume(file: string): Promise<Volume | null> {
  let uscita: string;
  try { uscita = await ffmpeg(["-v", "info", "-i", file, "-vn", "-af", "loudnorm=print_format=json", "-f", "null", "-"]); } catch { return null; }
  const m = /\{[^{}]*"input_i"[^{}]*\}/.exec(uscita);
  if (!m) return null;
  const letto = JSON.parse(m[0]) as { input_i: string; input_tp: string };
  const lufs = Number(letto.input_i), picco = Number(letto.input_tp);
  return Number.isFinite(lufs) && Number.isFinite(picco) && lufs > -60 ? { lufs, picco } : null;
}

/**
 * Porta l'audio del video esportato vicino a -14 LUFS senza superare -1 dBTP.
 * Un guadagno unico per tutto il video (il mix non cambia: la musica resta sotto la voce) piu' un limitatore
 * per i picchi; se dopo la misura il picco e' ancora troppo alto, si abbassa tutto di quel tanto.
 * Il video non viene ricodificato. Torna il volume di prima e quello finale, o null se il video e' muto.
 * `alza: false` = non alzare mai (un video con i soli effetti sonori deve restare discreto, non arrivare a -14).
 */
export async function portaAlVolume(file: string, alza = true): Promise<{ prima: Volume; dopo: Volume } | null> {
  const prima = await misuraVolume(file);
  if (!prima) return null;
  const nuovo = `${file}.volume.mp4`;
  let guadagno = Math.max(-30, Math.min(alza ? 24 : 0, VOLUME_FINALE.lufs - prima.lufs));
  try {
    for (let giro = 0; giro < 3; giro++) {
      await ffmpeg(["-v", "error", "-y", "-i", file, "-map", "0:v:0", "-map", "0:a:0", "-c:v", "copy", "-af", `volume=${guadagno.toFixed(2)}dB,alimiter=limit=0.84:level=false:attack=4:release=60`, "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", nuovo]);
      const dopo = await misuraVolume(nuovo);
      if (!dopo) break;
      if (dopo.picco <= VOLUME_FINALE.picco + 0.05) { fs.renameSync(nuovo, file); return { prima, dopo }; }
      guadagno -= dopo.picco - VOLUME_FINALE.picco + 0.2; // la codifica ha alzato un picco: scendo di quel tanto e rifaccio
    }
    return null; // non ci sono riuscito: resta il file com'era
  } finally {
    fs.rmSync(nuovo, { force: true });
  }
}
