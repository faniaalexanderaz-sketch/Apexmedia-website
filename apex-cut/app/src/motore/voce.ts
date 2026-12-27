import { execFile } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { ErroreMedia, leggi } from "./media";

function ffmpeg(args: string[]): Promise<string> {
  return new Promise((ok, no) => execFile("ffmpeg", ["-hide_banner", "-nostdin", ...args], { maxBuffer: 8 * 1024 * 1024 }, (e, _out, err) => (e ? no(e) : ok(err))));
}

/** Volume a cui portiamo la voce: il mix finale del video viene poi regolato all'esportazione. */
export const VOLUME_VOCE = -16;

/**
 * Pulizia della voce, in ordine: via i rombi bassi, meno rumore di fondo, un po' di presenza,
 * compressione leggera, sibilanti. Poi si tolgono i silenzi in testa e in coda.
 */
const PULIZIA = [
  "highpass=f=75", "afftdn=nr=10:nf=-50:tn=1",
  "equalizer=f=220:t=q:w=1.2:g=-2", "equalizer=f=3600:t=q:w=1.4:g=2.5",
  "acompressor=threshold=-21dB:ratio=3:attack=8:release=140:makeup=2dB",
  "deesser=i=0.35:m=0.5:f=0.5",
].join(",");
const TAGLIA_SILENZI = "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.12,areverse";

/**
 * Salva una registrazione dentro il progetto e ne prepara la versione pulita.
 * La registrazione com'e' arrivata resta sul disco accanto a quella pulita: non si cancella mai.
 */
export async function preparaVoce(cartellaProgetto: string, dati: Uint8Array): Promise<{ percorso: string; grezzo: string; secondi: number }> {
  const cartella = path.join(cartellaProgetto, "voce");
  fs.mkdirSync(cartella, { recursive: true });
  const id = crypto.randomBytes(5).toString("hex");
  const grezzo = path.join(cartella, `${id}-registrazione.webm`), passo = path.join(cartella, `${id}-passo.wav`), pulita = path.join(cartella, `${id}.wav`);
  fs.writeFileSync(grezzo, dati);
  try {
    try {
      await ffmpeg(["-v", "error", "-y", "-i", grezzo, "-vn", "-ac", "1", "-ar", "48000", "-af", `${PULIZIA},${TAGLIA_SILENZI}`, passo]);
    } catch {
      throw new ErroreMedia("Non riesco a leggere la registrazione.", "Riprova a registrare la frase.");
    }
    // misura del volume (prima passata), poi un guadagno fisso: niente pompaggi su frasi corte
    const misura = await ffmpeg(["-v", "info", "-i", passo, "-af", "loudnorm=print_format=json", "-f", "null", "-"]);
    const m = /\{[\s\S]*"input_i"[\s\S]*?\}/.exec(misura);
    const letto = m ? (JSON.parse(m[0]) as { input_i: string; input_tp: string }) : null;
    const forte = Number(letto?.input_i), picco = Number(letto?.input_tp);
    const secondi = (await leggi(passo)).secondi;
    if (!Number.isFinite(forte) || forte < -55 || secondi < 0.35) throw new ErroreMedia("Non ho sentito la voce.", "Controlla che il microfono sia quello giusto e parla più vicino, poi rifai la frase.");
    const guadagno = Math.max(-12, Math.min(24, VOLUME_VOCE - forte, -1.5 - (Number.isFinite(picco) ? picco : 0) + 6)); // il limitatore tiene gli ultimi 6 dB
    await ffmpeg(["-v", "error", "-y", "-i", passo, "-af", `volume=${guadagno.toFixed(2)}dB,alimiter=limit=0.84:level=false`, "-ar", "48000", "-ac", "1", pulita]);
    return { percorso: pulita, grezzo, secondi: (await leggi(pulita)).secondi };
  } finally {
    fs.rmSync(passo, { force: true });
  }
}
