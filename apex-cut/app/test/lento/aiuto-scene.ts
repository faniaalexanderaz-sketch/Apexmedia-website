// Costruisce una cartella HyperFrames vera a partire da un documento, come fa l'esportazione.
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { compila } from "../../src/core/compila";
import { esegui } from "../../src/core/comandi";
import { progettoVuoto, type Progetto, type Scena } from "../../src/core/schema";

const require = createRequire(import.meta.url);
export const radice = path.resolve(__dirname, "../..");
const HF = path.join(radice, "node_modules/hyperframes/bin/hyperframes.mjs");

export function preparaMotoreScene(): void {
  const esito = spawnSync(process.execPath, [path.join(radice, "strumenti/scena-build.mjs")], { cwd: radice, encoding: "utf8" });
  if (esito.status !== 0) throw new Error(`Il motore delle scene non si compila:\n${esito.stdout}\n${esito.stderr}`);
}

/** Immagine di prova con sagoma trasparente (un cerchio a spicchi colorati): serve per i ritagli. */
export function immagineDiProva(file: string): void {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "testsrc2=size=600x800:rate=1:duration=1", "-vf",
    "format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lte(hypot(X-300,Y-330),250)+between(X,180,420)*gte(Y,330),255,0)'", "-frames:v", "1", file]);
}

export function documentoConScene(scene: Array<{ scena: Scena; durata: number }>, larghezza = 1080, altezza = 1920, media: Array<{ file: string; larghezza: number; altezza: number }> = []): Progetto {
  let doc = progettoVuoto("p-prova", "Prova scene");
  const totale = scene.reduce((a, s) => a + s.durata, 0);
  doc = esegui(doc, { tipo: "imposta_progetto", modifiche: { larghezza, altezza, durata: totale } }).doc;
  for (const m of media) {
    doc = esegui(doc, { tipo: "aggiungi_media", media: { tipo: "immagine", nome: path.basename(m.file), originale: m.file, proxy: null, durata: 0, larghezza: m.larghezza, altezza: m.altezza, haAudio: false, maschera: null, licenza: null } }).doc;
  }
  const traccia = doc.tracce.find((t) => t.tipo === "scene")!.id;
  let inizio = 0;
  for (const s of scene) {
    doc = esegui(doc, { tipo: "aggiungi_clip", traccia, clip: "scena", inizio, durata: s.durata, scena: s.scena }).doc;
    inizio += s.durata;
  }
  return doc;
}

export function scriviCartella(doc: Progetto, dir: string): void {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(path.join(dir, "vendor"), { recursive: true });
  fs.mkdirSync(path.join(dir, "originali"), { recursive: true });
  fs.copyFileSync(require.resolve("gsap/dist/gsap.min.js"), path.join(dir, "vendor", "gsap.min.js"));
  fs.copyFileSync(path.join(radice, "risorse/scena/apex-scena.js"), path.join(dir, "vendor", "apex-scena.js"));
  fs.cpSync(path.join(radice, "risorse/font"), path.join(dir, "font"), { recursive: true });
  for (const m of Object.values(doc.media)) fs.copyFileSync(m.originale, path.join(dir, "originali", `${m.id}${path.extname(m.originale).toLowerCase()}`));
  fs.writeFileSync(path.join(dir, "index.html"), compila(doc, {
    modo: "esportazione", vendor: "vendor",
    font: [{ famiglia: "Anton", peso: 400, url: "font/anton-latin-400-normal.woff2", formato: "woff2" }],
    percorso: (m) => `originali/${m.id}${path.extname(m.originale).toLowerCase()}`,
  }));
}

/** Cattura fotogrammi esatti (secondi) e restituisce i file PNG nell'ordine chiesto. */
export function fotogrammi(dir: string, uscita: string, secondi: number[]): string[] {
  fs.rmSync(uscita, { recursive: true, force: true });
  const esito = spawnSync(process.execPath, [HF, "snapshot", dir, "--output", uscita, "--at", secondi.join(","), "--no-end", "--keep", "--timeout", "120000"], { encoding: "utf8", timeout: 1100000 });
  if (esito.status !== 0) throw new Error(`snapshot fallito:\n${esito.stdout}\n${esito.stderr}`);
  return secondi.map((s) => path.join(uscita, `at-${String(Math.round(s * 1000) / 1000)}s.png`));
}
