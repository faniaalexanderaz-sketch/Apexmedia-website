// Prepara le fotografie del sito: un solo preset di sviluppo, tre larghezze, AVIF + WebP,
// segnaposto sfocato e manifest in data/immagini.json.
//
//   node scripts/immagini.mjs            tutte le immagini in originali/
//   node scripts/immagini.mjs cane-3     solo quelle indicate
//
// Gli originali stanno in originali/<nome>.(png|jpg|webp). Un PNG con trasparenza è un ritaglio
// (animale scontornato): riceve l'ombra di contatto e resta trasparente.
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const radice = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ORIGINALI = path.join(radice, "originali");
const USCITA = path.join(radice, "public", "foto");
const MANIFEST = path.join(radice, "data", "immagini.json");
const LARGHEZZE = [640, 1280, 2400];

/** Preset unico: colori appena desaturati, toni caldi sulle luci, contrasto morbido. */
const PRESET = { saturazione: 0.9, luminosita: 1.01, gamma: 1.04, tinta: { r: 1.012, g: 1.0, b: 0.975 }, grana: 5 };

/** Ritaglio per nome (prefisso). Formato larghezza/altezza; posizione nel linguaggio di sharp. */
const FORMATI = [
  { prefisso: "clinica-", formato: 3 / 2, posizione: "centre" },
  { prefisso: "vet-", formato: 4 / 5, posizione: "attention" },
  { prefisso: "dettaglio-", formato: 4 / 3, posizione: "centre" },
  { prefisso: "og", formato: 1200 / 630, posizione: "centre" },
];

function sviluppa(img) {
  return img
    .modulate({ saturation: PRESET.saturazione, brightness: PRESET.luminosita })
    .gamma(PRESET.gamma)
    .recomb([
      [PRESET.tinta.r, 0, 0],
      [0, PRESET.tinta.g, 0],
      [0, 0, PRESET.tinta.b],
    ]);
}

/** Grana fine di pellicola: rumore gaussiano monocromatico in sovrimpressione morbida. */
async function grana(w, h) {
  const n = w * h;
  const dati = Buffer.alloc(n * 4);
  let seme = 20241994;
  const caso = () => ((seme = (seme * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < n; i++) {
    const g = (caso() + caso() + caso() - 1.5) / 1.5;
    const v = Math.max(0, Math.min(255, 128 + g * PRESET.grana * 6));
    dati[i * 4] = dati[i * 4 + 1] = dati[i * 4 + 2] = v;
    dati[i * 4 + 3] = 255;
  }
  return sharp(dati, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
}

/** Ombra di contatto sotto un ritaglio: ellisse sfumata all'altezza dei piedi. */
async function conOmbra(buffer) {
  const rifilato = await sharp(buffer).trim({ threshold: 8 }).toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = rifilato.info;
  const margine = Math.round(h * 0.035);
  const ombra = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h + margine}">
      <defs><radialGradient id="o"><stop offset="0" stop-color="#2B2A27" stop-opacity="0.34"/><stop offset="0.6" stop-color="#2B2A27" stop-opacity="0.12"/><stop offset="1" stop-color="#2B2A27" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="${w / 2}" cy="${h - margine * 0.2}" rx="${w * 0.44}" ry="${margine * 1.05}" fill="url(#o)"/>
    </svg>`,
  );
  return sharp({ create: { width: w, height: h + margine, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: ombra }, { input: rifilato.data, top: 0, left: 0 }])
    .png()
    .toBuffer();
}

async function prepara(file) {
  const nome = path.parse(file).name;
  let sorgente = await readFile(path.join(ORIGINALI, file));
  const meta = await sharp(sorgente).metadata();
  const stat = meta.hasAlpha ? await sharp(sorgente).stats() : null;
  const alfa = Boolean(stat && stat.channels[3] && stat.channels[3].min < 250);
  if (alfa) sorgente = await conOmbra(sorgente);

  let base = sharp(sorgente).rotate();
  const regola = FORMATI.find((f) => nome.startsWith(f.prefisso));
  const m = await sharp(sorgente).metadata();
  let w = m.width, h = m.height;
  if (regola && !alfa) {
    const attuale = w / h;
    if (Math.abs(attuale - regola.formato) > 0.01) {
      if (attuale > regola.formato) w = Math.round(h * regola.formato);
      else h = Math.round(w / regola.formato);
      base = base.resize(w, h, { fit: "cover", position: regola.posizione === "attention" ? sharp.strategy.attention : regola.posizione });
    }
  }
  const pieno = await sviluppa(base).png().toBuffer();
  const larghezze = LARGHEZZE.filter((l, i) => i === 0 || l <= w * 1.15).map((l) => Math.min(l, w));
  const uniche = [...new Set(larghezze)];
  for (const l of uniche) {
    const alt = Math.round((h / w) * l);
    let img = sharp(pieno).resize(l, alt, { fit: "fill", kernel: "lanczos3" });
    if (!alfa && PRESET.grana > 0) {
      const ridotta = await img.png().toBuffer();
      img = sharp(ridotta).composite([{ input: await grana(l, alt), blend: "soft-light" }]);
    }
    const pronto = await img.png().toBuffer();
    await sharp(pronto).avif({ quality: alfa ? 58 : 52, effort: 6 }).toFile(path.join(USCITA, `${nome}-${l}.avif`));
    await sharp(pronto).webp({ quality: alfa ? 82 : 76, effort: 5, alphaQuality: 90 }).toFile(path.join(USCITA, `${nome}-${l}.webp`));
  }
  const sfocata = alfa
    ? ""
    : `data:image/webp;base64,${(await sharp(pieno).resize(24, null).blur(1.2).webp({ quality: 40 }).toBuffer()).toString("base64")}`;
  return [nome, { w, h, sfocata, ...(alfa ? { alfa: true } : {}), larghezze: uniche }];
}

if (!existsSync(ORIGINALI)) {
  console.error("Manca la cartella originali/.");
  process.exit(1);
}
await mkdir(USCITA, { recursive: true });
const solo = process.argv.slice(2);
const file = (await readdir(ORIGINALI)).filter((f) => /\.(png|jpe?g|webp)$/i.test(f) && (!solo.length || solo.includes(path.parse(f).name))).sort();
const manifest = existsSync(MANIFEST) ? JSON.parse(await readFile(MANIFEST, "utf8")) : {};
for (const f of file) {
  const [nome, voce] = await prepara(f);
  manifest[nome] = voce;
  console.log(nome, `${voce.w}×${voce.h}`, voce.larghezze.join("/"), voce.alfa ? "ritaglio" : "");
}
const ordinato = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(MANIFEST, JSON.stringify(ordinato, null, 2) + "\n");
console.log(`${file.length} immagini pronte.`);
