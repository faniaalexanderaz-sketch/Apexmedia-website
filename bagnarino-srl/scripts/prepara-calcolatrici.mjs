// Grafiche delle calcolatrici: foto vere scontornate con Higgsfield (assets/calcolatrici-originali),
// fondo bianco e marchio Olivetti ufficiale in alto, non ritoccato. Uso: node scripts/prepara-calcolatrici.mjs
import sharp from "sharp";

const L = 1200, A = 1440;
const marchio = await sharp("public/brand/olivetti/olivetti.png").resize({ width: 300 }).png().toBuffer();
const mm = await sharp(marchio).metadata();

for (const [file, out] of [["logos-912-higgsfield.png", "logos-912.jpg"], ["logos-914t-higgsfield.png", "logos-914t.jpg"]]) {
  // toglie il bianco in eccesso intorno alla calcolatrice
  const prodotto = await sharp(`assets/calcolatrici-originali/${file}`).trim({ background: "#ffffff", threshold: 12 }).resize({ width: 1020, height: 1060, fit: "inside" }).toBuffer();
  const pm = await sharp(prodotto).metadata();
  await sharp({ create: { width: L, height: A, channels: 3, background: "#ffffff" } })
    .composite([
      { input: marchio, top: 90, left: Math.round((L - mm.width) / 2) },
      { input: Buffer.from(`<svg width="${L}" height="${A}"><rect x="${L / 2 - 40}" y="${110 + mm.height}" width="80" height="4" fill="#C9973B"/></svg>`), top: 0, left: 0 },
      { input: prodotto, top: A - pm.height - 80, left: Math.round((L - pm.width) / 2) },
    ])
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(`public/calcolatrici/${out}`);
  console.log(out);
}
