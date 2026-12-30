#!/usr/bin/env node
/* Rifà le tre immagini del portfolio di un sito.
   Uso: node portfolio.cjs <slug> <url> [--attesa 2500] [--max 9000]
   Scrive in apex-media-site/public/work/: <slug>-desktop.webp (1600x1000), <slug>-mobile.webp (640x1385),
   <slug>-full.webp (larga 1200) e stampa l'altezza da mettere in src/data/portfolio.ts.
   Serve Python con Pillow per la conversione in WebP. */
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

const [slug, url] = process.argv.slice(2);
if (!slug || !url) { console.error('uso: node portfolio.cjs <slug> <url>'); process.exit(1); }
const opt = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? Number(process.argv[i + 1]) : d; };
const attesa = opt('attesa', 2500);
const max = opt('max', 9000);
const work = path.resolve(__dirname, '../../../../apex-media-site/public/work');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-'));

async function apri(b, w, h, scala) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scala, reducedMotion: 'no-preference' });
  const p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.setItem('cookie-ok', '1'); } catch {} });
  await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(attesa);
  return { ctx, p };
}

(async () => {
  const b = await chromium.launch();
  // desktop 1440x900 -> 1600x1000
  let { ctx, p } = await apri(b, 1440, 900, 2);
  await p.screenshot({ path: path.join(tmp, 'desktop.png') });
  // pagina intera a 1200 di larghezza
  await p.setViewportSize({ width: 1200, height: 900 });
  await p.waitForTimeout(600);
  await p.evaluate(async () => {
    const H = document.documentElement.scrollHeight;
    for (let y = 0; y < H; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 140)); }
    window.scrollTo(0, 0);
  });
  await p.waitForTimeout(900);
  await p.screenshot({ path: path.join(tmp, 'full.png'), fullPage: true });
  await ctx.close();
  // telefono 390x844 -> 640x1385
  ({ ctx, p } = await apri(b, 390, 844, 2));
  await p.screenshot({ path: path.join(tmp, 'mobile.png') });
  await ctx.close();
  await b.close();

  const py = `
import sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
tmp, work, slug, mx = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
d = Image.open(tmp+'/desktop.png').convert('RGB').resize((1600,1000), Image.LANCZOS)
d.save(f'{work}/{slug}-desktop.webp','WEBP',quality=82,method=6)
m = Image.open(tmp+'/mobile.png').convert('RGB').resize((640,1385), Image.LANCZOS)
m.save(f'{work}/{slug}-mobile.webp','WEBP',quality=82,method=6)
f = Image.open(tmp+'/full.png').convert('RGB')
h = round(f.height*1200/f.width)
f = f.resize((1200,h), Image.LANCZOS)
if h > mx: f = f.crop((0,0,1200,mx)); h = mx
f.save(f'{work}/{slug}-full.webp','WEBP',quality=74,method=6)
print('ALTEZZA_FULL', h)
`;
  const out = execFileSync('python3', ['-c', py, tmp, work, slug, String(max)]).toString();
  console.log(out.trim());
  console.log(`scritte ${slug}-desktop.webp, ${slug}-mobile.webp, ${slug}-full.webp in ${work}`);
})();
