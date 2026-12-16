// Uniforma e esporta le foto di Palazzo Gaia.
// Uso: node scripts/immagini.mjs <cartella-sorgenti>
// Per ogni PNG: stessa curva (neri sollevati caldi, alte luci morbide), saturazione -8%,
// stessa grana; poi AVIF + WebP a 640 / 1280 / 2400 px e un segnaposto sfocato.
// Scrive public/img/* e src/lib/foto.json.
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
const LARGHEZZE = [640, 1280, 2400];
await mkdir(OUT, { recursive: true });

/** Grana di pellicola: rumore grigio a bassa opacità, uguale per tutte le foto. */
async function grana(w, h) {
  const n = Buffer.alloc(w * h * 4);
  let seme = 1337;
  for (let i = 0; i < w * h; i++) {
    seme = (seme * 1103515245 + 12345) & 0x7fffffff;
    const v = 128 + (((seme >> 8) & 0xff) - 128) * 0.55;
    n[i * 4] = n[i * 4 + 1] = n[i * 4 + 2] = v;
    n[i * 4 + 3] = 30;
  }
  return sharp(n, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
}

const file = (await readdir(SRC)).filter((f) => f.endsWith(".png") && !f.startsWith("_"));
const manifest = {};

for (const f of file) {
  const nome = f.replace(/\.png$/, "");
  const ritaglio = nome.endsWith("-ritaglio");
  let base = sharp(path.join(SRC, f));
  const meta = await base.metadata();
  const w = meta.width;
  const h = meta.height;

  let lavorata;
  if (ritaglio) {
    // Oggetto scontornato: solo la curva, niente grana sul trasparente; tagliato stretto.
    lavorata = await base
      .trim()
      .modulate({ saturation: 0.92 })
      .linear([0.95, 0.94, 0.91], [8, 7, 6])
      .png()
      .toBuffer();
  } else {
    const graded = await base
      .removeAlpha()
      .modulate({ saturation: 0.92, brightness: 1.0 })
      .linear([0.93, 0.92, 0.89], [11, 10, 8])
      .toBuffer();
    lavorata = await sharp(graded)
      .composite([{ input: await grana(w, h), blend: "soft-light" }])
      .png()
      .toBuffer();
  }

  const m2 = await sharp(lavorata).metadata();
  const sizes = [];
  for (const lw of LARGHEZZE) {
    const lar = Math.min(lw, m2.width);
    if (sizes.includes(lar)) continue;
    sizes.push(lar);
    const r = sharp(lavorata).resize({ width: lar });
    await r.clone().avif({ quality: ritaglio ? 60 : 52, effort: 5 }).toFile(path.join(OUT, `${nome}-${lar}.avif`));
    await r.clone().webp({ quality: ritaglio ? 80 : 74, alphaQuality: 90 }).toFile(path.join(OUT, `${nome}-${lar}.webp`));
  }
  // Versione JPEG grande per Open Graph e anteprime.
  if (nome === "facciata" || nome === "camera-201-a") {
    await sharp(lavorata).resize({ width: 1600 }).jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(OUT, `${nome}.jpg`));
  }
  const blur = await sharp(lavorata).resize({ width: 24 }).webp({ quality: 40 }).toBuffer();
  manifest[nome] = {
    w: m2.width,
    h: m2.height,
    sizes,
    blur: `data:image/webp;base64,${blur.toString("base64")}`,
  };
  console.log("✓", nome, m2.width, "×", m2.height);
}

await writeFile(MANIFEST, JSON.stringify(manifest, null, 1));
console.log(Object.keys(manifest).length, "foto");
