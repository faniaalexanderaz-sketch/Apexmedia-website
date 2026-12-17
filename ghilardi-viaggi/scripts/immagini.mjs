/* Prepara le fotografie: un solo preset (curva, tinta, grana) per tutte, poi AVIF e WebP a 640, 1280 e 2400 px
   e un segnaposto sfocato. Uso: node scripts/immagini.mjs <cartella con originali/ e fonti.json>
   Gli originali non stanno nel repo: si riscaricano dagli indirizzi in CREDITS.md. */
import sharp from "sharp";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const sorgente = process.argv[2];
if (!sorgente) throw new Error("Indicare la cartella delle foto originali.");
const uscita = path.resolve("public/foto");
const LARGHEZZE = [640, 1280, 2400];

/* Ritagli dove l'originale ha qualcosa da togliere: [sinistra, alto, larghezza, altezza] in frazioni. */
const RITAGLI = {
  "agenzia-vetrina": [0.1, 0.17, 0.78, 0.66],
  "namibia-persone": [0.3, 0.12, 0.7, 0.8],
  "agenzia-consulente": [0, 0.12, 1, 0.88],
};

/* Preset unico: saturazione giù, neri alzati, una punta di caldo, grana fine. */
async function preset(file, nome) {
  let img = sharp(file).rotate();
  const meta = await img.metadata();
  const r = RITAGLI[nome];
  if (r) {
    img = img.extract({ left: Math.round(r[0] * meta.width), top: Math.round(r[1] * meta.height), width: Math.round(r[2] * meta.width), height: Math.round(r[3] * meta.height) });
  }
  const base = await img
    .modulate({ saturation: 0.8, brightness: 1.01 })
    .linear(0.93, 11)
    .recomb([
      [1.03, 0.0, 0.0],
      [0.0, 1.0, 0.0],
      [0.0, 0.02, 0.95],
    ])
    .toColourspace("srgb")
    .removeAlpha()
    .toBuffer({ resolveWithObject: true });
  return base;
}

async function conGrana(buffer, w) {
  const ridotta = sharp(buffer).resize({ width: w, withoutEnlargement: true });
  const { data, info } = await ridotta.toBuffer({ resolveWithObject: true });
  const grana = await sharp({ create: { width: info.width, height: info.height, channels: 3, background: { r: 128, g: 128, b: 128 }, noise: { type: "gaussian", mean: 128, sigma: 9 } } })
    .greyscale()
    .png()
    .toBuffer();
  return sharp(data).composite([{ input: grana, blend: "soft-light" }]);
}

const fonti = JSON.parse(await readFile(path.join(sorgente, "fonti.json"), "utf8"));
await mkdir(uscita, { recursive: true });
const elenco = {};

for (const f of fonti) {
  const nome = `${f.slug}-${f.slot}`;
  const { data, info } = await preset(path.join(sorgente, f.file), nome);
  for (const w of LARGHEZZE) {
    if (w > info.width && w !== LARGHEZZE[0] && info.width <= LARGHEZZE[LARGHEZZE.indexOf(w) - 1]) continue;
    const img = await conGrana(data, w);
    const grande = w === 2400;
    await img.clone().avif({ quality: grande ? 46 : 52, effort: 4 }).toFile(path.join(uscita, `${nome}-${w}.avif`));
    await img.clone().webp({ quality: grande ? 70 : 76, effort: 5 }).toFile(path.join(uscita, `${nome}-${w}.webp`));
  }
  const sfoc = await sharp(data).resize({ width: 20 }).webp({ quality: 40 }).toBuffer();
  elenco[nome] = {
    w: info.width,
    h: info.height,
    sfoc: `data:image/webp;base64,${sfoc.toString("base64")}`,
    alt: f.alt,
    luogo: f.place ?? null,
    autore: f.author,
    autoreUrl: f.authorUrl,
    fonte: f.pageUrl,
  };
  console.log(nome, info.width, info.height);
}
await writeFile("src/lib/foto.json", JSON.stringify(elenco, null, 1));
console.log("fatto", Object.keys(elenco).length);
