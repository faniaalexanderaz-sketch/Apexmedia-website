// L'HTML della pagina. Lo scrive vite.config.js nel momento del build (si legge anche senza script);
// nel browser `aggiornaVivi` riempie solo quello che dipende dall'ora vera.
import { ORE, TESTI, PRODOTTI, ORARI, GIORNI, FORNO, FAQ, FOCACCE } from './data.js';
import { euro, oraTesto, testoStagione, adessoRoma, statoBottega, inStagione, giorniRitiro } from './tempo.js';

const P = Object.fromEntries(PRODOTTI.map((p) => [p.id, p]));
const img = (n) => `assets/img/${n}`;
const freccia = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';

function voce(id, tag = 'h3') {
  const p = P[id];
  return `<${tag} class="v-nome">${p.nome}</${tag}>
    <p class="v-nota">${p.nota}</p>
    <p class="v-prezzo"><strong>${euro(p.prezzo)}</strong> <span>${p.peso}</span></p>
    <button class="btn btn-linea" type="button" data-aggiungi="${id}" aria-label="Metti da parte: ${p.nome}">Metti da parte</button>`;
}

function orari() {
  return `<table class="orari"><caption class="sr">Orari della bottega</caption><tbody>${[2, 3, 4, 5, 6, 0, 1].map((g) => {
    const o = ORARI[g];
    return `<tr data-g="${g}"><th scope="row">${GIORNI[g]}</th><td>${o ? `${oraTesto(o[0])} – ${oraTesto(o[1])}` : 'chiuso'}</td></tr>`;
  }).join('')}</tbody></table>`;
}

const SEZIONI = {
  h07: (t) => `
    <h1 class="titolo" data-farina>${t.titolo.map((r) => `<span>${r}</span>`).join(' ')}</h1>
    <div class="ap-testo">
      <p>${t.testo}</p>
      <button class="btn btn-pieno" type="button" data-preordina>Preordina il pane</button>
      <p class="ap-primo" id="primoRitiro">Paghi al ritiro</p>
    </div>
    <img class="ap-pane" src="${img('t-pagnotta.webp')}" srcset="${img('t-pagnotta-m.webp')} 1000w, ${img('t-pagnotta.webp')} 1900w" sizes="(max-width: 760px) 150vw, 72vw" alt="Una pagnotta di grano antico, con la crosta scura e la farina nelle pieghe" width="__PW__" height="__PH__" fetchpriority="high">
    <p class="ap-cartello"><strong>${P.pagnotta.nome}</strong><span>${P.pagnotta.peso}, ${euro(P.pagnotta.prezzo)}</span></p>`,

  pane: (t) => `
    <header class="pn-testa"><h2 class="titolo">${t.titolo}</h2><p>${t.testo}</p></header>
    <article class="pn pn-pagnotta"><img src="${img('t-fette.webp')}" alt="Tre fette di pagnotta, mollica aperta" loading="lazy" decoding="async" width="1200" height="960"><div>${voce('pagnotta')}</div></article>
    <article class="pn pn-grissini"><img src="${img('t-grissini.webp')}" alt="Un mazzo di grissini lunghi stirati a mano" loading="lazy" decoding="async" width="760" height="1246"><div>${voce('grissini')}</div></article>
    <article class="pn pn-filone"><img src="${img('t-filone.webp')}" alt="Un filone intero con tre tagli" loading="lazy" decoding="async" width="1700" height="697"><div>${voce('filone')}</div></article>`,

  h11: (t) => `
    <header class="fo-testa"><h2 class="titolo">${t.titolo}</h2><p>${t.testo}</p></header>
    <div class="metro" id="metro" data-taglio="focaccia">
      <div class="metro-pezzo">
        <picture><source media="(max-width: 760px)" srcset="${img('t-focaccia-v.webp')}"><img class="m-a" src="${img('t-focaccia.webp')}" alt="Una focaccia intera, lunga un metro" loading="lazy" decoding="async" width="1800" height="576"></picture>
        <picture aria-hidden="true"><source media="(max-width: 760px)" srcset="${img('t-focaccia-v.webp')}"><img class="m-b" src="${img('t-focaccia.webp')}" alt="" loading="lazy" decoding="async" width="1800" height="576"></picture>
      </div>
      <div class="righello" aria-hidden="true">${Array.from({ length: 11 }, (_, i) => `<span style="--i:${i}"><b>${i * 10}</b></span>`).join('')}</div>
    </div>
    <div class="fo-sotto">
      <div class="fo-scelta">
        <div class="misure" role="radiogroup" aria-label="Quanta focaccia">
          ${[['focaccia', 'Un metro', 'per 8 persone'], ['focaccia-mezzo', 'Mezzo metro', 'per 4 persone']].map(([id, n, x], i) => `<button type="button" role="radio" class="misura" data-misura="${id}" aria-checked="${i === 0}"><span>${n}</span><strong>${euro(P[id].prezzo)}</strong><em>${x}</em></button>`).join('')}
        </div>
        <button class="btn btn-pieno" type="button" id="focacciaOk" data-aggiungi="focaccia">Metti da parte un metro</button>
      </div>
      <div class="fo-giorni">
        <h3>Ogni giorno una diversa</h3>
        <ul class="settimana">${[2, 3, 4, 5, 6, 0].map((d) => `<li data-g="${d}"><span>${GIORNI[d]}</span>${FOCACCE[d]}</li>`).join('')}</ul>
      </div>
    </div>`,

  h16: (t) => `
    <header class="me-testa"><h2 class="titolo">${t.titolo}</h2><p>${t.testo}</p></header>
    <article class="me me-crostata"><img src="${img('p-crostata.webp')}" alt="Crostata di albicocche a griglia" loading="lazy" decoding="async" width="440" height="398"><div>${voce('crostata')}</div></article>
    <article class="me me-brioche"><img src="${img('p-brioche.webp')}" alt="Brioche col tuppo" loading="lazy" decoding="async" width="440" height="384"><div>${voce('brioche')}</div></article>
    <div class="sabato">
      <h3>${t.sabato}</h3><p>${t.sabatoTesto}</p>
      <ul>${['panettone', 'colomba'].map((id) => `
        <li data-stagione="${P[id].stagione}"><img src="${img('p-' + P[id].foto + '.webp')}" alt="${P[id].nome}" loading="lazy" decoding="async" width="440" height="400">
          <div><h4>${P[id].nome}</h4><p class="v-prezzo"><strong>${euro(P[id].prezzo)}</strong> <span>${P[id].peso}</span></p>
          <p class="sab-stato"></p>
          <button class="btn btn-linea" type="button" data-sabato="${id}">Prenota per sabato</button></div></li>`).join('')}</ul>
    </div>`,

  h20: (t) => `
    <h2 class="titolo">${t.titolo}</h2>
    <div class="se-testo"><p class="conto" id="conto">Il primo ritiro libero te lo diciamo quando scegli il giorno.</p><p>${t.testo}</p>
      <button class="btn btn-pieno" type="button" data-preordina>Preordina il pane</button></div>
    <ol class="passi">${t.passi.map(([a, b]) => `<li><strong>${a}</strong><span>${b}</span></li>`).join('')}</ol>`,

  h03: (t) => `
    <div class="no-fermo">
      <div class="no-foto">${t.tempi.map((x, i) => `<img data-tempo="${i}" src="${img(x.foto + '-l.webp')}" srcset="${img(x.foto + '-s.webp')} 1100w, ${img(x.foto + '-l.webp')} 1920w" sizes="(max-width: 760px) 160vw, 66vw" alt="${x.alt}" loading="lazy" decoding="async">`).join('')}</div>
      <div class="no-testo"><h2 class="titolo">${t.titolo}</h2>
        <ol>${t.tempi.map((x, i) => `<li data-tempo="${i}"${i ? '' : ' class="on"'}><b>${x.ora}</b><div><strong>${x.titolo}</strong><p>${x.testo}</p></div></li>`).join('')}</ol></div>
    </div>`,

  bottega: (t) => `
    <div class="bo-dove"><h2 class="titolo">${t.titolo}</h2>
      <p class="stato" id="statoBottega">Aperti da martedì a domenica</p>
      ${orari()}
      <p class="bo-link"><a href="${FORNO.mappa}" target="_blank" rel="noopener">Apri la mappa ${freccia}</a><a href="${FORNO.whatsapp}" target="_blank" rel="noopener">Scrivici su WhatsApp ${freccia}</a></p></div>
    <img class="bo-foto" src="${img('pala.webp')}" alt="La pala di legno tira fuori tre pagnotte dal forno a legna" loading="lazy" decoding="async" width="900" height="1125">
    <div class="faq"><h3>Domande al banco</h3>${FAQ.map((f) => `<details><summary>${f.q}</summary><p>${f.a}</p></details>`).join('')}</div>
    <footer class="piede"><p class="piede-nome">Forno Alba</p>
      <p class="disclaimer"><strong>Attività non reale.</strong> Sito dimostrativo realizzato da <a href="https://infoapex.eu" target="_blank" rel="noopener">Apex Media</a>: prodotti, prezzi e ordini sono finti, niente viene inviato.</p></footer>`,
};

const crosta = (t) => `
  <section class="crosta" aria-label="Come è fatto">
    <img src="${img('crosta.webp')}" srcset="${img('crosta-m.webp')} 1000w, ${img('crosta.webp')} 2000w" sizes="(max-width: 760px) 170vw, 62vw" alt="La crosta della pagnotta vista da vicino: bolle, farina e la mollica nella spaccatura" loading="lazy" decoding="async" width="2000" height="1125">
    <div><h2>${t.titolo}</h2><dl>${t.fatti.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>
  </section>`;

/** Il menu: una riga per ogni ora, col colore del cielo di quell'ora. */
export const htmlMenu = () => ORE.map((o, i) => `<li><button type="button" class="q-${o.id}" data-scena="${i}"><b>${oraTesto(o.h % 24)}</b><span>${o.etichetta}</span></button></li>`).join('');

export function htmlPagina({ pane = [1900, 1400] } = {}) {
  return ORE.map((o, i) => `
  <section class="ora s-${o.id}" id="${o.id}" data-i="${i}" aria-label="${o.etichetta}">${SEZIONI[o.id](TESTI[o.id])}
  </section>${o.id === 'h07' ? '\n  <p class="adesso" id="adesso">Il forno si accende alle 3. La bottega apre alle 7.</p>' : ''}${o.id === 'pane' ? crosta(TESTI.crosta) : ''}`).join('')
    .replace('__PW__', pane[0]).replace('__PH__', pane[1]);
}

/** Le parti che dipendono dall'ora vera di Alessandria. */
export function aggiornaVivi() {
  const n = adessoRoma();
  const s = statoBottega(n);
  const el = document.getElementById('statoBottega');
  if (el) { el.textContent = s.testo; el.classList.toggle('aperto', s.aperto); }
  document.querySelectorAll('.orari tr, .settimana li').forEach((r) => r.classList.toggle('oggi', +r.dataset.g === n.wd));
  const giorni = giorniRitiro(n);
  document.querySelectorAll('.sabato li').forEach((li) => {
    const st = li.dataset.stagione;
    const ok = giorni.some((g) => g.getUTCDay() === 6 && inStagione(st, g));
    li.classList.toggle('fuori', !ok);
    li.querySelector('.sab-stato').textContent = testoStagione(st, n);
    li.querySelector('.btn').hidden = !ok;
  });
}
