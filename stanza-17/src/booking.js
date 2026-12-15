/* Dietro la porta: modulo di ingresso in 5 passi e ordine di missione. Tutto resta nel browser. */
import { gsap } from 'gsap';
import { STANZE, PREZZO, MIN_G, MAX_G, ORARI, PASSO_TURNI, INFO, pad, hhmm, esc } from './data.js';
import { sound } from './sound.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const K_OCC = 'stanza17:occupati', K_ULT = 'stanza17:ultima';
const mem = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const GG = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
const GGL = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
const MM = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const RM = () => document.documentElement.classList.contains('rm');

const giorni = () => { const o = new Date(); o.setHours(0, 0, 0, 0); return Array.from({ length: 14 }, (_, i) => { const d = new Date(o); d.setDate(d.getDate() + i); return d; }); };
const turni = d => { const o = ORARI[d.getDay()]; if (!o) return []; const out = []; for (let m = o[0]; m + 60 <= o[1]; m += PASSO_TURNI) out.push(hhmm(m)); return out; };
const occupati = () => mem.get(K_OCC, []);
const pieno = (st, g, t) => occupati().includes(`${st}|${g}|${t}`) || hash(st + g + t) % 4 === 0;
const livello = n => `<span class="liv" role="img" aria-label="Difficoltà ${n} su 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;

const PASSI = ['Stanza', 'Giorno', 'Turno', 'Squadra', 'Dati'];
let sel, passo, el, chiudi = () => {}, ics = '', icsUrl = null;

const nuovo = () => ({ stanza: null, giorno: null, turno: null, gioc: 4, nome: '', tel: '', mail: '' });

export function initPrenota(root, { onClose }) {
  el = root; chiudi = onClose;
  sel = nuovo(); passo = 0;
  el.innerHTML = `
  <div class="pr-luce" aria-hidden="true"></div>
  <div class="pr-in">
    <aside class="pr-lato">
      <p class="pr-k">Stanza 17 · modulo di ingresso</p>
      <h2 class="pr-t" id="prTitolo">Siete dentro. <br>Ora scegliete il turno.</h2>
      <dl class="pr-rias" id="prRias"></dl>
      <p class="pr-nota">Demo: nessun dato inviato. La prenotazione resta in questo browser.</p>
    </aside>
    <form class="pr-foglio" id="prForm" novalidate aria-labelledby="prTitolo">
      <ol class="pr-passi" id="prPassi"></ol>
      <div class="pr-corpo" id="prCorpo" tabindex="-1"></div>
      <p class="pr-err" id="prErr" role="alert"></p>
      <div class="pr-piede">
        <button type="button" class="tasto tasto-v" id="prIndietro">Indietro</button>
        <button type="submit" class="tasto tasto-r" id="prAvanti">Avanti</button>
      </div>
    </form>
    <section class="pr-ordine" id="prOrdine" hidden tabindex="-1" aria-labelledby="ordTitolo"></section>
  </div>
  <button type="button" class="pr-x tasto tasto-v" id="prChiudi">Torna nella stanza</button>`;
  $('#prChiudi', el).addEventListener('click', () => chiudi());
  $('#prIndietro', el).addEventListener('click', () => { if (passo > 0) vai(passo - 1); else chiudi(); });
  $('#prForm', el).addEventListener('submit', e => { e.preventDefault(); avanti(); });
  $('#prPassi', el).addEventListener('click', e => { const b = e.target.closest('button'); if (b && +b.dataset.p < passo) vai(+b.dataset.p); });
  render();
}

export function preseleziona(stanza, gioc) {
  if (stanza) sel.stanza = stanza;
  if (gioc) sel.gioc = gioc;
  passo = sel.stanza ? 1 : 0;
  $('#prOrdine', el).hidden = true; $('#prForm', el).hidden = false;
  $('#prTitolo', el).innerHTML = 'Siete dentro. <br>Ora scegliete il turno.';
  render();
}
export const focusPrimo = () => $('#prCorpo', el).focus({ preventScroll: true });

function riassunto() {
  const st = STANZE.find(s => s.id === sel.stanza);
  const d = sel.giorno ? new Date(sel.giorno + 'T12:00') : null;
  const righe = [
    ['Stanza', st ? st.nome : '—'],
    ['Giorno', d ? `${GGL[d.getDay()]} ${d.getDate()} ${MM[d.getMonth()]}` : '—'],
    ['Turno', sel.turno ? `ore ${sel.turno}` : '—'],
    ['Squadra', `${sel.gioc} giocatori · ${PREZZO[sel.gioc]} € a testa`],
    ['Totale sul posto', `${PREZZO[sel.gioc] * sel.gioc} €`]
  ];
  $('#prRias', el).innerHTML = righe.map(([a, b]) => `<div class="${b === '—' ? 'vuoto' : ''}"><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
}

function render() {
  $('#prPassi', el).innerHTML = PASSI.map((p, i) => `<li class="${i === passo ? 'ora' : i < passo ? 'fatto' : ''}"><button type="button" data-p="${i}" ${i < passo ? '' : 'tabindex="-1"'} aria-current="${i === passo ? 'step' : 'false'}"><span>${i + 1}</span>${p}</button></li>`).join('');
  const c = $('#prCorpo', el);
  $('#prErr', el).textContent = '';
  $('#prIndietro', el).textContent = passo === 0 ? 'Torna nella stanza' : 'Indietro';
  $('#prAvanti', el).textContent = passo === 4 ? 'Conferma la missione' : 'Avanti';
  if (passo === 0) {
    c.innerHTML = `<fieldset><legend>Quale stanza</legend><div class="op-lista">${STANZE.map(s => `
      <label class="op op-stanza"><input type="radio" name="stanza" value="${s.id}" ${sel.stanza === s.id ? 'checked' : ''}>
        <span class="op-tab">${s.etichetta}</span><b>${s.nome}</b><small>${esc(s.sotto)}</small>${livello(s.difficolta)}</label>`).join('')}</div></fieldset>`;
    $$('input', c).forEach(i => i.addEventListener('change', () => { sel.stanza = i.value; sel.turno = null; riassunto(); }));
  }
  if (passo === 1) {
    c.innerHTML = `<fieldset><legend>Quale giorno</legend><p class="op-nota">Prossimi 14 giorni. Il lunedì siamo chiusi.</p><div class="op-giorni">${giorni().map(d => {
      const v = iso(d), ch = !ORARI[d.getDay()];
      return `<label class="op op-g ${ch ? 'chiuso' : ''}"><input type="radio" name="giorno" value="${v}" ${ch ? 'disabled' : ''} ${sel.giorno === v ? 'checked' : ''}><span>${GG[d.getDay()]}</span><b>${d.getDate()}</b><small>${ch ? 'chiuso' : MM[d.getMonth()].slice(0, 3)}</small></label>`;
    }).join('')}</div></fieldset>`;
    $$('input', c).forEach(i => i.addEventListener('change', () => { sel.giorno = i.value; sel.turno = null; riassunto(); }));
  }
  if (passo === 2) {
    const d = new Date(sel.giorno + 'T00:00'), now = new Date();
    const lista = turni(d).filter(t => !(iso(d) === iso(now) && +t.slice(0, 2) * 60 + +t.slice(3) <= now.getHours() * 60 + now.getMinutes()));
    c.innerHTML = `<fieldset><legend>Quale turno</legend><p class="op-nota">Ogni turno dura 60 minuti. Arrivate 10 minuti prima.</p>${lista.length ? `<div class="op-turni">${lista.map(t => {
      const p = pieno(sel.stanza, sel.giorno, t);
      return `<label class="op op-t ${p ? 'pieno' : ''}"><input type="radio" name="turno" value="${t}" ${p ? 'disabled' : ''} ${sel.turno === t ? 'checked' : ''}><b>${t}</b><small>${p ? 'occupato' : 'libero'}</small></label>`;
    }).join('')}</div>` : '<p class="op-vuoto">Per oggi i turni sono finiti. Tornate indietro e scegliete un altro giorno.</p>'}</fieldset>`;
    $$('input', c).forEach(i => i.addEventListener('change', () => { sel.turno = i.value; riassunto(); }));
  }
  if (passo === 3) {
    c.innerHTML = `<fieldset><legend>Quanti siete</legend><p class="op-nota">Da 2 a 6. Più siete, meno paga ciascuno.</p>
      <div class="gioc">
        <button type="button" class="tasto tasto-q" data-d="-1" aria-label="Un giocatore in meno"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12" stroke="currentColor" stroke-width="2.4"/></svg></button>
        <output class="gioc-n" aria-live="polite"><b>${sel.gioc}</b> giocatori</output>
        <button type="button" class="tasto tasto-q" data-d="1" aria-label="Un giocatore in più"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M10 4v12" stroke="currentColor" stroke-width="2.4"/></svg></button>
      </div>
      <table class="listino"><caption class="vh">Prezzo a persona</caption><tr><th scope="row">Giocatori</th>${Object.keys(PREZZO).map(n => `<td class="${+n === sel.gioc ? 'on' : ''}">${n}</td>`).join('')}</tr><tr><th scope="row">A persona</th>${Object.values(PREZZO).map((p, i) => `<td class="${i + MIN_G === sel.gioc ? 'on' : ''}">${p} €</td>`).join('')}</tr></table>
      <p class="tot"><span>Totale da pagare sul posto</span><b>${PREZZO[sel.gioc] * sel.gioc} €</b></p></fieldset>`;
    $$('.gioc button', c).forEach(b => b.addEventListener('click', () => {
      const n = sel.gioc + +b.dataset.d; if (n < MIN_G || n > MAX_G) { sound.nope(); return; }
      sel.gioc = n; sound.tick(n); render();
      $(`.gioc button[data-d="${b.dataset.d}"]`, el).focus();
    }));
  }
  if (passo === 4) {
    c.innerHTML = `<fieldset><legend>Chi prenota</legend>
      <div class="campo"><label for="fNome">Nome e cognome</label><input id="fNome" autocomplete="name" value="${esc(sel.nome)}" aria-describedby="eNome"><p class="campo-e" id="eNome"></p></div>
      <div class="campo"><label for="fTel">Telefono</label><input id="fTel" type="tel" inputmode="tel" autocomplete="tel" value="${esc(sel.tel)}" aria-describedby="eTel"><p class="campo-e" id="eTel"></p></div>
      <div class="campo"><label for="fMail">Email</label><input id="fMail" type="email" autocomplete="email" value="${esc(sel.mail)}" aria-describedby="eMail"><p class="campo-e" id="eMail"></p></div>
      <p class="op-nota">Demo: nessun dato inviato. I dati restano in questo browser.</p></fieldset>`;
    [['fNome', 'nome'], ['fTel', 'tel'], ['fMail', 'mail']].forEach(([id, k]) => {
      const i = $('#' + id, c);
      i.addEventListener('input', () => { sel[k] = i.value; sound.key(); });
      i.addEventListener('blur', () => { if (i.value) valida(k); });
    });
  }
  riassunto();
}

const REGOLE = {
  nome: ['fNome', 'eNome', v => v.trim().split(/\s+/).length >= 2 && v.trim().length >= 5 ? '' : 'Scrivete nome e cognome.'],
  tel: ['fTel', 'eTel', v => { const n = v.replace(/[\s.\-()/]/g, '').replace(/^(\+39|0039)/, ''); return /^\d{9,11}$/.test(n) ? '' : 'Serve un numero italiano valido, ad esempio 333 123 4567.'; }],
  mail: ['fMail', 'eMail', v => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()) ? '' : 'L\'email non sembra completa: manca la @ o il dominio.']
};
function valida(k) {
  const [i, e, f] = REGOLE[k]; const inp = $('#' + i, el), m = f(inp.value);
  $('#' + e, el).textContent = m; inp.setAttribute('aria-invalid', m ? 'true' : 'false'); return !m;
}

function avanti() {
  const err = $('#prErr', el);
  const manca = [() => !sel.stanza && 'Scegliete una stanza.', () => !sel.giorno && 'Scegliete un giorno.', () => !sel.turno && 'Scegliete un turno libero.', () => false][passo];
  if (manca && manca()) { err.textContent = manca(); sound.nope(); scuoti(); return; }
  if (passo === 4) {
    const ok = Object.keys(REGOLE).map(valida);
    if (!ok.every(Boolean)) { err.textContent = 'Controllate i campi segnati.'; sound.nope(); scuoti(); $('[aria-invalid="true"]', el)?.focus(); return; }
    conferma(); return;
  }
  vai(passo + 1);
}
function scuoti() { if (!RM()) gsap.fromTo('#prForm', { x: 0 }, { x: 8, duration: .06, yoyo: true, repeat: 3, clearProps: 'x' }); }

function vai(n) {
  const c = $('#prCorpo', el), dir = n > passo ? 1 : -1;
  const cambio = () => { passo = n; render(); c.focus({ preventScroll: true }); };
  if (RM()) { cambio(); return; }
  gsap.to(c, { clipPath: dir > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)', duration: .28, ease: 'power2.in', onComplete: () => {
    cambio();
    gsap.fromTo(c, { clipPath: dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: .4, ease: 'power3.out', clearProps: 'clipPath' });
  } });
}

function conferma() {
  const st = STANZE.find(s => s.id === sel.stanza);
  const d = new Date(sel.giorno + 'T00:00');
  const codice = 'S17-' + st.id.slice(0, 2).toUpperCase() + '-' + String(1000 + Math.floor(Math.random() * 9000));
  const occ = occupati(); occ.push(`${sel.stanza}|${sel.giorno}|${sel.turno}`); mem.set(K_OCC, occ);
  const [h, m] = sel.turno.split(':').map(Number);
  const ini = new Date(d); ini.setHours(h, m - 10);
  const fin = new Date(d); fin.setHours(h + 1, m + 15);
  const f = x => `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}T${pad(x.getHours())}${pad(x.getMinutes())}00`;
  const now = new Date();
  const utc = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;
  ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Stanza 17 demo Apex Media//IT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT', `UID:${codice}@stanza17.demo`, `DTSTAMP:${utc}`, `DTSTART:${f(ini)}`, `DTEND:${f(fin)}`,
    `SUMMARY:Stanza 17 · ${st.nome}`, 'LOCATION:Via dei Mercanti 17\\, Alessandria (indirizzo dimostrativo)',
    `DESCRIPTION:Missione ${codice}. ${sel.gioc} giocatori\\, ${PREZZO[sel.gioc] * sel.gioc} € da pagare sul posto. Arrivate 10 minuti prima. Demo: prenotazione non reale.`,
    'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Stanza 17 tra due ore', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  if (icsUrl) URL.revokeObjectURL(icsUrl);
  icsUrl = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  mem.set(K_ULT, { codice, stanza: st.nome, giorno: sel.giorno, turno: sel.turno, gioc: sel.gioc });

  const righe = [
    ['Stanza', st.nome],
    ['Quando', `${GGL[d.getDay()]} ${d.getDate()} ${MM[d.getMonth()]}, ore ${sel.turno}`],
    ['Presentarsi', `alle ${pad(ini.getHours())}:${pad(ini.getMinutes())}, ${INFO.via}`],
    ['Squadra', `${sel.gioc} giocatori`],
    ['Da pagare sul posto', `${PREZZO[sel.gioc] * sel.gioc} € (${PREZZO[sel.gioc]} € a testa)`],
    ['Capo missione', sel.nome.trim()]
  ];
  const o = $('#prOrdine', el);
  o.innerHTML = `<div class="ord-foglio">
    <p class="ord-k">Stanza 17 · Alessandria · riservato</p>
    <h2 id="ordTitolo">Ordine di missione</h2>
    <p class="ord-cod">Codice <b>${codice}</b></p>
    <dl class="ord-dati">${righe.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
    <p class="ord-txt">Il game master vi aspetta. Lasciate telefoni e giacche nell'armadietto: dentro non servono.</p>
    <div class="ord-az">
      <a class="tasto tasto-r" href="${icsUrl}" download="stanza-17-${codice}.ics">Aggiungi al calendario (.ics)</a>
      <button type="button" class="tasto tasto-v" id="ordAltro">Prenota un altro turno</button>
      <button type="button" class="tasto tasto-v" id="ordStanza">Torna nella stanza</button>
    </div>
    <p class="ord-nota">Demo: nessun dato inviato. Il turno risulta occupato solo in questo browser. ${INFO.disclaimer}</p>
    <div class="ord-timbro" aria-hidden="true"><span>Approvato</span><small>Stanza 17</small></div>
  </div>`;
  $('#prForm', el).hidden = true; o.hidden = false;
  $('#prTitolo', el).innerHTML = 'Missione confermata. <br>Ci vediamo alla porta.';
  $('#ordAltro', o).addEventListener('click', () => { sel = nuovo(); passo = 0; $('#prTitolo', el).innerHTML = 'Siete dentro. <br>Ora scegliete il turno.'; o.hidden = true; $('#prForm', el).hidden = false; render(); focusPrimo(); });
  $('#ordStanza', o).addEventListener('click', () => chiudi());
  o.focus({ preventScroll: true });
  if (!RM()) {
    const tl = gsap.timeline();
    tl.from('.ord-foglio', { y: 40, rotate: -2, opacity: 0, duration: .6, ease: 'power3.out' })
      .from('.ord-dati > div', { opacity: 0, x: -10, stagger: .07, duration: .3 }, '-=.2')
      .from('.ord-timbro', { scale: 2.6, opacity: 0, rotate: -40, duration: .35, ease: 'power4.in', onComplete: () => sound.stamp() }, '+=.1');
  } else sound.stamp();
}
