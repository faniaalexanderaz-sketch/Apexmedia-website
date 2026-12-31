/* Carrello, lista dei desideri e cassa finta (3 passi). Nessun dato viene inviato. */
import { gsap } from 'gsap';
import { disco, genere, esc, euro, SPEDIZIONE, NEGOZIO } from './data.js';
import { coverURL } from './covers.js';
import * as St from './store.js';

const $ = (s, r = document) => r.querySelector(s);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let el, body, title, opts, lastFocus = null;
const V = { view: 'cart', step: 0, dati: { consegna: 'spedizione', pagamento: 'carta' }, ordine: null };

export function initCart(o) {
  opts = o;
  el = $('#drawer'); body = $('#drBody'); title = $('#drTitle');
  el.addEventListener('click', e => {
    if (e.target === el || e.target.closest('[data-dr="close"]')) return closeDrawer();
    const t = e.target.closest('[data-a]'); if (!t) return;
    const a = t.dataset.a, id = t.dataset.id;
    if (a === 'rm') { St.removeCart(id); render(); }
    if (a === 'unwish') { St.toggleWish(id); render(); }
    if (a === 'tocart') { St.addCart(id); render(); opts.toast('Spostato nel carrello'); }
    if (a === 'open') { closeDrawer(); opts.openDisco(id); }
    if (a === 'checkout') { V.view = 'checkout'; V.step = 0; render(true); }
    if (a === 'back') { if (V.step > 0) V.step--; else V.view = 'cart'; render(true); }
    if (a === 'tab') { V.view = t.dataset.v; render(true); }
    if (a === 'shop') closeDrawer();
  });
  el.addEventListener('change', e => {
    const t = e.target;
    if (t.name === 'consegna' || t.name === 'pagamento') { V.dati[t.name] = t.value; render(); }
  });
  el.addEventListener('submit', e => { e.preventDefault(); next(e.target); });
  el.addEventListener('input', e => { if (e.target.value.trim() && e.target.checkValidity()) { e.target.removeAttribute('aria-invalid'); const er = $('#coErr'); if (er) er.textContent = ''; } });
  el.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
  St.onChange(() => { if (!el.hidden) render(); });
}

export function openDrawer(view = 'cart') {
  lastFocus = document.activeElement;
  V.view = view; if (view !== 'checkout') V.step = 0;
  el.hidden = false; document.documentElement.classList.add('modal');
  render(true);
  gsap.fromTo('#drPanel', { xPercent: 100 }, { xPercent: 0, duration: RM ? 0 : 0.55, ease: 'power3.out' });
  gsap.fromTo(el, { backgroundColor: 'rgba(17,17,16,0)' }, { backgroundColor: 'rgba(17,17,16,.55)', duration: RM ? 0 : 0.4 });
  setTimeout(() => $('#drPanel [data-dr="close"]').focus({ preventScroll: true }), 50);
}
export function closeDrawer() {
  if (el.hidden) return;
  gsap.to('#drPanel', { xPercent: 100, duration: RM ? 0 : 0.4, ease: 'power3.in', onComplete: () => {
    el.hidden = true; if (!$('#disco').hidden) return; document.documentElement.classList.remove('modal'); lastFocus?.focus?.({ preventScroll: true });
  } });
}

function row(d, mode) {
  const sold = St.venduto(d);
  return `<li class="it">
    <button class="it-cov" type="button" data-a="open" data-id="${d.id}" aria-label="Apri ${esc(d.titolo)}"><img src="${coverURL(d)}" alt=""></button>
    <div class="it-tx"><b>${esc(d.artista)}</b><span>${esc(d.titolo)}</span><small>${esc(genere(d.genere).nome)}, ${d.anno}. Vinile ${d.vinile}, copertina ${d.copertina}</small></div>
    <div class="it-r"><b class="mono">${euro(d.prezzo)}</b>
      ${mode === 'cart' ? `<button class="lnk" type="button" data-a="rm" data-id="${d.id}">Togli</button>` : `
        ${sold ? `<button class="lnk" type="button" data-a="open" data-id="${d.id}">${St.haAvviso(d.id) ? 'Avviso attivo' : 'Venduto, avvisami'}</button>`
               : St.inCart(d.id) ? '<span class="lnk dim">Nel carrello</span>' : `<button class="lnk or" type="button" data-a="tocart" data-id="${d.id}">Al carrello</button>`}
        <button class="lnk" type="button" data-a="unwish" data-id="${d.id}">Togli</button>`}
    </div></li>`;
}

function shipBar(t) {
  const k = Math.min(1, t.sub / SPEDIZIONE.sogliaGratis);
  return `<div class="shipbar"><p>${t.manca > 0 ? `Ancora <b>${euro(t.manca)}</b> e la spedizione è gratis.` : '<b>Spedizione gratis</b> sbloccata.'}</p>
    <span class="sb"><i style="transform:scaleX(${k})"></i></span></div>`;
}

function tabs() {
  const s = St.state();
  return `<div class="dr-tabs" role="tablist">
    <button role="tab" type="button" data-a="tab" data-v="cart" aria-selected="${V.view === 'cart'}">Carrello <span>${s.cart.length}</span></button>
    <button role="tab" type="button" data-a="tab" data-v="wish" aria-selected="${V.view === 'wish'}">Desideri <span>${s.wish.length}</span></button></div>`;
}

const EMPTY = (t, s) => `<div class="empty"><img src="assets/img/pila.webp" alt="" width="760" height="415" loading="lazy"><p><b>${t}</b>${s}</p>
  <button class="btn btn-or" type="button" data-a="shop">Torna a frugare</button></div>`;

function render(scrollTop) {
  const s = St.state();
  const T = St.totals(V.dati.consegna);
  let h = '';
  if (V.view === 'cart') {
    title.textContent = 'Il tuo carrello';
    h = tabs() + (T.items.length ? `
      ${shipBar(St.totals())}
      <ul class="items">${T.items.map(d => row(d, 'cart')).join('')}</ul>
      <div class="sum">
        <p><span>Dischi</span><b>${euro(T.sub)}</b></p>
        <p><span>Spedizione in scatola rinforzata</span><b>${T.sub >= SPEDIZIONE.sogliaGratis ? 'gratis' : euro(SPEDIZIONE.costo)}</b></p>
        <p class="dim"><span>o ritiro in negozio</span><b>gratis</b></p>
        <p class="tot"><span>Totale</span><b>${euro(St.totals().tot)}</b></p>
        <button class="btn btn-or wide" type="button" data-a="checkout">Vai alla cassa</button>
        <p class="note">Ogni disco è una copia unica: lo teniamo per te mentre completi l’ordine.</p>
      </div>` : EMPTY('Il carrello è vuoto,', ' i dischi ti aspettano nelle cassette.'));
  } else if (V.view === 'wish') {
    title.textContent = 'Lista dei desideri';
    const items = s.wish.map(disco).filter(Boolean);
    h = tabs() + (items.length ? `<ul class="items">${items.map(d => row(d, 'wish')).join('')}</ul>
      <p class="note">I desideri restano su questo dispositivo. Se un disco viene venduto, puoi chiedere di essere avvisato quando ne arriva un’altra copia.</p>`
      : EMPTY('Nessun desiderio,', ' per ora. Tocca il cuore su un disco per tenerlo d’occhio.'));
  } else if (V.view === 'checkout') {
    title.textContent = 'Cassa';
    h = checkout(T);
  } else if (V.view === 'done') {
    title.textContent = 'Ordine ricevuto';
    const o = V.ordine;
    h = `<div class="done">
      <p class="big">Grazie, ${esc(o.dati.nome.split(' ')[0])}.</p>
      <p>Ordine <b class="mono">${o.code}</b>, ${euro(o.tot)}</p>
      <p>${o.dati.consegna === 'ritiro' ? `Lo prepariamo oggi stesso: lo trovi al bancone in ${esc(NEGOZIO.indirizzo)}, lo teniamo da parte per sette giorni.` : 'Lo puliamo, lo riascoltiamo e lo imballiamo in scatola rinforzata: parte entro due giorni lavorativi.'}</p>
      <img src="assets/img/${o.dati.consegna === 'ritiro' ? 'bancone' : 'spedizione'}-s.webp" alt="" loading="lazy">
      <p class="note">Demo: nessun ordine è stato inviato e nessun pagamento è avvenuto. I dischi ora risultano venduti solo su questo dispositivo.</p>
      <button class="btn btn-or wide" type="button" data-a="shop">Torna alle cassette</button></div>`;
  }
  body.innerHTML = h;
  if (scrollTop) body.scrollTop = 0;
  opts.onCounts?.();
}

function checkout(T) {
  const steps = ['Consegna', 'Dati', 'Pagamento'];
  const d = V.dati;
  const prog = `<ol class="steps">${steps.map((s, i) => `<li class="${i === V.step ? 'on' : i < V.step ? 'ok' : ''}">${i + 1}. ${s}</li>`).join('')}</ol>`;
  let f = '';
  if (V.step === 0) f = `
    <fieldset class="opts"><legend>Come lo vuoi?</legend>
      <label class="opt"><input type="radio" name="consegna" value="spedizione" ${d.consegna === 'spedizione' ? 'checked' : ''}>
        <span><b>Spedizione in scatola rinforzata</b><small>Angolari, disco fuori dalla copertina. Parte entro 2 giorni lavorativi.</small></span>
        <em>${T.sub >= SPEDIZIONE.sogliaGratis ? 'gratis' : euro(SPEDIZIONE.costo)}</em></label>
      <label class="opt"><input type="radio" name="consegna" value="ritiro" ${d.consegna === 'ritiro' ? 'checked' : ''}>
        <span><b>Ritiro in negozio</b><small>${esc(NEGOZIO.indirizzo)}. Pronto in giornata, lo teniamo 7 giorni.</small></span><em>gratis</em></label>
    </fieldset>`;
  if (V.step === 1) f = `
    <div class="fields">
      ${field('nome', 'Nome e cognome', 'text', 'name', d.nome)}
      ${field('email', 'Email', 'email', 'email', d.email, 'Ti mandiamo qui la conferma.')}
      ${field('tel', 'Telefono', 'tel', 'tel', d.tel, 'Solo per la consegna o il ritiro.')}
      ${d.consegna === 'spedizione' ? `${field('ind', 'Indirizzo', 'text', 'street-address', d.ind)}
        <div class="two">${field('cap', 'CAP', 'text', 'postal-code', d.cap)}${field('citta', 'Città', 'text', 'address-level2', d.citta)}</div>` : ''}
    </div>`;
  if (V.step === 2) f = `
    <fieldset class="opts"><legend>Come paghi? (demo)</legend>
      <label class="opt"><input type="radio" name="pagamento" value="carta" ${d.pagamento === 'carta' ? 'checked' : ''}><span><b>Carta o Satispay</b><small>Nella demo non si inseriscono dati di pagamento: nessun addebito.</small></span></label>
      ${d.consegna === 'ritiro' ? `<label class="opt"><input type="radio" name="pagamento" value="negozio" ${d.pagamento === 'negozio' ? 'checked' : ''}><span><b>Paghi al ritiro</b><small>Contanti o carta al bancone.</small></span></label>` : ''}
    </fieldset>
    <div class="recap">${T.items.map(x => `<p><span>${esc(x.artista)}, ${esc(x.titolo)}</span><b>${euro(x.prezzo)}</b></p>`).join('')}
      <p><span>${d.consegna === 'ritiro' ? 'Ritiro in negozio' : 'Spedizione'}</span><b>${T.sped ? euro(T.sped) : 'gratis'}</b></p>
      <p class="tot"><span>Totale</span><b>${euro(T.tot)}</b></p></div>`;
  return `${prog}<form class="co" novalidate>${f}<p class="err" id="coErr" aria-live="polite"></p>
    <div class="co-foot"><button class="btn btn-ghost" type="button" data-a="back">Indietro</button>
    <button class="btn btn-or" type="submit">${V.step < 2 ? 'Continua' : `Conferma, ${euro(T.tot)}`}</button></div></form>`;
}

const field = (n, l, t, ac, v = '', hint = '') => `<label class="fld"><span>${l}</span>
  <input name="${n}" type="${t}" autocomplete="${ac}" value="${esc(v || '')}" required ${t === 'tel' ? 'inputmode="tel"' : ''}>${hint ? `<small>${hint}</small>` : ''}</label>`;

function next(form) {
  const err = $('#coErr');
  if (V.step === 1) {
    const bad = [...form.querySelectorAll('input')].find(i => !i.value.trim() || !i.checkValidity());
    [...form.querySelectorAll('input')].forEach(i => { V.dati[i.name] = i.value.trim(); i.toggleAttribute('aria-invalid', !i.value.trim() || !i.checkValidity()); });
    if (bad) { err.textContent = bad.type === 'email' && bad.value ? 'Controlla l’email.' : `Manca: ${bad.closest('label').querySelector('span').textContent.toLowerCase()}.`; bad.focus(); return; }
  }
  if (V.step === 2) {
    if (V.dati.consegna !== 'ritiro' && V.dati.pagamento === 'negozio') V.dati.pagamento = 'carta';
    V.ordine = St.ordina({ ...V.dati });
    V.view = 'done'; render(true); opts.onOrder?.(); return;
  }
  V.step++; render(true);
  setTimeout(() => body.querySelector('input')?.focus({ preventScroll: true }), 30);
}
