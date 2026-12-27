// Scene collage viste davvero: fotogrammi catturati dal motore video, misurati pixel per pixel.
// Con CAMPIONI=<cartella> salva anche i fogli da guardare a occhio.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { Motore } from "../../src/motore/motore";
import type { Evento, Lavoro, StatoProgetto } from "../../src/core/protocollo";
import type { Scena } from "../../src/core/schema";
import { TAVOLOZZE, liberaLaParola, scenaPredefinita } from "../../src/scena/modelli";
import { TRANSIZIONI } from "../../src/scena/transizioni";
import { documentoConScene, fotogrammi, immagineDiProva, preparaMotoreScene, radice, scriviCartella } from "./aiuto-scene";

const require = createRequire(import.meta.url);
const L = 108, A = 192; // i fotogrammi si misurano rimpiccioliti: basta e avanza
let base = "", immagine = "";
const campioni = process.env.CAMPIONI ? path.resolve(process.env.CAMPIONI) : "";

function pixel(file: string): Buffer {
  return execFileSync("ffmpeg", ["-v", "error", "-i", file, "-vf", `scale=${L}:${A}:flags=area`, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 1 << 26 });
}
function differenza(a: Buffer, b: Buffer): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i]! - b[i]!);
  return s / a.length;
}
const rgb = (hex: string): [number, number, number] => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
/** Quota di pixel vicini a un colore dentro un riquadro (frazioni del fotogramma). */
function quota(buf: Buffer, hex: string, x0: number, y0: number, x1: number, y1: number, soglia = 60): number {
  const [r, g, b] = rgb(hex);
  let si = 0, tot = 0;
  for (let y = Math.floor(y0 * A); y < Math.floor(y1 * A); y++) for (let x = Math.floor(x0 * L); x < Math.floor(x1 * L); x++) {
    const i = (y * L + x) * 3;
    tot += 1;
    if (Math.abs(buf[i]! - r) + Math.abs(buf[i + 1]! - g) + Math.abs(buf[i + 2]! - b) < soglia) si += 1;
  }
  return si / tot;
}
function foglio(file: string, immagini: string[], colonne: number): void {
  if (!campioni) return;
  fs.mkdirSync(campioni, { recursive: true });
  const ingressi = immagini.flatMap((f) => ["-i", f]);
  const scala = immagini.map((_, i) => `[${i}]scale=270:-1[s${i}]`).join(";");
  const righe = Math.ceil(immagini.length / colonne);
  const griglia = `${immagini.map((_, i) => `[s${i}]`).join("")}xstack=inputs=${immagini.length}:layout=${immagini.map((_, i) => `${(i % colonne) * 270}_${Math.floor(i / colonne) * 480}`).join("|")}:fill=black`;
  void righe;
  execFileSync("ffmpeg", ["-v", "error", "-y", ...ingressi, "-filter_complex", `${scala};${griglia}`, "-frames:v", "1", path.join(campioni, file)]);
}

function treScene(): Array<{ scena: Scena; durata: number }> {
  const a = scenaPredefinita(11, "Fatture", "I like non pagano le", [], 30);
  a.ambiente = "stanza"; a.colori = { ...TAVOLOZZE[0]!.colori }; a.camera = "orbita";
  a.elementi = a.elementi.filter((e) => e.z < 0.5); // il primo piano di questa scena lo decido qui sotto: ritaglio ed etichetta
  a.elementi.push({ id: "r1", tipo: "ritaglio", media: "m1", solido: null, testo: null, colore: "#FFFFFF", x: -0.75, y: -1, z: 0.93, scala: 0.75, rotazione: -4, entrata: "sale", ritardo: 6, moto: "ondeggia" });
  a.elementi.push({ id: "t1", tipo: "etichetta", media: null, solido: null, testo: "+38% contatti", colore: "#FFD84D", x: 0.6, y: -0.82, z: 0.9, scala: 0.6, rotazione: -6, entrata: "timbro", ritardo: 20, moto: "ondeggia" });
  const b = scenaPredefinita(22, "Clienti", "Servono persone che diventano", [], 30);
  b.ambiente = "fondale"; b.colori = { ...TAVOLOZZE[1]!.colori }; b.camera = "spinta"; b.entrata = "frustata";
  const c = scenaPredefinita(33, "Subito", "Scrivici adesso e partiamo", [], 30);
  c.ambiente = "aperto"; c.colori = { ...TAVOLOZZE[4]!.colori }; c.camera = "gru"; c.entrata = "sipario";
  return [{ scena: a, durata: 60 }, { scena: liberaLaParola(b), durata: 60 }, { scena: liberaLaParola(c), durata: 60 }];
}

beforeAll(() => {
  base = fs.mkdtempSync(path.join(os.tmpdir(), "apex-scene-"));
  preparaMotoreScene();
  immagine = path.join(base, "ritaglio.png");
  immagineDiProva(immagine);
}, 120000);
afterAll(() => fs.rmSync(base, { recursive: true, force: true }));

describe("scene collage nei fotogrammi veri", () => {
  const tempi = [0, 0.5, 1, 1.5, 1.9, 2.1, 2.5, 3, 3.5, 3.9, 4.1, 4.5, 5, 5.5];
  let png: string[] = [], px: Buffer[] = [];

  it("le tre scene si disegnano", () => {
    const doc = documentoConScene(treScene(), 1080, 1920, [{ file: immagine, larghezza: 600, altezza: 800 }]);
    scriviCartella(doc, path.join(base, "tre"));
    png = fotogrammi(path.join(base, "tre"), path.join(base, "tre-png"), tempi);
    px = png.map(pixel);
    foglio("scene-verticale.png", png, 7);
    expect(px.every((b) => b.length === L * A * 3)).toBe(true);
  }, 600000);

  it("la prima immagine e' gia' leggibile: parola intera, frase sulla carta, niente schermo vuoto", () => {
    const c = TAVOLOZZE[0]!.colori;
    expect(quota(px[0]!, c.parola, 0.06, 0.14, 0.94, 0.48, 120)).toBeGreaterThan(0.1); // la parola gialla riempie il suo riquadro
    expect(quota(px[0]!, c.carta, 0.1, 0.4, 0.9, 0.62)).toBeGreaterThan(0.04); // la striscia di carta della frase
    expect(quota(px[0]!, c.inchiostro, 0.06, 0.38, 0.94, 0.64)).toBeGreaterThan(0.05); // il basamento scuro
  });

  it("i colori sono pieni: parete e pavimento sono quelli scelti, non slavati ne' bruciati", () => {
    for (const [i, tav] of [[2, 0], [6, 1], [12, 4]] as const) {
      const c = TAVOLOZZE[tav]!.colori;
      const muro = quota(px[i]!, c.parete, 0, 0, 1, 0.45, 110) + quota(px[i]!, c.pavimento, 0, 0, 1, 0.45, 110);
      expect(muro, `scena ${tav}: parete`).toBeGreaterThan(0.25);
      expect(quota(px[i]!, c.pavimento, 0, 0.7, 1, 1, 110) + quota(px[i]!, c.parete, 0, 0.7, 1, 1, 110), `scena ${tav}: pavimento`).toBeGreaterThan(0.45);
    }
  });

  it("nessuna scena sta ferma: ogni mezzo secondo l'immagine e' cambiata", () => {
    for (let i = 1; i < px.length; i++) expect(differenza(px[i - 1]!, px[i]!), `tra ${tempi[i - 1]} s e ${tempi[i]} s`).toBeGreaterThan(1.2);
  });

  it("il ritaglio ha il bordo di carta e l'etichetta si legge", () => {
    // a 1,5 s il ritaglio e' entrato in basso a sinistra: attorno ha il bianco della carta
    expect(quota(px[3]!, "#FFFFFF", 0, 0.55, 0.5, 1, 90) + quota(px[3]!, TAVOLOZZE[0]!.colori.carta, 0, 0.55, 0.5, 1, 40)).toBeGreaterThan(0.004);
    expect(quota(px[3]!, "#FFD84D", 0.4, 0.55, 1, 1, 70)).toBeGreaterThan(0.01); // il cartellino giallo
  });

  it("stesso documento, stessi fotogrammi: niente caso, niente orologio", () => {
    const di_nuovo = fotogrammi(path.join(base, "tre"), path.join(base, "tre-png-2"), [1, 1.9, 4.1]).map(pixel);
    expect(differenza(di_nuovo[0]!, px[2]!)).toBeLessThan(0.3);
    expect(differenza(di_nuovo[1]!, px[4]!)).toBeLessThan(0.3); // anche dentro la sfocatura di movimento
    expect(differenza(di_nuovo[2]!, px[10]!)).toBeLessThan(0.3);
  }, 600000);

  it("gli altri formati si dispongono da soli", () => {
    const immagini: string[] = [];
    for (const [W, H] of [[1080, 1350], [1080, 1080], [1920, 1080]] as const) {
      const doc = documentoConScene(treScene().slice(0, 1), W, H, [{ file: immagine, larghezza: 600, altezza: 800 }]);
      const dir = path.join(base, `f${W}x${H}`);
      scriviCartella(doc, dir);
      const [f] = fotogrammi(dir, `${dir}-png`, [1.5]);
      immagini.push(f!);
      const dim = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", f!]).toString().trim();
      expect(dim).toBe(`${W},${H}`);
      const buf = execFileSync("ffmpeg", ["-v", "error", "-i", f!, "-vf", `scale=${L}:${A}:flags=area`, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 1 << 26 });
      expect(quota(buf, TAVOLOZZE[0]!.colori.parola, 0.05, 0.05, 0.95, 0.7, 120), `${W}x${H}`).toBeGreaterThan(0.05);
    }
    if (campioni) for (const f of immagini) fs.copyFileSync(f, path.join(campioni, `formato-${path.basename(path.dirname(f)).replace("-png", "")}.png`));
  }, 900000);
});

describe("ogni transizione, vista", () => {
  it("due fotogrammi prima e due dopo il taglio, per tutte", () => {
    // una scena per transizione: la scena i+1 entra con la transizione i
    const scene: Array<{ scena: Scena; durata: number }> = [{ scena: { ...scenaPredefinita(500, "Via", "si parte da qui", [], 30), colori: { ...TAVOLOZZE[0]!.colori }, ambiente: "stanza" as const }, durata: 30 }];
    TRANSIZIONI.forEach((t, i) => {
      const s = scenaPredefinita(600 + i, t.id.slice(0, 9), t.nome, [], 30);
      s.colori = { ...TAVOLOZZE[(i + 1) % 7]!.colori }; s.entrata = t.id; s.durataEntrata = 12;
      scene.push({ scena: s, durata: 30 });
    });
    const doc = documentoConScene(scene, 1080, 1920);
    const dir = path.join(base, "tr");
    scriviCartella(doc, dir);
    const tempi = TRANSIZIONI.flatMap((_, i) => [(30 * (i + 1) - 3) / 30, (30 * (i + 1) - 1) / 30, (30 * (i + 1) + 1) / 30, (30 * (i + 1) + 3) / 30]);
    // a pezzi di 12 transizioni: 23 tutte insieme (92 fotogrammi) non stanno nel tempo massimo su un computer senza scheda video
    const png: string[] = [];
    for (let k = 0; k < tempi.length; k += 48) png.push(...fotogrammi(dir, `${dir}-png-${k / 48}`, tempi.slice(k, k + 48)));
    foglio("transizioni.png", png, 8);
    const px = png.map(pixel);
    TRANSIZIONI.forEach((t, i) => {
      const [a, b, c, d] = [px[i * 4]!, px[i * 4 + 1]!, px[i * 4 + 2]!, px[i * 4 + 3]!];
      // la transizione si muove davvero: i quattro fotogrammi sono tutti diversi tra loro
      expect(differenza(a, b), `${t.id}: fermo prima del taglio`).toBeGreaterThan(t.id === "taglio" ? 0.1 : 1.5);
      expect(differenza(c, d), `${t.id}: fermo dopo il taglio`).toBeGreaterThan(t.id === "taglio" ? 0.1 : 1.5);
      expect(differenza(a, d), `${t.id}: la scena non cambia`).toBeGreaterThan(8);
    });
  }, 1200000);
});

describe("esportazione con le scene", () => {
  it("il progetto con tre scene esce in MP4 uguale ai fotogrammi catturati", async () => {
    const eventi: Evento[] = [];
    const motore = new Motore({
      cartellaProgetti: path.join(base, "Progetti"), dati: path.join(base, "dati"), risorse: path.join(radice, "risorse"), gsap: require.resolve("gsap/dist/gsap.min.js"),
      hyperframes: { programma: process.execPath, argomenti: [path.join(radice, "node_modules/hyperframes/bin/hyperframes.mjs")] },
      invia: (e) => eventi.push(e),
    });
    await motore.avvia();
    try {
      const ok = async (r: unknown) => { const x = await motore.gestisci(r); if (!x.ok) throw new Error(x.errore.messaggio); return x.dati; };
      const stato = (await ok({ tipo: "progetti.nuovo", nome: "Reel collage", secondi: 4 })) as StatoProgetto;
      const traccia = stato.doc.tracce.find((t) => t.tipo === "scene")!.id;
      const scene = treScene().slice(1); // due scene senza immagini
      await ok({ tipo: "comando", comando: { tipo: "aggiungi_clip", traccia, clip: "scena", inizio: 0, durata: 60, scena: scene[0]!.scena } });
      await ok({ tipo: "comando", comando: { tipo: "aggiungi_clip", traccia, clip: "scena", inizio: 60, durata: 60, scena: scene[1]!.scena } });
      await ok({ tipo: "esporta" });
      await motore.codaVuota();
      const lavori = ([...eventi].reverse().find((e) => e.tipo === "lavori") as { lavori: Lavoro[] }).lavori;
      const l = lavori.find((x) => x.tipo === "esportazione")!;
      expect(l.stato, l.messaggio ?? "").toBe("finito");
      const mp4 = path.join(stato.cartella, "esportazioni", l.nome);
      const sonda = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-count_frames", "-show_entries", "stream=width,height,nb_read_frames", "-of", "csv=p=0", mp4]).toString().trim();
      expect(sonda).toBe("1080,1920,120");
      // fotogramma 30 dell'MP4 contro il fotogramma catturato a 1 s dalla stessa pagina
      const dalVideo = execFileSync("ffmpeg", ["-v", "error", "-i", mp4, "-vf", `select=eq(n\\,30),scale=${L}:${A}:flags=area`, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 1 << 26 });
      const doc = documentoConScene(scene, 1080, 1920);
      scriviCartella(doc, path.join(base, "due"));
      const [f] = fotogrammi(path.join(base, "due"), path.join(base, "due-png"), [1]);
      expect(differenza(dalVideo, pixel(f!))).toBeLessThan(4); // resta solo la compressione del video
      expect(quota(dalVideo, TAVOLOZZE[1]!.colori.parola, 0.06, 0.14, 0.94, 0.5, 90)).toBeGreaterThan(0.08);
      if (campioni) fs.copyFileSync(mp4, path.join(campioni, "due-scene.mp4"));
    } finally { await motore.ferma(); }
  }, 1200000);
});
