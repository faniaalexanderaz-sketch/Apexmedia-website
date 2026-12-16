// Converte le foto Higgsfield (cartella passata come argomento) in WebP -l (1600) e -s (800).
import sharp from 'sharp';
import { readdirSync } from 'fs';
const src = process.argv[2];
for (const f of readdirSync(src).filter(f => f.endsWith('.png'))) {
  const n = f.replace('.png', '');
  for (const [s, w] of [['l', 1600], ['s', 800]])
    await sharp(`${src}/${f}`).resize({ width: w, withoutEnlargement: true }).webp({ quality: s === 'l' ? 74 : 70, alphaQuality: 90 }).toFile(`public/assets/img/${n}-${s}.webp`);
}
