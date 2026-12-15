/* Ordine della vaschetta da asporto, in 4 passi: misura, gusti, ritiro, dati. Poi codice COL-xxxx e
   promemoria .ics vero. Niente viene inviato: l'ordine resta in localStorage. */
import { gsap } from 'gsap';
import { F, FM, VASCHETTE, GIORNI, hoursFor, romeNow, euro, euroShort, esc, rng, INFO } from './data.js';
import { tutteLePalline } from './palline.js';
import { Sound } from './sound.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const STEPS = ['Misura', 'Gusti', 'Ritiro', 'Dati'];
const SZ = Object.fromEntries(VASCHETTE.map(v => [v.k, v]));
const ord = { step: 1, size: null, gusti: [], day: null, slot: null, name: '', tel: '', note: '', warned: false, code: '' };
let dialogs = null, inited = false, DAYS = [], sprites = null;

function openDays() {
  const out = [], now = romeNow();
  for (let i = 0; out.length < 3 && i < 9; i++) {
    const d = new Date(now); d.setDate(now.getDate() + i); d.setHours(0, 0, 0, 0);
    const h = hoursFor(d); if (!h) continue;
    const slots = [];
    for (let t = h[0]; t < h[1]; t += 0.5) {
      if (i === 0 && t < now.getHours() + now.getMinutes() / 60 + 0.75) continue;
      const a = `${String(Math.floor(t)).padStart(2, '0')}:${t % 1 ? '30' : '00'}`;
      const e2 = t + 0.5, b = `${String(Math.floor(e2) % 24).padStart(2, '0')}:${e2 % 1 ? '30' : '00'}`;
      slots.push({ k: a, t, label: `${a}–${b}`, full: rng(d.toDateString() + a)() < 0.28 });
    }
    if (!slots.length) continue;
    const g = GIORNI[d.getDay()];
    out.push({ d, label: i === 0 ? 'Oggi' : i === 1 ? 'Domani' : g[0].toUpperCase() + g.slice(1), sub: `${d.getDate()} ${d.toLocaleDateString('it-IT', { month: 'short' })}`, slots });
  }
  return out;
}

function stepHTML(n) {
  if (n === 1) return `<fieldset class="o-step"><legend class="o-q">Quanto gelato ti serve?</legend>
    <div class="o-sizes">${VASCHETTE.map(v => `<label class="o-size"><input type="radio" name="osize" value="${v.k}" ${ord.size === v.k ? 'checked' : ''}>
      <span class="o-size-in"><b>${v.short}</b><span>${v.per}</span><em>${euroShort(v.p)}</em></span></label>`).join('')}</div>
    <p class="err" id="oErr1" role="alert"></p></fieldset>`;
  if (n === 2) { const max = SZ[ord.size].g; return `<div class="o-step"><p class="o-q" id="oQ2">Scegli i gusti <small id="oCount">${ord.gusti.length} di ${max}</small></p>
    <ul class="o-grid" aria-labelledby="oQ2">${F.map(f => `<li><button type="button" data-id="${f.id}" aria-pressed="${ord.gusti.includes(f.id)}"><canvas width="72" height="66" aria-hidden="true"></canvas><span>${esc(f.n)}</span></button></li>`).join('')}</ul>
    <p class="err" id="oErr2" role="alert"></p></div>`; }
  if (n === 3) return `<div class="o-step"><p class="o-q">Quando passi a prenderla?</p>
    <div class="o-days" role="radiogroup" aria-label="Giorno del ritiro">${DAYS.map((x, i) => `<button type="button" role="radio" aria-checked="${ord.day === i}" data-i="${i}"><b>${x.label}</b><span>${x.sub}</span></button>`).join('')}</div>
    <div class="o-slots" role="radiogroup" aria-label="Fascia oraria" id="oSlots"></div>
    <p class="o-legend"><i aria-hidden="true"></i> fascia già piena</p>
    <p class="err" id="oErr3" role="alert"></p></div>`;
  if (n === 4) return `<div class="o-step"><p class="o-q">A chi la intestiamo?</p>
    <div class="o-recap">${recap()}</div>
    <label class="fld"><span>Nome e cognome</span><input id="oName" autocomplete="name" value="${esc(ord.name)}" aria-describedby="oErrName"></label><p class="err" id="oErrName"></p>
    <label class="fld"><span>Telefono</span><input id="oTel" type="tel" inputmode="tel" autocomplete="tel" value="${esc(ord.tel)}" placeholder="333 123 4567" aria-describedby="oErrTel"></label><p class="err" id="oErrTel"></p>
    <label class="fld"><span>Una nota per noi <small>(facoltativa)</small></span><textarea id="oNote" rows="2" maxlength="200">${esc(ord.note)}</textarea></label>
    <p class="note">Demo: nessun dato inviato. L'ordine resta solo in questo browser.</p></div>`;
  return doneHTML();
}
function recap() {
  const d = DAYS[ord.day], s = d && d.slots.find(x => x.k === ord.slot), v = SZ[ord.size];
  return `<p><b>Vaschetta da ${v.n}</b> · ${euro(v.p)}</p><p>${ord.gusti.map(id => FM[id].n).join(', ')}</p>${s ? `<p>Ritiro: ${d.label.toLowerCase()} ${d.sub}, ${s.label}</p>` : ''}`;
}
function doneHTML() {
  const d = DAYS[ord.day], s = d.slots.find(x => x.k === ord.slot);
  return `<div class="o-step o-done">
    <div class="o-ticket">
      <p class="o-k">Ordinata.</p>
      <p class="o-code">${ord.code}</p>
      <p>Ti aspettiamo ${d.label.toLowerCase()} ${d.sub} tra le ${s.label.replace('–', ' e le ')}, in ${INFO.via}. Paghi al ritiro, anche con carta. Se tardi, la teniamo in freezer fino alla chiusura.</p>
      <div class="o-recap">${recap()}</div>
    </div>
    <button class="btn btn-cream" type="button" id="oIcs">Aggiungi al calendario (.ics)</button>
    <p class="note">Demo: nessun dato inviato. ${esc(ord.name)}, l'ordine resta solo in questo browser.</p>
  </div>`;
}

function render(dir = 1) {
  const body = $('#oBody');
  body.innerHTML = stepHTML(ord.step);
  $('#oProg').innerHTML = STEPS.map((s, i) => `<li class="${i + 1 < ord.step ? 'done' : i + 1 === ord.step ? 'on' : ''}"${i + 1 === ord.step ? ' aria-current="step"' : ''}><span>${i + 1}</span>${s}</li>`).join('');
  $('#oBack').hidden = ord.step === 1 || ord.step === 5;
  $('#oNext').textContent = ord.step === 4 ? "Conferma l'ordine" : ord.step === 5 ? 'Chiudi' : 'Avanti';
  $('#oSum').textContent = ord.size && ord.step < 5 ? `${SZ[ord.size].short} · ${euroShort(SZ[ord.size].p)}` : '';
  if (ord.step === 2) paintGrid();
  if (ord.step === 3) renderSlots();
  if (ord.step === 5) $('#oIcs').addEventListener('click', ics);
  if (!RM) gsap.fromTo(body.firstElementChild, { x: 40 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.35, ease: 'power3.out' });
  body.scrollTop = 0;
}
async function paintGrid() {
  if (!sprites) sprites = await tutteLePalline('s');
  $$('#oBody .o-grid button').forEach(b => {
    const c = b.querySelector('canvas'), x = c.getContext('2d'), sp = sprites[b.dataset.id];
    const sw = sp.width || sp.naturalWidth, sh = sp.height || sp.naturalHeight, k = Math.min(c.width / sw, c.height / sh);
    x.drawImage(sp, (c.width - sw * k) / 2, (c.height - sh * k) / 2, sw * k, sh * k);
  });
}
function renderSlots() {
  const d = DAYS[ord.day];
  $('#oSlots').innerHTML = d ? d.slots.map(s => `<button type="button" role="radio" aria-checked="${ord.slot === s.k}" data-k="${s.k}" ${s.full ? 'disabled' : ''} aria-label="${s.label}${s.full ? ', già piena' : ''}">${s.k}</button>`).join('') : '<p class="o-hint">Prima scegli il giorno.</p>';
}

function validate() {
  if (ord.step === 1) { if (!ord.size) { $('#oErr1').textContent = 'Scegli la misura della vaschetta.'; return false; } return true; }
  if (ord.step === 2) {
    const max = SZ[ord.size].g;
    if (!ord.gusti.length) { $('#oErr2').textContent = 'Scegli almeno un gusto.'; return false; }
    if (ord.gusti.length < max && !ord.warned) { ord.warned = true; $('#oErr2').textContent = `Hai scelto ${ord.gusti.length} gusti su ${max}. Puoi andare avanti così (tocca di nuovo Avanti), oppure aggiungerne.`; return false; }
    return true;
  }
  if (ord.step === 3) { if (ord.day == null || !ord.slot) { $('#oErr3').textContent = ord.day == null ? 'Scegli il giorno del ritiro.' : 'Scegli la fascia oraria.'; return false; } return true; }
  if (ord.step === 4) {
    const nm = $('#oName'), tl = $('#oTel');
    ord.name = nm.value.trim(); ord.tel = tl.value.trim(); ord.note = $('#oNote').value.trim();
    const tv = ord.tel.replace(/[\s.\-/]/g, '').replace(/^\+39/, '');
    let ok = true;
    if (ord.name.length < 2) { $('#oErrName').textContent = 'Scrivi il nome con cui ti presenti al bancone.'; nm.setAttribute('aria-invalid', 'true'); ok = false; } else { $('#oErrName').textContent = ''; nm.removeAttribute('aria-invalid'); }
    if (!/^(3\d{8,9}|0\d{6,10})$/.test(tv)) { $('#oErrTel').textContent = 'Il numero non sembra giusto: scrivilo con il prefisso, per esempio 333 123 4567.'; tl.setAttribute('aria-invalid', 'true'); ok = false; } else { $('#oErrTel').textContent = ''; tl.removeAttribute('aria-invalid'); }
    if (!ok) (ord.name.length < 2 ? nm : tl).focus();
    return ok;
  }
  return true;
}

function confirm() {
  ord.code = 'COL-' + String(Math.floor(1000 + Math.random() * 9000));
  const d = DAYS[ord.day], s = d.slots.find(x => x.k === ord.slot);
  try {
    const all = JSON.parse(localStorage.getItem('colata:ordini') || '[]');
    all.push({ code: ord.code, size: ord.size, gusti: ord.gusti, giorno: d.d.toISOString().slice(0, 10), fascia: s.label, nome: ord.name, tel: ord.tel, nota: ord.note, creato: new Date().toISOString() });
    localStorage.setItem('colata:ordini', JSON.stringify(all.slice(-20)));
  } catch (e) {}
}

function ics() {
  const d = DAYS[ord.day], s = d.slots.find(x => x.k === ord.slot);
  const p = n => String(n).padStart(2, '0');
  const ymd = `${d.d.getFullYear()}${p(d.d.getMonth() + 1)}${p(d.d.getDate())}`;
  const h0 = Math.floor(s.t), m0 = s.t % 1 ? 30 : 0;
  const end = new Date(d.d); end.setHours(h0, m0 + 30, 0, 0);
  const dtEnd = `${end.getFullYear()}${p(end.getMonth() + 1)}${p(end.getDate())}T${p(end.getHours())}${p(end.getMinutes())}00`;
  const now = new Date(), stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const fold = t => t.replace(/[,;\\]/g, m => '\\' + m);
  const txt = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Colata demo Apex Media//IT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE', 'TZID:Europe/Rome',
    'BEGIN:DAYLIGHT', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST', 'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT',
    'BEGIN:STANDARD', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET', 'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT', `UID:${ord.code}-${stamp}@colata.demo`, `DTSTAMP:${stamp}`,
    `DTSTART;TZID=Europe/Rome:${ymd}T${p(h0)}${p(m0)}00`, `DTEND;TZID=Europe/Rome:${dtEnd}`,
    `SUMMARY:${fold(`Ritiro vaschetta Colata (${ord.code})`)}`,
    `LOCATION:${fold(`${INFO.via}, ${INFO.cap}`)}`,
    `DESCRIPTION:${fold(`Vaschetta da ${SZ[ord.size].n}: ${ord.gusti.map(id => FM[id].n).join(' / ')}. Paghi al ritiro. Demo realizzata da Apex Media: attività non reale.`)}`,
    'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:Passa a prendere la vaschetta', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([txt], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = `colata-${ord.code}.ics`; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function init() {
  inited = true;
  const form = $('#oForm'), body = $('#oBody');
  body.addEventListener('change', e => {
    if (e.target.name === 'osize') { ord.size = +e.target.value; ord.gusti = ord.gusti.slice(0, SZ[ord.size].g); ord.warned = false; $('#oErr1').textContent = ''; $('#oSum').textContent = `${SZ[ord.size].short} · ${euroShort(SZ[ord.size].p)}`; Sound.tick(); }
  });
  body.addEventListener('click', e => {
    const gb = e.target.closest('.o-grid button');
    if (gb) {
      const id = gb.dataset.id, max = SZ[ord.size].g;
      if (ord.gusti.includes(id)) ord.gusti = ord.gusti.filter(x => x !== id);
      else if (ord.gusti.length < max) { ord.gusti.push(id); Sound.plop(0.4); }
      else { $('#oErr2').textContent = `Nella vaschetta da ${SZ[ord.size].n} ci stanno ${max} gusti. Togline uno per cambiarlo.`; return; }
      ord.warned = false; $('#oErr2').textContent = '';
      $$('.o-grid button', body).forEach(b => b.setAttribute('aria-pressed', ord.gusti.includes(b.dataset.id)));
      $('#oCount').textContent = `${ord.gusti.length} di ${max}`;
      return;
    }
    const db = e.target.closest('.o-days button');
    if (db) { ord.day = +db.dataset.i; ord.slot = null; $$('.o-days button', body).forEach(b => b.setAttribute('aria-checked', b === db)); renderSlots(); $('#oErr3').textContent = ''; Sound.tick(); return; }
    const sb = e.target.closest('#oSlots button');
    if (sb && !sb.disabled) { ord.slot = sb.dataset.k; $$('#oSlots button', body).forEach(b => b.setAttribute('aria-checked', b === sb)); $('#oErr3').textContent = ''; Sound.tick(); }
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (ord.step === 5) { closeOrdine(); return; }
    if (!validate()) return;
    if (ord.step === 4) { confirm(); ord.step = 5; render(1); Sound.plop(0.9); if (!RM) gsap.from('.o-ticket', { y: 60, rotate: -3, duration: 0.7, ease: 'back.out(1.4)' }); $('#oBody').focus(); return; }
    ord.step++; render(1);
    $('#oBody').focus({ preventScroll: true });
  });
  $('#oBack').addEventListener('click', () => { if (ord.step > 1) { ord.step--; render(-1); } });
  $('#ordine').addEventListener('click', e => { if (e.target.closest('[data-close-ordine]')) closeOrdine(); });
}

export function openOrdine(size, dlg) {
  dialogs = dlg;
  if (!inited) init();
  DAYS = openDays();
  Object.assign(ord, { size: size ? +size : null, gusti: [], day: null, slot: null, warned: false, code: '' });
  ord.step = ord.size ? 2 : 1;
  const el = $('#ordine');
  el.hidden = false;
  dialogs.open(el, instant => closeOrdine(instant));
  render(1);
  if (!RM) {
    gsap.fromTo('.o-sheet', { yPercent: 100 }, { yPercent: 0, duration: 0.65, ease: 'power4.out' });
    gsap.fromTo('.o-veil', { opacity: 0 }, { opacity: 1, duration: 0.4 });
  }
  $('#oBody').focus({ preventScroll: true });
}
export function closeOrdine(instant) {
  const el = $('#ordine'); if (el.hidden) return;
  const done = () => { el.hidden = true; dialogs.close(el); };
  if (RM || instant) done();
  else { gsap.to('.o-veil', { opacity: 0, duration: 0.35 }); gsap.to('.o-sheet', { yPercent: 100, duration: 0.45, ease: 'power3.in', onComplete: done }); }
}
