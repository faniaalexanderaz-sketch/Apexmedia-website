// L'HTML delle sei ore. Tutti i testi arrivano da data.js.
import { ORE, TESTI, PRODOTTI, ORARI, GIORNI, FORNO, FAQ, FOCACCE } from './data.js';
import { euro, oraTesto, testoStagione, adessoRoma, statoBottega } from './tempo.js';

const P = Object.fromEntries(PRODOTTI.map((p) => [p.id, p]));
const img = (n) => `assets/img/${n}`;
const hhmm = (h) => {
  const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
};

function titolo(righe, tag = 'h2') {
  const r = righe.map((t) => `<span class="riga"><span class="riga-in">${t.replace(/\*(.+?)\*/g, '<em>$1</em>')}</span></span>`).join('');
  return `<${tag} class="titolo" data-farina>${r}</${tag}>`;
}

function card(id, extra = '') {
  const p = P[id];
  return `<article class="pane ${extra}">
    <img class="pane-foto" src="${img('p-' + p.foto + '.webp')}" alt="" loading="lazy" decoding="async" width="440" height="400">
    <div class="pane-testo">
      <h3>${p.nome}</h3>
      <p class="pane-nota">${p.nota}</p>
      <p class="pane-prezzo"><span>${p.peso}</span><strong>${euro(p.prezzo)}</strong></p>
    </div>
    <button class="btn btn-riga" type="button" data-aggiungi="${id}" aria-label="Metti da parte: ${p.nome}">Metti da parte <span aria-hidden="true">+</span></button>
  </article>`;
}

function orari() {
  const ordine = [2, 3, 4, 5, 6, 0, 1];
  return `<table class="orari"><caption class="sr">Orari della bottega</caption><tbody>${ordine.map((g) => {
    const o = ORARI[g];
    return `<tr data-g="${g}"><th scope="row">${GIORNI[g]}</th><td>${o ? `${oraTesto(o[0])} – ${oraTesto(o[1])}` : 'chiuso'}</td></tr>`;
  }).join('')}</tbody></table>`;
}

const SCENE = {
  h03: (t) => `
    <p class="ora-tag"><span>03:00</span> Si accende il forno</p>
    ${titolo(t.titolo, 'h1')}
    <p class="lead">${t.testo}</p>
    <div class="azioni">
      <button class="btn btn-pieno" type="button" data-preordina>Preordina il pane di domani</button>
      <button class="btn btn-vuoto" type="button" data-vai="1">Guarda la giornata <span aria-hidden="true">↓</span></button>
    </div>
    <div class="fatti">
      <figure class="foto-det"><img src="${img('mani.webp')}" alt="Le mani infarinate del fornaio formano una pagnotta sul banco" loading="lazy" decoding="async" width="900" height="1125"></figure>
      <ul>${t.fatti.map(([a, b]) => `<li><strong>${a}</strong><span>${b}</span></li>`).join('')}</ul>
    </div>`,

  h0430: (t) => `
    <p class="ora-tag"><span>04:30</span> Si sforna il pane</p>
    ${titolo(t.titolo)}
    <p class="lead">${t.testo}</p>
    <div class="pani">${card('pagnotta', 'pane-big')}${card('filone')}${card('grissini')}</div>
    <figure class="foto-det foto-pala"><img src="${img('pala.webp')}" alt="La pala di legno tira fuori tre pagnotte dal forno a legna" loading="lazy" decoding="async" width="900" height="1125"><figcaption>La prima infornata, 4:30</figcaption></figure>`,

  h07: (t) => `
    <p class="ora-tag"><span>07:00</span> Apre la bottega</p>
    ${titolo(t.titolo)}
    <p class="lead">${t.testo}</p>
    <ol class="passi">${t.passi.map(([a, b], i) => `<li><span class="n">${i + 1}</span><strong>${a}</strong><span>${b}</span></li>`).join('')}</ol>
    <div class="bottega">
      <div class="bottega-card">
        <p class="stato" id="statoBottega"></p>
        ${orari()}
        <p class="indirizzo"><strong>${FORNO.via}</strong>, ${FORNO.citta}<br><a href="${FORNO.mappa}" target="_blank" rel="noopener">Apri la mappa</a> · <a href="${FORNO.whatsapp}" target="_blank" rel="noopener">Scrivici su WhatsApp</a></p>
      </div>
      <figure class="foto-det"><img src="${img('sacco.webp')}" alt="Un sacco di farina macinata a pietra con la sessola" loading="lazy" decoding="async" width="900" height="1125"></figure>
    </div>`,

  h11: (t) => {
    const g = adessoRoma().wd;
    const oggi = FOCACCE[g];
    return `
    <p class="ora-tag"><span>11:00</span> Focaccia</p>
    ${titolo(t.titolo)}
    <p class="lead">${t.testo}</p>
    <div class="focaccia">
      <img class="focaccia-foto" src="${img('p-focaccia.webp')}" alt="" loading="lazy" decoding="async" width="440" height="305">
      <div class="focaccia-testo">
        <p class="oggi">${oggi ? `Oggi in teglia: <strong>${oggi}</strong>` : 'Oggi siamo chiusi: domani si riparte con la cipolla.'}</p>
        <ul class="settimana">${[2, 3, 4, 5, 6, 0].map((d) => `<li${d === g ? ' class="on"' : ''}><span>${GIORNI[d].slice(0, 3)}</span>${FOCACCE[d]}</li>`).join('')}</ul>
        <div class="misure">
          <button class="misura" type="button" data-aggiungi="focaccia"><span>Un metro</span><strong>${euro(P.focaccia.prezzo)}</strong><em>per 8 persone</em></button>
          <button class="misura" type="button" data-aggiungi="focaccia-mezzo"><span>Mezzo metro</span><strong>${euro(P['focaccia-mezzo'].prezzo)}</strong><em>per 4 persone</em></button>
        </div>
      </div>
    </div>`;
  },

  h16: (t) => `
    <p class="ora-tag"><span>16:00</span> Merenda</p>
    ${titolo(t.titolo)}
    <p class="lead">${t.testo}</p>
    <div class="pani">${card('crostata')}${card('brioche')}</div>
    <div class="sabato">
      <h3>I dolci del sabato</h3>
      <p>Si fanno solo su ordinazione, in quantità limitata. Si ritirano il sabato.</p>
      <div class="sabato-griglia">
        ${['panettone', 'colomba'].map((id) => `
        <div class="sab">
          <img src="${img('p-' + id + '.webp')}" alt="" loading="lazy" decoding="async" width="440" height="420">
          <div><h4>${P[id].nome} <span>${P[id].peso} · ${euro(P[id].prezzo)}</span></h4>
          <p class="sab-stato" data-stagione="${P[id].stagione}">${testoStagione(P[id].stagione)}</p>
          <button class="btn btn-riga" type="button" data-sabato="${id}">Prenota per sabato</button></div>
        </div>`).join('')}
      </div>
    </div>`,

  h1930: (t) => `
    <p class="ora-tag"><span>19:30</span> Si chiude</p>
    ${titolo(t.titolo)}
    <p class="lead">${t.testo}</p>
    <div class="chiusura">
      <p class="conto" id="conto"></p>
      <button class="btn btn-pieno btn-grande" type="button" data-preordina>Preordina il pane</button>
      <p class="piccolo">Paghi al ritiro. Niente account, niente carta.</p>
    </div>
    <div class="faq">
      <h3>Domande al banco</h3>
      ${FAQ.map((f) => `<details><summary>${f.q}</summary><p>${f.a}</p></details>`).join('')}
    </div>
    <footer class="piede">
      <p class="piede-nome">Forno <em>Alba</em></p>
      <p>${FORNO.via}, ${FORNO.citta} · panificio a legna</p>
      <p class="disclaimer"><strong>Attività non reale.</strong> Sito dimostrativo realizzato da <a href="https://infoapex.eu" target="_blank" rel="noopener">Apex Media</a>: prodotti, prezzi e ordini sono finti, niente viene inviato.</p>
    </footer>`,
};

export function montaScene(root) {
  root.innerHTML = ORE.map((o, i) => `
    <section class="ora ora-${o.id}${o.notte ? ' notte' : ''}" id="${o.id}" data-i="${i}" aria-label="${hhmm(o.h)}, ${o.etichetta}">
      <div class="ora-in">${SCENE[o.id](TESTI[o.id])}</div>
    </section>`).join('');
  aggiornaStato();
}

export function aggiornaStato() {
  const s = statoBottega();
  const el = document.getElementById('statoBottega');
  if (el) { el.textContent = s.testo; el.classList.toggle('aperto', s.aperto); }
  const g = adessoRoma().wd;
  document.querySelectorAll('.orari tr').forEach((tr) => tr.classList.toggle('oggi', +tr.dataset.g === g));
}
