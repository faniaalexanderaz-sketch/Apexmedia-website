// Forno Alba: la pagina va dall'alba (7:00) all'alba dopo. Lo scroll è un orologio, il colore è il cielo di quell'ora.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ORE, GIORNI } from './data.js';
import { aggiornaVivi } from './scene.js';
import { farinaSu, soffia } from './farina.js';
import { creaPreordine, trappola } from './preordine.js';
import { adessoRoma, cosaAdesso, giorniRitiro, minutiAllaScadenza, due } from './tempo.js';

gsap.registerPlugin(ScrollTrigger);

const ridotto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const sezioni = [...document.querySelectorAll('.ora')];

// --- orologio a tamburi
const cifre = $('#cifre');
cifre.innerHTML = [0, 1, ':', 2, 3].map((k) => k === ':' ? '<span class="due-punti">:</span>'
  : `<span class="tamburo"><span class="tamburo-in">${Array.from({ length: 10 }, (_, i) => `<span class="faccia" style="--i:${i}">${i}</span>`).join('')}</span></span>`).join('');
const tamburi = [...cifre.querySelectorAll('.tamburo-in')];
const giri = tamburi.map(() => ({ d: 0, rot: 0 }));
tamburi.forEach((t) => { t.style.transform = 'translateZ(-1.69em) rotateX(0deg)'; });
let oraMostrata = -1;
function mostraOra(h) {
  const tot = Math.round((h * 60) / 5) * 5;
  if (tot === oraMostrata) return;
  oraMostrata = tot;
  const s = due(Math.floor(tot / 60) % 24) + due(tot % 60);
  [...s].forEach((c, k) => {
    const d = +c, g = giri[k];
    let delta = (d - g.d + 10) % 10;
    if (delta > 5) delta -= 10;
    g.rot -= delta * 36; g.d = d;
    tamburi[k].style.transform = `translateZ(-1.69em) rotateX(${g.rot}deg)`;
  });
}

// --- la stessa inquadratura del laboratorio in tre ore diverse
const notte = $('.s-h03');
const ORE_NOTTE = [27, 28.5, 31];
let tempoOra = -1;
function tempoDiNotte() {
  const r = notte.getBoundingClientRect();
  const corsa = Math.max(1, r.height - innerHeight);
  const i = Math.max(0, Math.min(2, Math.floor((-r.top / corsa) * 3)));
  if (i !== tempoOra) { tempoOra = i; notte.querySelectorAll('[data-tempo]').forEach((x) => x.classList.toggle('on', +x.dataset.tempo === i)); }
  return ORE_NOTTE[i];
}

// --- mappa scroll ↔ ora
let altezza = 0, ancore = [], scenaCorrente = -1, oraCorrente = 7, inCoda = false;
function misura() {
  altezza = document.documentElement.scrollHeight;
  const max = document.documentElement.scrollHeight - innerHeight;
  const testa = $('.testa').offsetHeight;
  ancore = sezioni.map((s, i) => ({ y: i ? Math.min(s.getBoundingClientRect().top + scrollY - testa, max) : 0, h: ORE[i].h }));
}
function aggiorna() {
  inCoda = false;
  if (document.documentElement.scrollHeight !== altezza) misura();
  const y = scrollY + 1;
  let i = ancore.length - 1;
  while (i > 0 && ancore[i].y > y) i--;
  if (i >= 5) tempoDiNotte();
  const a = ancore[i], b = ancore[i + 1];
  // l'ora resta ferma per il primo pezzo della sezione, poi corre verso la prossima
  const f = b ? Math.max(0, Math.min(1, ((y - a.y) / Math.max(1, b.y - a.y) - 0.55) / 0.45)) : 0;
  oraCorrente = b ? a.h + f * (b.h - a.h) : a.h;
  if (ORE[i].id === 'h03') oraCorrente = tempoDiNotte();
  mostraOra(oraCorrente);
  if (i !== scenaCorrente) {
    scenaCorrente = i;
    document.body.dataset.cielo = ORE[i].id;
    document.querySelectorAll('.q-ore button').forEach((x, k) => x.setAttribute('aria-current', k === i ? 'true' : 'false'));
  }
}
addEventListener('scroll', () => { if (!inCoda) { inCoda = true; requestAnimationFrame(aggiorna); } }, { passive: true });
function vaiAScena(i, subito = false) {
  misura();
  scrollTo({ top: ancore[i].y, behavior: subito || ridotto ? 'instant' : 'smooth' });
}

// --- quello che dipende dall'ora vera
let oraVera = adessoRoma();
function aggiornaScadenza() {
  oraVera = adessoRoma();
  $('#adesso').innerHTML = `Sono le ${oraVera.hh}:${due(oraVera.mm)}. <strong>${cosaAdesso(oraVera)}</strong>`;
  const primo = giorniRitiro(oraVera)[0];
  const nomeG = `${GIORNI[primo.getUTCDay()].toLowerCase()} ${primo.getUTCDate()}`;
  const min = minutiAllaScadenza(oraVera);
  $('#primoRitiro').textContent = `Primo ritiro ${nomeG}, paghi in bottega`;
  $('#ctaNota').textContent = `ritiro da ${nomeG}`;
  $('#conto').innerHTML = min > 0
    ? `Mancano <strong>${min >= 60 ? `${Math.floor(min / 60)} h ` : ''}${min % 60} min</strong>. Il primo ritiro libero è <strong>${nomeG}</strong>.`
    : `Per oggi sono chiusi. Il primo ritiro libero è <strong>${nomeG}</strong>.`;
  aggiornaVivi();
}

// --- menu
const quadrante = $('#quadrante');
const qOre = $('#qOre');
let qUltimoFocus = null;
function apriQuadrante() {
  qUltimoFocus = document.activeElement;
  quadrante.hidden = false;
  $('#qAdesso').textContent = `Sono le ${oraVera.hh}:${due(oraVera.mm)}. ${cosaAdesso(oraVera)}`;
  document.documentElement.classList.add('bloccato');
  requestAnimationFrame(() => quadrante.classList.add('on'));
  $('#orologio').setAttribute('aria-expanded', 'true');
  (qOre.querySelector('[aria-current="true"]') || qOre.querySelector('button')).focus({ preventScroll: true });
}
function chiudiQuadrante(dopo) {
  quadrante.classList.remove('on');
  document.documentElement.classList.remove('bloccato');
  $('#orologio').setAttribute('aria-expanded', 'false');
  setTimeout(() => { quadrante.hidden = true; }, ridotto ? 0 : 280);
  if (dopo) dopo(); else qUltimoFocus?.focus?.({ preventScroll: true });
}
$('#orologio').addEventListener('click', apriQuadrante);
$('#qChiudi').addEventListener('click', () => chiudiQuadrante());
quadrante.addEventListener('keydown', (e) => { if (e.key === 'Escape') chiudiQuadrante(); if (e.key === 'Tab') trappola(e, quadrante); });
quadrante.addEventListener('click', (e) => {
  const b = e.target.closest('[data-scena]');
  if (!b) return;
  const i = +b.dataset.scena;
  chiudiQuadrante(() => {
    vaiAScena(i);
    const t = sezioni[i].querySelector('.titolo');
    t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true });
  });
});

// --- preordine
const preordine = creaPreordine({ root: $('#preordina'), box: $('#poIn'), ridotto });
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-preordina]')) {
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

// --- la focaccia: scegliendo mezzo metro si taglia davvero
const metro = $('#metro');
const misure = [...document.querySelectorAll('[data-misura]')];
function taglia(id) {
  metro.dataset.taglio = id;
  misure.forEach((b) => { const on = b.dataset.misura === id; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
  const ok = $('#focacciaOk');
  ok.dataset.aggiungi = id;
  ok.textContent = id === 'focaccia' ? 'Metti da parte un metro' : 'Metti da parte mezzo metro';
}
misure.forEach((b, i) => {
  b.addEventListener('click', () => taglia(b.dataset.misura));
  b.addEventListener('keydown', (e) => {
    if (!/^Arrow/.test(e.key)) return;
    e.preventDefault();
    const n = misure[(i + 1) % misure.length]; taglia(n.dataset.misura); n.focus();
  });
});
taglia('focaccia');

// --- il tasto fisso compare solo quando sullo schermo non c'è già un tasto pieno
const visti = new Set();
const oss = new IntersectionObserver((es) => {
  es.forEach((e) => (e.isIntersecting ? visti.add(e.target) : visti.delete(e.target)));
  $('#ctaFissa').classList.toggle('su', !visti.size);
}, { rootMargin: '-60px 0px 0px 0px' });
document.querySelectorAll('main .btn-pieno, .piede').forEach((b) => oss.observe(b));

// --- movimento: solo transform e opacity, e la pagina si legge anche se non parte
function movimento() {
  if (ridotto) return;
  gsap.to('.ap-pane', { yPercent: -9, rotation: 2.5, ease: 'none', scrollTrigger: { trigger: '.s-h07', start: 'top top', end: 'bottom top', scrub: 0.6 } });
  gsap.fromTo('.pn-filone img', { xPercent: -7 }, { xPercent: 3, ease: 'none', scrollTrigger: { trigger: '.pn-filone', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
}
aggiornaScadenza();
setInterval(aggiornaScadenza, 30000);
document.documentElement.classList.add('vivo');
(async () => {
  await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1500))]);
  movimento();
  ScrollTrigger.refresh();
  misura();
  // ?ora=11:00 apre la pagina a quell'ora (serve per le prove)
  const q = /^(\d{1,2})(?::(\d\d))?$/.exec(new URLSearchParams(location.search).get('ora') || '');
  if (q) {
    let h = +q[1] + (+q[2] || 0) / 60; if (h < 7) h += 24;
    let i = 0; ORE.forEach((o, k) => { if (o.h <= h + 0.01) i = k; });
    vaiAScena(i, true);
  }
  aggiorna();
  if (!ridotto && !q) farinaSu($('[data-farina]'), { scura: true });
})();

let rt, larghezza = innerWidth;
addEventListener('resize', () => {
  clearTimeout(rt);
  rt = setTimeout(() => { if (innerWidth !== larghezza) { larghezza = innerWidth; soffia(); } misura(); aggiorna(); }, 200);
});
addEventListener('load', () => { ScrollTrigger.refresh(); misura(); aggiorna(); });
