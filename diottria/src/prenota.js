/* Inserto prenotazione: cosa, giorno, ora, dati, conferma con codice e file .ics. Niente viene inviato. */
import { gsap } from 'gsap';
import { TIPI, DAYN, OPEN, INFO, esc, pad, hm } from './data.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* niente */ } }
};
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const SLOTS = []; for (let m = 540; m <= 720; m += 30) SLOTS.push(m); for (let m = 930; m <= 1140; m += 30) SLOTS.push(m);
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const lungo = k => new Date(k + 'T12:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });

const S = { step: 0, type: null, date: null, time: null, code: null, data: { nome: '', tel: '', email: '', note: '' } };
let ins, foglio, body, ultimoFocus = null, hooks = {};

const occupati = () => store.get('diottria-booked', []);
const preso = (date, m) => occupati().includes(`${date}|${m}`) || hash(date + m) % 10 < 3;
const giorni = () => { const out = [], d = new Date(); d.setHours(0, 0, 0, 0); for (let i = 0; i < 14; i++) { const x = new Date(d); x.setDate(d.getDate() + i); out.push(x); } return out; };
const liberi = date => { const oggi = ymd(new Date()) === date, nm = new Date().getHours() * 60 + new Date().getMinutes(); return SLOTS.filter(m => !(oggi && m <= nm + 30)); };

function progress() { $$('#passi li').forEach((li, i) => { li.classList.toggle('on', i <= Math.min(S.step, 3)); li.toggleAttribute('aria-current', i === Math.min(S.step, 3) && S.step < 4); }); }

function render(anima = true) {
  progress();
  if (S.step === 0) {
    body.innerHTML = `<h3>Cosa prenoti?</h3><div class="opts">${TIPI.map(t => `<button type="button" class="opt" data-type="${t.id}" aria-pressed="${S.type === t.id}"><b>${t.nome}</b><span>${t.desc}</span></button>`).join('')}</div>`;
    $('.opts', body).onclick = e => { const b = e.target.closest('[data-type]'); if (!b) return; S.type = b.dataset.type; S.step = 1; render(); };
  } else if (S.step === 1 || S.step === 2) {
    const t = TIPI.find(x => x.id === S.type);
    body.innerHTML = `<p class="scelto">${t.nome} <button type="button" class="link" data-cambia>cambia</button></p>
      <h3>${S.step === 1 ? 'Che giorno?' : 'A che ora?'}</h3>
      <div class="giorni" role="group" aria-label="Giorni">${giorni().map(d => {
        const k = ymd(d), aperto = OPEN(d.getDay()) && liberi(k).some(m => !preso(k, m));
        return `<button type="button" class="giorno" data-d="${k}" ${aperto ? '' : 'disabled'} aria-pressed="${S.date === k}" aria-label="${DAYN[d.getDay()]} ${d.getDate()}${aperto ? '' : ', non disponibile'}"><span>${DAYN[d.getDay()].slice(0, 3)}</span><b>${d.getDate()}</b><span>${d.toLocaleDateString('it-IT', { month: 'short' })}</span></button>`;
      }).join('')}</div>
      ${S.date ? `<p class="fasce-h">Orari liberi ${lungo(S.date)}</p>
      <div class="fasce"><p>Mattina</p><div class="slots">${liberi(S.date).filter(m => m < 800).map(slot).join('') || '<span class="vuoto">nessuno</span>'}</div>
      <p>Pomeriggio</p><div class="slots">${liberi(S.date).filter(m => m > 800).map(slot).join('') || '<span class="vuoto">nessuno</span>'}</div></div>`
      : '<p class="fasce-h">Martedì–sabato. Lunedì e domenica siamo chiusi.</p>'}
      <div class="nav"><button type="button" class="btn btn-line" data-back>Indietro</button><button type="button" class="btn btn-ink" data-next ${S.time != null ? '' : 'disabled'}>Continua</button></div>`;
    $('[data-cambia]', body).onclick = () => { S.step = 0; render(); };
    $('.giorni', body).onclick = e => { const b = e.target.closest('[data-d]'); if (!b || b.disabled) return; S.date = b.dataset.d; S.time = null; S.step = 2; render(false); $(`[data-d="${S.date}"]`, body)?.focus(); };
    $$('.slots', body).forEach(sl => (sl.onclick = e => { const b = e.target.closest('[data-m]'); if (!b || b.disabled) return; S.time = +b.dataset.m; render(false); $('[data-next]', body).focus(); }));
    const sel = $('.giorno[aria-pressed=true]', body); if (sel) sel.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    nav();
  } else if (S.step === 3) {
    const D = S.data, t = TIPI.find(x => x.id === S.type);
    body.innerHTML = `<h3>I tuoi dati</h3>
      <dl class="riepilogo"><dt>Appuntamento</dt><dd>${t.nome}, ${lungo(S.date)} alle ${hm(S.time)}</dd></dl>
      <form class="form" id="bForm" novalidate>
        <div class="field"><label for="fN">Nome e cognome</label><input id="fN" name="nome" autocomplete="name" value="${esc(D.nome)}" required><p class="err" id="eN"></p></div>
        <div class="field"><label for="fT">Cellulare</label><input id="fT" name="tel" type="tel" autocomplete="tel" inputmode="tel" value="${esc(D.tel)}" placeholder="333 123 4567" required><p class="err" id="eT"></p></div>
        <div class="field"><label for="fE">Email <small>(facoltativa)</small></label><input id="fE" name="email" type="email" autocomplete="email" value="${esc(D.email)}"><p class="err" id="eE"></p></div>
        <div class="field"><label for="fNo">Note per noi <small>(facoltative)</small></label><textarea id="fNo" name="note" rows="3" placeholder="Porto gli occhiali attuali, uso molto il computer…">${esc(D.note)}</textarea></div>
        <div class="nav"><button type="button" class="btn btn-line" data-back>Indietro</button><button type="submit" class="btn btn-ink">Conferma la prenotazione</button></div>
      </form>`;
    const f = $('#bForm');
    f.addEventListener('input', e => { if (e.target.name) S.data[e.target.name] = e.target.value; });
    f.addEventListener('submit', e => { e.preventDefault(); if (valida()) conferma(); });
    nav();
  } else {
    const t = TIPI.find(x => x.id === S.type), quando = lungo(S.date);
    body.innerHTML = `<h3>Prenotato</h3>
      <p>${esc(S.data.nome.trim().split(' ')[0])}, ti aspettiamo ${quando} alle ${hm(S.time)} in ${INFO.via}. Il tuo codice:</p>
      <p class="codice">${S.code}</p>
      <dl class="riepilogo"><dt>Cosa</dt><dd>${t.nome}</dd><dt>Cosa portare</dt><dd>${t.porta}</dd>${S.data.note ? `<dt>Note</dt><dd>${esc(S.data.note)}</dd>` : ''}</dl>
      <div class="nav nav-fine"><a class="btn btn-ink" id="icsLink" download="diottria-${S.code}.ics">Aggiungi al calendario (.ics)</a><button type="button" class="btn btn-line" id="copyB">Copia i dettagli</button><button type="button" class="btn btn-line" id="newB">Nuova prenotazione</button></div>
      <p class="nota" id="copyMsg" aria-live="polite">Demo: nessun dato inviato. Nessuna prenotazione è arrivata al negozio.</p>`;
    $('#icsLink').href = URL.createObjectURL(new Blob([ics(t)], { type: 'text/calendar;charset=utf-8' }));
    $('#copyB').onclick = async () => { try { await navigator.clipboard.writeText(`${t.nome}, ${quando} alle ${hm(S.time)}, ${INFO.nome}, ${INFO.via}, Alessandria. Codice ${S.code}`); $('#copyMsg').textContent = 'Dettagli copiati.'; } catch (e) { $('#copyMsg').textContent = 'Copia non riuscita: annota il codice qui sopra.'; } };
    $('#newB').onclick = () => { Object.assign(S, { step: 0, type: null, date: null, time: null, code: null }); S.data.note = ''; render(); };
    if (!RM) gsap.fromTo('.codice', { autoAlpha: 0, scale: 1.12 }, { autoAlpha: 1, scale: 1, duration: 0.7, ease: 'power3.out' });
  }
  if (anima && !RM) gsap.fromTo(body.children, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.04, ease: 'power2.out', clearProps: 'transform,opacity' });
  const h = $('h3', body); if (h && anima) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
const slot = m => `<button type="button" class="slot" data-m="${m}" ${preso(S.date, m) ? `disabled aria-label="${hm(m)}, occupato"` : ''} aria-pressed="${S.time === m}">${hm(m)}</button>`;

function nav() {
  const b = $('[data-back]', body), n = $('[data-next]', body);
  if (b) b.onclick = () => { S.step = S.step === 3 ? 2 : 0; if (S.step === 0) S.date = S.time = null; render(); };
  if (n) n.onclick = () => { S.step = 3; render(); setTimeout(() => $('#fN')?.focus(), 60); };
}
function valida() {
  const D = S.data; let ok = true;
  const set = (id, eid, msg) => { const el = $(id); el.setAttribute('aria-invalid', msg ? 'true' : 'false'); el.setAttribute('aria-describedby', eid.slice(1)); $(eid).textContent = msg; if (msg && ok) { el.focus(); ok = false; } };
  set('#fN', '#eN', D.nome.trim().length < 3 || !D.nome.trim().includes(' ') ? 'Scrivi nome e cognome, così sappiamo chi aspettare.' : '');
  const tel = D.tel.replace(/[\s.-]/g, '');
  set('#fT', '#eT', /^(\+39)?3\d{8,9}$/.test(tel) || /^(\+39)?0\d{5,10}$/.test(tel) ? '' : 'Serve un numero italiano valido, per esempio 333 123 4567.');
  set('#fE', '#eE', !D.email || /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(D.email) ? '' : "Controlla l'email: manca qualcosa, oppure lasciala vuota.");
  return ok;
}
function conferma() {
  const b = occupati(); b.push(`${S.date}|${S.time}`); store.set('diottria-booked', b);
  S.code = 'DIO-' + (hash(S.date + S.time + S.data.nome + Date.now()) % 9000 + 1000);
  const t = TIPI.find(x => x.id === S.type);
  store.set('diottria-ultima', { code: S.code, tipo: t.nome, date: S.date, time: S.time, nome: S.data.nome.trim().split(' ')[0] });
  S.step = 4; render();
  hooks.onConferma?.();
}
function ics(t) {
  const [y, mo, d] = S.date.split('-'), st = `${y}${mo}${d}T${pad(Math.floor(S.time / 60))}${pad(S.time % 60)}00`;
  const e = S.time + t.dur, en = `${y}${mo}${d}T${pad(Math.floor(e / 60))}${pad(e % 60)}00`;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ottica Diottria demo//IT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE', 'TZID:Europe/Rome', 'BEGIN:STANDARD', 'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'END:STANDARD',
    'BEGIN:DAYLIGHT', 'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'END:DAYLIGHT', 'END:VTIMEZONE',
    'BEGIN:VEVENT', `UID:${S.code}-${Date.now()}@diottria.demo`, `DTSTAMP:${stamp}`,
    `DTSTART;TZID=Europe/Rome:${st}`, `DTEND;TZID=Europe/Rome:${en}`, `SUMMARY:${t.nome} - Ottica Diottria`,
    'LOCATION:Via Milano 41\\, 15121 Alessandria', `DESCRIPTION:Codice ${S.code}. Porta: ${t.porta.toLowerCase()}. Demo realizzata da Apex Media: prenotazione non reale.`,
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}

/* ---- apertura e chiusura dell'inserto: sale dal basso sul telefono, entra da destra sul computer ---- */
const lato = () => (innerWidth < 900 ? { yPercent: 100 } : { xPercent: 100 });
function trap(e) {
  if (e.key === 'Escape') { e.preventDefault(); chiudiPrenota(); return; }
  if (e.key !== 'Tab') return;
  const f = $$('button:not([disabled]), a[href], input, textarea, [tabindex]:not([tabindex="-1"])', foglio).filter(x => x.offsetParent !== null);
  if (!f.length) return;
  if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
  else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
}
export function apriPrenota({ tipo = null, note = '' } = {}) {
  if (S.step === 4) Object.assign(S, { step: 0, date: null, time: null, code: null });
  if (tipo) { S.type = tipo; S.step = S.date && S.time != null ? 3 : Math.max(1, S.step === 0 ? 1 : S.step); }
  if (note) S.data.note = note;
  ultimoFocus = document.activeElement;
  ins.hidden = false;
  document.documentElement.classList.add('modale');
  hooks.onApri?.();
  render(false);
  if (!RM) {
    gsap.fromTo(foglio, lato(), { xPercent: 0, yPercent: 0, duration: 0.6, ease: 'expo.out', clearProps: 'transform' });
    gsap.fromTo('.ins-velo', { opacity: 0 }, { opacity: 1, duration: 0.4 });
    gsap.fromTo(body.children, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, delay: 0.15, ease: 'power3.out', clearProps: 'transform,opacity' });
  }
  document.addEventListener('keydown', trap);
  setTimeout(() => ($('h3', body) || $('.chiudi', foglio)).focus({ preventScroll: true }), 60);
}
export function chiudiPrenota() {
  if (ins.hidden) return;
  document.removeEventListener('keydown', trap);
  const fine = () => { ins.hidden = true; document.documentElement.classList.remove('modale'); hooks.onChiudi?.(); ultimoFocus?.focus?.({ preventScroll: true }); };
  if (RM) return fine();
  gsap.to('.ins-velo', { opacity: 0, duration: 0.35 });
  gsap.to(foglio, { ...lato(), duration: 0.35, ease: 'power3.in', onComplete: () => { gsap.set(foglio, { clearProps: 'transform' }); fine(); } });
}
export function ultimaPrenotazione() { return store.get('diottria-ultima', null); }
export function initPrenota(h = {}) {
  hooks = h;
  ins = $('#inserto'); foglio = $('#insFoglio'); body = $('#insBody');
  $$('[data-chiudi-inserto]').forEach(b => b.addEventListener('click', chiudiPrenota));
}
export const lungaData = lungo;
