/* Le tre prove della porta: lucchetto, messaggio cifrato, oggetto nascosto. Stato in localStorage. */
import { gsap } from 'gsap';
import { CODICE, CHIAVE_CIFRARIO, CIFRATO } from './data.js';
import { sound } from './sound.js';

const K = 'stanza17:indizi';
const leggi = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } };
const scrivi = () => { try { localStorage.setItem(K, JSON.stringify(stato)); } catch (e) {} };

export const stato = Object.assign({ lucchetto: false, cifrario: false, chiave: false, salta: false }, leggi());
export const IDS = ['lucchetto', 'cifrario', 'chiave'];
export const contati = () => IDS.filter(p => stato[p]).length;
export const aperta = () => stato.salta || contati() === 3;

const ascolta = [];
export const onChange = cb => ascolta.push(cb);
const avvisa = (id, nuovo) => ascolta.forEach(cb => cb(id, nuovo));

export function risolvi(id) {
  if (stato[id]) return;
  stato[id] = true; scrivi(); sound.found(); avvisa(id, true);
}
export function salta() { stato.salta = true; scrivi(); avvisa('salta', true); }
export function azzera() {
  Object.assign(stato, { lucchetto: false, cifrario: false, chiave: false, salta: false }); scrivi();
  cifre = [0, 0, 0, 0]; shift = 0; avvisa('azzera', false);
}

const RM = () => document.documentElement.classList.contains('rm');
const freccia = su => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${su ? 'M4 13l6-6 6 6' : 'M4 7l6 6 6-6'}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg>`;

/* ---------- Prova 1: il lucchetto ---------- */
let cifre = stato.lucchetto ? CODICE.split('').map(Number) : [0, 0, 0, 0];

export function montaLucchetto(box) {
  box.innerHTML = `<div class="lk" role="group" aria-label="Lucchetto a quattro cifre">
    <div class="lk-arco" aria-hidden="true"></div>
    <div class="lk-corpo">
      ${cifre.map((_, i) => `<div class="rot">
        <button type="button" class="rot-b" data-i="${i}" data-d="1" aria-label="Rotella ${i + 1}: cifra successiva">${freccia(true)}</button>
        <div class="rot-f" tabindex="0" role="spinbutton" aria-valuemin="0" aria-valuemax="9" aria-label="Rotella ${i + 1}, posizione ${['I', 'II', 'III', 'IV'][i]}" data-i="${i}"><div class="rot-n"></div></div>
        <button type="button" class="rot-b" data-i="${i}" data-d="-1" aria-label="Rotella ${i + 1}: cifra precedente">${freccia(false)}</button>
        <span class="rot-r" aria-hidden="true">${['I', 'II', 'III', 'IV'][i]}</span>
      </div>`).join('')}
    </div>
  </div>
  <p class="lk-stato" aria-live="polite"></p>`;
  const lk = box.querySelector('.lk'), finestre = [...box.querySelectorAll('.rot-f')], st = box.querySelector('.lk-stato');
  const disegna = (i, d = 0) => {
    const f = finestre[i], n = f.querySelector('.rot-n'), v = cifre[i];
    n.innerHTML = [-2, -1, 0, 1, 2].map(k => `<span${k === 0 ? ' class="on"' : ''}>${(v - k + 20) % 10}</span>`).join('');
    f.setAttribute('aria-valuenow', v); f.setAttribute('aria-valuetext', String(v));
    if (d && !RM()) gsap.fromTo(n, { yPercent: d > 0 ? -20 : 20 }, { yPercent: 0, duration: .28, ease: 'back.out(2)' });
  };
  const aggiornaStato = () => {
    lk.classList.toggle('aperto', stato.lucchetto);
    st.textContent = stato.lucchetto ? 'Clic. Il lucchetto è aperto: una prova su tre.' : 'Trascinate le rotelle, usate le frecce o la rotellina.';
  };
  const cambia = (i, d) => {
    if (stato.lucchetto) return;
    cifre[i] = (cifre[i] + d + 10) % 10; disegna(i, d); sound.tick(cifre[i]);
    if (cifre.join('') === CODICE) {
      risolvi('lucchetto');
      if (!RM()) gsap.timeline().to(lk.querySelector('.lk-arco'), { y: -26, duration: .18, ease: 'power4.in' }).to(lk, { rotate: -3, duration: .08, yoyo: true, repeat: 3 }, '<');
      sound.snap(); aggiornaStato();
    }
  };
  cifre.forEach((_, i) => disegna(i));
  aggiornaStato();
  box.addEventListener('click', e => { const b = e.target.closest('.rot-b'); if (b) cambia(+b.dataset.i, +b.dataset.d); });
  finestre.forEach((f, i) => {
    f.addEventListener('keydown', e => {
      if (e.key === 'ArrowUp') { e.preventDefault(); cambia(i, 1); }
      if (e.key === 'ArrowDown') { e.preventDefault(); cambia(i, -1); }
      if (/^[0-9]$/.test(e.key) && !stato.lucchetto) { const t = +e.key; cambia(i, t - cifre[i]); }
    });
    f.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); cambia(i, e.deltaY < 0 ? 1 : -1); }, { passive: false });
    let y0 = null, acc = 0;
    f.addEventListener('pointerdown', e => { y0 = e.clientY; acc = 0; f.setPointerCapture(e.pointerId); f.classList.add('presa'); });
    f.addEventListener('pointermove', e => {
      if (y0 === null) return; acc += e.clientY - y0; y0 = e.clientY;
      while (Math.abs(acc) > 22) { cambia(i, acc > 0 ? 1 : -1); acc -= Math.sign(acc) * 22; }
    });
    const fine = () => { y0 = null; f.classList.remove('presa'); };
    f.addEventListener('pointerup', fine); f.addEventListener('pointercancel', fine);
  });
  onChange(() => { cifre.forEach((_, i) => disegna(i)); aggiornaStato(); });
}

/* ---------- Prova 2: la ruota del cifrario ---------- */
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', STEP = 360 / 26;
let shift = stato.cifrario ? CHIAVE_CIFRARIO : 0;
export const decifra = s => CIFRATO.replace(/[A-Z]/g, c => A[(A.indexOf(c) - s + 26) % 26]);

export function montaCifrario(box) {
  const lettere = (r, fill, size) => A.split('').map((c, i) => {
    const a = (i * STEP - 90) * Math.PI / 180, x = (150 + r * Math.cos(a)).toFixed(1), y = (150 + r * Math.sin(a)).toFixed(1);
    return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" fill="${fill}" font-size="${size}" font-family="Special Elite, monospace" transform="rotate(${(i * STEP).toFixed(2)} ${x} ${y})">${c}</text>`;
  }).join('');
  box.innerHTML = `<div class="cf">
    <svg class="cf-ruota" viewBox="0 0 300 300" tabindex="0" role="slider" aria-label="Ruota del cifrario: girate la ruota interna" aria-valuemin="0" aria-valuemax="25">
      <circle cx="150" cy="150" r="148" fill="#E9DCBC"/><circle cx="150" cy="150" r="146" fill="none" stroke="#2a1d12" stroke-width="2"/>
      <circle cx="150" cy="150" r="111" fill="none" stroke="#2a1d12" stroke-width="1" opacity=".5"/>
      ${lettere(129, '#22170e', 17)}
      <g class="cf-int"><circle cx="150" cy="150" r="109" fill="#2a2017"/><circle cx="150" cy="150" r="105" fill="none" stroke="#B08A4A" stroke-width="1.2" opacity=".7"/>${lettere(91, '#E3C27A', 16)}<circle cx="150" cy="150" r="66" fill="#17110b" stroke="#B08A4A" stroke-width="1.2"/><path d="M150 86 v-10" stroke="#C0392B" stroke-width="4"/></g>
      <text x="150" y="146" text-anchor="middle" fill="#E9DCBC" font-family="Special Elite, monospace" font-size="15" class="cf-val">0</text>
      <text x="150" y="166" text-anchor="middle" fill="#B9A887" font-family="Courier Prime, monospace" font-size="10.5">esterno = in chiaro</text>
      <path d="M150 1 l-8 13 h16z" fill="#C0392B"/>
    </svg>
    <div class="cf-com">
      <button type="button" class="tasto tasto-q" data-d="-1" aria-label="Gira la ruota di una lettera indietro">${freccia(false)}</button>
      <span class="cf-sp">Spostamento <b>0</b></span>
      <button type="button" class="tasto tasto-q" data-d="1" aria-label="Gira la ruota di una lettera avanti">${freccia(true)}</button>
    </div>
    <p class="cf-testo" aria-live="polite"></p>
  </div>`;
  const ruota = box.querySelector('.cf-ruota'), int = box.querySelector('.cf-int'), testo = box.querySelector('.cf-testo'), sp = box.querySelector('.cf-sp b'), val = box.querySelector('.cf-val');
  const gira = (s, anim = true) => {
    shift = ((s % 26) + 26) % 26;
    const ang = -shift * STEP;
    if (anim && !RM()) gsap.to(int, { rotation: ang, svgOrigin: '150 150', duration: .25, ease: 'power2.out' });
    else gsap.set(int, { rotation: ang, svgOrigin: '150 150' });
    ruota.setAttribute('aria-valuenow', shift); sp.textContent = shift; val.textContent = shift;
    testo.textContent = decifra(shift);
    box.querySelector('.cf').classList.toggle('risolto', stato.cifrario);
    if (shift === CHIAVE_CIFRARIO && !stato.cifrario) { risolvi('cifrario'); box.querySelector('.cf').classList.add('risolto'); }
  };
  const passo = d => { if (stato.cifrario) return; sound.dial(); gira(shift + d); };
  box.querySelectorAll('.cf-com button').forEach(b => b.addEventListener('click', () => passo(+b.dataset.d)));
  ruota.addEventListener('keydown', e => {
    if (['ArrowRight', 'ArrowUp'].includes(e.key)) { e.preventDefault(); passo(1); }
    if (['ArrowLeft', 'ArrowDown'].includes(e.key)) { e.preventDefault(); passo(-1); }
  });
  ruota.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); passo(e.deltaY > 0 ? 1 : -1); }, { passive: false });
  let tr = null;
  const ang = e => { const r = ruota.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
  ruota.addEventListener('pointerdown', e => { if (stato.cifrario) return; tr = { a: ang(e), s: shift }; ruota.setPointerCapture(e.pointerId); ruota.classList.add('presa'); });
  ruota.addEventListener('pointermove', e => {
    if (!tr) return;
    let d = ang(e) - tr.a; d = ((d + 540) % 360) - 180;
    const ns = tr.s - Math.round(d / STEP);
    if (((ns % 26) + 26) % 26 !== shift) { sound.dial(); gira(ns); }
    if (Math.abs(d) > 150) tr = { a: ang(e), s: shift };
    if (stato.cifrario) tr = null;
  });
  const stop = () => { tr = null; ruota.classList.remove('presa'); };
  ruota.addEventListener('pointerup', stop); ruota.addEventListener('pointercancel', stop);
  gira(shift, false);
  onChange(id => { if (id === 'azzera') gira(0, false); });
}
