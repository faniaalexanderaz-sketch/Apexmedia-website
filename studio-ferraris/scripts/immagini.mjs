// Uniforma ed esporta le foto dello Studio Ferraris & Bianchi.
// Uso: node scripts/immagini.mjs <cartella-sorgenti>
// Un unico preset per tutte: bianco e nero neutro, contrasto morbido (neri a 16, bianchi a 240),
// grana fine uguale per ogni foto; poi AVIF + WebP a 640 / 1080 / 1600 / 2400 px
// e un segnaposto sfocato. Scrive public/img/* e src/lib/foto.json.
import sharp from "sharp";
import { readdir, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const SRC = process.argv[2];
if (!SRC) {
  console.error("Manca la cartella delle sorgenti");
  process.exit(1);
}
const OUT = path.resolve("public/img");
const MANIFEST = path.resolve("src/lib/foto.json");
const LARGHEZZE = [640, 1080, 1600, 2400];
// Alcune foto escono con la cornice della pellicola: la togliamo (frazione per lato).
const TAGLIO = { "avv-ferraris": 0.012, "avv-cuttica": 0.014, portici: 0.03 };
await mkdir(OUT, { recursive: true });

/** Grana fine: rumore gaussiano approssimato, a pixel singolo, uguale per tutte le foto. */
async function grana(w, h) {
  const n = Buffer.alloc(w * h);
  // mulberry32: senza le correlazioni di un LCG, che su certe larghezze disegnano righe diagonali.
  let seme = 20261216 >>> 0;
  const caso = () => {
    seme = (seme + 0x6d2b79f5) >>> 0;
    let t = seme;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) >>> 24;
  };
  for (let i = 0; i < w * h; i++) {
    let s = 0;
    for (let k = 0; k < 3; k++) s += caso();
    n[i] = Math.max(0, Math.min(255, 128 + (s / 3 - 128) * 0.9));
  }
  return sharp(n, { raw: { width: w, height: h, channels: 1 } }).png().toBuffer();
}

const file = (await readdir(SRC)).filter((f) => f.endsWith(".png") && !f.startsWith("_"));
const manifest = {};

for (const f of file.sort()) {
  const nome = f.replace(/\.png$/, "");
  let base = sharp(path.join(SRC, f)).removeAlpha();
  const meta = await base.metadata();
  let w = meta.width;
  let h = meta.height;
  const t = TAGLIO[nome];
  if (t) {
    const dx = Math.round(w * t);
    const dy = Math.round(h * t);
    base = base.extract({ left: dx, top: dy, width: w - 2 * dx, height: h - 2 * dy });
    w -= 2 * dx;
    h -= 2 * dy;
  }
  const grigio = await base
    .grayscale()
    .normalise({ lower: 1, upper: 99 })
    // Contrasto morbido: i neri non sono mai pieni, le luci non bruciano.
    .linear(224 / 255, 16)
    .toBuffer();
  const lavorata = await sharp(grigio)
    .composite([{ input: await grana(w, h), blend: "soft-light" }])
    .toColourspace("b-w")
    .png()
    .toBuffer();

  const sizes = [];
  for (const lw of LARGHEZZE) {
    const lar = Math.min(lw, w);
    if (sizes.includes(lar)) continue;
    sizes.push(lar);
    const r = sharp(lavorata).resize({ width: lar });
    await r.clone().avif({ quality: 50, effort: 5 }).toFile(path.join(OUT, `${nome}-${lar}.avif`));
    await r.clone().webp({ quality: 72 }).toFile(path.join(OUT, `${nome}-${lar}.webp`));
  }
  if (nome === "sala-riunioni") {
    await sharp(lavorata).resize({ width: 1600 }).jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(OUT, `${nome}.jpg`));
  }
  const blur = await sharp(lavorata).resize({ width: 20 }).blur(1).webp({ quality: 40 }).toBuffer();
  manifest[nome] = { w, h, sizes, blur: `data:image/webp;base64,${blur.toString("base64")}` };
  console.log(nome, w, h, sizes.join("/"));
}
await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
