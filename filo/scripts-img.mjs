// Prepara le immagini da raw/ (foto Higgsfield originali, non pubblicate) a public/assets/img/.
// Camicia: la base (collo coreano, polsi semplici, senza taschino) + livelli ritagliati
// dalle varianti generate sulla stessa foto (allineate al pixel).
import sharp from 'sharp';
import fs from 'node:fs';

const R = 'raw/', O = 'public/assets/img/';
fs.mkdirSync(O, { recursive: true });

const W = 880, H = 1168;

// Schiarisce un po' la camicia: il bianco deve restare bianco quando la moltiplichiamo col tessuto.
async function camicia(src) {
  const { data } = await sharp(R + src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) data[i + c] = Math.min(255, Math.round(data[i + c] * 1.09));
  }
  return data;
}

// Maschera rettangolare con bordo sfumato (f px), in coordinate della foto intera.
function rect(x0, y0, x1, y1, f) {
  const m = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.min(x - x0, x1 - x, y - y0, y1 - y);
    m[y * W + x] = Math.max(0, Math.min(1, d / f));
  }
  return m;
}

async function livello(srcData, masks, out) {
  const d = Buffer.from(srcData);
  for (let p = 0; p < W * H; p++) {
    let k = 0;
    for (const m of masks) k = Math.max(k, m[p]);
    d[p * 4 + 3] = Math.round(d[p * 4 + 3] * k);
  }
  await sharp(d, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 86, alphaQuality: 90 }).toFile(O + out);
}

const base = await camicia('camicia-base.png');
await sharp(base, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 86, alphaQuality: 90 }).toFile(O + 'camicia-base.webp');
// Solo l'alfa della base, per la maschera del tessuto (più leggera da scaricare? no: la stessa foto va bene).

const ita = await camicia('var-italiano.png');
const fra = await camicia('var-francese.png');
const btn = await camicia('var-buttondown.png');

const colloRect = rect(240, 0, 640, 215, 18);
await livello(ita, [colloRect], 'collo-italiano.webp');
await livello(fra, [rect(200, 0, 680, 215, 18)], 'collo-francese.webp');
await livello(btn, [colloRect], 'collo-buttondown.webp');
await livello(ita, [rect(505, 320, 690, 545, 12)], 'taschino.webp');
await livello(ita, [rect(0, 1010, 175, H, 14), rect(705, 1010, W, H, 14)], 'polsi-gemelli.webp');

async function piatta(file) {
  const S = 512;
  const { data } = await sharp(file).resize(S).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { data: blur } = await sharp(file).resize(S).removeAlpha().blur(40).raw().toBuffer({ resolveWithObject: true });
  const media = [0, 0, 0];
  for (let i = 0; i < data.length; i++) media[i % 3] += data[i];
  for (let c = 0; c < 3; c++) media[c] /= data.length / 3;
  const out = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i++) out[i] = Math.max(0, Math.min(255, Math.round((data[i] / Math.max(8, blur[i])) * media[i % 3])));
  return sharp(out, { raw: { width: S, height: S, channels: 3 } }).png().toBuffer();
}

// Tessuti: grande per lo zoom e la camicia, piccolo per i campioni.
for (const f of fs.readdirSync(R).filter((f) => f.startsWith('t-'))) {
  const n = f.replace('t-', '').replace('.png', '');
  await sharp(R + f).resize(1200).webp({ quality: 84 }).toFile(O + `t-${n}-l.webp`);
  await sharp(R + f).resize(420).webp({ quality: 80 }).toFile(O + `t-${n}-s.webp`);
  // Tessera senza giunte. Fantasie (righe, quadri): 2×2 a specchio. Tinte unite: si sposta di mezza
  // tessera e si fonde col centro, prima in orizzontale poi in verticale (niente effetto caleidoscopio).
  const q = await piatta(R + f);
  let tile;
  if (/righe|quadretti|tartan|cammello/.test(n)) {
    tile = await sharp({ create: { width: 1024, height: 1024, channels: 3, background: '#fff' } }).composite([
      { input: q, left: 0, top: 0 },
      { input: await sharp(q).flop().toBuffer(), left: 512, top: 0 },
      { input: await sharp(q).flip().toBuffer(), left: 0, top: 512 },
      { input: await sharp(q).flip().flop().toBuffer(), left: 512, top: 512 },
    ]).png().toBuffer();
  } else {
    const S = 512;
    let d = (await sharp(q).raw().toBuffer());
    const peso = (t) => { const k = Math.min(1, Math.max(0, (t - 0.12) / 0.45)); return k * k * (3 - 2 * k); };
    for (const asse of ['x', 'y']) {
      const o = Buffer.alloc(d.length);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const t = 1 - Math.abs((2 * (asse === 'x' ? x : y)) / (S - 1) - 1);
        const w = peso(t);
        const xs = asse === 'x' ? (x + S / 2) % S : x, ys = asse === 'y' ? (y + S / 2) % S : y;
        for (let c = 0; c < 3; c++) o[(y * S + x) * 3 + c] = Math.round(d[(y * S + x) * 3 + c] * w + d[(ys * S + xs) * 3 + c] * (1 - w));
      }
      d = o;
    }
    tile = await sharp(d, { raw: { width: S, height: S, channels: 3 } }).png().toBuffer();
  }
  await sharp(tile).resize(768).webp({ quality: 80 }).toFile(O + `t-${n}-tex.webp`);
}

// Foto della sartoria.
for (const n of ['forbici', 'gesso', 'sarto', 'tavolo']) {
  await sharp(R + n + '.png').resize(1400, 1400, { fit: 'inside' }).webp({ quality: 82 }).toFile(O + `${n}-l.webp`);
  await sharp(R + n + '.png').resize(700, 700, { fit: 'inside' }).webp({ quality: 80 }).toFile(O + `${n}-s.webp`);
}
console.log('fatto');
