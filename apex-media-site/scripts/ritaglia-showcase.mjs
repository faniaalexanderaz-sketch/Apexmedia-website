/**
 * Ritaglia gli screenshot del portatile in home: nello schermo se ne vedono al massimo 5,2 altezze,
 * il resto peserebbe soltanto. Da rilanciare quando cambia uno screenshot in public/work/ o
 * l’elenco in src/data/showcase.ts:  node scripts/ritaglia-showcase.mjs
 */
import fs from "node:fs";
import sharp from "sharp";

const ALTEZZA = 3960;
const dati = fs.readFileSync("src/data/showcase.ts", "utf8");
fs.mkdirSync("public/showcase", { recursive: true });
for (const [, slug] of dati.matchAll(/fallback: "([^"]+)"/g)) {
  const da = `public/work/${slug}-full.webp`;
  const { width, height } = await sharp(da).metadata();
  const alto = Math.min(height, ALTEZZA);
  await sharp(da)
    .extract({ left: 0, top: 0, width, height: alto })
    .webp({ quality: 82 })
    .toFile(`public/showcase/${slug}.webp`);
  console.log(slug, `${width}x${height} -> ${width}x${alto}`);
}
