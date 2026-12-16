// Esporta le foto lavorate (cartella SORGENTI) in AVIF e WebP a 640/1280/2400 px
// e scrive src/lib/immagini.json con misure e segnaposto sfocato.
// Uso: SORGENTI=/percorso/graded node scripts/immagini.mjs
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const src = process.env.SORGENTI;
if (!src) throw new Error("Imposta SORGENTI");
const out = path.resolve("public/img");
const manifest = {};
const files = fs.readdirSync(src).filter((f) => f.endsWith(".png") && !f.startsWith("mani-") && f !== "biglietto-mani.png" && f !== "poltrone-cut.png");
for (const f of files) {
  const name = f.replace(/\.png$/, "");
  const img = sharp(path.join(src, f));
  const { width, height, hasAlpha } = await img.metadata();
  const widths = [640, 1280, 2400].filter((w) => w < width).concat(width > 2400 ? [] : [width]);
  const uniq = [...new Set(widths.map((w) => Math.min(w, 2400)))].sort((a, b) => a - b);
  for (const w of uniq) {
    const base = sharp(path.join(src, f)).resize({ width: w });
    await base.clone().avif({ quality: 52, effort: 5 }).toFile(path.join(out, `${name}-${w}.avif`));
    await base.clone().webp({ quality: 74 }).toFile(path.join(out, `${name}-${w}.webp`));
  }
  const blur = await sharp(path.join(src, f)).resize({ width: 16 }).webp({ quality: 40 }).toBuffer();
  manifest[name] = { w: width, h: height, sizes: uniq, alpha: !!hasAlpha, blur: `data:image/webp;base64,${blur.toString("base64")}` };
  console.log(name, uniq.join(","));
}
fs.writeFileSync("src/lib/immagini.json", JSON.stringify(manifest, null, 1));
