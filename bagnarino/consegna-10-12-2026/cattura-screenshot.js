const { chromium, devices } = require('playwright');
const fs=require('fs');
const B='http://localhost:3000', O=__dirname+'/shot/';
const VIOLA='#5B2EFF', BLU='#2F6BFF';
/* segno: cerchio attorno a un elemento + numero dello step (+ etichetta facoltativa) */
async function segna(p, sel, n, opz={}) {
  const el = p.locator(sel).first();
  await el.evaluate(e => e.scrollIntoView({block: 'center'}));
  await p.waitForTimeout(300);
  await p.evaluate(({sel,n,opz,VIOLA,BLU}) => {
    const e = document.querySelector(sel); const r = e.getBoundingClientRect();
    const col = opz.alt ? BLU : VIOLA, pad = 7;
    const box = document.createElement('div');
    box.className='apex-segno';
    Object.assign(box.style,{position:'fixed',left:(r.left-pad)+'px',top:(r.top-pad)+'px',width:(r.width+2*pad)+'px',height:(r.height+2*pad)+'px',
      border:'4px '+(opz.alt?'dashed ':'solid ')+col,borderRadius:'16px',zIndex:2147483646,pointerEvents:'none',boxSizing:'border-box',
      boxShadow:opz.alt?'none':'0 0 0 4px rgba(255,255,255,.85)'});
    document.body.appendChild(box);
    const b = document.createElement('div');
    b.className='apex-segno';
    b.textContent = n;
    const left = opz.badgeLeft!=null ? opz.badgeLeft : Math.min(r.right-6, innerWidth-40);
    const top = opz.badgeBottom ? r.bottom-8 : Math.max(r.top-26, 4);
    Object.assign(b.style,{position:'fixed',left:left+'px',top:top+'px',minWidth:'34px',height:'34px',padding:'0 8px',borderRadius:'17px',background:col,color:'#fff',
      font:'700 19px/34px system-ui, sans-serif',textAlign:'center',zIndex:2147483647,boxShadow:'0 0 0 3px #fff',boxSizing:'border-box'});
    document.body.appendChild(b);
  }, {sel,n:String(n),opz,VIOLA,BLU});
}
const pulisci = p => p.evaluate(() => document.querySelectorAll('.apex-segno').forEach(x => x.remove()));
const scatta = (p, nome) => p.screenshot({path: O+nome+'.png'});
(async()=>{
 const br=await chromium.launch();
 const ctx={...devices['iPhone 13'], reducedMotion:'reduce'};
 const cc=await br.newContext(ctx);
 await cc.addInitScript(()=>{try{localStorage.setItem('bgn-cookie','tecnici')}catch(e){}});
 const p=await cc.newPage();
 await fetch(B+'/__posta?svuota=1');
 // STEP 1 — home: tocca Richiedi
 await p.goto(B+'/',{waitUntil:'networkidle'}); await p.waitForTimeout(1500);
 await segna(p,'.tab-app a[href*="prenota"]',1,{});
 await scatta(p,'01a-home');
 await pulisci(p);
 // STEP 1 — formula, giorno e fascia
 await p.goto(B+'/prenota',{waitUntil:'networkidle'});
 await segna(p,'.opzione:first-child',1); await scatta(p,'01b-formula'); await pulisci(p);
 await p.locator('.opzione').first().click(); await p.waitForTimeout(600);
 const g=p.locator('.giorno:not([disabled])').nth(3);
 const gid=await g.getAttribute('data-data');
 await segna(p,'.giorno[data-data="'+gid+'"]',1); await scatta(p,'01c-giorno'); await pulisci(p);
 await g.click(); await p.waitForTimeout(600);
 await segna(p,'.fascia[data-fascia="mattina"]',1,{badgeBottom:1}); await scatta(p,'01d-fascia'); await pulisci(p);
 await p.locator('.fascia[data-fascia="mattina"]').click(); await p.waitForTimeout(600);
 await p.fill('#nome','Giulia'); await p.fill('#cognome','Rossi'); await p.fill('#email','giulia.rossi@esempio.it'); await p.fill('#telefono','347 123 4567');
 await p.locator('#nome').evaluate(e=>e.blur());
 await segna(p,'[data-blocco="3"] .campo[data-campo="email"]',1); await scatta(p,'01e-dati'); await pulisci(p);
 await p.check('#privacy');
 // STEP 2 — invia
 await segna(p,'[data-invia]',2); await scatta(p,'02a-invia'); await pulisci(p);
 await p.locator('[data-invia]').click();
 await p.locator('[data-successo]:not([hidden])').waitFor(); await p.waitForTimeout(600);
 await p.evaluate(()=>scrollTo(0,0));
 await segna(p,'[data-successo-titolo]',2,{}); await scatta(p,'02b-ricevuta'); await pulisci(p);
 // STEP 3 — email a info@bagnarino.it
 let posta=await (await fetch(B+'/__posta')).json();
 const avviso=posta.find(m=>m.a==='info@bagnarino.it');
 fs.writeFileSync(O+'oggetto-titolare.txt',avviso.oggetto);
 const m=await (await br.newContext(ctx)).newPage();
 await m.goto(B+'/404'); await m.setContent(avviso.html.replace(/https?:\/\/[^"']*?(\/img\/email-)/g,B+'$1'),{waitUntil:'networkidle'});
 await m.evaluate(()=>{ const a=[...document.querySelectorAll('a')].find(a=>a.textContent.trim()==='Conferma'); a.id='mconf'; const b=[...document.querySelectorAll('a')].find(a=>a.textContent.trim()==='Non disponibile'); b.id='mno'; });
 await segna(m,'#mconf',3); await segna(m,'#mno','no',{alt:1});
 await m.screenshot({path:O+'03-email-titolare.png'});
 // STEP 4 — accesso
 const ac=await br.newContext(ctx); await ac.grantPermissions(['notifications'],{origin:B}); const a=await ac.newPage();
 await a.goto(B+'/gestione'); await a.waitForSelector('input[name=email]');
 await a.fill('input[name=email]','info@bagnarino.it'); await a.fill('input[name=password]','prova');
 await segna(a,'button[type=submit]',4); await scatta(a,'04-accesso'); await pulisci(a);
 await a.click('button[type=submit]'); await a.waitForSelector('.g-saluto'); await a.waitForTimeout(800);
 // STEP 5 — lista
 await segna(a,'.g-cr:nth-child(2)',5); await scatta(a,'05a-oggi'); await pulisci(a);
 await a.evaluate(()=>location.hash='prenotazioni'); await a.waitForTimeout(900);
 await segna(a,'.g-scheda-attesa .g-nome',5); await segna(a,'.g-barra a[href="#prenotazioni"]','5',{alt:1});
 await scatta(a,'05b-lista'); await pulisci(a);
 // STEP 6 — dettaglio
 await a.locator('.g-scheda-attesa .g-nome').click(); await a.waitForTimeout(900);
 await a.evaluate(()=>scrollTo(0,0));
 const statoSel = await a.evaluate(()=>{ const e=[...document.querySelectorAll('#vista *')].find(x=>x.children.length===0 && x.textContent.trim()==='Da confermare'); if(e){e.id='stato6';return '#stato6';} return null; });
 if (statoSel) await segna(a,statoSel,6);
 await scatta(a,'06-dettaglio'); await pulisci(a);
 // STEP 7 — Conferma / Non disponibile
 await segna(a,'#vista [data-rispondi="conferma"]',7);
 await segna(a,'#vista [data-rispondi="non_disponibile"]','no',{alt:1});
 await scatta(a,'07a-conferma'); await pulisci(a);
 await fetch(B+'/__posta?svuota=1');
 await a.locator('#vista [data-rispondi="conferma"]').click(); await a.waitForTimeout(400);
 await segna(a,'[data-ripensa-annulla]',7,{alt:1}); await scatta(a,'07b-annulla'); await pulisci(a);
 await a.locator('[data-fatto]:not([hidden])').waitFor({timeout:15000}); await a.waitForTimeout(300);
 await scatta(a,'07c-fatto');
 // STEP 8 — email di conferma al cliente + pagina "Le mie"
 await a.waitForTimeout(800);
 posta=await (await fetch(B+'/__posta')).json();
 const conf=posta.find(x=>x.a==='giulia.rossi@esempio.it');
 fs.writeFileSync(O+'oggetto-cliente.txt',conf.oggetto+' | allegati: '+conf.allegati.join(','));
 await m.setContent(conf.html.replace(/https?:\/\/[^"']*?(\/img\/email-)/g,B+'$1'),{waitUntil:'networkidle'}); await m.waitForTimeout(500);
 await m.screenshot({path:O+'08a-email-cliente.png'});
 await m.screenshot({path:O+'08a-email-cliente-full.png',fullPage:true});
 await p.goto(B+'/prenotazione',{waitUntil:'networkidle'}); await p.waitForTimeout(800);
 await segna(p,'[data-s-stato]',8); await scatta(p,'08b-le-mie');
 // desktop area riservata
 const dc=await br.newContext({viewport:{width:1440,height:900},deviceScaleFactor:2,reducedMotion:'reduce'});
 const d=await dc.newPage(); await d.goto(B+'/gestione'); await d.fill('input[name=email]','info@bagnarino.it'); await d.fill('input[name=password]','prova');
 await d.click('button[type=submit]'); await d.waitForSelector('.g-saluto'); await d.evaluate(()=>location.hash='prenotazioni'); await d.waitForTimeout(900);
 await d.screenshot({path:O+'09-desktop.png'});
 await br.close();
})().catch(e=>{console.error(e);process.exit(1)});
