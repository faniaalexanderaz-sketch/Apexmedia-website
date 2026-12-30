/* Iscrizione in 5 passi: il foglio rosa in fondo alla pagina (non una finestra sopra).
   Tutto nel browser: demo, nessun dato inviato. */
import { gsap } from 'gsap';
import { PAT_ISC, PAT_LABEL, FASCE, PORTARE, SLOT, SCUOLA, esc } from './data.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('marengo:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('marengo:' + k, JSON.stringify(v)); } catch (e) {} }
};
const GG = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromYmd = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const dayLong = k => { const d = fromYmd(k); return `${['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'][d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]}`; };
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967295; };
const toMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };

function age(str) {
  const b = new Date(str + 'T00:00:00'); if (isNaN(b)) return null;
  const n = new Date(); let a = n.getFullYear() - b.getFullYear();
  const mm = n.getMonth() - b.getMonth(); if (mm < 0 || (mm === 0 && n.getDate() < b.getDate())) a--;
  return a;
}
const phoneOk = v => /^\d{9,11}$/.test(v.replace(/[\s.\-()]/g, '').replace(/^\+39/, ''));
function days() {
  const out = [], d = new Date(); d.setHours(0, 0, 0, 0);
  const now = new Date(), nowM = now.getHours() * 60 + now.getMinutes();
  for (let i = 0; out.length < 8 && i < 20; i++) {
    const x = new Date(d); x.setDate(d.getDate() + i);
    if (x.getDay() === 0 || x.getDay() === 6) continue;
    if (i === 0 && !SLOT.some(s => toMin(s) > nowM + 60)) continue;
    out.push(ymd(x));
  }
  return out;
}
function slotState(day, s) {
  const today = ymd(new Date()) === day, now = new Date();
  if (today && toMin(s) <= now.getHours() * 60 + now.getMinutes() + 60) return 'passato';
  return hash(day + s) < 0.28 ? 'pieno' : 'libero';
}

let f = {}, step = 1, dlg, body, RM = false, onDone = () => {};
const STEPS = ['Patente', 'Teoria', 'Dati', 'Quando', 'Conferma'];

function render(fuoco = true) {
  $$('.isc-steps li', dlg).forEach((li, i) => { li.classList.toggle('on', i < step); li.toggleAttribute('aria-current', i === step - 1); });
  $('.isc-n', dlg).textContent = `Passo ${step} di ${STEPS.length}`;
  $('.isc-back', dlg).hidden = step === 1;
  $('.isc-next', dlg).textContent = step === 5 ? 'Conferma l\'iscrizione' : 'Avanti';
  body.innerHTML = VIEWS[step]();
  BIND[step]?.();
  if (!fuoco) return;
  inVista();
  const h = $('h3', body); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  if (!RM) gsap.fromTo(body.children, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.03, ease: 'power2.out', clearProps: 'transform,opacity' });
}
/* Se l'inizio del foglio è uscito dallo schermo, lo riporta in vista (senza animazione). */
function inVista() {
  const r = dlg.getBoundingClientRect();
  if (r.top < 0 || r.top > innerHeight * 0.6) window.scrollTo({ top: scrollY + r.top - 16, behavior: 'instant' });
}

const VIEWS = {
  1: () => `<h3>Che patente vuoi prendere?</h3>
    <div class="opts opts-pat" role="radiogroup" aria-label="Patente">${PAT_ISC.map(p => `
      <label class="opt"><input type="radio" name="pat" value="${p.v}" ${f.pat === p.v ? 'checked' : ''}><span class="opt-sig">${p.t}</span><span class="opt-d">${p.d.replace(/(\d) €/g, '$1\u00a0€')}</span></label>`).join('')}</div>
    <p class="err" id="e1" hidden>Scegli una patente per andare avanti.</p>`,
  2: () => `<h3>Quando preferisci fare teoria?</h3>
    <div class="opts" role="radiogroup" aria-label="Teoria">${FASCE.map(x => `
      <label class="opt opt-w"><input type="radio" name="fascia" value="${x.v}" ${f.fascia === x.v ? 'checked' : ''}><span class="opt-sig">${x.v}</span><span class="opt-d">${x.d}</span></label>`).join('')}</div>
    <p class="fine">Sede unica: ${SCUOLA.via}, Alessandria.</p>`,
  3: () => `<h3>I tuoi dati</h3>
    <div class="fld"><label for="fNome">Nome e cognome</label><input id="fNome" autocomplete="name" value="${esc(f.nome || '')}"><p class="err" id="eNome" hidden>Scrivi nome e cognome.</p></div>
    <div class="fld"><label for="fNascita">Data di nascita</label><input id="fNascita" type="date" value="${esc(f.nascita || '')}" max="${ymd(new Date())}"><p class="err" id="eNascita" hidden></p><p class="warn" id="wNascita" hidden></p></div>
    <label class="chk" id="a2Field" hidden><input type="checkbox" id="fA2" ${f.a2 ? 'checked' : ''}> Ho la patente A2 da almeno 2 anni</label>
    <div class="fld"><label for="fTel">Telefono</label><input id="fTel" type="tel" inputmode="tel" autocomplete="tel" placeholder="333 1234567" value="${esc(f.tel || '')}"><p class="err" id="eTel" hidden>Scrivi un numero di cellulare valido, es. 333 1234567.</p></div>
    <fieldset class="parent" id="parentBox" hidden><legend>Sei minorenne: ci serve anche un genitore.</legend>
      <div class="fld"><label for="fGen">Nome del genitore</label><input id="fGen" value="${esc(f.gen || '')}"><p class="err" id="eGen" hidden>Scrivi il nome del genitore.</p></div>
      <div class="fld"><label for="fGenTel">Telefono del genitore</label><input id="fGenTel" type="tel" inputmode="tel" value="${esc(f.genTel || '')}"><p class="err" id="eGenTel" hidden>Scrivi un numero valido.</p></div>
    </fieldset>
    <p class="fine">Demo: i dati restano solo su questo dispositivo.</p>`,
  4: () => { const ds = days(); if (!f.day || !ds.includes(f.day)) f.day = ds[0];
    return `<h3>Primo appuntamento in segreteria</h3>
    <p class="lead">Venti minuti per firmare e consegnare i documenti. Scegli il giorno e l'ora.</p>
    <div class="days" role="radiogroup" aria-label="Giorno">${ds.map(k => { const d = fromYmd(k); return `<button type="button" class="day" role="radio" aria-checked="${f.day === k}" data-d="${k}"><small>${GG[d.getDay()]}</small><b>${d.getDate()}</b><small>${MESI[d.getMonth()].slice(0, 3)}</small></button>`; }).join('')}</div>
    <div class="slots" role="radiogroup" aria-label="Ora">${SLOT.map(s => { const st = slotState(f.day, s); return `<button type="button" class="slot" role="radio" aria-checked="${f.slot === s}" data-s="${s}" ${st !== 'libero' ? 'disabled' : ''}>${s}${st === 'pieno' ? '<small>pieno</small>' : ''}</button>`; }).join('')}</div>
    <p class="err" id="e4" hidden>Scegli un orario libero.</p>`; },
  5: () => {
    const rows = [['Patente', PAT_LABEL[f.pat]], ['Teoria', f.fascia], ['Nome', f.nome], ['Nato il', fromYmd(f.nascita).toLocaleDateString('it-IT')], ['Telefono', f.tel]];
    if (f.minore) rows.push(['Genitore', `${f.gen}, ${f.genTel}`]);
    rows.push(['Appuntamento', `${dayLong(f.day)}, ore ${f.slot}`]);
    return `<h3>Controlla e conferma</h3>
      <dl class="riep">${rows.map(r => `<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl>
      <p class="fine">Con «Conferma» fissi il primo appuntamento. Demo: non viene inviato niente.</p>`;
  }
};
const BIND = {
  1: () => $$('input[name=pat]', body).forEach(r => r.addEventListener('change', () => { f.pat = r.value; $('#e1').hidden = true; })),
  2: () => $$('input[name=fascia]', body).forEach(r => r.addEventListener('change', () => { f.fascia = r.value; })),
  3: () => {
    const map = { fNome: 'nome', fNascita: 'nascita', fTel: 'tel', fGen: 'gen', fGenTel: 'genTel' };
    Object.entries(map).forEach(([id, k]) => $('#' + id).addEventListener('input', e => {
      f[k] = e.target.value;
      /* l'avviso sparisce appena si corregge (la data ha i suoi controlli in checkAge) */
      if (id !== 'fNascita') { const er = e.target.closest('.fld')?.querySelector('.err'); if (er) er.hidden = true; }
    }));
    $('#fNascita').addEventListener('change', () => checkAge(false));
    $('#fA2').addEventListener('change', e => { f.a2 = e.target.checked; checkAge(false); });
    checkAge(false);
  },
  4: () => {
    $$('.day', body).forEach(b => b.addEventListener('click', () => { f.day = b.dataset.d; if (f.slot && slotState(f.day, f.slot) !== 'libero') f.slot = null; render(false); $(`.day[data-d="${f.day}"]`, body).focus({ preventScroll: true }); }));
    $$('.slot', body).forEach(b => b.addEventListener('click', () => { f.slot = b.dataset.s; $$('.slot', body).forEach(x => x.setAttribute('aria-checked', String(x === b))); $('#e4').hidden = true; }));
  }
};
function checkAge(strict) {
  const p = f.pat, a = f.nascita ? age(f.nascita) : null;
  const e = $('#eNascita'), w = $('#wNascita');
  e.hidden = true; w.hidden = true;
  $('#a2Field').hidden = !(p === 'A' && a !== null && a >= 20 && a < 24);
  f.minore = a !== null && a < 18;
  $('#parentBox').hidden = !f.minore;
  const err = t => { e.textContent = t; e.hidden = false; return false; };
  if (a === null) return strict ? err('Inserisci la data di nascita.') : true;
  if (a < 0 || a > 100) return err('Controlla la data di nascita.');
  if (a < 14) return err('Per iscriverti servono almeno 14 anni (patente AM).');
  const min = { A1: 16, A2: 18, A: 20, PUNTI: 18 }[p];
  if (min && a < min) return err(p === 'A' ? 'Per la patente A servono 20 anni con la A2 da 2 anni, altrimenti 24.' : p === 'PUNTI' ? 'Il recupero punti è per chi ha già la patente B.' : `Per la ${PAT_LABEL[p]} servono almeno ${min} anni.`);
  if (p === 'A' && a < 24 && !f.a2 && strict) return err('Prima dei 24 anni la patente A si prende solo con la A2 da almeno 2 anni.');
  if (p === 'B' && a < 18) { w.textContent = 'L\'esame si fa a 18 anni compiuti. La teoria si può iniziare prima: in segreteria ti diciamo da quando.'; w.hidden = false; }
  return true;
}
function validate() {
  if (step === 1) { if (!f.pat) { $('#e1').hidden = false; $('input[name=pat]', body).focus(); return false; } return true; }
  if (step === 2) { if (!f.fascia) f.fascia = FASCE[0].v; return true; }
  if (step === 3) {
    let ok = true;
    const nOk = (f.nome || '').trim().split(/\s+/).filter(Boolean).length >= 2; $('#eNome').hidden = nOk; ok = ok && nOk;
    ok = checkAge(true) && ok;
    const tOk = phoneOk(f.tel || ''); $('#eTel').hidden = tOk; ok = ok && tOk;
    if (f.minore) {
      const g = (f.gen || '').trim().length > 2; $('#eGen').hidden = g; ok = ok && g;
      const gt = phoneOk(f.genTel || ''); $('#eGenTel').hidden = gt; ok = ok && gt;
    }
    if (!ok) { const first = $('.err:not([hidden])', body); first?.closest('.fld')?.querySelector('input')?.focus(); }
    return ok;
  }
  if (step === 4) { if (!f.slot || slotState(f.day, f.slot) !== 'libero') { $('#e4').hidden = false; return false; } return true; }
  return true;
}
function confirm() {
  const code = 'MR-' + new Date().getFullYear() + '-' + String(Math.floor(1000 + Math.random() * 9000));
  const list = store.get('iscrizioni', []); list.push({ code, pat: f.pat, day: f.day, slot: f.slot, at: new Date().toISOString() }); store.set('iscrizioni', list);
  const [y, m, d] = f.day.split('-'), [hh, mm] = f.slot.split(':').map(Number);
  const endM = hh * 60 + mm + 30, pad = n => String(n).padStart(2, '0');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Autoscuola Marengo demo//IT', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${code}@autoscuolamarengo.demo`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART;TZID=Europe/Rome:${y}${m}${d}T${pad(hh)}${pad(mm)}00`, `DTEND;TZID=Europe/Rome:${y}${m}${d}T${pad(Math.floor(endM / 60))}${pad(endM % 60)}00`,
    `SUMMARY:Iscrizione ${PAT_LABEL[f.pat]} - Autoscuola Marengo (demo)`, `LOCATION:${SCUOLA.via}\\, ${SCUOLA.cap}`,
    `DESCRIPTION:Codice pratica ${code}. Porta: ${PORTARE.join('\\, ')}. Demo: nessuna iscrizione è stata inviata.`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  $('.isc-foot', dlg).hidden = true; $('.isc-steps', dlg).hidden = true;
  fatto = true;
  body.innerHTML = `<div class="done">
      <p class="timbro" aria-hidden="true"><span>Ricevuta</span></p>
      <h3 tabindex="-1">Iscrizione ricevuta</h3>
      <div class="ticket"><p class="tk-k">Codice pratica</p><p class="tk-c">${code}</p>
        <p><b>${esc(f.nome)}</b>, ${PAT_LABEL[f.pat]}, teoria ${esc(f.fascia.toLowerCase())}</p>
        <p>Ti aspettiamo ${dayLong(f.day)}, ore ${f.slot}, in ${SCUOLA.via}.</p></div>
      <div class="done-cta"><a class="btn btn-vai" href="${url}" download="autoscuola-marengo-${code}.ics">Aggiungi al calendario (.ics)</a>
      <button type="button" class="btn btn-linea isc-nuovo">Compila un altro foglio</button></div>
      <div class="porta"><h4>Cosa portare</h4><ul class="portare">${PORTARE.map(p => `<li>${p}</li>`).join('')}</ul></div>
      <p class="demo-n">Demo: nessun dato inviato. L'iscrizione esiste solo in questo browser.</p></div>`;
  $('.isc-n', dlg).textContent = '';
  $('.isc-nuovo', body).addEventListener('click', () => { nuovo(null); render(); });
  inVista();
  $('h3', body).focus({ preventScroll: true });
  if (!RM) gsap.from($('.timbro', body), { scale: 1.7, rotation: 8, opacity: 0, duration: 0.4, ease: 'power3.in' });
  onDone(code);
}
let fatto = false;
function nuovo(pre) {
  f = { pat: pre && PAT_LABEL[pre] ? pre : null, fascia: FASCE[0].v };
  step = 1; fatto = false;
  $('.isc-foot', dlg).hidden = false; $('.isc-steps', dlg).hidden = false;
}
/* Un tasto "Iscriviti" porta al foglio (il link fa lo scorrimento) e segna già la patente scelta. */
export function openIscrizione(pre) {
  if (fatto) nuovo(pre);
  else { if (pre && PAT_LABEL[pre]) f.pat = pre; step = 1; }
  render(false);
  const t = $('.isc-tit', dlg); t.tabIndex = -1; t.focus({ preventScroll: true });
}
export function initIscrizione({ reduced, done, root }) {
  RM = reduced; onDone = done || onDone;
  dlg = root; dlg.classList.add('isc-vivo');
  dlg.innerHTML = `<div class="isc-paper">
    <header class="isc-head"><p class="isc-tit" id="iscT">Foglio d'iscrizione</p><p class="isc-kick">${SCUOLA.nome}, ${SCUOLA.via}</p></header>
    <ol class="isc-steps">${STEPS.map(s => `<li>${s}</li>`).join('')}</ol>
    <div class="isc-body"></div>
    <footer class="isc-foot"><button type="button" class="btn btn-linea isc-back">Indietro</button><p class="isc-n"></p><button type="button" class="btn btn-vai isc-next">Avanti</button></footer>
  </div>`;
  body = $('.isc-body', dlg);
  nuovo(null);
  render(false);
  $('.isc-back', dlg).addEventListener('click', () => { if (step > 1) { step--; render(); } });
  $('.isc-next', dlg).addEventListener('click', () => { if (!validate()) return; if (step < 5) { step++; render(); } else confirm(); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-iscrivi]'); if (!b) return;
    openIscrizione(b.dataset.iscrivi || null);
  });
}
