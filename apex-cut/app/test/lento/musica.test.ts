// La musica con file veri: libreria, ritmo misurato, brano nel progetto, e la prova che conta:
// nell'MP4 esportato la musica e' davvero piu' bassa dove c'e' la voce.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { Motore } from "../../src/motore/motore";
import type { Evento, Lavoro, StatoProgetto } from "../../src/core/protocollo";

const LENTO = process.env["LENTO"] === "1";
const require = createRequire(import.meta.url);
const radice = path.resolve(__dirname, "../..");
let base = "", brano = "", silenzio = "";
let motore: Motore;
const eventi: Evento[] = [];
const stato = () => [...eventi].reverse().find((e) => e.tipo === "stato")?.stato as StatoProgetto;
const lavori = () => ([...eventi].reverse().find((e) => e.tipo === "lavori") as { lavori: Lavoro[] } | undefined)?.lavori ?? [];
const ok = async <T = unknown>(r: unknown): Promise<T> => { const x = await motore.gestisci(r); if (!x.ok) throw new Error(x.errore.messaggio); return x.dati as T; };

/** Volume medio (dB) di un pezzo dell'audio di un file. */
function volume(file: string, da: number, per: number): number {
  const uscita = spawnSync("ffmpeg", ["-v", "info", "-ss", String(da), "-t", String(per), "-i", file, "-vn", "-af", "volumedetect", "-f", "null", "-"]).stderr.toString();
  return Number(/mean_volume: (-?[\d.]+) dB/.exec(uscita)?.[1]);
}

describe.skipIf(!LENTO)("musica con file veri", () => {
  beforeAll(async () => {
    base = fs.mkdtempSync(path.join(os.tmpdir(), "apex-musica-"));
    brano = path.join(base, "Notte_in-città.wav");
    silenzio = path.join(base, "voce.wav");
    // 20 secondi a 120 battute al minuto: un colpo ogni mezzo secondo (il primo a 0,25 s) sopra una nota tenuta
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "sine=frequency=110:duration=20", "-f", "lavfi", "-i", "sine=frequency=60:duration=20",
      "-filter_complex", "[0:a]volume=0.25[a];[1:a]volume='if(lt(mod(t+0.25,0.5),0.06),1,0)':eval=frame[b];[a][b]amix=inputs=2:normalize=0", "-ar", "44100", brano]);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", "3", silenzio]);
    motore = new Motore({
      cartellaProgetti: path.join(base, "Progetti"), dati: path.join(base, "dati"), risorse: path.join(radice, "risorse"), gsap: require.resolve("gsap/dist/gsap.min.js"),
      hyperframes: { programma: process.execPath, argomenti: [path.join(radice, "node_modules/hyperframes/bin/hyperframes.mjs")] },
      invia: (e) => eventi.push(e),
    });
    await motore.avvia();
  }, 120000);
  afterAll(async () => { await motore.ferma(); fs.rmSync(base, { recursive: true, force: true }); });

  it("aggiungo un brano: copiato in libreria, ritmo misurato, originale intatto", async () => {
    const prima = fs.statSync(brano);
    const r = await ok<{ brani: Array<{ id: string; titolo: string; bpm: number; primo: number; ritmoSicuro: boolean; secondi: number; licenza: string }>; ascolto: string; saltati: string[] }>({ tipo: "musica.aggiungi", percorsi: [brano, path.join(base, "non-esiste.mp3")] });
    expect(r.saltati).toHaveLength(1);
    expect(r.brani).toHaveLength(1);
    const b = r.brani[0]!;
    expect(b.titolo).toBe("Notte in città");
    expect(Math.abs(b.bpm - 120)).toBeLessThan(0.5);
    expect(b.ritmoSicuro).toBe(true);
    expect(Math.abs(((b.primo - 0.25 + 0.25) % 0.5) - 0.25)).toBeLessThan(0.04); // la griglia cade sui colpi
    expect(Math.abs(b.secondi - 20)).toBeLessThan(0.1);
    expect(b.licenza).toBe("");
    const dopo = fs.statSync(brano);
    expect([dopo.size, dopo.mtimeMs]).toEqual([prima.size, prima.mtimeMs]);
    // lo stesso file due volte resta uno solo
    expect((await ok<{ brani: unknown[] }>({ tipo: "musica.aggiungi", percorsi: [brano] })).brani).toHaveLength(1);
    // si puo' ascoltare dalla finestra, ma solo i brani in elenco
    const risposta = await fetch(`${r.ascolto}${b.id}`);
    expect(risposta.status).toBe(200);
    expect((await risposta.arrayBuffer()).byteLength).toBe(prima.size);
    expect((await fetch(`${r.ascolto}..%2F..%2Fbrani.json`)).status).toBe(404);
    expect((await fetch(`${r.ascolto.replace(/\/[0-9a-f]{48}\//, "/sbagliato/")}${b.id}`)).status).toBe(403);
  }, 120000);

  it("nell'MP4 la musica scende dove c'è la voce e torna su dopo; senza licenza avvisa", async () => {
    await ok({ tipo: "progetti.nuovo", nome: "Musica", larghezza: 540, altezza: 960, durata: 300 });
    const { brani } = await ok<{ brani: Array<{ id: string }> }>({ tipo: "musica.elenco" });
    await ok({ tipo: "musica.usa", id: brani[0]!.id });
    const doc = () => stato().doc;
    const musica = Object.values(doc().clip).filter((c) => c.tipo === "audio");
    expect(musica.map((c) => [c.inizio, c.durata, c.abbassa])).toEqual([[0, 300, true]]);
    expect(await ok({ tipo: "esporta.avvisi" })).toMatchObject([{ tipo: "musica", nome: "Notte in città" }]);
    await ok({ tipo: "musica.modifica", id: brani[0]!.id, modifiche: { licenza: "Comprato per la prova", genere: "elettronica" } });
    expect(await ok({ tipo: "esporta.avvisi" })).toEqual([]);

    // una "voce" muta dal secondo 4 al 7: cosi' nell'MP4 si sente solo la musica e si misura quanto scende
    await ok({ tipo: "media.importa", percorsi: [silenzio] });
    await motore.codaVuota();
    const voce = Object.values(doc().media).find((m) => m.nome === "voce.wav")!;
    const tVoce = doc().tracce.find((t) => t.tipo === "voce")!;
    await ok({ tipo: "comando", comando: { tipo: "aggiungi_clip", traccia: tVoce.id, clip: "audio", inizio: 120, durata: 90, sorgente: { media: voce.id, da: 0 } } });
    const tTesti = doc().tracce.find((t) => t.tipo === "parola")!;
    await ok({ tipo: "comando", comando: { tipo: "aggiungi_clip", traccia: tTesti.id, clip: "forma", inizio: 0, durata: 300, forma: { tipo: "cerchio", larghezza: 200, altezza: 200, colore: "#5B2EFF" } } });

    await ok({ tipo: "esporta" });
    await motore.codaVuota();
    const l = lavori().filter((x) => x.tipo === "esportazione").at(-1)!;
    expect(l.messaggio).toBeNull();
    expect(l.stato).toBe("finito");
    const pieno = volume(l.risultato!, 1, 2), sotto = volume(l.risultato!, 4.5, 2), dopo = volume(l.risultato!, 8, 1.5);
    // sotto la voce resta il 28% del volume: circa 11 dB in meno
    expect(pieno - sotto).toBeGreaterThan(8);
    expect(pieno - sotto).toBeLessThan(14);
    expect(Math.abs(pieno - dopo)).toBeLessThan(1.5);

    // un solo Annulla toglie la voce... e uno toglie tutta la musica messa con «Usa questo»
    await ok({ tipo: "annulla" }); await ok({ tipo: "annulla" }); await ok({ tipo: "annulla" });
    expect(Object.values(doc().clip).filter((c) => c.tipo === "audio")).toHaveLength(1);
    await ok({ tipo: "annulla" });
    expect(Object.values(doc().clip)).toHaveLength(0);
  }, 900000);
});
