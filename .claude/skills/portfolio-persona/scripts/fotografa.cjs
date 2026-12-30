/* Fotografa una pagina a 390x844 e 1440x900 e controlla i difetti che si vedono da soli.

   node fotografa.cjs URL CARTELLA/prefisso [--solo 390|1440] [--attesa 2500] [--senza-intera]

   Scrive prefisso-390-su.png, prefisso-390-intera.png, prefisso-1440-su.png, prefisso-1440-intera.png
   e stampa: altezza, scorrimento laterale, errori in console, immagini rotte, elementi che escono. */
const { chromium } = require('playwright');
const [url, pref, ...opt] = process.argv.slice(2);
const val = (n, d) => { const i = opt.indexOf(n); return i >= 0 ? opt[i + 1] : d; };
const solo = val('--solo'); const attesa = +val('--attesa', 2500); const intera = !opt.includes('--senza-intera');
(async () => {
  const b = await chromium.launch();
  let male = 0;
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    if (solo && +solo !== w) continue;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500 });
    const p = await ctx.newPage();
    const err = [];
    p.on('pageerror', e => err.push('ERRORE ' + String(e).slice(0, 220)));
    p.on('console', m => { if (m.type() === 'error') err.push('console ' + m.text().slice(0, 220)); });
    p.on('requestfailed', r => err.push('rete ' + r.url().slice(0, 140)));
    p.on('response', r => { if (r.status() >= 400) err.push(r.status() + ' ' + r.url().slice(0, 140)); });
    await p.goto(url, { waitUntil: 'load', timeout: 90000 });
    await p.waitForTimeout(attesa);
    await p.screenshot({ path: `${pref}-${w}-su.png` });
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < Math.min(H, 30000); y += Math.round(h * 0.8)) { await p.evaluate(y => window.scrollTo(0, y), y); await p.waitForTimeout(220); }
    const rep = await p.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const fuori = [];
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const st = getComputedStyle(el);
        if (st.position === 'fixed' || st.visibility === 'hidden') continue;
        if (r.right > vw + 2 || r.left < -2) {
          let a = el, tagliato = false;
          while ((a = a.parentElement)) { const o = getComputedStyle(a); if (/(hidden|clip|auto|scroll)/.test(o.overflowX)) { tagliato = true; break; } }
          if (!tagliato) fuori.push((el.tagName + '.' + String(el.className).slice(0, 50)) + ' ' + Math.round(r.left) + '..' + Math.round(r.right));
        }
      }
      const rotte = [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.currentSrc || i.src);
      const piccoli = [...document.querySelectorAll('a,button,[role=button],input,select')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.height < 40 || r.width < 40) && getComputedStyle(e).position !== 'absolute'; }).length;
      return { sw: document.documentElement.scrollWidth, vw, fuori: fuori.slice(0, 8), rotte, piccoli };
    });
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500);
    if (intera) await p.screenshot({ path: `${pref}-${w}-intera.png`, fullPage: true });
    const laterale = rep.sw > rep.vw + 1;
    if (laterale || err.length || rep.rotte.length) male++;
    console.log(`${w}px  altezza ${H}  larghezza ${rep.sw}/${rep.vw} ${laterale ? 'SCORRE DI LATO' : 'ok'}  bersagli piccoli ${rep.piccoli}`);
    if (rep.fuori.length) console.log('  escono: ' + rep.fuori.join(' | '));
    if (rep.rotte.length) console.log('  immagini rotte: ' + rep.rotte.join(' | '));
    [...new Set(err)].slice(0, 10).forEach(e => console.log('  ' + e));
    await ctx.close();
  }
  await b.close();
  process.exit(male ? 1 : 0);
})();
