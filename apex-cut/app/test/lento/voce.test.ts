// La voce con file veri: una registrazione (come arriva dal microfono) viene pulita e messa sulla scena,
// e nell'MP4 esportato si sente al momento giusto, con il volume finale a posto.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { Motore } from "../../src/motore/motore";
import { preparaVoce, VOLUME_VOCE } from "../../src/motore/voce";
import { misuraVolume, portaAlVolume, VOLUME_FINALE } from "../../src/motore/volume";
import type { Evento, Lavoro, StatoProgetto } from "../../src/core/protocollo";

const LENTO = process.env["LENTO"] === "1";
const require = createRequire(import.meta.url);
const radice = path.resolve(__dirname, "../..");
let base = "", presa = "", muta = "", brano = "";
let motore: Motore;
const eventi: Evento[] = [];
const stato = () => [...eventi].reverse().find((e) => e.tipo === "stato")?.stato as StatoProgetto;
const doc = () => stato().doc;
const lavori = () => ([...eventi].reverse().find((e) => e.tipo === "lavori") as { lavori: Lavoro[] } | undefined)?.lavori ?? [];
const ok = async <T = unknown>(r: unknown): Promise<T> => { const x = await motore.gestisci(r); if (!x.ok) throw new Error(x.errore.messaggio); return x.dati as T; };

/** Quanto c'e' della nota a 1000 Hz (la "voce" della prova) in un pezzo dell'audio: volume medio in dB dopo un filtro stretto. */
function nota(file: string, da: number, per: number): number {
  const uscita = spawnSync("ffmpeg", ["-v", "info", "-ss", String(da), "-t", String(per), "-i", file, "-vn", "-af", "bandpass=f=1000:width_type=h:w=200,volumedetect", "-f", "null", "-"]).stderr.toString();
  return Number(/mean_volume: (-?[\d.]+) dB/.exec(uscita)?.[1]);
}

describe.skipIf(!LENTO)("voce con file veri", () => {
  beforeAll(async () => {
    base = fs.mkdtempSync(path.join(os.tmpdir(), "apex-voce-"));
    presa = path.join(base, "presa.webm"); muta = path.join(base, "muta.webm"); brano = path.join(base, "Base.wav");
    // come una registrazione dal microfono: fruscio, 0,9 s di attesa, 2 s di "voce" a 1000 Hz che pulsa, poi ancora fruscio
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "anoisesrc=color=pink:amplitude=0.003:d=4.5", "-f", "lavfi", "-i", "sine=f=1000:d=2",
      "-filter_complex", "[1]tremolo=f=6:d=0.7,volume=0.2,adelay=900[v];[0][v]amix=inputs=2:normalize=0", "-c:a", "libopus", "-b:a", "96k", presa]);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "anoisesrc=color=pink:amplitude=0.0005:d=3", "-c:a", "libopus", muta]);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "sine=frequency=110:duration=12", "-af", "volume=0.1", "-ar", "44100", brano]);
    motore = new Motore({
      cartellaProgetti: path.join(base, "Progetti"), dati: path.join(base, "dati"), risorse: path.join(radice, "risorse"), gsap: require.resolve("gsap/dist/gsap.min.js"),
      hyperframes: { programma: process.execPath, argomenti: [path.join(radice, "node_modules/hyperframes/bin/hyperframes.mjs")] },
      invia: (e) => eventi.push(e),
    });
    await motore.avvia();
  }, 120000);
  afterAll(async () => { await motore.ferma(); fs.rmSync(base, { recursive: true, force: true }); });

  it("la registrazione viene pulita: silenzi tolti, volume da parlato, originale tenuto; il silenzio viene rifiutato", async () => {
    const cartella = path.join(base, "prova");
    const v = await preparaVoce(cartella, fs.readFileSync(presa));
    expect(v.secondi).toBeGreaterThan(1.9);
    expect(v.secondi).toBeLessThan(2.5); // 2 s di voce su 4,5 s registrati
    expect(fs.readFileSync(v.grezzo).equals(fs.readFileSync(presa))).toBe(true);
    const vol = (await misuraVolume(v.percorso))!;
    expect(Math.abs(vol.lufs - VOLUME_VOCE)).toBeLessThan(2.5);
    expect(vol.picco).toBeLessThanOrEqual(-1);
    await expect(preparaVoce(cartella, fs.readFileSync(muta))).rejects.toThrow("Non ho sentito la voce");
    await expect(preparaVoce(cartella, new Uint8Array([1, 2, 3, 4]))).rejects.toThrow("Non riesco a leggere la registrazione");
    // anche le registrazioni scartate restano sul disco: non si cancella niente di registrato
    expect(fs.readdirSync(path.join(cartella, "voce")).filter((f) => f.endsWith("-registrazione.webm"))).toHaveLength(3);
    expect(fs.readdirSync(path.join(cartella, "voce")).filter((f) => f.includes("passo"))).toHaveLength(0);
  }, 120000);

  it("registro una frase: si sente nell'MP4 al momento giusto, la musica scende, il volume finale è a -14 LUFS entro -1 dBTP", async () => {
    await ok({ tipo: "progetti.nuovo", nome: "Voce vera", larghezza: 540, altezza: 960, secondi: 6 });
    const tScene = doc().tracce.find((t) => t.tipo === "scene")!;
    const { scenaPredefinita } = await import("../../src/scena/modelli");
    for (const [k, parola] of ["UNO", "DUE"].entries()) await ok({ tipo: "comando", comando: { tipo: "aggiungi_clip", traccia: tScene.id, clip: "scena", inizio: k * 90, durata: 90, scena: scenaPredefinita(k + 1, parola, `Frase ${parola.toLowerCase()}`) } });
    const brani = (await ok<{ brani: Array<{ id: string }> }>({ tipo: "musica.aggiungi", percorsi: [brano] })).brani;
    await ok({ tipo: "musica.modifica", id: brani[0]!.id, modifiche: { licenza: "Generato per la prova" } });
    await ok({ tipo: "musica.usa", id: brani[0]!.id });
    const scene = () => Object.values(doc().clip).filter((c) => c.tipo === "scena").sort((a, b) => a.inizio - b.inizio);
    const seconda = scene()[1]!.id;

    // la richiesta passa dalla stessa porta della finestra: byte validati, niente percorsi
    expect((await motore.gestisci({ tipo: "voce.salva", scena: seconda, audio: "non sono byte" })).ok).toBe(false);
    expect((await motore.gestisci({ tipo: "voce.salva", scena: "../../etc", audio: new Uint8Array(fs.readFileSync(presa)) })).ok).toBe(false);
    const r = await ok<{ secondi: number; allungata: boolean }>({ tipo: "voce.salva", scena: seconda, audio: new Uint8Array(fs.readFileSync(presa)) });
    expect(r.allungata).toBe(false);
    const voce = Object.values(doc().clip).find((c) => c.segue === seconda)!;
    expect(voce.inizio).toBe(96);
    expect(doc().media[voce.sorgente!.media]!.originale.startsWith(path.join(stato().cartella, "voce") + path.sep)).toBe(true);

    await ok({ tipo: "esporta" });
    await motore.codaVuota();
    const l = lavori().filter((x) => x.tipo === "esportazione").at(-1)!;
    expect(l.messaggio).toBeNull();
    expect(l.stato).toBe("finito");
    const mp4 = l.risultato!;
    // la "voce" a 1000 Hz c'e' dove deve (3,2 s → 5,2 s) e non altrove
    expect(nota(mp4, 3.5, 1.4) - nota(mp4, 0.5, 2)).toBeGreaterThan(25);
    const vol = (await misuraVolume(mp4))!;
    expect(Math.abs(vol.lufs - VOLUME_FINALE.lufs)).toBeLessThan(1.5);
    expect(vol.picco).toBeLessThanOrEqual(VOLUME_FINALE.picco + 0.1);
    // il video non e' stato toccato: stessa durata e dimensioni
    const info = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-print_format", "json", "-show_streams", "-show_format", mp4]).toString()) as { streams: Array<{ codec_type: string; width?: number; height?: number; sample_rate?: string }>; format: { duration: string } };
    expect(Math.abs(Number(info.format.duration) - doc().impostazioni.durata / doc().impostazioni.fps)).toBeLessThan(0.1);
    expect(info.streams.find((s) => s.codec_type === "video")).toMatchObject({ width: 540, height: 960 });
    expect(info.streams.find((s) => s.codec_type === "audio")!.sample_rate).toBe("48000");
    // rifarlo su un file gia' a posto non lo sposta
    const copia = path.join(base, "copia.mp4");
    fs.copyFileSync(mp4, copia);
    const due = (await portaAlVolume(copia))!;
    expect(Math.abs(due.dopo.lufs - due.prima.lufs)).toBeLessThan(0.7);

    // un solo Annulla toglie la voce; la registrazione resta nel progetto
    await ok({ tipo: "annulla" });
    expect(Object.values(doc().clip).filter((c) => c.segue)).toHaveLength(0);
    expect(fs.readdirSync(path.join(stato().cartella, "voce"))).toHaveLength(2);
    // svuotare la cache non tocca le registrazioni
    await ok({ tipo: "cache.svuota" });
    expect(fs.readdirSync(path.join(stato().cartella, "voce"))).toHaveLength(2);
  }, 1100000);

  it("effetti sonori: nell'MP4 il suono cade sul cambio di scena, resta discreto, e sparisce quando li spengo", async () => {
    await ok({ tipo: "progetti.nuovo", nome: "Effetti veri", larghezza: 540, altezza: 960, secondi: 6 });
    const tScene = doc().tracce.find((t) => t.tipo === "scene")!;
    const { scenaPredefinita } = await import("../../src/scena/modelli");
    for (const [k, parola] of ["PRIMA", "DOPO"].entries()) await ok({ tipo: "comando", comando: { tipo: "aggiungi_clip", traccia: tScene.id, clip: "scena", inizio: k * 90, durata: 90, scena: { ...scenaPredefinita(k + 1, parola, ""), entrata: "caduta" } } });
    const effetti = () => { const t = doc().tracce.find((x) => x.tipo === "effetti")!.id; return Object.values(doc().clip).filter((c) => c.traccia === t); };
    expect(effetti()).toHaveLength(0);
    // un mio comando dalla finestra: gli effetti arrivano nello stesso Annulla
    await ok({ tipo: "comando", comando: { tipo: "imposta_progetto", modifiche: { effettiSonori: true } } });
    expect(effetti()).toHaveLength(1);
    const e = effetti()[0]!, file = doc().media[e.sorgente!.media]!.originale;
    expect(file).toBe(path.join(stato().cartella, "effetti", "soffio.wav"));
    expect(fs.statSync(file).size).toBeGreaterThan(40000);
    expect(e.inizio).toBeLessThan(90);
    expect(e.inizio + e.durata).toBeGreaterThan(90);

    const forza = (mp4: string, da: number, per: number): number => Number(/mean_volume: (-?[\d.]+) dB/.exec(spawnSync("ffmpeg", ["-v", "info", "-ss", String(da), "-t", String(per), "-i", mp4, "-vn", "-af", "volumedetect", "-f", "null", "-"]).stderr.toString())?.[1]);
    const esporta = async (): Promise<string> => {
      await ok({ tipo: "esporta" });
      await motore.codaVuota();
      const l = lavori().filter((x) => x.tipo === "esportazione").at(-1)!;
      expect(l.messaggio).toBeNull();
      return l.risultato!;
    };
    const con = await esporta();
    // il soffio sta attorno ai 3 s (il taglio), prima e dopo c'e' silenzio
    expect(forza(con, 2.8, 0.4) - forza(con, 0.5, 1.5)).toBeGreaterThan(20);
    expect(forza(con, 2.8, 0.4) - forza(con, 4.5, 1.2)).toBeGreaterThan(20);
    // discreto: non viene spinto a -14 LUFS solo perche' e' l'unico suono
    expect(forza(con, 2.8, 0.4)).toBeLessThan(-20);
    const picco = (await misuraVolume(con))!.picco;
    expect(picco).toBeLessThan(-8);

    // spenti: la clip sparisce e il video nuovo e' muto li'; un Annulla li rimette
    await ok({ tipo: "comando", comando: { tipo: "imposta_progetto", modifiche: { effettiSonori: false } } });
    expect(effetti()).toHaveLength(0);
    await ok({ tipo: "annulla" });
    expect(effetti()).toHaveLength(1);
    await ok({ tipo: "annulla" });
    expect(effetti()).toHaveLength(0);
    expect(doc().impostazioni.effettiSonori).toBe(false);
  }, 600000);
});
