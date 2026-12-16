// Forno Alba: la pagina è una giornata del forno. Lo scroll è un orologio.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ORE, FINE_GIORNATA, GIORNI } from './data.js';
import { montaScene, aggiornaStato } from './scene.js';
import { creaCielo } from './cielo.js';
import { farinaSu, soffia } from './farina.js';
import { creaPreordine, trappola } from './preordine.js';
import { adessoRoma, cosaInForno, oraTesto, giorniRitiro, minutiAllaScadenza, due } from './tempo.js';

gsap.registerPlugin(ScrollTrigger);

const ridotto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const piccolo = matchMedia('(max-width: 760px)').matches || (navigator.hardwareConcurrency || 8) <= 4;
const $ = (s, r = document) => r.querySelector(s);

// --- scene
const giornata = $('#giornata');
montaScene(giornata);
const sezioni = [...giornata.querySelectorAll('.ora')];

// --- cielo
const cielo = creaCielo({ canvas: $('#cieloCv'), fallback: $('#cieloFb'), foto: ORE.map((o) => o.foto), piccolo, ridotto });

// --- orologio a tamburi
const cifre = $('#cifre');
cifre.innerHTML = [0, 1, ':', 2, 3].map((k) => k === ':' ? '<span class="due-punti">:</span>'
  : `<span class="tamburo"><span class="tamburo-in">${Array.from({ length: 10 }, (_, i) => `<span class="faccia" style="--i:${i}">${i}</span>`).join('')}</span></span>`).join('');
const tamburi = [...cifre.querySelectorAll('.tamburo-in')];
const giri = tamburi.map(() => ({ d: 0, rot: 0 }));
tamburi.forEach((t) => { t.style.transform = 'translateZ(-1.69em) rotateX(0deg)'; });
const orologioTesto = document.createElement('span');
orologioTesto.className = 'sr';
$('#orologio').appendChild(orologioTesto);
let oraMostrata = -1;
function mostraOra(h) {
  const tot = Math.round((h * 60) / 5) * 5;
  if (tot === oraMostrata) return;
  oraMostrata = tot;
  const hh = Math.floor(tot / 60) % 24, mm = tot % 60;
  const s = due(hh) + due(mm);
  [...s].forEach((c, k) => {
    const d = +c, g = giri[k];
    let delta = (d - g.d + 10) % 10;
    if (delta > 5) delta -= 10;
    g.rot -= delta * 36; g.d = d;
    tamburi[k].style.transform = `translateZ(-1.69em) rotateX(${g.rot}deg)`;
  });
  orologioTesto.textContent = `Ora della scena: ${hh}:${due(mm)}`;
}

// --- mappa scroll ↔ ora
let ancore = []; // { y, h }
function misura() {
  const max = document.documentElement.scrollHeight - innerHeight;
  ancore = sezioni.map((s, i) => ({ y: Math.min(s.offsetTop, max - 1), h: ORE[i].h }));
  ancore.push({ y: max, h: FINE_GIORNATA });
}
function oraDaY(y) {
  for (let i = 0; i < ancore.length - 1; i++) {
    const a = ancore[i], b = ancore[i + 1];
    if (y < b.y || i === ancore.length - 2) {
      const f = Math.max(0, Math.min(1, (y - a.y) / Math.max(1, b.y - a.y)));
      return { h: a.h + f * (b.h - a.h), i, f };
    }
  }
  return { h: ORE[0].h, i: 0, f: 0 };
}
function yDaOra(h) {
  if (h <= ancore[0].h) return 0;
  for (let i = 0; i < ancore.length - 1; i++) {
    const a = ancore[i], b = ancore[i + 1];
    if (h <= b.h) return a.y + ((h - a.h) / (b.h - a.h)) * (b.y - a.y);
  }
  return ancore[ancore.length - 1].y;
}
const liscio = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

let scenaCorrente = -1, oraCorrente = 3;
function aggiorna(y) {
  const { h, i, f } = oraDaY(y);
  oraCorrente = h;
  const ultima = i >= ORE.length - 1;
  const mix = ultima ? 0 : liscio(0.5, 0.94, f);
  cielo.set(Math.min(i, ORE.length - 1), mix);
  mostraOra(h);
  const vis = i + mix;
  const notte = vis < 1.5 || vis > 4.5;
  document.body.classList.toggle('is-notte', notte);
  const sc = Math.round(vis);
  if (sc !== scenaCorrente) {
    scenaCorrente = sc;
    document.querySelectorAll('.q-ore button').forEach((b, k) => b.setAttribute('aria-current', k === sc ? 'true' : 'false'));
  }
  aggiornaAdesso();
}

// --- "adesso in forno"
const adessoEl = $('#adesso');
let oraVera = adessoRoma();
function aggiornaAdesso() {
  const n = oraVera;
  const lontano = Math.abs(oraCorrente - n.h) > 0.75 && n.h >= 3 && n.h < FINE_GIORNATA;
  const html = `<span class="pallino"></span><span>Sono le ${n.hh}:${due(n.mm)} · adesso in forno: <strong>${cosaInForno(n.h)}</strong></span>${lontano ? '<button type="button" data-adesso>Torna ad adesso</button>' : ''}`;
  if (adessoEl.dataset.html !== html) { adessoEl.innerHTML = html; adessoEl.dataset.html = html; }
}
adessoEl.addEventListener('click', (e) => { if (e.target.closest('[data-adesso]')) vaiAOra(oraVera.h); });

function aggiornaScadenza() {
  oraVera = adessoRoma();
  const primo = giorniRitiro(oraVera)[0];
  const nomeG = `${GIORNI[primo.getUTCDay()].toLowerCase()} ${primo.getUTCDate()}`;
  const min = minutiAllaScadenza(oraVera);
  const conto = $('#conto');
  if (conto) {
    conto.innerHTML = min > 0 && min <= 20 * 60
      ? `Mancano <strong>${min >= 60 ? `${Math.floor(min / 60)} h ` : ''}${min % 60} min</strong> alla chiusura degli ordini. Il primo ritiro è <strong>${nomeG}</strong>.`
      : `Gli ordini di oggi sono chiusi alle 20. Il primo ritiro libero è <strong>${nomeG}</strong>.`;
  }
  $('#ctaNota').textContent = `ritiro da ${GIORNI[primo.getUTCDay()].slice(0, 3).toLowerCase()} ${primo.getUTCDate()}`;
  aggiornaStato();
  aggiornaAdesso();
}

// --- scroll morbido
const lenis = ridotto ? null : new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
if (lenis) {
  lenis.on('scroll', (e) => { ScrollTrigger.update(); aggiorna(e.scroll); });
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
} else {
  addEventListener('scroll', () => aggiorna(scrollY), { passive: true });
}
function vaiA(y, immediato = false) {
  if (lenis) {
    const dist = Math.abs(y - lenis.scroll);
    lenis.scrollTo(y, { immediate: immediato, duration: Math.min(2.6, 0.8 + dist / 3000), easing: (t) => 1 - Math.pow(1 - t, 3) });
  } else {
    scrollTo({ top: y, behavior: immediato || ridotto ? 'auto' : 'smooth' });
  }
}
const vaiAOra = (h, imm) => vaiA(yDaOra(h), imm);
const vaiAScena = (i) => vaiA(Math.max(0, ancore[i].y + (i ? 2 : 0)));

// --- quadrante
const quadrante = $('#quadrante');
const qSvg = $('#qSvg');
const qOre = $('#qOre');
(function disegnaQuadrante() {
  const C = 200, R = 168;
  const pol = (h, r) => { const a = (h / 24) * Math.PI * 2; return [C + Math.sin(a) * r, C - Math.cos(a) * r]; };
  const arco = (h1, h2, r) => { const [x1, y1] = pol(h1, r), [x2, y2] = pol(h2, r); return `M${x1} ${y1}A${r} ${r} 0 ${(h2 - h1) / 24 > 0.5 ? 1 : 0} 1 ${x2} ${y2}`; };
  let s = `<circle cx="200" cy="200" r="${R + 14}" class="q-bordo"/>`;
  s += `<path d="${arco(3, FINE_GIORNATA, R - 2)}" class="q-arco"/>`;
  for (let h = 0; h < 24; h += 0.5) {
    const lungo = h % 3 === 0, [x1, y1] = pol(h, R + 8), [x2, y2] = pol(h, R + (lungo ? -6 : 2));
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${lungo ? 'q-tacca-l' : 'q-tacca'}"/>`;
  }
  for (let h = 0; h < 24; h += 3) { const [x, y] = pol(h, R - 24); s += `<text x="${x}" y="${y}" class="q-num">${h}</text>`; }
  s += `<g id="qLancetta" class="q-lancetta"><line x1="200" y1="214" x2="200" y2="${200 - R + 30}"/><circle cx="200" cy="200" r="6"/></g>`;
  qSvg.innerHTML = s;
  qOre.innerHTML = ORE.map((o, i) => {
    const a = (o.h / 24) * Math.PI * 2;
    const x = 50 + Math.sin(a) * 50, y = 50 - Math.cos(a) * 50;
    return `<li style="--x:${x}%;--y:${y}%"><button type="button" data-scena="${i}"><span class="q-h">${oraTesto(o.h)}</span><span class="q-e">${o.etichetta}</span></button></li>`;
  }).join('');
})();
const lancetta = $('#qLancetta');
const angolo = (h) => (h / 24) * 360;
let qUltimoFocus = null;
function apriQuadrante() {
  qUltimoFocus = document.activeElement;
  quadrante.hidden = false;
  const dentro = oraVera.h >= 3 && oraVera.h < FINE_GIORNATA;
  $('#qAdesso').innerHTML = `Sono le <strong>${oraVera.hh}:${due(oraVera.mm)}</strong><br>${cosaInForno(oraVera.h)}${dentro ? '<br><button type="button" class="q-ora-vera" data-ora-vera>Vai ad adesso</button>' : ''}`;
  gsap.set(lancetta, { rotation: angolo(oraCorrente), svgOrigin: '200 200' });
  requestAnimationFrame(() => quadrante.classList.add('on'));
  lenis?.stop();
  $('#orologio').setAttribute('aria-expanded', 'true');
  setTimeout(() => (qOre.querySelector('[aria-current="true"]') || qOre.querySelector('button')).focus(), 50);
}
function chiudiQuadrante(dopo) {
  quadrante.classList.remove('on');
  $('#orologio').setAttribute('aria-expanded', 'false');
  setTimeout(() => { quadrante.hidden = true; lenis?.start(); dopo?.(); }, ridotto ? 0 : 380);
  if (!dopo) qUltimoFocus?.focus?.();
}
$('#orologio').addEventListener('click', apriQuadrante);
$('#qChiudi').addEventListener('click', () => chiudiQuadrante());
quadrante.addEventListener('keydown', (e) => { if (e.key === 'Escape') chiudiQuadrante(); if (e.key === 'Tab') trappola(e, quadrante); });
quadrante.addEventListener('click', (e) => {
  if (e.target === quadrante) return chiudiQuadrante();
  if (e.target.closest('[data-ora-vera]')) return chiudiQuadrante(() => vaiAOra(oraVera.h));
  const b = e.target.closest('[data-scena]');
  if (!b) return;
  const i = +b.dataset.scena;
  let a = angolo(ORE[i].h);
  const da = gsap.getProperty(lancetta, 'rotation');
  gsap.to(lancetta, { rotation: a, duration: ridotto ? 0 : 0.6, ease: 'power3.inOut', svgOrigin: '200 200',
    onComplete: () => chiudiQuadrante(() => { vaiAScena(i); sezioni[i].querySelector('.titolo')?.setAttribute('tabindex', '-1'); sezioni[i].querySelector('.titolo')?.focus({ preventScroll: true }); }) });
  void da;
});

// --- preordine
const preordine = creaPreordine({
  root: $('#preordina'), box: $('#poIn'), ridotto,
  onApri: () => { lenis?.stop(); cielo.pausa(); },
  onChiudi: () => { lenis?.start(); cielo.riprendi(); },
});
document.addEventListener('click', (e) => {
  const p = e.target.closest('[data-preordina]');
  if (p) {
    e.preventDefault();
    if (!quadrante.hidden) return chiudiQuadrante(() => preordine.apri());
    return preordine.apri();
  }
  const a = e.target.closest('[data-aggiungi]');
  if (a) return preordine.apri({ aggiungi: a.dataset.aggiungi });
  const s = e.target.closest('[data-sabato]');
  if (s) return preordine.apri({ sabato: s.dataset.sabato });
  const v = e.target.closest('[data-vai]');
  if (v) { e.preventDefault(); vaiAScena(+v.dataset.vai); }
});

// --- entrate: righe dei titoli e farina che si posa
function entrate() {
  sezioni.forEach((sez) => {
    const t = sez.querySelector('.titolo');
    const righe = t.querySelectorAll('.riga-in');
    const resto = sez.querySelectorAll('.ora-tag, .lead, .azioni, .fatti, .pani > *, .passi > li, .bottega, .focaccia, .sabato, .chiusura, .faq, .foto-pala');
    if (ridotto) return;
    gsap.set(righe, { yPercent: 108 });
    gsap.set(resto, { autoAlpha: 0, y: 26 });
    ScrollTrigger.create({
      trigger: t, start: 'top 82%', once: true,
      onEnter: () => {
        gsap.to(righe, { yPercent: 0, duration: 1.05, ease: 'expo.out', stagger: 0.09,
          onComplete: () => farinaSu(t, { scura: sez.classList.contains('notte') }) });
      },
    });
    ScrollTrigger.batch(resto, { start: 'top 90%', once: true, onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.07 }) });
  });
}

// --- avvio: la pagina parte dall'ora vera di Alessandria
async function avvia() {
  await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1500))]);
  misura();
  const q = new URLSearchParams(location.search).get('ora');
  let h = q !== null ? parseFloat(q.replace(':', '.').replace(/\.(\d\d)$/, (_, m) => '.' + (m / 60).toFixed(3).slice(2))) : oraVera.h;
  if (!(h >= 3 && h < FINE_GIORNATA)) h = 3;
  const y = h <= 3.05 ? 0 : yDaOra(h);
  const { i } = oraDaY(y);
  cielo.avvia(i);
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
  aggiorna(y);
  entrate();
  ScrollTrigger.refresh();
  document.body.classList.add('pronto');
  {
    adessoEl.classList.add('appena');
    setTimeout(() => adessoEl.classList.remove('appena'), 7000);
  }
}
aggiornaScadenza();
setInterval(aggiornaScadenza, 30000);
avvia();

let rt;
addEventListener('resize', () => {
  clearTimeout(rt);
  rt = setTimeout(() => { soffia(); misura(); ScrollTrigger.refresh(); aggiorna(lenis ? lenis.scroll : scrollY); }, 200);
});
document.addEventListener('visibilitychange', () => (document.hidden ? cielo.pausa() : !preordine.aperto && cielo.riprendi()));
