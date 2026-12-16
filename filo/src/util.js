// Piccoli attrezzi comuni.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export const RIDOTTO = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const FINE = matchMedia('(pointer: fine)').matches;

export const euro = (c) => {
  const v = c / 100;
  return (Number.isInteger(v) ? v.toString() : v.toFixed(2).replace('.', ',')) + ' €';
};

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const img = (n, t = 'l') => `assets/img/${n}-${t}.webp`;

const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
export const dataLunga = (d) => `${GIORNI[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]}`;
export const dataBreve = (d) => `${d.getDate()} ${MESI[d.getMonth()].slice(0, 3)}`;
export const giornoBreve = (d) => GIORNI[d.getDay()].slice(0, 3);

// Data di consegna: oggi + N settimane, spostata al primo giorno di apertura (mar–sab).
export function consegna(settimane) {
  const d = new Date();
  d.setDate(d.getDate() + settimane * 7);
  while (d.getDay() === 0 || d.getDay() === 1) d.setDate(d.getDate() + 1);
  return d;
}

export const codice = (p) => p + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();

export const leggi = (k, d) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; }
};
export const scrivi = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* spazio pieno o privato */ }
};

// File .ics vero, scaricabile.
export function ics({ titolo, inizio, minuti, luogo, descrizione }) {
  const f = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const fine = new Date(inizio.getTime() + minuti * 60000);
  const t = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Filo sartoria demo//IT', 'BEGIN:VEVENT',
    `UID:${Date.now()}@filo-sartoria.demo`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(inizio)}`, `DTEND:${f(fine)}`,
    `SUMMARY:${titolo}`, `LOCATION:${luogo}`, `DESCRIPTION:${descrizione}`, 'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' }));
  a.download = 'filo-appuntamento.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// Pannelli: apre/chiude con velo, Esc e ritorno del focus.
const pila = [];
export function apri(el, { onClose } = {}) {
  const prima = document.activeElement;
  el.hidden = false;
  document.body.classList.add('bloccato');
  window.__lenis?.stop();
  const velo = $('#velo');
  velo.hidden = false;
  requestAnimationFrame(() => { el.classList.add('aperto'); velo.classList.add('aperto'); });
  const voce = { el, prima, onClose };
  pila.push(voce);
  setTimeout(() => (el.querySelector('[data-focus]') || el.querySelector('button, input, a'))?.focus({ preventScroll: true }), 60);
}
export function chiudi(el) {
  const i = pila.findIndex((v) => v.el === el);
  if (i < 0) return;
  const [voce] = pila.splice(i, 1);
  el.classList.remove('aperto');
  setTimeout(() => { if (!el.classList.contains('aperto')) el.hidden = true; }, 420);
  if (!pila.length) {
    document.body.classList.remove('bloccato');
    window.__lenis?.start();
    $('#velo').classList.remove('aperto');
    setTimeout(() => { if (!pila.length) $('#velo').hidden = true; }, 420);
  }
  voce.onClose?.();
  voce.prima?.focus?.({ preventScroll: true });
}
export const inCima = () => pila[pila.length - 1]?.el;
export const pannelloAperto = () => pila.length > 0;

addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && pila.length) chiudi(pila[pila.length - 1].el);
});

// Messaggio breve in basso.
let tToast;
export function avviso(t) {
  let n = $('#avviso');
  if (!n) {
    n = document.createElement('p');
    n.id = 'avviso';
    n.className = 'avviso';
    n.setAttribute('role', 'status');
    document.body.append(n);
  }
  n.textContent = t;
  n.classList.add('su');
  clearTimeout(tToast);
  tToast = setTimeout(() => n.classList.remove('su'), 2600);
}
