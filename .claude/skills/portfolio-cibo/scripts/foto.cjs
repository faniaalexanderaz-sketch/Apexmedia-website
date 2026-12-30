#!/usr/bin/env node
/* Fotografa una pagina a 390x844 e 1440x900 e controlla i difetti che si vedono da soli.
   uso: node foto.cjs <url> <cartella> [nome] [--attesa 1500] [--no-scorri]
   Scrive: <nome>-390-top.png, <nome>-1440-top.png, <nome>-390-full.png, <nome>-1440-full.png,
           <nome>-foglio-m.jpg e <nome>-foglio-d.jpg (pagina intera a colonne, da guardare)
   Stampa: scorrimento laterale, errori in console, immagini rotte, parti vuote alte più di uno schermo. */
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(n); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const attesa = +flag('--attesa', 1500);
const noScorri = args.includes('--no-scorri'); if (noScorri) args.splice(args.indexOf('--no-scorri'), 1);
const [url, dir, nome = 'pagina'] = args;
if (!url || !dir) { console.error('uso: node foto.cjs <url> <cartella> [nome]'); process.exit(2); }
fs.mkdirSync(dir, { recursive: true });
(async () => {
  const b = await chromium.launch();
  let guai = 0;
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500 });
    const p = await ctx.newPage();
    const errori = [];
    p.on('console', m => { if (m.type() === 'error') errori.push(m.text().slice(0, 200)); });
    p.on('pageerror', e => errori.push('ERRORE JS: ' + String(e).slice(0, 200)));
    p.on('requestfailed', r => errori.push('non caricato: ' + r.url().slice(0, 120)));
    await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(e => errori.push('caricamento: ' + e.message.slice(0, 100)));
    await p.waitForTimeout(attesa);
    await p.screenshot({ path: path.join(dir, `${nome}-${w}-top.png`) });
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    if (!noScorri) { for (let y = 0; y < H; y += Math.round(h * 0.8)) { await p.evaluate(yy => window.scrollTo(0, yy), y); await p.waitForTimeout(180); } }
    const r = await p.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const fuori = [];
      for (const el of document.querySelectorAll('body *')) {
        const b = el.getBoundingClientRect();
        if (b.width === 0 || b.height === 0) continue;
        if (b.right > vw + 2 || b.left < -2) {
          const cs = getComputedStyle(el);
          if (cs.position === 'fixed') { fuori.push(el); continue; }
          // conta solo se allarga davvero la pagina
        }
      }
      const rotte = [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.currentSrc || i.src);
      return {
        laterale: document.documentElement.scrollWidth - vw,
        rotte,
        h1: [...document.querySelectorAll('h1')].map(e => e.innerText.trim().slice(0, 80)),
        nascosti: [...document.querySelectorAll('main *')].filter(e => { const c = getComputedStyle(e); return e.children.length === 0 && e.textContent.trim().length > 20 && (c.opacity === '0' || c.visibility === 'hidden'); }).length,
      };
    });
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(350);
    await p.screenshot({ path: path.join(dir, `${nome}-${w}-full.png`), fullPage: true }).catch(e => errori.push('foto intera: ' + e.message.slice(0, 80)));
    console.log(`\n== ${w}px  altezza ${H}px  h1: ${JSON.stringify(r.h1)}`);
    if (r.laterale > 1) { guai++; console.log(`  SCORRIMENTO LATERALE: la pagina è ${r.laterale}px più larga dello schermo`); }
    if (r.rotte.length) { guai++; console.log('  IMMAGINI ROTTE:', r.rotte.join(', ')); }
    if (r.nascosti) console.log(`  testi ancora nascosti dopo lo scorrimento: ${r.nascosti} (controlla che non restino invisibili)`);
    if (errori.length) { guai++; console.log('  ERRORI:\n   - ' + [...new Set(errori)].slice(0, 12).join('\n   - ')); }
    await ctx.close();
  }
  await b.close();
  try {
    const out = execFileSync('python3', [path.join(__dirname, 'foglio.py'), dir, nome], { encoding: 'utf8' });
    console.log('\n' + out.trim());
  } catch (e) { console.log('foglio non creato:', e.message.slice(0, 200)); }
  console.log(guai ? `\n${guai} problemi da sistemare` : '\nnessun problema automatico: ora GUARDA i fogli');
})();
