/* "Salta la cassetta": tutti i dischi in elenco, con cerca e filtri, più il negozio
   (orari, indirizzo, scala delle condizioni, spedizione, domande). */
import { gsap } from 'gsap';
import { DISCHI, GENERI, GOLDMINE, FAQ, NEGOZIO, SPEDIZIONE, genere, esc, euro } from './data.js';
import { coverURL } from './covers.js';
import * as St from './store.js';

const $ = (s, r = document) => r.querySelector(s);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let el, opts, last;
const F = { q: '', g: 'tutti', sort: 'cassetta', disp: false };

export function initCatalog(o) {
  opts = o; el = $('#elenco');
  el.innerHTML = `
    <div class="el-in">
      <header class="el-head">
        <p class="el-k">Solco · ${'1.200'} dischi in negozio, ${DISCHI.length} nelle cassette online</p>
        <h2 id="elTitle">Tutto in elenco</h2>
        <button class="ui-btn" type="button" data-x>Torna alle cassette</button>
      </header>
      <nav class="el-jump" aria-label="Sezioni"><a href="#elDischi">Dischi</a><a href="#elNegozio">Il negozio</a><a href="#elCondizioni">Condizioni</a><a href="#elSpedizione">Spedizione</a><a href="#elFaq">Domande</a></nav>
      <section id="elDischi" class="el-sec">
        <div class="el-filters">
          <label class="srch"><span class="vh">Cerca</span><input type="search" id="elQ" placeholder="Cerca artista, titolo, anno…" autocomplete="off"></label>
          <div class="chips" role="group" aria-label="Genere">${[['tutti', 'Tutti'], ...GENERI.map(g => [g.id, g.nome])].map(([v, l]) => `<button type="button" class="chip" data-g="${v}" aria-pressed="${v === 'tutti'}">${esc(l)}</button>`).join('')}</div>
          <label class="sel"><span>Ordina</span><select id="elSort"><option value="cassetta">Come in cassetta</option><option value="asc">Prezzo crescente</option><option value="desc">Prezzo decrescente</option><option value="anno">Anno</option><option value="nuovi">Appena arrivati</option></select></label>
          <label class="tg"><input type="checkbox" id="elDisp"> Solo disponibili</label>
        </div>
        <p class="el-count" id="elCount" aria-live="polite"></p>
        <ul class="el-list" id="elList"></ul>
      </section>
      <section id="elNegozio" class="el-sec el-shop">
        <div class="el-photos">
          <img src="assets/img/vetrina-s.webp" srcset="assets/img/vetrina-s.webp 800w, assets/img/vetrina-l.webp 1120w" sizes="(max-width:760px) 90vw, 30vw" alt="La vetrina di Solco sotto i portici, nel pomeriggio" loading="lazy">
          <img src="assets/img/negozio-s.webp" srcset="assets/img/negozio-s.webp 800w, assets/img/negozio-l.webp 1344w" sizes="(max-width:760px) 90vw, 40vw" alt="Dentro il negozio: cassette di legno piene di dischi nella luce della vetrina" loading="lazy">
          <img src="assets/img/bancone-s.webp" srcset="assets/img/bancone-s.webp 800w, assets/img/bancone-l.webp 1024w" sizes="(max-width:760px) 90vw, 30vw" alt="Il bancone con la vecchia cassa e i dischi pronti da spedire" loading="lazy">
          <img src="assets/img/mani-s.webp" sizes="(max-width:760px) 45vw, 20vw" alt="Mani che sfogliano i dischi in una cassetta" loading="lazy">
          <img src="assets/img/dallalto-s.webp" sizes="(max-width:760px) 45vw, 20vw" alt="Una cassetta piena vista dall’alto, un disco tirato su" loading="lazy">
        </div>
        <div class="el-shop-tx">
          <h3>Il negozio</h3>
          <p>Una stanza, dodici cassette di legno e ${'1.200'} dischi scelti uno per uno. Compriamo collezioni, puliamo ogni vinile, lo ascoltiamo per intero e scriviamo com’è davvero. Online trovi una parte delle cassette: il resto ti aspetta qui.</p>
          <p class="addr mono">${esc(NEGOZIO.indirizzo)}</p>
          <dl class="hours">${NEGOZIO.orari.map(([g, o]) => `<div><dt>${g}</dt><dd>${o}</dd></div>`).join('')}</dl>
          <p class="mono dim">Vendi i tuoi dischi? Il sabato mattina valutiamo gratis, senza appuntamento.</p>
        </div>
      </section>
      <section id="elCondizioni" class="el-sec">
        <div class="el-cond-head"><div><h3>Come leggiamo le condizioni</h3>
        <p>Ogni disco passa sul nostro giradischi dall’inizio alla fine prima di entrare in cassetta. Scala Goldmine: una sigla per il vinile, una per la copertina. Nel dubbio scegliamo quella più bassa.</p></div>
        <img src="assets/img/giradischi-s.webp" alt="La puntina appoggiata su un disco che gira" loading="lazy"></div>
        <dl class="gm">${GOLDMINE.map(([s, n, t]) => `<div><dt><b>${s}</b> ${n}</dt><dd>${t}</dd></div>`).join('')}</dl>
      </section>
      <section id="elSpedizione" class="el-sec el-ship">
        <img src="assets/img/spedizione-s.webp" alt="Un disco che entra nella scatola rinforzata con gli angolari" loading="lazy">
        <div><h3>Spedizione e ritiro</h3>
        <p><b>${euro(SPEDIZIONE.costo)}</b> in scatola rinforzata con angolari, il disco fuori dalla copertina perché non si segni. <b>Gratis sopra ${euro(SPEDIZIONE.sogliaGratis)}.</b> Parte entro due giorni lavorativi.</p>
        <p><b>Ritiro in negozio gratis:</b> lo prepariamo in giornata e lo teniamo da parte sette giorni.</p>
        <p>Se arriva diverso da come l’abbiamo descritto, lo riprendiamo entro 14 giorni e ti rimborsiamo tutto.</p></div>
      </section>
      <section id="elFaq" class="el-sec">
        <h3>Domande</h3>
        ${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
      </section>
      <footer class="el-foot"><p>${esc(NEGOZIO.disclaimer)}</p></footer>
    </div>`;
  el.addEventListener('click', e => {
    if (e.target.closest('[data-x]')) return closeCatalog();
    const c = e.target.closest('.chip'); if (c) { F.g = c.dataset.g; el.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x === c)); list(); }
    const t = e.target.closest('[data-a]'); if (!t) return;
    const id = t.dataset.id;
    if (t.dataset.a === 'open') { closeCatalog(true); opts.openDisco(id); }
    if (t.dataset.a === 'cart') { St.addCart(id); list(); opts.toast('Aggiunto al carrello', 'carrello'); }
    if (t.dataset.a === 'wish') { const on = St.toggleWish(id); list(); opts.toast(on ? 'Aggiunto ai desideri' : 'Tolto dai desideri'); }
  });
  $('#elQ', el).addEventListener('input', e => { F.q = e.target.value.trim().toLowerCase(); list(); });
  $('#elSort', el).addEventListener('change', e => { F.sort = e.target.value; list(); });
  $('#elDisp', el).addEventListener('change', e => { F.disp = e.target.checked; list(); });
  el.addEventListener('keydown', e => { if (e.key === 'Escape') closeCatalog(); });
  St.onChange(() => { if (!el.hidden) list(); });
}

function list() {
  let ds = DISCHI.filter(d => (F.g === 'tutti' || d.genere === F.g) && (!F.disp || !St.venduto(d)) &&
    (!F.q || `${d.artista} ${d.titolo} ${d.anno} ${d.etichetta}`.toLowerCase().includes(F.q)));
  if (F.sort === 'asc') ds = [...ds].sort((a, b) => a.prezzo - b.prezzo);
  if (F.sort === 'desc') ds = [...ds].sort((a, b) => b.prezzo - a.prezzo);
  if (F.sort === 'anno') ds = [...ds].sort((a, b) => a.anno - b.anno);
  if (F.sort === 'nuovi') ds = [...ds].sort((a, b) => (b.stato === 'n') - (a.stato === 'n'));
  $('#elCount', el).textContent = `${ds.length} ${ds.length === 1 ? 'disco' : 'dischi'}`;
  $('#elList', el).innerHTML = ds.map(d => {
    const sold = St.venduto(d), w = St.inWish(d.id);
    return `<li class="row${sold ? ' is-sold' : ''}">
      <button class="r-cov" type="button" data-a="open" data-id="${d.id}" aria-label="Tira fuori ${esc(d.titolo)}"><img src="${coverURL(d)}" alt="" loading="lazy"></button>
      <button class="r-tx" type="button" data-a="open" data-id="${d.id}"><b>${esc(d.artista)}</b><span>${esc(d.titolo)}</span></button>
      <span class="r-meta mono">${esc(genere(d.genere).nome)} · ${d.anno}</span>
      <span class="r-gr mono" title="Vinile / Copertina">${d.vinile} / ${d.copertina}</span>
      <b class="r-pr mono">${sold ? 'Venduto' : euro(d.prezzo)}</b>
      <span class="r-act">
        <button class="ic${w ? ' is-on' : ''}" type="button" data-a="wish" data-id="${d.id}" aria-pressed="${w}" aria-label="Lista dei desideri"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>
        ${sold ? `<button class="lnk" type="button" data-a="open" data-id="${d.id}">Avvisami</button>` : St.inCart(d.id) ? '<span class="lnk dim">Nel carrello</span>' : `<button class="lnk or" type="button" data-a="cart" data-id="${d.id}">Al carrello</button>`}
      </span></li>`;
  }).join('') || '<li class="none">Nessun disco con questi filtri. In negozio ce ne sono altri 1.100: scrivici cosa cerchi.</li>';
}

export function openCatalog(sec) {
  last = document.activeElement;
  el.hidden = false; document.documentElement.classList.add('modal');
  list();
  gsap.fromTo(el, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: RM ? 0 : 0.45, ease: 'power3.out' });
  el.scrollTop = 0;
  if (sec) setTimeout(() => $(sec, el)?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }), 80);
  setTimeout(() => $('[data-x]', el).focus({ preventScroll: true }), 30);
}
export function closeCatalog(silent) {
  if (el.hidden) return;
  gsap.to(el, { autoAlpha: 0, y: 20, duration: RM || silent ? 0 : 0.3, onComplete: () => {
    el.hidden = true; document.documentElement.classList.remove('modal'); if (!silent) last?.focus?.({ preventScroll: true });
  } });
}
export const catalogOpen = () => !el.hidden;
