#!/usr/bin/env node
/* Rifà le tre immagini del portfolio di infoapex.eu per un sito.
   uso: node portfolio.cjs <url> <slug> [--attesa 2500] [--prepara "codice js da eseguire nella pagina"]
   Scrive in apex-media-site/public/work/: <slug>-desktop.webp (1600x1000), <slug>-mobile.webp (640x1385),
   <slug>-full.webp (larga 1200) e stampa l'altezza da mettere in portfolio.ts. */
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const path = require('path'); const fs = require('fs'); const os = require('os');
const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(n); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const attesa = +flag('--attesa', 2500); const prepara = flag('--prepara', '');
const [url, slug] = args;
const work = path.resolve(__dirname, '../../../../apex-media-site/public/work');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pf-'));
(async () => {
  const b = await chromium.launch();
  const scatta = async (w, h, dsf, nome, full) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, isMobile: w < 500, hasTouch: w < 500 });
    const p = await ctx.newPage();
    await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
    if (prepara) { await p.evaluate(prepara).catch(() => {}); }
    await p.waitForTimeout(attesa);
    if (full) {
      const H = await p.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < H; y += 700) { await p.evaluate(yy => window.scrollTo(0, yy), y); await p.waitForTimeout(160); }
      await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(400);
    }
    const f = path.join(tmp, nome + '.png');
    await p.screenshot({ path: f, fullPage: !!full });
    await ctx.close(); return f;
  };
  const d = await scatta(1440, 900, 2, 'd'); const m = await scatta(390, 844, 2, 'm'); const f = await scatta(1440, 900, 1, 'f', true);
  await b.close();
  const py = `
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
Image.open(r'${d}').convert('RGB').resize((1600,1000),Image.LANCZOS).save(r'${work}/${slug}-desktop.webp','WEBP',quality=82,method=6)
Image.open(r'${m}').convert('RGB').resize((640,1385),Image.LANCZOS).save(r'${work}/${slug}-mobile.webp','WEBP',quality=82,method=6)
im=Image.open(r'${f}').convert('RGB'); h=round(im.height*1200/im.width)
if h>16000: im=im.crop((0,0,im.width,round(16000*im.width/1200))); h=16000
im.resize((1200,h),Image.LANCZOS).save(r'${work}/${slug}-full.webp','WEBP',quality=74,method=6)
print('altezza di ${slug}-full.webp da scrivere in portfolio.ts:',h)`;
  console.log(execFileSync('python3', ['-c', py], { encoding: 'utf8' }).trim());
})();
