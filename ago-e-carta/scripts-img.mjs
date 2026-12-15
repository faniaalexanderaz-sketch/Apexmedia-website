// Ottimizza le foto generate: WebP 1600 e 800 px (max lato), ritagli con trasparenza.
import sharp from 'sharp';
import fs from 'node:fs';
const RAW = process.argv[2], OUT = 'public/assets/img';
fs.mkdirSync(OUT, { recursive: true });
const photos = ['artista-filo','artista-pece','artista-ruggine','lavoro-falena-polpaccio','lavoro-pantera-schiena','lavoro-rondine-avambraccio','mani-macchinetta','studio-muro'];
for (const n of photos) for (const w of [1600, 800]) {
  await sharp(`${RAW}/${n}.png`).resize({ width: w, height: w, fit: 'inside', withoutEnlargement: true }).webp({ quality: w > 1000 ? 78 : 72 }).toFile(`${OUT}/${n}-${w > 1000 ? "l" : "s"}.webp`);
}
for (const [src, n] of [['pelle-braccio2','pelle-braccio'],['pelle-schiena','pelle-schiena']]) {
  const t = await sharp(`${RAW}/${src}.png`).trim({ threshold: 8 }).toBuffer();
  for (const w of [1600, 900]) await sharp(t).resize({ width: w, height: w, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82, alphaQuality: 90 }).toFile(`${OUT}/${n}-${w > 1000 ? "l" : "s"}.webp`);
}
// intonaco: meno saturo, specchiato 2x2 per farlo ripetere senza giunte
const base = await sharp(`${RAW}/intonaco.png`).resize(512, 512).modulate({ saturation: 0.55, brightness: 1.02 }).toBuffer();
const fx = await sharp(base).flop().toBuffer(), fy = await sharp(base).flip().toBuffer(), fxy = await sharp(base).flip().flop().toBuffer();
await sharp({ create: { width: 1024, height: 1024, channels: 3, background: '#000' } })
  .composite([{ input: base, left: 0, top: 0 }, { input: fx, left: 512, top: 0 }, { input: fy, left: 0, top: 512 }, { input: fxy, left: 512, top: 512 }])
  .webp({ quality: 70 }).toFile(`${OUT}/intonaco.webp`);
console.log(fs.readdirSync(OUT).map(f => f + ' ' + Math.round(fs.statSync(`${OUT}/${f}`).size / 1024) + 'k').join('\n'));
