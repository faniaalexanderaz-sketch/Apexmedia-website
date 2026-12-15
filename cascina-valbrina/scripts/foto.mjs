// Prepara le foto (Pexels, licenza libera): ritaglio, tono caldo, colori pieni, grana leggerissima, JPEG progressivo.
// Uso: node scripts/foto.mjs <cartella sorgenti>
import sharp from "sharp";
import path from "node:path";

const SRC = process.argv[2];
const OUT = path.resolve("public/foto");
const FOTO = [
  ["18248851", "alba", 2400, 1300],
  ["19061952", "colline", 2400, 1350],
  ["6005238", "stagione-inverno", 2400, 1500],
  ["7512257", "stagione-primavera", 2400, 1500],
  ["20543241", "stagione-estate", 2400, 1500],
  ["40360597", "stagione-autunno", 2400, 1500],
  ["3840331", "vendemmia", 1800, 1350],
  ["10922983", "vignaiolo", 2000, 1250],
  ["27500678", "grappolo", 1800, 1200],
  ["5690802", "cantina", 2200, 1470],
  ["30654301", "barricaia", 1300, 1950],
  ["41146782", "porta-cantina", 1300, 1900],
  ["5273012", "cortese", 1300, 1950],
  ["30755942", "viti-vecchie", 2000, 1330],
  ["34666199", "filari", 2000, 1330],
  // il vino nel bicchiere, uno per vino, più scaffale, infernot e tavola
  ["15597345", "bicchiere-grignolino", 1400, 1750],
  ["10075346", "bicchiere-barbera", 1400, 1750],
  ["2448729", "bicchiere-superiore", 1400, 1750],
  ["7458524", "bicchiere-dolcetto", 1400, 1750],
  ["2584445", "bicchiere-cortese", 1400, 1750],
  ["11976218", "bicchiere-metodo", 1400, 1750],
  ["13570575", "scaffale", 2400, 1400],
  ["31631253", "infernot", 2200, 1400],
  ["15521441", "tavola", 2000, 1330],
];

function grana(w, h, forza = 9) {
  const buf = Buffer.alloc(w * h);
  for (let i = 0; i < buf.length; i++) buf[i] = 128 + Math.round((Math.random() - 0.5) * 2 * forza);
  return sharp(buf, { raw: { width: w, height: h, channels: 1 } }).png().toBuffer();
}

for (const [id, nome, w, h] of FOTO) {
  const base = await sharp(path.join(SRC, `${id}.jpg`))
    .resize(w, h, { fit: "cover", position: "attention" })
    // tono caldo e un filo più morbido: rossi su, blu giù
    .recomb([
      [1.04, 0.01, 0],
      [0, 1.0, 0],
      [0, 0.01, 0.96],
    ])
    // colori pieni e luminosi: il vino deve sembrare vino
    .modulate({ saturation: 1.1, brightness: 1.04 })
    .linear(1.06, -6)
    .toBuffer();
  await sharp(base)
    .composite([{ input: await grana(w, h), blend: "overlay" }])
    .jpeg({ quality: 80, progressive: true, mozjpeg: true })
    .toFile(path.join(OUT, `${nome}.jpg`));
  console.log(nome);
}
