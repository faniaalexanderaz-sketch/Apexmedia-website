/* Stanza 17 · la stanza è il sito.
   Archivio buio esplorato in orizzontale, torcia che segue cursore o dito, oggetti come navigazione,
   primi piani a tutto schermo, porta che si apre con tre prove. */
import { gsap } from 'gsap';
import {
  INFO, STANZE, PREZZO, MIN_G, MAX_G, TAPPE, ORARI_TESTO, REGOLE, REGOLE_INTRO, FAQ, GRUPPI, DOVE, PROVE, OGGETTI,
  CHIAVE_POS, esc, conCifra, statoApertura, oraRoma, pad
} from './data.js';
import { sound } from './sound.js';
import { orologioGrande, orologioPiccolo, avviaOrologi } from './clock.js';
import { stato, contati, aperta, risolvi, salta, azzera, onChange, montaLucchetto, montaCifrario } from './puzzles.js';
import { initPrenota, preseleziona, focusPrimo } from './booking.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
const RM = html.classList.contains('rm');
const FINE = matchMedia('(pointer: fine)').matches;
const COARSE = !FINE;
if (FINE) html.classList.add('fine');

const IMG_W = 1344, IMG_H = 576;
const scena = $('#scena'), track = $('#track'), trackSu = $('#trackSu'), buio = $('#buio'), canvas = $('#torcia');

/* ---------------- stato vista ---------------- */
const V = { w: innerWidth, h: innerHeight, W: 0, H: 0, offY: 0 };
const cam = { x: 0, tx: 0, ly: 0, tly: 0 };
const torcia = { x: innerWidth / 2, y: innerHeight * .45, px: innerWidth / 2, py: innerHeight * .45, r: 240, flash: 0, on: RM ? 1 : 0 };
let gl = null, dialogo = null, mosso = false, puntatoreSu = null;

function layout() {
  V.w = innerWidth; V.h = innerHeight;
  const s = Math.max(V.h / IMG_H, (V.w * (COARSE ? 1.6 : 1.3)) / IMG_W);
  V.W = Math.round(IMG_W * s); V.H = Math.round(IMG_H * s);
  V.offY = Math.round((V.h - V.H) / 2);
  [track, trackSu].forEach(t => { t.style.width = V.W + 'px'; t.style.height = V.H + 'px'; });
  torcia.r = COARSE ? Math.max(130, Math.min(V.w, V.h) * .4) : Math.max(170, Math.min(V.w, V.h) * .27);
  cam.tx = clampX(cam.tx); cam.x = clampX(cam.x);
  gl?.resize();
}
const clampX = x => Math.max(0, Math.min(V.W - V.w, x));

/* ---------------- oggetti: la navigazione ---------------- */
const hs = {};
function costruisciOggetti() {
  OGGETTI.forEach((o, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'hs'; b.dataset.id = o.id;
    b.style.cssText = `left:${o.x * 100}%;top:${o.y * 100}%;width:${o.w * 100}%;height:${o.h * 100}%`;
    b.setAttribute('aria-label', `${o.etichetta}. Apri in primo piano`);
    b.innerHTML = `<span class="hs-c" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      <span class="hs-lbl" aria-hidden="true"><span class="hs-n">${pad(i + 1)}</span><span class="hs-t"></span></span>`;
    b.addEventListener('click', e => { if (scena.dataset.trascinato) { e.preventDefault(); return; } apri(o.id, b); });
    b.addEventListener('focus', () => { if (dialogo) return; centra(o); b.classList.add('acceso'); scrivi(b, true); });
    b.addEventListener('blur', () => { b.classList.remove('acceso'); });
    b.addEventListener('pointerenter', () => { puntatoreSu = b; cursore.classList.add('su'); cursoreLbl.textContent = 'Apri'; });
    b.addEventListener('pointerleave', () => { puntatoreSu = null; cursore.classList.remove('su'); cursoreLbl.textContent = ''; });
    trackSu.appendChild(b);
    hs[o.id] = { el: b, o, lit: false, t: o.etichetta };
  });
  /* la chiave nascosta: si vede solo con la torcia */
  const vis = $('#chiaveVis');
  vis.style.cssText = `left:${CHIAVE_POS.x * 100}%;top:${CHIAVE_POS.y * 100}%`;
  const k = document.createElement('button');
  k.type = 'button'; k.className = 'hs-chiave'; k.id = 'chiaveBtn';
  k.style.cssText = `left:${CHIAVE_POS.x * 100}%;top:${CHIAVE_POS.y * 100}%`;
  k.setAttribute('aria-label', 'Qualcosa luccica sullo scaffale');
  k.addEventListener('click', e => { if (scena.dataset.trascinato) return; prendiChiave(); });
  trackSu.appendChild(k); chiaveBtn = k;
  /* il cartellino Apex Media, appeso a un chiodo tra lo schedario e la porta */
  const a = document.createElement('a');
  a.className = 'cartellino'; a.href = INFO.apex; a.target = '_blank'; a.rel = 'noopener';
  a.innerHTML = `<span class="cart-filo" aria-hidden="true"></span><span class="cart-c"><b>Demo</b><span>Apex Media</span><small>Attività non reale</small></span>`;
  a.setAttribute('aria-label', 'Demo · Apex Media. Demo realizzata da Apex Media, attività non reale. Apre infoapex.eu');
  trackSu.appendChild(a);
  if (!RM) gsap.to(a.querySelector('.cart-c'), { rotate: 5, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '50% -30px' });
  /* l'orologio della foto segna l'ora vera */
  $('#orologioFoto').innerHTML = orologioPiccolo();
  aggiornaChiave();
}

function centra(o, subito = false) {
  const cx = (o.x + o.w / 2) * V.W, cy = (o.y + o.h / 2) * V.H;
  cam.tx = clampX(cx - V.w / 2);
  if (subito || RM) cam.x = cam.tx;
  torcia.px = cx - cam.tx; torcia.py = Math.min(V.h - 120, Math.max(100, cy + V.offY));
}

/* etichetta battuta a macchina */
function scrivi(b, on) {
  const h = Object.values(hs).find(x => x.el === b); if (!h) return;
  const t = b.querySelector('.hs-t');
  clearInterval(h.timer);
  if (!on) { t.textContent = ''; return; }
  if (RM) { t.textContent = h.t; return; }
  let i = t.textContent.length > h.t.length ? 0 : t.textContent.length;
  h.timer = setInterval(() => { i++; t.textContent = h.t.slice(0, i); if (i % 2) sound.key(); if (i >= h.t.length) clearInterval(h.timer); }, 26);
}

function aggiornaLuci() {
  const tx = torcia.x, ty = torcia.y, r = torcia.r;
  for (const id in hs) {
    const h = hs[id], o = h.o;
    const x0 = o.x * V.W - cam.x, y0 = o.y * V.H + V.offY + cam.ly, w = o.w * V.W, hh = o.h * V.H;
    const nx = Math.max(x0, Math.min(tx, x0 + w)), ny = Math.max(y0, Math.min(ty, y0 + hh));
    const d = Math.hypot(tx - nx, ty - ny);
    const lit = RM || h.el === document.activeElement || (torcia.on > .5 && d < r * .32) || torcia.flash > .5;
    if (lit !== h.lit) { h.lit = lit; h.el.classList.toggle('lit', lit); scrivi(h.el, lit); }
  }
  /* la chiave e il cartellino brillano solo nel fascio */
  const kx = CHIAVE_POS.x * V.W - cam.x, ky = CHIAVE_POS.y * V.H + V.offY + cam.ly;
  const kd = Math.hypot(tx - kx, ty - ky) / r;
  chiaveBtn.style.setProperty('--luce', Math.max(0, 1 - kd * 1.6).toFixed(2));
  chiaveBtn.classList.toggle('vista', kd < .45 && !stato.chiave);
}

/* ---------------- torcia ---------------- */
async function accendiWebGL() {
  if (RM) return;
  try {
    const { createTorch } = await import('./torch.js');
    gl = createTorch(canvas);
    if (gl) { html.classList.add('webgl'); canvas.addEventListener('webglcontextlost', () => { gl = null; html.classList.remove('webgl'); }); }
  } catch (e) { gl = null; }
}

/* ---------------- ciclo ---------------- */
const binVista = $('#binVista');
let t0 = performance.now();
function frame() {
  const t = (performance.now() - t0) / 1000;
  /* bordo dello schermo: la stanza scorre piano (solo mouse) */
  if (FINE && !dialogo && !trascina.attivo && mosso && !RM) {
    const m = 70, x = torcia.px;
    if (torcia.py > V.h * .14 && torcia.py < V.h * .86) {
      if (x < m) cam.tx = clampX(cam.tx - (1 - x / m) * 9);
      else if (x > V.w - m) cam.tx = clampX(cam.tx + (1 - (V.w - x) / m) * 9);
    }
  }
  if (!trascina.attivo) cam.x += (cam.tx - cam.x) * (RM ? 1 : .085);
  cam.ly += (cam.tly - cam.ly) * .06;
  const tr = `translate3d(${(-cam.x).toFixed(2)}px, ${(V.offY + cam.ly).toFixed(2)}px, 0)`;
  track.style.transform = tr; trackSu.style.transform = tr;
  const k = COARSE ? .35 : .22;
  torcia.x += (torcia.px - torcia.x) * k; torcia.y += (torcia.py - torcia.y) * k;
  if (gl && !dialogo) gl.render({ x: torcia.x, y: torcia.y, r: torcia.r * (1 + torcia.flash * .25), t, flash: torcia.flash, cam: cam.x, amb: .9, on: torcia.on });
  else if (!gl) {
    buio.style.setProperty('--tx', torcia.x.toFixed(1) + 'px'); buio.style.setProperty('--ty', torcia.y.toFixed(1) + 'px');
    buio.style.setProperty('--r', (torcia.r * (1 + torcia.flash * 2) * (.15 + .85 * torcia.on)).toFixed(1) + 'px');
  }
  if (!dialogo) aggiornaLuci();
  const f = V.W ? V.w / V.W : 1;
  binVista.style.transform = `translateX(${(cam.x / V.W * 100 / f).toFixed(2)}%)`;
  binVista.style.width = (f * 100) + '%';
  if (FINE) cursore.style.transform = `translate3d(${torcia.px}px, ${torcia.py}px, 0)`;
}

/* ---------------- trascinamento, rotellina, frecce ---------------- */
const trascina = { attivo: false, id: null, x0: 0, y0: 0, x: 0, t: 0, v: 0, mosso: 0, tempo: 0 };
scena.addEventListener('pointerdown', e => {
  if (dialogo || e.button > 0) return;
  delete scena.dataset.trascinato;
  Object.assign(trascina, { attivo: true, id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, t: performance.now(), v: 0, mosso: 0, tempo: performance.now() });
  if (COARSE) { torcia.px = e.clientX; torcia.py = e.clientY; }
  nascondiSuggerimento(1800);
});
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse' || FINE) { torcia.px = e.clientX; torcia.py = e.clientY; mosso = true; cam.tly = (V.h / 2 - e.clientY) / V.h * 14; }
  if (!trascina.attivo || e.pointerId !== trascina.id) return;
  const dx = e.clientX - trascina.x, now = performance.now(), dt = Math.max(1, now - trascina.t);
  trascina.mosso += Math.abs(dx) + Math.abs(e.movementY || 0);
  if (Math.abs(e.clientX - trascina.x0) > 6) { scena.dataset.trascinato = '1'; html.classList.add('trascino'); }
  cam.x = clampX(cam.x - dx); cam.tx = cam.x;
  trascina.v = .8 * (dx / dt) + .2 * trascina.v;
  trascina.x = e.clientX; trascina.t = now;
  if (COARSE) { torcia.px = e.clientX; torcia.py = e.clientY; }
}, { passive: true });
const fineTrascina = e => {
  if (!trascina.attivo || (e && e.pointerId !== trascina.id)) return;
  trascina.attivo = false; html.classList.remove('trascino');
  const breve = performance.now() - trascina.tempo < 260 && !scena.dataset.trascinato;
  if (scena.dataset.trascinato) cam.tx = clampX(cam.x - trascina.v * (RM ? 0 : 260));
  if (breve && COARSE && !RM) lampo();
  setTimeout(() => delete scena.dataset.trascinato, 0);
};
addEventListener('pointerup', fineTrascina); addEventListener('pointercancel', fineTrascina);
scena.addEventListener('wheel', e => {
  if (dialogo) return; e.preventDefault();
  const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  cam.tx = clampX(cam.tx + d * (e.deltaMode === 1 ? 30 : 1.1)); nascondiSuggerimento(1500);
}, { passive: false });
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (pannelloIndizi.aperto) chiudiIndizi(); else if (dialogo === 'primo') chiudi(); else if (dialogo === 'indice') chiudiIndice(); else if (dialogo === 'prenota') chiudiPrenota(); return; }
  if (dialogo || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || document.activeElement?.getAttribute('role') === 'spinbutton') return;
  const passo = V.w * .4;
  if (e.key === 'ArrowRight') { cam.tx = clampX(cam.tx + passo); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { cam.tx = clampX(cam.tx - passo); e.preventDefault(); }
  if (e.key === 'Home') cam.tx = 0;
  if (e.key === 'End') cam.tx = clampX(V.W);
  if (e.key.startsWith('Arrow') || e.key === 'Home' || e.key === 'End') { torcia.px = V.w / 2; torcia.py = V.h * .48; nascondiSuggerimento(800); }
});

/* tocco breve: la torcia si allarga per un attimo */
function lampo() {
  gsap.killTweensOf(torcia, 'flash');
  gsap.fromTo(torcia, { flash: 1 }, { flash: 0, duration: 1.5, ease: 'power2.in' });
}

/* ---------------- cursore torcia (solo mouse) ---------------- */
const cursore = $('#cursore'), cursoreLbl = $('#cursoreLbl');
scena.addEventListener('pointerenter', () => html.classList.add('in-scena'));
scena.addEventListener('pointerleave', () => html.classList.remove('in-scena'));

/* ---------------- binario: dove siete nella stanza ---------------- */
function costruisciBinario() {
  $('#binLista').innerHTML = OGGETTI.map(o => `<li style="left:${(o.x + o.w / 2) * 100}%" data-id="${o.id}"><i></i><span>${esc(o.nome)}</span></li>`).join('');
}

/* ---------------- suggerimento ---------------- */
const sugg = $('#suggerimento');
let suggT = null;
function mostraSuggerimento() {
  const t = RM ? 'Trascinate o usate le frecce. Gli oggetti si aprono con un clic.'
    : COARSE ? 'Trascinate col dito. Un tocco allarga la luce. La porta è in fondo a destra.'
      : 'Muovete la torcia. Trascinate o usate la rotellina. La porta è in fondo a destra.';
  sugg.textContent = ''; sugg.classList.add('on');
  let i = 0; const id = setInterval(() => { i++; sugg.textContent = t.slice(0, i); if (i >= t.length) clearInterval(id); }, RM ? 0 : 22);
  suggT = setTimeout(() => nascondiSuggerimento(0), 9000);
}
function nascondiSuggerimento(dopo) { clearTimeout(suggT); suggT = setTimeout(() => sugg.classList.remove('on'), dopo); }

/* ---------------- avviso ---------------- */
let avvT;
function avviso(m) { const a = $('#avviso'); a.textContent = m; a.classList.add('on'); clearTimeout(avvT); avvT = setTimeout(() => a.classList.remove('on'), 3400); }

/* ---------------- indizi ---------------- */
const pannelloIndizi = { aperto: false };
const indiziBtn = $('#indiziBtn'), indiziPan = $('#indiziPan');
function aggiornaIndizi() {
  const n = contati();
  $('#indiziN').textContent = aperta() && n < 3 ? `${n}/3 · aperta` : `${n}/3`;
  $('#indiziLista').innerHTML = PROVE.map(p => `<li class="${stato[p.id] ? 'fatto' : ''}"><span class="spunta" aria-hidden="true"></span><div><b>${p.t}</b><small>${stato[p.id] ? 'Risolta.' : p.dove}</small></div><span class="vh">${stato[p.id] ? 'risolta' : 'da risolvere'}</span></li>`).join('');
  $('#saltaEnigmi').hidden = aperta();
  hs.porta?.el.classList.toggle('aperta', aperta());
  if (hs.porta) { hs.porta.t = aperta() ? 'Porta 17: aperta, prenota' : 'Porta 17: prenota'; }
  aggiornaChiave();
  aggiornaPorta();
}
function apriIndizi() { pannelloIndizi.aperto = true; indiziPan.hidden = false; indiziBtn.setAttribute('aria-expanded', 'true'); if (!RM) gsap.fromTo(indiziPan, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .4, ease: 'power3.out' }); }
function chiudiIndizi() { pannelloIndizi.aperto = false; indiziPan.hidden = true; indiziBtn.setAttribute('aria-expanded', 'false'); }
indiziBtn.addEventListener('click', () => pannelloIndizi.aperto ? chiudiIndizi() : apriIndizi());
document.addEventListener('click', e => { if (pannelloIndizi.aperto && !$('#indizi').contains(e.target)) chiudiIndizi(); });
$('#saltaEnigmi').addEventListener('click', () => { salta(); chiudiIndizi(); });
$('#azzera').addEventListener('click', () => { azzera(); chiudiIndizi(); avviso('Fascicolo richiuso. Si ricomincia da capo.'); });

let chiaveBtn = null;
function aggiornaChiave() {
  const b = $('#chiaveBtn'), v = $('#chiaveVis'); if (!b) return;
  b.hidden = stato.chiave; v.hidden = stato.chiave;
}
function prendiChiave() {
  if (stato.chiave) return;
  const v = $('#chiaveVis');
  if (!RM) {
    const a = v.getBoundingClientRect(), b = indiziBtn.getBoundingClientRect();
    const c = v.cloneNode(true); c.removeAttribute('id'); c.className = 'chiave-volo';
    Object.assign(c.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    document.body.appendChild(c);
    gsap.timeline({ onComplete: () => c.remove() })
      .to(c, { y: -30, scale: 1.6, rotate: -20, duration: .35, ease: 'power2.out' })
      .to(c, { x: b.left + b.width / 2 - a.left - a.width / 2, y: b.top + b.height / 2 - a.top - a.height / 2, scale: .4, rotate: 340, duration: .8, ease: 'power3.inOut' })
      .to(c, { opacity: 0, duration: .15 });
    gsap.fromTo(indiziBtn, { scale: 1 }, { scale: 1.15, duration: .2, delay: 1.05, yoyo: true, repeat: 1, ease: 'power2.out' });
  }
  risolvi('chiave');
}

onChange((id, nuovo) => {
  aggiornaIndizi();
  const msg = {
    lucchetto: 'Clic. Il lucchetto si apre. Una prova in tasca.',
    cifrario: 'Messaggio decifrato. Leggetelo bene: dice dove guardare.',
    chiave: 'Una chiave d\'ottone. Era sullo scaffale dei libri.',
    salta: 'Porta aperta. Gli enigmi restano lì, se vi va.',
    azzera: ''
  }[id];
  if (nuovo && msg) avviso(contati() === 3 && id !== 'salta' ? msg + ' Tre su tre: la porta è aperta.' : msg);
});

/* ---------------- suono ---------------- */
const suonoBtn = $('#suonoBtn');
suonoBtn.addEventListener('click', () => {
  sound.set(!sound.on); suonoBtn.setAttribute('aria-pressed', String(sound.on)); sound.toggle();
  suonoBtn.querySelector('span').textContent = sound.on ? 'Suono acceso' : 'Suono';
});

/* ================= PRIMI PIANI ================= */
const primo = $('#primo'), primoMedia = $('#primoMedia'), primoFoglio = $('#primoFoglio');
const cache = {};
let aperto = null, origine = null;

const img = (n, alt, cls = '') => `<img class="${cls}" src="assets/img/${n}-l.webp" srcset="assets/img/${n}-s.webp 800w, assets/img/${n}-l.webp 1600w" sizes="(max-width: 800px) 100vw, 60vw" alt="${esc(alt)}" decoding="async">`;
const quadro = (o, alt, extra = '') => `<img class="pm-sfondo" src="assets/img/${o.img}-s.webp" alt="" aria-hidden="true"><div class="pm-quadro" style="aspect-ratio:${o.ratio};--r:${o.ratio.split('/').map(Number).reduce((a, b) => a / b).toFixed(4)}">${img(o.img, alt, 'pm-img')}${extra}</div>`;
const livello = n => `<span class="liv" role="img" aria-label="Difficoltà ${n} su 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;

let giocatori = 4;
const R = {
  scrivania(o) {
    const media = quadro(o, 'Il fascicolo aperto sulla scrivania: foto in bianco e nero, lente, penna e un sigillo di ceralacca.',
      `<span class="pm-etichetta" style="left:58%;top:70%">Fascicolo n. 17</span>`);
    const foglio = `<p class="f-k">Fascicolo n. 17 · Allegato A</p>
      <h2 id="primoTitolo">Le stanze</h2>
      <p class="f-lead">Tre stanze, da 2 a 6 persone, sessanta minuti. Ognuna ha una storia, un enigma finale e un orologio che non aspetta nessuno.</p>
      <div class="schede" role="tablist" aria-label="Le tre stanze">${STANZE.map((s, i) => `<button type="button" role="tab" id="tab-${s.id}" aria-controls="pan-${s.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span>${s.etichetta}</span>${esc(s.nome)}</button>`).join('')}</div>
      ${STANZE.map((s, i) => `<section class="scheda" role="tabpanel" id="pan-${s.id}" aria-labelledby="tab-${s.id}" ${i ? 'hidden' : ''}>
        <h3>${esc(s.nome)}</h3><p class="scheda-sotto">${esc(s.sotto)}</p>
        ${s.storia.map(p => `<p>${conCifra(p)}</p>`).join('')}
        <dl class="scheda-dati"><div><dt>Difficoltà</dt><dd>${livello(s.difficolta)}</dd></div><div><dt>Giocatori</dt><dd>2–6</dd></div><div><dt>Tasso di uscita</dt><dd>${s.uscita}%</dd></div><div><dt>Età</dt><dd>${esc(s.eta)}</dd></div></dl>
      </section>`).join('')}
      <div class="prezzi">
        <p class="prezzi-k" id="prezziK">Quanti siete</p>
        <div class="prezzi-sel" role="group" aria-labelledby="prezziK">${Object.keys(PREZZO).map(n => `<button type="button" data-g="${n}" aria-pressed="${+n === giocatori}">${n}</button>`).join('')}</div>
        <p class="prezzi-tot" aria-live="polite"></p>
        <p class="f-nota">Prezzo a persona, uguale per le tre stanze. Si paga sul posto.</p>
      </div>
      <button type="button" class="tasto tasto-r f-cta" data-vai-porta>Prenota questa stanza</button>`;
    return { media, foglio, dopo(f) {
      const tabs = $$('[role="tab"]', f);
      const scegli = (t, focus) => { tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls'), f).hidden = !on; }); if (focus) t.focus(); sound.key();
        if (!RM) gsap.from('#' + t.getAttribute('aria-controls') + ' > *', { opacity: 0, y: 8, stagger: .04, duration: .3 }); };
      tabs.forEach((t, i) => { t.addEventListener('click', () => scegli(t)); t.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); scegli(tabs[(i + (e.key === 'ArrowRight' ? 1 : 2)) % 3], true); } }); });
      const tot = $('.prezzi-tot', f);
      const agg = () => { tot.innerHTML = `<b>${PREZZO[giocatori]} €</b> a persona · <b>${PREZZO[giocatori] * giocatori} €</b> in ${giocatori}`; $$('.prezzi-sel button', f).forEach(b => b.setAttribute('aria-pressed', +b.dataset.g === giocatori)); };
      $$('.prezzi-sel button', f).forEach(b => b.addEventListener('click', () => { giocatori = +b.dataset.g; sound.tick(giocatori); agg(); }));
      agg();
      $('[data-vai-porta]', f).addEventListener('click', () => {
        const t = tabs.find(x => x.getAttribute('aria-selected') === 'true');
        stanzaScelta = t.id.replace('tab-', '');
        passaA('porta');
      });
    } };
  },
  orologio() {
    const ap = statoApertura();
    const media = `<div class="pm-orologio">${orologioGrande()}<p class="pm-ora" aria-live="off"></p></div>`;
    const foglio = `<p class="f-k">Allegato B · Il tempo</p>
      <h2 id="primoTitolo">Sessanta minuti</h2>
      <p class="f-lead">Vi chiudiamo dentro, voi trovate il modo di uscire. Nessuna esperienza richiesta: solo sangue freddo e qualcuno che sappia leggere le istruzioni.</p>
      <p class="ap-stato ${ap.aperto ? 'si' : 'no'}"><span aria-hidden="true"></span>${esc(ap.testo)}</p>
      <h3>Come funziona</h3>
      <ol class="tappe">${TAPPE.map(t => `<li><span class="tappa-n" aria-hidden="true">${t.n}</span><div><b>${esc(t.t)}</b><p>${conCifra(t.d)}</p></div></li>`).join('')}</ol>
      <h3>Orari</h3>
      <table class="orari"><caption class="vh">Orari di apertura</caption>${ORARI_TESTO.map(([g, o]) => `<tr><th scope="row">${g}</th><td>${o}</td></tr>`).join('')}</table>
      <p class="f-nota">Telefono ${INFO.telefono} (${INFO.telefonoNota}).</p>
      <button type="button" class="tasto tasto-r f-cta" data-vai-porta>Scegli il turno</button>`;
    return { media, foglio, dopo(f, m) {
      const ora = $('.pm-ora', m);
      const agg = () => { const { h, m: mm } = oraRoma(); ora.textContent = `Ad Alessandria sono le ${pad(h)}:${pad(mm)}`; };
      agg(); setInterval(agg, 10000);
      $('[data-vai-porta]', f).addEventListener('click', () => passaA('porta'));
      if (!RM) gsap.to($('.pendolo', m), { rotate: 9, svgOrigin: '200 392', duration: 1, ease: 'sine.inOut', yoyo: true, repeat: -1, startAt: { rotate: -9 } });
    } };
  },
  mappa(o) {
    const pin = (x, y, t, cls = '') => `<span class="pm-pin ${cls}" style="left:${x}%;top:${y}%"><i></i>${t}</span>`;
    const media = quadro(o, 'Mappa disegnata a mano di Alessandria con il Tanaro e la Cittadella, cerchi a matita rossa e un filo rosso.',
      pin(29.4, 47.4, 'Stanza 17', 'qui') + pin(72, 42, 'Cittadella') + pin(54.6, 62.7, 'Stazione') + pin(50, 12, 'Tanaro', 'fiume'));
    const foglio = `<p class="f-k">Allegato E · Dove siamo</p>
      <h2 id="primoTitolo">${INFO.via}</h2>
      <p class="f-lead">${INFO.citta}. ${conCifra(DOVE.testo)}</p>
      <p>${esc(DOVE.accesso)}</p>
      <table class="orari"><caption class="vh">Orari</caption>${ORARI_TESTO.map(([g, o]) => `<tr><th scope="row">${g}</th><td>${o}</td></tr>`).join('')}</table>
      <p class="f-nota">Telefono ${INFO.telefono} (${INFO.telefonoNota}). Indirizzo inventato.</p>
      <h3>Compleanni e team building</h3>
      <p>${esc(GRUPPI.intro)}</p>
      <dl class="gruppi">${GRUPPI.voci.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
      <p class="f-nota">${esc(GRUPPI.cta)}</p>`;
    return { media, foglio };
  },
  lucchetto(o) {
    const media = quadro(o, 'Lucchetto d\'ottone a quattro cifre su una catena, davanti allo schedario.');
    const foglio = `<p class="f-k">Allegato C · Lo schedario</p>
      <h2 id="primoTitolo">Regole e domande</h2>
      <section class="prova" aria-labelledby="provaLk">
        <h3 id="provaLk">Il lucchetto <span class="prova-st" data-prova="lucchetto"></span></h3>
        <p>Quattro cifre cerchiate a penna sono sparse negli oggetti della stanza. Il numero romano accanto a ciascuna dice in che posizione va.</p>
        <div class="lk-box"></div>
      </section>
      <h3>Regole</h3>
      <p>${esc(REGOLE_INTRO)}</p>
      <ol class="regole">${REGOLE.map((r, i) => `<li><span class="regola-n" aria-hidden="true">${r.cifra ? `<span class="cerchio">${r.cifra}<sup>${r.romano}</sup></span>` : i + 1}</span><div><b>${esc(r.t)}</b> ${esc(r.d)}</div>${r.cifra ? `<span class="vh">Regola ${r.cifra}, cerchiata a penna, posizione ${r.romano}</span>` : ''}</li>`).join('')}</ol>
      <h3>Domande</h3>
      <div class="faq">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;
    return { media, foglio, dopo(f) { montaLucchetto($('.lk-box', f)); } };
  },
  porta(o) {
    const media = `<div class="pm-varco" style="--r:${(4 / 5).toFixed(4)}" aria-hidden="true"></div>` + quadro(o, 'La porta blindata con la ruota e la targhetta 17.',
      `<div class="pm-ruota" aria-hidden="true"></div><span class="pm-targa" aria-hidden="true"></span>`);
    const foglio = `<p class="f-k">Ultimo allegato · La porta</p>
      <h2 id="primoTitolo" class="porta-t"></h2>
      <p class="f-lead">Dietro c'è la prenotazione. Per aprirla servono tre prove: un lucchetto, un messaggio cifrato e un oggetto da trovare al buio.</p>
      <ul class="prove-lista"></ul>
      <section class="prova" aria-labelledby="provaCf">
        <h3 id="provaCf">Il messaggio <span class="prova-st" data-prova="cifrario"></span></h3>
        <p>Intercettato ieri sera. Girate la ruota interna finché le parole hanno senso. Il numero giusto è scritto sulla porta.</p>
        <div class="cf-box"></div>
      </section>
      <div class="porta-az">
        <button type="button" class="tasto tasto-r apri-porta"></button>
        <button type="button" class="tasto tasto-v salta-porta">Ho fretta, salta gli enigmi</button>
      </div>
      <p class="f-nota">${INFO.disclaimer} ${INFO.disclaimerLungo} <a href="${INFO.apex}" target="_blank" rel="noopener">Demo · Apex Media</a></p>`;
    return { media, foglio, dopo(f, m) {
      montaCifrario($('.cf-box', f));
      const ruota = $('.pm-ruota', m);
      ruota.style.backgroundImage = `url(assets/img/${o.img}-l.webp)`;
      $('.apri-porta', f).addEventListener('click', apriPorta);
      $('.salta-porta', f).addEventListener('click', () => { salta(); });
      aggiornaPorta();
    } };
  }
};

let stanzaScelta = null;
function aggiornaPorta() {
  const f = cache.porta?.foglio; if (!f) return;
  const ok = aperta(), n = contati();
  $('.porta-t', f).textContent = ok ? 'La porta è aperta' : 'La porta è chiusa';
  $('.prove-lista', f).innerHTML = PROVE.map(p => `<li class="${stato[p.id] ? 'fatto' : ''}"><span class="spunta" aria-hidden="true"></span><div><b>${p.t}</b><small>${stato[p.id] ? 'Risolta.' : esc(p.dove)}</small></div></li>`).join('');
  const b = $('.apri-porta', f);
  b.textContent = ok ? 'Gira la ruota ed entra' : `Mancano ${3 - n} prove su 3`;
  if (n === 2 && !ok) b.textContent = 'Manca una prova su 3';
  b.disabled = !ok;
  $('.salta-porta', f).hidden = ok;
  $$('.prova-st').forEach(s => { const on = stato[s.dataset.prova]; s.textContent = on ? 'Risolta' : ''; s.classList.toggle('on', on); });
}

function costruisci(id) {
  if (cache[id]) return cache[id];
  const o = OGGETTI.find(x => x.id === id);
  const r = R[id](o);
  const m = document.createElement('div'); m.className = 'pm pm-' + id; m.innerHTML = r.media;
  const f = document.createElement('div'); f.className = 'pf pf-' + id; f.innerHTML = `<div class="pf-in">${r.foglio}</div>`;
  cache[id] = { media: m, foglio: f };
  f.querySelector('#primoTitolo')?.setAttribute('tabindex', '-1');
  r.dopo?.(f, m);
  if (id === 'orologio') avviaOrologi(m);
  return cache[id];
}

function bloccaScena(on) {
  ['#scena', '.hud', '#binario', '#suggerimento'].forEach(s => { const e = $(s); if (on) e.setAttribute('inert', ''); else e.removeAttribute('inert'); });
}
function puntoOggetto(id) {
  const h = hs[id]; if (!h) return { x: V.w / 2, y: V.h / 2 };
  const r = h.el.getBoundingClientRect();
  return { x: Math.max(0, Math.min(V.w, r.left + r.width / 2)), y: Math.max(0, Math.min(V.h, r.top + r.height / 2)) };
}
const raggio = p => Math.hypot(Math.max(p.x, V.w - p.x), Math.max(p.y, V.h - p.y)) + 20;

function apri(id, el, { daPrimo = false } = {}) {
  if (aperto && !daPrimo) return;
  const c = costruisci(id);
  primoMedia.replaceChildren(c.media); primoFoglio.replaceChildren(c.foglio);
  primo.dataset.id = id; primo.hidden = false;
  aperto = id; dialogo = 'primo'; origine = el || hs[id]?.el;
  bloccaScena(true); nascondiSuggerimento(0); html.classList.add('dialogo');
  sound.key();
  c.foglio.scrollTop = 0;
  const p = puntoOggetto(id);
  if (RM) { gsap.fromTo(primo, { opacity: 0 }, { opacity: 1, duration: .25 }); }
  else {
    gsap.killTweensOf([primo, c.media, c.foglio]);
    const tl = gsap.timeline();
    tl.fromTo(primo, { clipPath: `circle(0px at ${p.x}px ${p.y}px)` }, { clipPath: `circle(${raggio(p)}px at ${p.x}px ${p.y}px)`, duration: daPrimo ? .8 : 1, ease: 'expo.inOut' }, 0)
      .fromTo(c.media.querySelector('.pm-quadro, .pm-orologio'), { scale: 1.35, transformOrigin: '50% 50%' }, { scale: 1, duration: 1.3, ease: 'expo.out' }, .1)
      .fromTo(c.foglio, { xPercent: COARSE ? 0 : 12, yPercent: COARSE ? 18 : 0, opacity: 0 }, { xPercent: 0, yPercent: 0, opacity: 1, duration: .8, ease: 'power3.out' }, .45)
      .fromTo($$('.pf-in > *', c.foglio).slice(0, 5), { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: .06, duration: .5, ease: 'power2.out' }, .6);
    gsap.to('#stanza', { scale: 1.12, transformOrigin: `${p.x}px ${p.y}px`, duration: 1, ease: 'expo.inOut' });
  }
  setTimeout(() => $('#primoTitolo', c.foglio)?.focus({ preventScroll: true }), RM ? 50 : 500);
}

function chiudi({ poi } = {}) {
  if (!aperto) return;
  const id = aperto, c = cache[id];
  const p = puntoOggetto(id);
  const fine = () => {
    primo.hidden = true; aperto = null; dialogo = null; gsap.set(primo, { clearProps: 'clipPath,opacity' });
    bloccaScena(false); html.classList.remove('dialogo');
    if (poi) poi(); else origine?.focus({ preventScroll: true });
  };
  gsap.to('#stanza', { scale: 1, duration: RM ? 0 : .9, ease: 'expo.inOut' });
  if (RM) { gsap.to(primo, { opacity: 0, duration: .2, onComplete: fine }); return; }
  gsap.timeline({ onComplete: fine })
    .to(c.foglio, { opacity: 0, xPercent: COARSE ? 0 : 8, yPercent: COARSE ? 10 : 0, duration: .3, ease: 'power2.in' }, 0)
    .to(primo, { clipPath: `circle(0px at ${p.x}px ${p.y}px)`, duration: .8, ease: 'expo.inOut' }, .1);
}

/* da un primo piano a un altro: si torna nella stanza e si corre all'oggetto */
function passaA(id) {
  chiudi({ poi: () => {
    const h = hs[id]; centra(h.o);
    setTimeout(() => apri(id, h.el), RM ? 0 : 650);
  } });
}
$('#primoX').addEventListener('click', () => chiudi());

/* ---------------- la porta si apre ---------------- */
const prenota = $('#prenota');
function apriPorta() {
  if (!aperta() || !cache.porta) return;
  const m = cache.porta.media, f = cache.porta.foglio;
  $('.apri-porta', f).disabled = true;
  sound.door();
  const entra = () => {
    primo.classList.remove('apre'); gsap.set('.primo-foglio', { clearProps: 'opacity' });
    preseleziona(stanzaScelta, giocatori);
    prenota.hidden = false; dialogo = 'prenota';
    primo.hidden = true; aperto = null; gsap.set(primo, { clearProps: 'clipPath,opacity' });
    gsap.set([m, $('.pm-quadro', m), $('.pm-ruota', m), $('.pm-varco', m), f], { clearProps: 'all' });
    gsap.set('#stanza', { scale: 1 });
    focusPrimo();
    if (!RM) gsap.to('#lampo', { opacity: 0, duration: 1.1, ease: 'power2.out', delay: .05 });
  };
  if (RM) { entra(); gsap.fromTo(prenota, { opacity: 0 }, { opacity: 1, duration: .3 }); return; }
  const q = $('.pm-quadro', m);
  primo.classList.add('apre'); $('#avviso').classList.remove('on');
  gsap.timeline({ onComplete: entra })
    .to('.primo-foglio', { opacity: 0, duration: .5, ease: 'power2.in' }, 0)
    .to($('.pm-ruota', m), { rotate: 540, duration: 1.3, ease: 'power2.inOut' }, 0)
    .to(m, { x: () => V.w / 2 - (q.getBoundingClientRect().left + q.offsetWidth / 2), y: () => V.h / 2 - (q.getBoundingClientRect().top + q.offsetHeight / 2),
      scale: () => Math.min(V.h * .82 / q.offsetHeight, V.w * .9 / q.offsetWidth), duration: .9, ease: 'power3.inOut' }, .2)
    .set(q, { transformPerspective: 1600, transformOrigin: '0% 50%' })
    .to($('.pm-varco', m), { opacity: 1, duration: .3 }, 1.15)
    .to(q, { rotateY: -104, duration: 1.4, ease: 'power2.inOut' }, 1.2)
    .to(m, { scale: '+=0.35', duration: 1.3, ease: 'power2.in' }, 1.5)
    .to('#lampo', { opacity: 1, duration: .55, ease: 'power2.in' }, 2.15);
}
initPrenota(prenota, { onClose: () => chiudiPrenota() });
function chiudiPrenota() {
  const fine = () => { prenota.hidden = true; dialogo = null; bloccaScena(false); html.classList.remove('dialogo'); centra(hs.porta.o, true); hs.porta.el.focus({ preventScroll: true }); };
  if (RM) { fine(); return; }
  gsap.to(prenota, { opacity: 0, duration: .5, ease: 'power2.in', onComplete: () => { fine(); gsap.set(prenota, { clearProps: 'opacity' }); } });
}
function apriPrenotaDiretta() {
  if (!aperta()) salta();
  const vai = () => { preseleziona(null, giocatori); prenota.hidden = false; dialogo = 'prenota'; bloccaScena(true); html.classList.add('dialogo'); focusPrimo(); if (!RM) gsap.fromTo(prenota, { opacity: 0 }, { opacity: 1, duration: .5 }); };
  if (dialogo === 'indice') chiudiIndice(vai); else vai();
}

/* ================= INDICE: tutto il contenuto, senza esperienza ================= */
const indice = $('#indice');
function costruisciIndice() {
  const ap = statoApertura();
  $('#ixFoglio').innerHTML = `
  <div class="ix-testa">
    <p class="f-k">Fascicolo n. 17 · indice</p>
    <button type="button" class="tasto tasto-v" id="ixChiudi">Torna nella stanza</button>
  </div>
  <h2 id="ixTitolo" tabindex="-1">Stanza 17, escape room</h2>
  <p class="f-lead">Stanza 17. Avete un'ora. Vi chiudiamo dentro, voi trovate il modo di uscire. Tre stanze, da 2 a 6 persone, nessuna esperienza richiesta. ${INFO.via}, ${INFO.citta}.</p>
  <div class="ix-az"><button type="button" class="tasto tasto-r" id="ixPrenota">Prenota un turno</button><a class="tasto tasto-v" href="tel:+390131000017">Chiama ${INFO.telefono}</a></div>
  <p class="f-nota">${INFO.telefonoNota[0].toUpperCase() + INFO.telefonoNota.slice(1)}. ${esc(ap.testo)}</p>
  <nav class="ix-nav" aria-label="Sezioni"><a href="#ix-stanze">Le stanze</a><a href="#ix-prezzi">Prezzi</a><a href="#ix-come">Come funziona</a><a href="#ix-orari">Orari e indirizzo</a><a href="#ix-regole">Regole</a><a href="#ix-gruppi">Gruppi</a><a href="#ix-faq">Domande</a></nav>
  <section id="ix-stanze"><h3>Le stanze</h3>${STANZE.map(s => `<article class="ix-stanza"><h4>${esc(s.nome)}</h4><p class="scheda-sotto">${esc(s.sotto)}</p><p>${s.storia.map(p => typeof p === 'string' ? esc(p) : esc(p.pre + p.cifra + p.post)).join(' ')}</p><p class="f-nota">Difficoltà ${s.difficolta} su 5 · 2–6 giocatori · tasso di uscita ${s.uscita}% · ${esc(s.eta)}</p></article>`).join('')}</section>
  <section id="ix-prezzi"><h3>Prezzi</h3><table class="listino"><caption class="vh">Prezzo a persona</caption><tr><th scope="row">Giocatori</th>${Object.keys(PREZZO).map(n => `<td>${n}</td>`).join('')}</tr><tr><th scope="row">A persona</th>${Object.values(PREZZO).map(p => `<td>${p} €</td>`).join('')}</tr></table><p class="f-nota">Si paga sul posto, in contanti o con carta. La prenotazione online non chiede pagamenti.</p></section>
  <section id="ix-come"><h3>Come funziona</h3><ol class="tappe">${TAPPE.map(t => `<li><span class="tappa-n" aria-hidden="true">${t.n}</span><div><b>${esc(t.t)}</b><p>${esc(typeof t.d === 'string' ? t.d : t.d.pre + t.d.cifra + t.d.post)}</p></div></li>`).join('')}</ol></section>
  <section id="ix-orari"><h3>Orari e indirizzo</h3><table class="orari">${ORARI_TESTO.map(([g, o]) => `<tr><th scope="row">${g}</th><td>${o}</td></tr>`).join('')}</table><p>${INFO.indirizzo}. ${esc(DOVE.testo.pre + DOVE.testo.cifra + DOVE.testo.post)} ${esc(DOVE.accesso)}</p></section>
  <section id="ix-regole"><h3>Regole</h3><ol class="regole">${REGOLE.map((r, i) => `<li><span class="regola-n" aria-hidden="true">${i + 1}</span><div><b>${esc(r.t)}</b> ${esc(r.d)}</div></li>`).join('')}</ol></section>
  <section id="ix-gruppi"><h3>Compleanni e team building</h3><p>${esc(GRUPPI.intro)}</p><dl class="gruppi">${GRUPPI.voci.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><p class="f-nota">${esc(GRUPPI.cta)}</p></section>
  <section id="ix-faq"><h3>Domande</h3><div class="faq">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>
  <footer class="ix-piede"><p>${INFO.disclaimer} ${INFO.disclaimerLungo}</p><a class="ix-apex" href="${INFO.apex}" target="_blank" rel="noopener">Demo · Apex Media</a></footer>`;
  $('#ixChiudi').addEventListener('click', () => chiudiIndice());
  $('#ixPrenota').addEventListener('click', apriPrenotaDiretta);
  $$('.ix-nav a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); $(a.getAttribute('href')).scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }));
}
let indiceDa = null;
function apriIndice(e) {
  e?.preventDefault();
  if (dialogo === 'indice') return;
  const da = () => { costruisciIndice(); indice.hidden = false; dialogo = 'indice'; bloccaScena(true); html.classList.add('dialogo');
    $$('[data-indice]').forEach(b => b.setAttribute('aria-expanded', 'true'));
    const b = $('.tasto-indice').getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    indiceDa = { x, y };
    if (!RM) gsap.fromTo(indice, { clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${raggio({ x, y })}px at ${x}px ${y}px)`, duration: .9, ease: 'expo.inOut' });
    setTimeout(() => $('#ixTitolo').focus({ preventScroll: true }), 60);
  };
  if (dialogo === 'primo') chiudi({ poi: da }); else if (dialogo === 'prenota') { prenota.hidden = true; dialogo = null; da(); } else da();
}
function chiudiIndice(poi) {
  const fine = () => { indice.hidden = true; dialogo = null; bloccaScena(false); html.classList.remove('dialogo'); gsap.set(indice, { clearProps: 'clipPath' });
    $$('[data-indice]').forEach(b => b.setAttribute('aria-expanded', 'false'));
    if (typeof poi === 'function') poi(); else $('.tasto-indice').focus(); };
  if (RM || !indiceDa) { fine(); return; }
  gsap.to(indice, { clipPath: `circle(0px at ${indiceDa.x}px ${indiceDa.y}px)`, duration: .7, ease: 'expo.inOut', onComplete: fine });
}
$$('[data-indice]').forEach(b => b.addEventListener('click', apriIndice));

/* trappola del focus nei dialoghi */
addEventListener('keydown', e => {
  if (e.key !== 'Tab' || !dialogo) return;
  const box = { primo, indice, prenota }[dialogo];
  const f = $$('a[href], button:not([disabled]), input:not([disabled]), summary, [tabindex="0"], select, textarea', box).filter(x => x.offsetParent !== null && !x.closest('[hidden]'));
  if (!f.length) return;
  const a = f[0], z = f[f.length - 1];
  if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
  else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
});

/* ================= LOADER e avvio ================= */
function avvio() {
  layout();
  costruisciOggetti();
  costruisciBinario();
  aggiornaIndizi();
  /* prima inquadratura: scrivania e orologio */
  cam.x = cam.tx = clampX(V.W * .23 - V.w * (COARSE ? .5 : .32));
  torcia.x = torcia.px = COARSE ? V.w * .5 : V.w * .42; torcia.y = torcia.py = V.h * .5;
  gsap.ticker.add(frame);
  addEventListener('resize', () => { layout(); });
  accendiWebGL();
  const loader = $('#loader');
  const primoIngresso = html.classList.contains('primo-ingresso');
  try { localStorage.setItem('stanza17:visto', '1'); } catch (e) {}
  if (RM) { loader.remove(); torcia.on = 1; mostraSuggerimento(); return; }
  if (!primoIngresso) {
    loader.remove();
    gsap.fromTo(torcia, { on: 0 }, { on: 1, duration: .8, ease: 'power2.out' });
    setTimeout(mostraSuggerimento, 700);
    return;
  }
  const tl = gsap.timeline({ onComplete: () => { loader.remove(); mostraSuggerimento(); } });
  tl.fromTo('.ld-t', { opacity: 0 }, { opacity: .8, duration: .25 }, 0)
    .to('.ld-leva', { y: 22, duration: .09, ease: 'power4.in', onComplete: () => sound.toggle() }, .45)
    .set(torcia, { on: .7 }, .58).set(torcia, { on: 0 }, .64).set(torcia, { on: 1 }, .72).set(torcia, { on: .3 }, .8).to(torcia, { on: 1, duration: .25 }, .84)
    .to(loader, { opacity: 0, duration: .5, ease: 'power2.out' }, .62);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvio); else avvio();
