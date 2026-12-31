/* Prenotazione: foglio appuntamento in 6 passi, tutto nel browser (demo: niente viene inviato). */
import { gsap } from 'gsap';
import { byId, ARTISTS, ZONES, price, hours, hoursTxt, eur, esc, r5 } from './data.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('agocarta:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('agocarta:' + k, JSON.stringify(v)); } catch (e) {} }
};
const DAYS = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
const MONTHS = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967295; };
const fmtDate = k => { const [y, m, d] = k.split('-').map(Number); const dt = new Date(y, m - 1, d); return `${DAYS[dt.getDay()]} ${d} ${MONTHS[m - 1]}`; };
const flashSvg = f => `<svg viewBox="0 0 120 120" aria-hidden="true">${f.svg}</svg>`;

let bk = {}, step = 0, done = false, RM = false, pickFlash = () => {}, ret = null;
let dlg, body;

function bkPrice() {
  const cx = bk.kind === 'flash' ? byId[bk.flash].cx : 1.5;
  const zf = (ZONES.find(z => z.n === bk.zone) || { f: 1 }).f;
  const p = price(cx, bk.size || 8, zf);
  return { lo: Math.max(80, r5(p * 0.9)), hi: r5(p * 1.15), p, h: hours(p) };
}

/* feste nazionali a data fissa: studio chiuso */
const FESTE = ['01-01', '01-06', '04-25', '05-01', '06-02', '08-15', '11-01', '12-08', '12-25', '12-26'];
const STEPS = [
  { t: 'Cosa tatuiamo', r() {
      return `<h3>Cosa tatuiamo</h3><div class="opts">
        ${bk.flash ? `<button type="button" class="opt" data-k="flash" aria-pressed="${bk.kind === 'flash'}">${flashSvg(byId[bk.flash])}<span><b>${esc(byId[bk.flash].name)}</b><small>Flash dal foglio, ${byId[bk.flash].style}</small></span></button>` : ''}
        <button type="button" class="opt" data-k="pick" aria-pressed="false"><span><b>${bk.flash ? 'Scegli un altro flash' : 'Scegli un flash'}</b><small>Torna al foglio appeso e tocca un disegno</small></span></button>
        <button type="button" class="opt" data-k="custom" aria-pressed="${bk.kind === 'custom'}"><span><b>Un'idea mia</b><small>La disegniamo insieme in consulenza</small></span></button>
      </div>
      <div id="customBox" ${bk.kind === 'custom' ? '' : 'hidden'}>
        <div class="fld"><label for="desc">Raccontaci l'idea</label><textarea id="desc" placeholder="Per esempio: un ramo d'ulivo sottile che gira intorno al polso">${esc(bk.desc || '')}</textarea><p class="err" id="descE"></p></div>
        <div class="fld"><label for="ref">Un riferimento (facoltativo)</label><input type="file" id="ref" accept="image/*"><p class="note">L'immagine resta nel tuo browser: nella demo non viene inviata.</p>${bk.img ? `<img class="prev" src="${bk.img}" alt="Anteprima del riferimento">` : ''}</div>
      </div>`;
    },
    b() {
      $$('.opt', body).forEach(o => o.addEventListener('click', () => {
        if (o.dataset.k === 'pick') { close(); pickFlash(); return; }
        bk.kind = o.dataset.k; render();
      }));
      $('#desc')?.addEventListener('input', e => bk.desc = e.target.value);
      $('#ref')?.addEventListener('change', e => { const f = e.target.files[0]; if (f) { bk.img = URL.createObjectURL(f); render(); } });
    },
    v() { if (!bk.kind) return 'Scegli un flash oppure "Un\'idea mia".'; if (bk.kind === 'custom' && (bk.desc || '').trim().length < 8) { $('#descE').textContent = 'Scrivi almeno una frase: soggetto, stile o dove lo vorresti.'; return false; } return true; } },
  { t: 'Artista', r() {
      const sug = bk.kind === 'flash' ? ARTISTS.find(a => a.style === byId[bk.flash].style)?.id : null;
      return `<h3>Con chi</h3><div class="opts">${ARTISTS.map(a => `<button type="button" class="opt opt-a" data-a="${a.id}" aria-pressed="${bk.artist === a.id}"><img src="assets/img/${a.img}-s.webp" alt=""><span><b>${a.n}${a.id === sug ? ' <em>consigliato per questo disegno</em>' : ''}</b><small>${esc(a.who)}</small></span></button>`).join('')}</div>`;
    },
    b() { $$('.opt', body).forEach(o => o.addEventListener('click', () => { bk.artist = o.dataset.a; bk.date = bk.time = null; render(); })); },
    v() { return bk.artist ? true : 'Scegli l\'artista.'; } },
  { t: 'Zona e misura', r() {
      const q = bkPrice();
      return `<h3>Dove e quanto grande</h3>
      <div class="fld"><label for="zn">Zona del corpo</label><select id="zn"><option value="">Scegli</option>${ZONES.map(z => `<option ${bk.zone === z.n ? 'selected' : ''}>${z.n}</option>`).join('')}</select></div>
      <div class="fld"><label for="sz">Misura: <b id="szO">${bk.size || 8} cm</b></label><input type="range" id="sz" min="4" max="30" value="${bk.size || 8}"></div>
      <p class="bk-q" id="bkQ">${eur(q.lo)} – ${eur(q.hi)}</p><p id="bkH">Seduta di ${hoursTxt(q.h)}.</p>`;
    },
    b() {
      const upd = () => { const q = bkPrice(); $('#bkQ').textContent = `${eur(q.lo)} – ${eur(q.hi)}`; $('#bkH').textContent = `Seduta di ${hoursTxt(q.h)}.`; $('#szO').textContent = bk.size + ' cm'; };
      $('#zn').addEventListener('change', e => { bk.zone = e.target.value; upd(); });
      $('#sz').addEventListener('input', e => { bk.size = +e.target.value; upd(); });
      bk.size = bk.size || 8;
    },
    v() { return bk.zone ? true : 'Scegli la zona del corpo.'; } },
  { t: 'Data', r() {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const first = new Date(today); first.setDate(first.getDate() + 1);
      const days = []; for (let i = 0; i < 30; i++) { const d = new Date(first); d.setDate(first.getDate() + i); days.push(d); }
      const pad = (days[0].getDay() + 6) % 7;
      const taken = store.get('taken', []);
      const h = bkPrice().h;
      const cells = days.map(d => {
        const k = ymd(d), closed = d.getDay() === 0 || d.getDay() === 1 || FESTE.includes(k.slice(5)), full = hash(bk.artist + k) < 0.3;
        return `<button type="button" data-d="${k}" ${closed || full ? 'disabled' : ''} aria-pressed="${bk.date === k}" aria-label="${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}${closed ? ', chiuso' : full ? ', pieno' : ''}">${d.getDate()}</button>`;
      });
      let slots = '';
      if (bk.date) {
        const opts = h > 3 ? ['11:00'] : ['11:00', '14:30', '17:30'];
        slots = `<p class="slot-h">Orario per ${fmtDate(bk.date)}</p><div class="slots">${opts.map(t => { const busy = hash(bk.artist + bk.date + t) < 0.35 || taken.includes(bk.artist + bk.date + t); return `<button type="button" data-t="${t}" ${busy ? 'disabled aria-label="' + t + ', occupato"' : ''} aria-pressed="${bk.time === t}">${t}</button>`; }).join('')}</div>${h > 3 ? '<p class="note">Seduta lunga: si parte solo al mattino.</p>' : ''}`;
      }
      return `<h3>Quando</h3><p>${MONTHS[days[0].getMonth()]} – ${MONTHS[days[29].getMonth()]}. Chiuso domenica, lunedì e nei giorni di festa.</p>
        <div class="cal">${['L', 'M', 'M', 'G', 'V', 'S', 'D'].map(x => `<span class="dw" aria-hidden="true">${x}</span>`).join('')}${'<span></span>'.repeat(pad)}${cells.join('')}</div>${slots}`;
    },
    b() {
      $$('.cal button', body).forEach(b => b.addEventListener('click', () => { bk.date = b.dataset.d; bk.time = null; render(); $('.slots button:not(:disabled)', body)?.focus(); }));
      $$('.slots button', body).forEach(b => b.addEventListener('click', () => { bk.time = b.dataset.t; $$('.slots button', body).forEach(x => x.setAttribute('aria-pressed', x === b)); }));
    },
    v() { return bk.date && bk.time ? true : 'Scegli giorno e orario.'; } },
  { t: 'I tuoi dati', r() {
      return `<h3>Chi sei</h3>
      <div class="fld"><label for="nm">Nome e cognome</label><input id="nm" autocomplete="name" value="${esc(bk.nome || '')}"><p class="err"></p></div>
      <div class="fld"><label for="tl">Telefono</label><input id="tl" type="tel" inputmode="tel" autocomplete="tel" value="${esc(bk.tel || '')}"><p class="err"></p></div>
      <div class="fld"><label for="em">Email</label><input id="em" type="email" autocomplete="email" value="${esc(bk.email || '')}"><p class="err"></p></div>
      <label class="chk"><input type="checkbox" id="ad" ${bk.adult ? 'checked' : ''}><span>Ho almeno 18 anni e porterò un documento d'identità.</span></label>
      <label class="chk"><input type="checkbox" id="pv" ${bk.priv ? 'checked' : ''}><span>Accetto che lo studio mi contatti per questa prenotazione.</span></label>
      <p class="demo-n">Demo: nessun dato inviato. Quello che scrivi resta nel tuo browser.</p>`;
    },
    b() {
      $('#nm').addEventListener('input', e => bk.nome = e.target.value);
      $('#tl').addEventListener('input', e => bk.tel = e.target.value);
      $('#em').addEventListener('input', e => bk.email = e.target.value);
      $('#ad').addEventListener('change', e => bk.adult = e.target.checked);
      $('#pv').addEventListener('change', e => bk.priv = e.target.checked);
    },
    v() {
      let ok = true;
      const chk = (id, good, msg) => { const f = $('#' + id).closest('.fld'); f.classList.toggle('bad', !good); f.querySelector('.err').textContent = good ? '' : msg; if (!good && ok) { $('#' + id).focus(); ok = false; } };
      chk('nm', (bk.nome || '').trim().length > 2, 'Scrivi nome e cognome.');
      chk('tl', /^[+\d][\d\s]{7,14}$/.test((bk.tel || '').trim()), 'Serve un numero valido, per esempio 333 123 4567.');
      chk('em', /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test((bk.email || '').trim()), 'Controlla l\'email: manca qualcosa.');
      if (!ok) return false;
      if (!bk.adult) return 'Tatuiamo solo maggiorenni: conferma di avere almeno 18 anni.';
      if (!bk.priv) return 'Serve il consenso per poterti ricontattare.';
      return true;
    } },
  { t: 'Riepilogo', r() {
      const q = bkPrice(), a = ARTISTS.find(x => x.id === bk.artist);
      const what = bk.kind === 'flash' ? byId[bk.flash].name : 'Idea personalizzata';
      return `<h3>Controlla e conferma</h3><dl class="sum">
        <div><dt>Disegno</dt><dd>${esc(what)}</dd></div>
        <div><dt>Artista</dt><dd>${a.n}</dd></div>
        <div><dt>Zona e misura</dt><dd>${esc(bk.zone)}, ${bk.size} cm</dd></div>
        <div><dt>Quando</dt><dd>${fmtDate(bk.date)}, ore ${bk.time}</dd></div>
        <div><dt>Durata stimata</dt><dd>${hoursTxt(q.h)}</dd></div>
        <div><dt>Prezzo indicativo</dt><dd>${eur(q.lo)} – ${eur(q.hi)}</dd></div>
        <div><dt>Caparra adesso</dt><dd>50 €</dd></div>
        <div><dt>Il giorno della seduta</dt><dd>${eur(q.lo - 50)} – ${eur(q.hi - 50)}</dd></div>
      </dl><p class="demo-n">Demo: nessun pagamento e nessun dato inviato. La caparra di 50 € verrebbe scalata dal prezzo finale.</p>`;
    }, b() {}, v() { return true; } }
];

function render(dir = 0) {
  const S = STEPS[step];
  body.innerHTML = S.r(); S.b();
  $('#bkProg').innerHTML = STEPS.map((s, i) => `<li class="${i < step ? 'done' : i === step ? 'now' : ''}"></li>`).join('');
  $('#stepNo').textContent = `Passo ${step + 1} di ${STEPS.length}: ${S.t}`;
  $('#bkBack').disabled = step === 0;
  $('#bkNext').textContent = step === STEPS.length - 1 ? 'Conferma e versa la caparra' : 'Avanti';
  $('#bkNext').style.display = ''; done = false; $('#bkBack').textContent = 'Indietro';
  if (dir && !RM) gsap.from(body, { x: dir * 40, opacity: 0, duration: .35, ease: 'power3.out' });
  if (dir) { const h = $('h3', body); h?.setAttribute('tabindex', '-1'); h?.focus(); }
}
function err(msg) {
  let e = $('#bkErr'); if (!e) { e = document.createElement('p'); e.id = 'bkErr'; e.className = 'bk-err'; e.setAttribute('role', 'alert'); body.appendChild(e); }
  e.textContent = msg;
}
function close() {
  if (!dlg.open) return;
  if (RM) { dlg.close(); return; }
  gsap.to('.bk-in', { y: 40, opacity: 0, duration: .3, ease: 'power2.in', onComplete: () => { dlg.close(); gsap.set('.bk-in', { clearProps: 'all' }); } });
}

export function openBooking(pre = {}) {
  const last = store.get('bkdraft', {});
  bk = { nome: last.nome, tel: last.tel, email: last.email, ...pre };
  if (pre.src) delete bk.src;
  step = 0;
  if (bk.kind === 'flash' && bk.artist) step = 2;
  else if (bk.kind === 'flash') step = 1;
  ret = document.activeElement;
  render();
  dlg.showModal();
  if (!RM) gsap.fromTo('.bk-in', { y: 60, rotate: -2, opacity: 0 }, { y: 0, rotate: 0, opacity: 1, duration: .6, ease: 'expo.out' });
}

function confirm() {
  const code = 'AC-' + String(Math.floor(1000 + Math.random() * 9000));
  const taken = store.get('taken', []); taken.push(bk.artist + bk.date + bk.time); store.set('taken', taken);
  store.set('bkdraft', { nome: bk.nome, tel: bk.tel, email: bk.email });
  const q = bkPrice(), a = ARTISTS.find(x => x.id === bk.artist);
  const [y, m, d] = bk.date.split('-'); const [hh, mm] = bk.time.split(':');
  const p2 = n => String(n).padStart(2, '0');
  const endH = new Date(+y, +m - 1, +d, +hh, +mm + Math.round(q.h * 60));
  const end = `${endH.getFullYear()}${p2(endH.getMonth() + 1)}${p2(endH.getDate())}T${p2(endH.getHours())}${p2(endH.getMinutes())}00`;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ago e Carta demo//IT', 'BEGIN:VEVENT', `UID:${code}@agoecarta.demo`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`, `DTSTART;TZID=Europe/Rome:${y}${m}${d}T${hh}${mm}00`, `DTEND;TZID=Europe/Rome:${end}`, `SUMMARY:Tatuaggio con ${a.n} (Ago & Carta\\, demo)`, 'LOCATION:Vicolo del Torchio 7\\, Alessandria', `DESCRIPTION:Codice ${code}. Demo: nessuna prenotazione è stata inviata.`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  body.innerHTML = `<h3 tabindex="-1">Ci vediamo in studio</h3>
    <div class="ticket"><p class="tk-t">Ago &amp; Carta</p><p class="tk-c">${code}</p>
      <p>${esc(bk.nome)}</p><p>${fmtDate(bk.date)}, ore ${bk.time}, con ${a.n}</p><p>${esc(bk.zone)}, ${bk.size} cm. Saldo il giorno della seduta: ${eur(q.lo - 50)} – ${eur(q.hi - 50)}</p>
      <span class="tk-stamp" aria-hidden="true">caparra<br>50 €</span></div>
    <p>Due giorni prima ti scriveremmo con il disegno definitivo. Mangia prima di venire e porta un documento.</p>
    <a class="btn btn-ghost" href="${url}" download="ago-e-carta-${code}.ics">Aggiungi al calendario (.ics)</a>
    <p class="demo-n">Demo: nessun dato inviato, nessun pagamento. La prenotazione esiste solo in questo browser.</p>`;
  $('#bkProg').innerHTML = STEPS.map(() => '<li class="done"></li>').join('');
  $('#stepNo').textContent = 'Prenotazione registrata (demo)';
  $('#bkNext').style.display = 'none'; $('#bkBack').disabled = false; $('#bkBack').textContent = 'Torna al muro'; done = true;
  $('h3', body).focus();
  if (!RM) { gsap.from('.ticket', { y: 30, rotate: 3, opacity: 0, duration: .6, ease: 'back.out(1.6)' }); gsap.from('.tk-stamp', { scale: 2.4, opacity: 0, duration: .45, delay: .4, ease: 'power4.in' }); }
}

export function initBooking({ rm, pickFlash: pf }) {
  RM = rm; pickFlash = pf; dlg = $('#bk'); body = $('#bkBody');
  $('#bkNext').addEventListener('click', () => {
    const r = STEPS[step].v();
    if (r !== true) { if (typeof r === 'string') err(r); return; }
    if (step < STEPS.length - 1) { step++; render(1); body.scrollTop = 0; } else confirm();
  });
  $('#bkBack').addEventListener('click', () => { if (done) { close(); return; } if (step > 0) { step--; render(-1); } });
  $('#bkClose').addEventListener('click', close);
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dlg.addEventListener('close', () => ret?.focus?.({ preventScroll: true }));
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  $('#bkForm').addEventListener('submit', e => e.preventDefault());
}
