// L'aspetto di video e immagini, esportato davvero: si misura sui pixel dell'MP4 che il colore, la sfocatura,
// i bordi scuri, la grana e il bordo da adesivo ci sono. LENTO=1 npx vitest run test/lento/aspetto.test.ts
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { Motore } from "../../src/motore/motore";
import type { Evento, Lavoro, StatoProgetto } from "../../src/core/protocollo";
import type { AspettoClip } from "../../src/core/schema";

const PRONTO = process.env["LENTO"] === "1";
const require = createRequire(import.meta.url);
const radice = path.resolve(__dirname, "../..");
const L = 540, A = 960;
let base = "", uscita = "";
let motore: Motore;
const eventi: Evento[] = [];
const stato = () => [...eventi].reverse().find((e) => e.tipo === "stato")?.stato as StatoProgetto;
const lavori = () => ([...eventi].reverse().find((e) => e.tipo === "lavori") as { lavori: Lavoro[] } | undefined)?.lavori ?? [];
const ok = async <T = unknown>(r: unknown): Promise<T> => { const x = await motore.gestisci(r); if (!x.ok) throw new Error(x.errore.messaggio); return x.dati as T; };

/** Un riquadro del fotogramma al secondo dato, come pixel RGB. */
function riquadro(secondo: number, x: number, y: number, l: number, a: number): { r: number; g: number; b: number }[] {
  const dati = spawnSync("ffmpeg", ["-v", "error", "-ss", String(secondo), "-i", uscita, "-frames:v", "1", "-vf", `crop=${l}:${a}:${x}:${y}`, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 64 * 1024 * 1024 }).stdout;
  const px: { r: number; g: number; b: number }[] = [];
  for (let i = 0; i + 2 < dati.length; i += 3) px.push({ r: dati[i]!, g: dati[i + 1]!, b: dati[i + 2]! });
  return px;
}
const media = (v: number[]): number => v.reduce((s, x) => s + x, 0) / v.length;
const luce = (p: { r: number; g: number; b: number }): number => 0.299 * p.r + 0.587 * p.g + 0.114 * p.b;
const colore = (p: { r: number; g: number; b: number }): number => Math.max(p.r, p.g, p.b) - Math.min(p.r, p.g, p.b);
const scarto = (v: number[]): number => { const m = media(v); return Math.sqrt(media(v.map((x) => (x - m) ** 2))); };
/** Quanto cambia la luce da un pixel a quello accanto: alto se l'immagine e' nitida, basso se e' sfocata. */
const nitidezza = (px: { r: number; g: number; b: number }[]): number => media(px.slice(1).map((p, i) => Math.abs(luce(p) - luce(px[i]!))));

describe.skipIf(!PRONTO)("aspetto di video e immagini, esportato", () => {
  beforeAll(async () => {
    base = fs.mkdtempSync(path.join(os.tmpdir(), "apex-aspetto-"));
    const colori = path.join(base, "colori.mp4"), grigio = path.join(base, "grigio.mp4"), adesivo = path.join(base, "adesivo.png");
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", `testsrc2=size=${L}x${A}:rate=30:duration=5`, "-c:v", "libx264", "-pix_fmt", "yuv420p", colori]);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", `color=c=0xC0C0C0:size=${L}x${A}:rate=30:duration=3`, "-c:v", "libx264", "-pix_fmt", "yuv420p", grigio]);
    // un disco rosso su fondo trasparente: fa da ritaglio senza sfondo
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "color=c=black:s=300x300,format=rgba,geq=r=230:g=30:b=30:a='if(lt(hypot(X-150,Y-150),100),255,0)'", "-frames:v", "1", adesivo]);
    motore = new Motore({
      cartellaProgetti: path.join(base, "Progetti"), dati: path.join(base, "dati"), risorse: path.join(radice, "risorse"), gsap: require.resolve("gsap/dist/gsap.min.js"),
      hyperframes: { programma: process.execPath, argomenti: [path.join(radice, "node_modules/hyperframes/bin/hyperframes.mjs")] },
      invia: (e) => eventi.push(e),
    });
    await motore.avvia();
    await ok({ tipo: "progetti.nuovo", nome: "Aspetti", larghezza: L, altezza: A, secondi: 6 });
    await ok({ tipo: "media.importa", percorsi: [colori, grigio, adesivo] });
    await motore.codaVuota();
    const doc = stato().doc;
    const m = (nome: string) => Object.values(doc.media).find((x) => x.nome.startsWith(nome))!.id;
    const tr = (tipo: string) => doc.tracce.find((t) => t.tipo === tipo)!.id;
    const pezzo = async (nome: string, traccia: string, clip: "video" | "immagine", secondo: number, aspetto: Partial<AspettoClip> | null) => {
      const prima = new Set(Object.keys(stato().doc.clip));
      await ok({ tipo: "comando", comando: { tipo: "aggiungi_clip", traccia: tr(traccia), clip, inizio: secondo * 30, durata: 30, sorgente: { media: m(nome), da: 0 } } });
      const id = Object.keys(stato().doc.clip).find((c) => !prima.has(c))!;
      if (aspetto) await ok({ tipo: "comando", comando: { tipo: "imposta_aspetto", clip: id, aspetto } });
      return id;
    };
    // un secondo per ogni aspetto, uno dopo l'altro
    await pezzo("colori", "video", "video", 0, null);
    await pezzo("colori", "video", "video", 1, { biancoNero: 1 });
    await pezzo("colori", "video", "video", 2, { dueColori: { scuro: "#1B1464", chiaro: "#FFD84D" } });
    await pezzo("colori", "video", "video", 3, { sfocatura: 30 });
    await pezzo("grigio", "video", "video", 4, { vignettatura: 1 });
    await pezzo("grigio", "video", "video", 5, { grana: 1 });
    // sopra l'ultimo secondo: il ritaglio con il bordo da adesivo blu, spesso 20 (10 pixel in questo formato)
    await pezzo("adesivo", "grafica", "immagine", 5, { contorno: { colore: "#0000FF", spessore: 20 } });
    await ok({ tipo: "esporta" });
    await motore.codaVuota();
    const l = lavori().find((x) => x.tipo === "esportazione")!;
    expect(l.messaggio).toBeNull();
    expect(l.stato).toBe("finito");
    uscita = l.risultato!;
    if (process.env["APEX_CUT_TIENI"]) fs.copyFileSync(uscita, path.join(process.env["APEX_CUT_TIENI"], "aspetti.mp4"));
  }, 600000);
  afterAll(async () => { await motore.ferma(); fs.rmSync(base, { recursive: true, force: true }); });

  it("senza aspetto il video e' a colori e nitido; in bianco e nero i colori spariscono", () => {
    const com = riquadro(0.5, 0, 0, L, A), bn = riquadro(1.5, 0, 0, L, A);
    expect(media(com.map(colore))).toBeGreaterThan(60);
    expect(media(bn.map(colore))).toBeLessThan(8);
    // la luce resta: non e' diventato nero ne' bianco
    expect(Math.abs(media(bn.map(luce)) - media(com.map(luce)))).toBeLessThan(30);
  });

  it("due colori: ogni pixel sta tra il blu scuro e il giallo, niente altri colori", () => {
    const px = riquadro(2.5, 0, 0, L, A);
    // tra #1B1464 e #FFD84D il rosso sale insieme al verde e il blu scende sotto 110: niente blu pieno, niente verde puro
    const fuori = px.filter((p) => p.b > 125 || p.g > p.r + 25 || p.r < 12).length / px.length;
    expect(fuori).toBeLessThan(0.02);
    expect(Math.max(...px.map((p) => p.r))).toBeGreaterThan(215);
    expect(Math.min(...px.map((p) => p.r))).toBeLessThan(60);
  });

  it("la sfocatura si vede: i dettagli spariscono", () => {
    const nitido = nitidezza(riquadro(0.5, 0, 0, L, A)), sfocato = nitidezza(riquadro(3.5, 0, 0, L, A));
    expect(sfocato).toBeLessThan(nitido * 0.4);
  });

  it("bordi scuri: gli angoli sono molto piu' scuri del centro, che resta com'era", () => {
    const centro = media(riquadro(4.5, L / 2 - 30, A / 2 - 30, 60, 60).map(luce));
    const angolo = media(riquadro(4.5, 0, 0, 40, 40).map(luce));
    expect(centro).toBeGreaterThan(175);
    expect(angolo).toBeLessThan(centro - 90);
  });

  it("la grana c'e' e cambia da un fotogramma all'altro; senza grana il grigio e' piatto", () => {
    const piatto = scarto(riquadro(4.5, L / 2 - 40, A / 2 - 40, 80, 80).map(luce));
    const a = riquadro(5.2, 20, 20, 120, 120).map(luce), b = riquadro(5.6, 20, 20, 120, 120).map(luce);
    expect(piatto).toBeLessThan(2);
    expect(scarto(a)).toBeGreaterThan(5);
    expect(media(a.map((x, i) => Math.abs(x - b[i]!)))).toBeGreaterThan(3);
  });

  it("bordo da adesivo: attorno al disco rosso c'e' un anello blu, e fuori torna il fondo", () => {
    const riga = riquadro(5.5, 0, A / 2, L, 1); // la riga che passa per il centro
    const cx = L / 2;
    const dentro = riga[cx]!, anello = riga[cx + 105]!, fuori = riga[cx + 135]!;
    expect(dentro.r).toBeGreaterThan(180); expect(dentro.b).toBeLessThan(90);
    expect(anello.b).toBeGreaterThan(170); expect(anello.r).toBeLessThan(90);
    expect(Math.abs(fuori.r - fuori.b)).toBeLessThan(40); // grigio con la grana
    expect(fuori.r).toBeGreaterThan(110);
  });
});
