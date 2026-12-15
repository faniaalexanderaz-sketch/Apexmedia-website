/* "Salta l'esperienza": tutto il sito in una pagina semplice e leggibile, senza movimento. */
import { F, MISURE, EXTRA, LAB, OGGI, FM, VASCHETTE, ASPORTO_NOTA, TORTE, ORARI, INFO, FAQ, DISCLAIMER, TAGN, euro, euroShort, esc } from './data.js';

export function buildIndex(box) {
  const all = f => f.a.length ? f.a.join(', ') : 'nessuno dei 14 principali';
  box.innerHTML = `
  <div class="ix-top">
    <h2 id="ixTitle" tabindex="-1">Colata, senza effetti</h2>
    <button class="ui-btn" type="button" data-close-index>Torna al bancone</button>
  </div>
  <p class="ix-lead">Gelateria artigianale in ${INFO.via}, Alessandria. Qui trovi tutto in ordine: gusti, prezzi, orari, ordine della vaschetta.</p>
  <div class="ix-cta">
    <button class="btn btn-red" type="button" data-order="">Ordina una vaschetta da asporto</button>
    <button class="btn btn-ghost" type="button" data-open-banco="">Componi la coppetta</button>
  </div>
  <nav class="ix-jump" aria-label="Vai a un punto del bancone">
    ${[['vetrina', 'Vetrina'], ['coppetta', 'Coppetta'], ['laboratorio', 'Laboratorio'], ['tempo', 'Che tempo fa'], ['asporto', 'Asporto'], ['torte', 'Torte'], ['cassa', 'Orari'], ['domande', 'Domande']].map(([k, n]) => `<button type="button" data-ix-go="${k}">${n}</button>`).join('')}
  </nav>

  <section class="ix-sec"><h3>I 18 gusti di oggi</h3>
    <ul class="ix-flav">${F.map(f => `<li><b>${esc(f.n)}</b>${f.tg.length ? ` <span class="ix-tg">${f.tg.map(t => TAGN[t]).join(' · ')}</span>` : ''}<br>${esc(f.d)}<br><small>Allergeni: ${all(f)}.</small></li>`).join('')}</ul>
  </section>

  <section class="ix-sec"><h3>Coppetta o cono</h3>
    <ul class="ix-price">${MISURE.map(m => `<li><span>${m.n}, ${m.g}</span><b>${euro(m.p)}</b></li>`).join('')}
    <li><span>${EXTRA.panna.n} o ${EXTRA.granella.n.toLowerCase()}</span><b>+${euro(EXTRA.panna.p)}</b></li></ul>
    <p>Il cono contiene glutine. La granella è di nocciole.</p>
  </section>

  <section class="ix-sec"><h3>Il laboratorio</h3>
    <ol class="ix-lab">${LAB.map(l => `<li><b>${l.h} · ${esc(l.t)}</b><br>${esc(l.d)}</li>`).join('')}</ol>
  </section>

  <section class="ix-sec"><h3>Che tempo fa?</h3>
    <ul>${Object.values(OGGI).map(o => `<li><b>${o.n}</b>: ${FM[o.id].n}.</li>`).join('')}</ul>
  </section>

  <section class="ix-sec"><h3>Da portare a casa</h3>
    <p>${esc(ASPORTO_NOTA)}</p>
    <ul class="ix-price">${VASCHETTE.map(v => `<li><span>${v.short}, ${v.per}</span><b>${euroShort(v.p)}</b> <button type="button" class="ix-mini" data-order="${v.k}">Ordina</button></li>`).join('')}</ul>
    <h4>${TORTE.t}</h4>
    <p>${esc(TORTE.d)} ${esc(TORTE.come)} ${esc(TORTE.p[0].toUpperCase() + TORTE.p.slice(1))}.</p>
  </section>

  <section class="ix-sec"><h3>Orari e indirizzo</h3>
    <p><b>${INFO.via}, ${INFO.cap}</b><br>Telefono <a href="tel:+390131000000">${INFO.tel}</a> (${INFO.telNota})<br>${INFO.come}</p>
    <ul>${ORARI.map(o => `<li><b>${o.t}</b>: ${o.d}${o.n ? '. ' + o.n : ''}.</li>`).join('')}</ul>
  </section>

  <section class="ix-sec"><h3>Allergeni e domande</h3>
    <dl class="ix-faq">${FAQ.map(q => `<dt>${esc(q.q)}</dt><dd>${esc(q.a)}</dd>`).join('')}</dl>
  </section>

  <p class="ix-apex">${DISCLAIMER} Indirizzo, telefono e prezzi sono di esempio. <a href="https://infoapex.eu" target="_blank" rel="noopener">Demo · Apex Media</a></p>`;
}
