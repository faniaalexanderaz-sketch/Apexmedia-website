#!/usr/bin/env node
/* Fotografa una pagina a 390x844 e 1440x900 (prima schermata + pagina intera) e segnala
   scorrimento laterale ed errori in console.
   Uso: node foto.cjs <url> <cartella-uscita> [nome] [--senza-js]
   La pagina intera viene anche tagliata in pezzi alti 1800 px (nome-390-p1.png ...) per guardarla bene. */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const [url, out, nome = 'pagina'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const senzaJs = process.argv.includes('--senza-js');
if (!url || !out) { console.error('uso: node foto.cjs <url> <cartella> [nome]'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, javaScriptEnabled: !senzaJs });
    const p = await ctx.newPage();
    const errori = [];
    p.on('console', m => { if (m.type() === 'error') errori.push(m.text().slice(0, 200)); });
    p.on('pageerror', e => errori.push('ERRORE ' + e.message.slice(0, 200)));
    await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(e => errori.push('goto ' + e.message.slice(0, 80)));
    await p.waitForTimeout(2200);
    await p.screenshot({ path: path.join(out, `${nome}-${w}.png`) });
    const m = await p.evaluate(async () => {
      const H = document.documentElement.scrollHeight;
      for (let y = 0; y < H; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
      window.scrollTo(0, 0);
      const larghi = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 && r.width > 0 && getComputedStyle(e).position !== 'fixed'; }).slice(0, 5).map(e => e.tagName + '.' + String(e.className).slice(0, 40));
      return { sw: document.documentElement.scrollWidth, iw: innerWidth, H, larghi };
    });
    await p.waitForTimeout(700);
    const full = path.join(out, `${nome}-${w}-full.png`);
    await p.screenshot({ path: full, fullPage: true });
    try {
      execFileSync('python3', ['-c', `
import sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
im=Image.open(sys.argv[1]); n=0
for y in range(0, im.height, 1800):
    n+=1
    if n>12: break
    im.crop((0,y,im.width,min(im.height,y+1800))).save(sys.argv[1].replace('-full.png', f'-p{n}.png'))
print('pezzi', n)`, full]);
    } catch {}
    console.log(`${w}: altezza ${m.H}, scrollWidth ${m.sw}/${m.iw}${m.sw > m.iw ? '  <-- SCORRIMENTO LATERALE: ' + m.larghi.join(', ') : ''}, errori ${errori.length}${errori.length ? ': ' + errori.slice(0, 4).join(' | ') : ''}`);
    await ctx.close();
  }
  await b.close();
})();
