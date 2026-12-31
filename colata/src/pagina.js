/* Tutta la pagina in HTML, costruita dai dati di data.js. Nessun accesso al DOM: la usa vite.config.js
   per scrivere la pagina dentro index.html al momento della build (così si legge anche senza JavaScript)
   e main.js la "accende" soltanto (filtri, gusto in primo piano, coppetta, ordine). */
import { F, FILTRI, MISURE, EXTRA, LAB, OGGI, VASCHETTE, ASPORTO_NOTA, TORTE, ORARI, INFO, FAQ, DISCLAIMER, TAGN, TESTI, esc, euro, euroShort } from './data.js';
import { MISURE_IMG } from './misure.js';

const R = 'assets/img/';
/* <img> con le misure vere del file */
function foto(nome, alt, { cls = '', lazy = true, sizes = '', alta = false } = {}) {
  const [w, h] = MISURE_IMG[nome] || [0, 0];
  return `<img class="${cls}" src="${R}${nome}.webp" width="${w}" height="${h}" alt="${esc(alt)}" decoding="async" draggable="false"${lazy ? ' loading="lazy"' : ''}${alta ? ' fetchpriority="high"' : ''}${sizes ? ` sizes="${sizes}"` : ''}>`;
}
const tel = '+39' + INFO.tel.replace(/\s/g, '');

function apertura() {
  const voci = [['gusti', 'Gusti'], ['coppetta', 'Coppetta'], ['asporto', 'Vaschette'], ['torte', 'Torte'], ['orari', 'Orari']];
  return `<header class="hero" id="inizio">
  <div class="bar">
    <nav class="bar-nav" aria-label="Sezioni della pagina"><ul>${voci.map(([k, n]) => `<li><a href="#${k}">${n}</a></li>`).join('')}</ul></nav>
    <p class="stato" id="stato"><i aria-hidden="true"></i><b id="statoT">${INFO.via}</b> <span id="statoS">Alessandria</span></p>
    <a class="bar-orari" href="#orari">Orari</a>
  </div>
  <p class="hero-word" aria-hidden="true">${TESTI.nome}</p>
  ${foto('ritagli/cono-tre-gusti', 'Un cono con tre gusti: fragola, pistacchio e cioccolato fondente che cola sulla cialda', { cls: 'hero-cone', lazy: false, alta: true })}
  <div class="hero-txt">
    <h1 class="hero-h"><span class="vh">${TESTI.nome}. </span>${esc(TESTI.titolo).replace(/ (\d+),/, '&nbsp;$1,')}</h1>
    <p class="hero-p">${esc(TESTI.apertura).replace(/ €/g, '&nbsp;€')}</p>
    <p class="hero-act"><button class="btn" type="button" data-order="">${TESTI.ordina}</button> <a class="lnk" href="#gusti">Guarda i ${F.length} gusti</a></p>
  </div>
  <ul class="hero-prezzi" aria-label="Prezzi">
    <li><span>Cono o coppetta</span><b>da ${euro(MISURE[0].p)}</b></li>
    <li><span>Vaschetta da asporto</span><b>da ${euroShort(VASCHETTE[0].p)}</b></li>
    <li><span>Torta gelato</span><b>${TORTE.p.split(' per ')[0]}</b></li>
  </ul>
  ${foto('ritagli/cialda', '', { cls: 'hero-cialda', lazy: false })}
</header>`;
}

function vetrina() {
  const tubs = F.map((f, i) => {
    const tags = f.tg.map(t => TAGN[t]).join(' · ');
    return `<li class="tub-li" data-id="${f.id}"><button class="tub" type="button" data-id="${f.id}" aria-label="${esc(f.n)}${tags ? ', ' + tags : ''}. Apri il gusto">
      ${foto('v-' + f.id + '-l', '', { cls: 'tub-img', lazy: i > 3 })}
      <span class="tub-n">${esc(f.n)}</span>
      <span class="tub-t">${tags || '&nbsp;'}</span>
    </button></li>`;
  }).join('');
  return `<section class="gusti" id="gusti" aria-labelledby="tGusti">
  <div class="gusti-head">
    <h2 class="tit" id="tGusti">${TESTI.gusti.t}</h2>
    <p class="gusti-p">${esc(TESTI.gusti.p)}</p>
    <fieldset class="filtri" id="filtri">
      <legend>${TESTI.gusti.filtri}</legend>
      ${FILTRI.map(x => `<label class="spunta"><input type="checkbox" value="${x.k}"><span>${x.n}</span></label>`).join('')}
    </fieldset>
  </div>
  <p class="filtri-n" id="filtriN" role="status"></p>
  <ul class="fila" id="fila" aria-label="I gusti in vetrina, da scorrere di lato">${tubs}</ul>
  <div class="fila-piede">
    <p class="avviso">${DISCLAIMER} <a href="https://infoapex.eu" target="_blank" rel="noopener">infoapex.eu</a></p>
    <p class="fila-arr"><button type="button" id="filaPrev" aria-label="Gusti precedenti"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" id="filaNext" aria-label="Gusti successivi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></p>
  </div>
</section>`;
}

function laboratorio() {
  return `<section class="lab" id="laboratorio" aria-labelledby="tLab">
  <div class="lab-top">
    <h2 class="tit" id="tLab">${TESTI.lab.t}</h2>
    <p class="lab-sub">${TESTI.lab.sub}</p>
    <p class="lab-p">${esc(TESTI.lab.p)}</p>
  </div>
  <figure class="lab-foto">
    <img src="${R}laboratorio-s.webp" srcset="${R}laboratorio-s.webp 800w, ${R}laboratorio-l.webp 1024w" sizes="(max-width: 899px) 100vw, 44vw" width="${MISURE_IMG['laboratorio-l'][0]}" height="${MISURE_IMG['laboratorio-l'][1]}" alt="Il laboratorio di mattina: il fior di latte esce dal mantecatore e cade nella vaschetta d'acciaio" loading="lazy" decoding="async">
    <figcaption>${TESTI.lab.foto}</figcaption>
  </figure>
  <ol class="lab-ore">
    ${LAB.map(l => `<li><p class="ora">${l.h}</p><h3>${esc(l.t)}</h3><p>${esc(l.d)}</p></li>`).join('')}
  </ol>
  ${foto('ritagli/cono-caduto', 'Un cono caduto a testa in giù: il pistacchio si scioglie in una pozza', { cls: 'lab-cono' })}
</section>`;
}

function coppetta() {
  return `<section class="cop" id="coppetta" aria-labelledby="tCop">
  <div class="cop-img">
    ${foto('ritagli/coppetta-due-gusti', 'Una coppetta di carta con nocciola, lampone e la paletta di legno', { cls: 'cop-foto' })}
  </div>
  <div class="cop-txt">
    <h2 class="tit" id="tCop">${TESTI.coppetta.t}</h2>
    <ul class="righe">
      ${MISURE.map(m => `<li><span><b>${m.n}</b> ${m.g}</span><em>${euro(m.p)}</em></li>`).join('')}
      <li><span>${EXTRA.panna.n} o ${EXTRA.granella.n.toLowerCase()}</span><em>+${euro(EXTRA.panna.p)}</em></li>
    </ul>
    <p class="cop-p">${esc(TESTI.coppetta.p)}</p>
    <p class="cop-act"><button class="btn" type="button" data-open-banco="">${TESTI.coppetta.cta}</button></p>
    <p class="nota">${esc(TESTI.coppetta.nota)}</p>
  </div>
  <div class="meteo">
    <h3 id="tMeteo">${esc(TESTI.coppetta.meteo)}</h3>
    <div class="meteo-scelta" role="radiogroup" aria-labelledby="tMeteo" id="meteo">
      ${Object.entries(OGGI).map(([k, o]) => `<button type="button" role="radio" aria-checked="false" data-w="${k}">${o.n}</button>`).join('')}
    </div>
    <div class="oggi" id="oggi" aria-live="polite">
      <canvas class="oggi-ball" id="oggiBall" width="220" height="200" aria-hidden="true"></canvas>
      <div>
        <p class="oggi-n" id="oggiName">${Object.values(OGGI).map(o => F.find(f => f.id === o.id).n).join(', ')}.</p>
        <p class="oggi-w" id="oggiWhy">Un gusto per ogni tempo: il consiglio cambia anche con l'ora.</p>
        <button class="lnk" type="button" id="oggiAdd" hidden>Mettilo nella coppetta</button>
      </div>
    </div>
  </div>
</section>`;
}

function asporto() {
  return `<section class="asp" id="asporto" aria-labelledby="tAsp">
  <div class="asp-img">${foto('ritagli/vaschetta-asporto', 'Una vaschetta di polistirolo bianco con nocciola, fragola e pistacchio', { cls: 'asp-foto' })}</div>
  <div class="asp-txt">
    <h2 class="tit" id="tAsp">${TESTI.asporto.t}</h2>
    <p class="asp-sub">${esc(TESTI.asporto.sub)}</p>
    <ul class="taglie">
      ${VASCHETTE.map(v => `<li><button type="button" data-order="${v.k}" aria-label="Ordina la vaschetta da ${v.n}: ${v.per}, ${euroShort(v.p)}"><b>${v.short}</b><span>${v.per}</span><em>${euroShort(v.p)}</em><i aria-hidden="true">Ordina</i></button></li>`).join('')}
    </ul>
    <p class="asp-p">${esc(ASPORTO_NOTA)} ${esc(TESTI.asporto.paga)}</p>
  </div>
</section>`;
}

function torte() {
  return `<section class="torte" id="torte" aria-labelledby="tTor">
  <div class="torte-img">${foto('ritagli/torta-torrone', 'Un semifreddo al torrone con la granella di nocciole e una fetta tagliata', { cls: 'torte-foto' })}</div>
  <div class="torte-txt">
    <h2 class="tit" id="tTor">${TESTI.torte.t}</h2>
    <p class="torte-sub">Su ordinazione, ${esc(TORTE.p)}.</p>
    <ul class="righe">${TORTE.tipi.map(t => `<li><span><b>${esc(t)}</b></span></li>`).join('')}</ul>
    <p class="torte-p">${esc(TORTE.come)} Per il compleanno i gusti li scegliete voi.</p>
    <p class="torte-act"><a class="lnk" href="tel:${tel}">${TESTI.torte.tel}: ${INFO.tel}</a> <small>(${INFO.telNota})</small></p>
  </div>
</section>`;
}

function orari() {
  return `<section class="info" id="orari" aria-labelledby="tOra">
  <div class="info-orari">
    <h2 class="tit" id="tOra">${TESTI.orari.t}</h2>
    <p class="stato stato-g" id="stato2"><i aria-hidden="true"></i><b>${INFO.via}</b> <span>${INFO.cap}</span></p>
    <dl class="ore">
      ${ORARI.map(o => `<div><dt>${o.t}</dt><dd>${o.d}${o.n ? `<small>${o.n}</small>` : ''}</dd></div>`).join('')}
    </dl>
    <address>${INFO.via}, ${INFO.cap}<br><a href="tel:${tel}">${INFO.tel}</a> <small>(${INFO.telNota})</small></address>
    <p class="info-come">${esc(INFO.come)}</p>
  </div>
  <div class="info-faq">
    <h2 class="sub" id="tFaq">${TESTI.orari.faq}</h2>
    ${FAQ.map((q, i) => `<details class="faq" name="faq"${i === 0 ? ' open' : ''}><summary>${esc(q.q)}</summary><p>${esc(q.a)}</p></details>`).join('')}
  </div>
</section>`;
}

function piede() {
  return `<footer class="fine">
  <p class="tit fine-t">${TESTI.fine}</p>
  <div class="fine-r">
    <p><b>${TESTI.nome}</b> · gelato artigianale<br>${INFO.via}, ${INFO.cap}</p>
    <p class="fine-demo">${DISCLAIMER} Indirizzo, telefono e prezzi sono di esempio. <a href="https://infoapex.eu" target="_blank" rel="noopener">Demo · Apex Media</a></p>
    <p class="fine-act"><button class="lnk" type="button" data-order="">${TESTI.ordina}</button> <button class="lnk" type="button" id="soundBtn" aria-pressed="false">Suono: spento</button> <a class="lnk" href="#inizio">Torna su</a></p>
  </div>
</footer>`;
}

export function pagina() {
  return `<div class="pagina" id="pagina">
${apertura()}
<main id="contenuto">
${vetrina()}
${laboratorio()}
${coppetta()}
${asporto()}
${torte()}
${orari()}
</main>
${piede()}
</div>`;
}
