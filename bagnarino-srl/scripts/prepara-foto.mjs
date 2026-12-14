// Prepara le foto dei prodotti: da assets/prodotti-originali/ a public/prodotti/<slug>.webp
//
//   node scripts/prepara-foto.mjs
//
// Per ogni foto: toglie il bianco in eccesso, mette il prodotto al centro di un foglio
// bianco 1200×900 (4:3) con lo stesso margine per tutte, ritocca appena luce e contrasto,
// salva in WebP (qualità 82). Le foto piccole non vengono ingrandite più di 2 volte:
// meglio piccole e nitide che grandi e sgranate.
//
// Per sostituire una foto con quella scattata in negozio: metti il file nuovo in
// assets/prodotti-originali/, aggiorna il nome qui sotto in FOTO e rilancia lo script
// (oppure sovrascrivi direttamente public/prodotti/<slug>.webp, 1200×900 su fondo bianco).
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const radice = join(dirname(fileURLToPath(import.meta.url)), "..");
const ORIGINALI = join(radice, "assets/prodotti-originali");
const USCITA = join(radice, "public/prodotti");

const FOGLIO = { l: 1200, a: 900 };
/** Altezza a cui arrivano tutti i prodotti "in piedi": è il doppio della foto più bassa */
const ALTEZZA = 480;
/** Larghezza massima del prodotto (margine uguale per tutte) */
const LARGHEZZA = 760;
const INGRANDIMENTO_MASSIMO = 2;

/** slug del prodotto (vedi src/features/prodotti/data.ts) → file originale */
const FOTO = {
  "d-copia-4200mf": "mf4200.jpg",
  "d-copia-5200mf": "mf4200.jpg",
  "d-copia-1800mf": "mf2200.jpg",
  "d-copia-2200mf": "mf2200.jpg",
  "d-color-mf220-mf280-mf360": "colormf220.jpg",
  "d-color-mf201plus-mf250-mf350": "multicolor_a3.jpg",
  "d-color-mf3000": "colormf3000.jpg",
  "d-color-mf3200": "multicolor_a4.jpg",
  "registratori-di-cassa": "crf_001.jpg",
};

await mkdir(USCITA, { recursive: true });
const righe = [];

for (const [slug, file] of Object.entries(FOTO)) {
  // 1. via il bianco intorno (le foto vecchie hanno un bianco sporco: soglia larga)
  const rifilata = await sharp(join(ORIGINALI, file))
    .flatten({ background: "#ffffff" })
    .trim({ background: "#ffffff", threshold: 22 })
    .toBuffer({ resolveWithObject: true });
  const { width: l, height: a } = rifilata.info;

  // 2. stessa altezza per tutte, senza superare il doppio della foto di partenza
  const scala = Math.min(INGRANDIMENTO_MASSIMO, ALTEZZA / a, LARGHEZZA / l);
  const nl = Math.round(l * scala);
  const na = Math.round(a * scala);

  // 3. luce e contrasto appena uniformati, poi un filo di nitidezza dopo l'ingrandimento
  const prodotto = await sharp(rifilata.data)
    .resize(nl, na, { kernel: "lanczos3" })
    .linear(1.05, -5)
    .sharpen({ sigma: 0.6 })
    .toBuffer();

  // 4. foglio bianco 1200×900, prodotto al centro
  const finale = await sharp({ create: { width: FOGLIO.l, height: FOGLIO.a, channels: 3, background: "#ffffff" } })
    .composite([{ input: prodotto, left: Math.round((FOGLIO.l - nl) / 2), top: Math.round((FOGLIO.a - na) / 2) }])
    .webp({ quality: 82 })
    .toBuffer();
  await writeFile(join(USCITA, `${slug}.webp`), finale);

  righe.push({
    slug,
    originale: file,
    "rifilata (px)": `${l}×${a}`,
    ingrandimento: `${scala.toFixed(2)}×`,
    "prodotto (px)": `${nl}×${na}`,
    "peso (KB)": (finale.length / 1024).toFixed(1),
    nota: scala >= INGRANDIMENTO_MASSIMO && na < ALTEZZA * 0.9 ? "piccola: da rifare in negozio" : scala > 1.6 ? "ingrandita molto: un po' morbida" : "",
  });
}

console.table(righe);
