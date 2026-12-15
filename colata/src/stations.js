/* Le "stazioni" del bancone, da sinistra a destra. Ognuna ha una parte sul muro (traccia dietro, con i titoli
   che colano) e una parte sul bancone (traccia davanti: vetrina, oggetti, cartellini). Le larghezze stanno nel CSS
   (.st-<id>) e sono uguali nelle due tracce. */
import { F, FILTRI, MISURE, EXTRA, LAB, OGGI, VASCHETTE, ASPORTO_NOTA, TORTE, ORARI, INFO, FAQ, DISCLAIMER, TAGN, esc, euro, euroShort, rng } from './data.js';

export const STATIONS = [
  { id: 'vetrina', n: 'Vetrina' },
  { id: 'coppetta', n: 'Componi' },
  { id: 'laboratorio', n: 'Laboratorio' },
  { id: 'tempo', n: 'Che tempo fa' },
  { id: 'asporto', n: 'Asporto' },
  { id: 'torte', n: 'Torte' },
  { id: 'cassa', n: 'Orari e indirizzo' },
  { id: 'domande', n: 'Domande' },
  { id: 'fine', n: 'Fine' }
];

const img = (n, alt, sizes, cls = '', lazy = true) =>
  `<img class="${cls}" src="assets/img/${n}-s.webp" srcset="assets/img/${n}-s.webp 500w, assets/img/${n}-l.webp 1000w" sizes="${sizes}" alt="${esc(alt)}" draggable="false" decoding="async"${lazy ? ' loading="lazy"' : ''}>`;
const photo = (n, alt, sizes, cls = '') =>
  `<img class="${cls}" src="assets/img/${n}-s.webp" srcset="assets/img/${n}-s.webp 800w, assets/img/${n}-l.webp 1600w" sizes="${sizes}" alt="${esc(alt)}" draggable="false" decoding="async" loading="lazy">`;
const title = (txt, cls = '', tag = 'h2', id = '', drip = 0.6) => `<${tag} class="mt ${cls}"${id ? ` id="${id}"` : ''} data-col="#F7EEDF" data-dark="#D7BE9C" data-drip="${drip}">${txt.split('|').map(l => `<span class="ln">${esc(l)}</span>`).join('')}</${tag}>`;

/* icone meteo disegnate a tratto */
export const WICO = {
  sole: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="7"/><path d="M20 4v5M20 31v5M4 20h5M31 20h5M8.7 8.7l3.5 3.5M27.8 27.8l3.5 3.5M8.7 31.3l3.5-3.5M27.8 12.2l3.5-3.5"/></svg>',
  afa: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="15" r="6"/><path d="M6 27c3-3 6 3 9 0s6 3 9 0 6 3 9 0M6 33c3-3 6 3 9 0s6 3 9 0 6 3 9 0"/></svg>',
  pioggia: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M11 24a7 7 0 0 1 1-14 9 9 0 0 1 17 3 6 6 0 0 1-1 11z"/><path d="M14 29l-2 5M21 29l-2 5M28 29l-2 5"/></svg>',
  freddo: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4v32M6 12l28 16M6 28l28-16M16 6l4 4 4-4M16 34l4-4 4 4"/></svg>'
};

/* vaschetta da asporto in polistirolo, disegnata */
function boxSVG(k, label) {
  const s = { 500: 0.82, 750: 0.92, 1000: 1 }[k];
  const w = 200 * s, h = 150 * s, x0 = (220 - w) / 2, y0 = 200 - h;
  const lid = 16 * s;
  return `<svg class="box-svg" viewBox="0 0 220 210" aria-hidden="true">
    <defs><linearGradient id="bx${k}" x1="0" x2="1"><stop offset="0" stop-color="#E9E3D8"/><stop offset=".35" stop-color="#FFFDF8"/><stop offset=".7" stop-color="#F6F1E8"/><stop offset="1" stop-color="#D9D1C4"/></linearGradient>
    <linearGradient id="bl${k}" x1="0" x2="1"><stop offset="0" stop-color="#DCD5C9"/><stop offset=".4" stop-color="#FFFFFF"/><stop offset="1" stop-color="#CFC6B8"/></linearGradient></defs>
    <ellipse cx="110" cy="203" rx="${w * 0.52}" ry="7" fill="rgba(43,26,20,.28)"/>
    <path d="M${x0 + 8 * s} ${y0 + lid} L${x0 + w - 8 * s} ${y0 + lid} L${x0 + w - 18 * s} 200 Q110 206 ${x0 + 18 * s} 200 Z" fill="url(#bx${k})"/>
    <path d="M${x0 + 12 * s} ${y0 + lid + 40 * s} L${x0 + w - 12 * s} ${y0 + lid + 40 * s} L${x0 + w - 14.5 * s} ${y0 + lid + 78 * s} L${x0 + 14.5 * s} ${y0 + lid + 78 * s} Z" fill="#8E3E22"/>
    <text x="110" y="${y0 + lid + 66 * s}" text-anchor="middle" class="box-lbl" style="font-size:${26 * s}px">${label}</text>
    <rect x="${x0}" y="${y0}" width="${w}" height="${lid + 4}" rx="${6 * s}" fill="url(#bl${k})"/>
    <rect x="${x0 + 4}" y="${y0 + lid}" width="${w - 8}" height="3" fill="rgba(43,26,20,.12)"/>
  </svg>`;
}

/* piantina disegnata del centro */
const MAP = `<svg class="map" viewBox="0 0 300 220" role="img" aria-label="Piantina del centro di Alessandria: Colata è in Via dei Guasco, a due minuti da piazza della Libertà">
  <path class="m-river" d="M-10 30 C 60 50, 40 120, 110 150 S 220 230, 310 200"/>
  <text class="m-t m-ri" x="40" y="88" transform="rotate(62 40 88)">Tanaro</text>
  <path class="m-st" d="M150 0 V220 M0 120 H300 M210 0 L260 220 M80 0 L120 220"/>
  <path class="m-st m-thin" d="M0 70 H300 M0 175 H300 M250 0 V220"/>
  <rect class="m-sq" x="158" y="76" width="78" height="36"/>
  <text class="m-t" x="197" y="98" text-anchor="middle">P.za Libertà</text>
  <path class="m-guasco" d="M150 120 H250"/>
  <text class="m-t m-g" x="150" y="138">Via dei Guasco</text>
  <g class="m-pin" transform="translate(244 122)"><path d="M0 -30 C7 -18 13 -12 13 -4 A13 13 0 0 1 -13 -4 C-13 -12 -7 -18 0 -30Z"/><circle cx="0" cy="-5" r="4.5"/></g>
</svg>`;

export function buildStations() {
  const back = [], front = [];

  /* ---------- 1. Vetrina ---------- */
  back.push(`<section class="st st-vetrina" data-st="vetrina" id="inizio" aria-labelledby="hTitle">
    <div class="sign">
      ${title('Colata', 'mt-hero', 'h1', 'hTitle', 1)}
      <div class="sign-side">
        <p class="claim">Si scioglie.<br>Per questo si mangia subito.</p>
        <p class="sign-p">Gelato fatto ogni mattina in Via dei Guasco, con latte di stalle piemontesi, nocciola Piemonte IGP e la frutta che c'è al mercato.</p>
        <p class="status" id="status"><i aria-hidden="true"></i><b id="statusT">Controllo l'orario</b> <span id="statusS"></span></p>
      </div>
    </div>
    <div class="wall-note" data-px="-.12">
      <p class="wn-k">Oggi in vetrina</p>
      <p>Diciotto vaschette. Quando una finisce, al suo posto arriva il gusto successivo della lista del laboratorio.</p>
    </div>
    <div class="listino" data-px="-.1" aria-label="Listino coppetta e cono">
      <p class="li-k">Coppetta o cono</p>
      ${MISURE.map(m => `<p><span>${m.n}, ${m.g}</span><b>${euro(m.p)}</b></p>`).join('')}
      <p><span>Panna o granella</span><b>+${euro(EXTRA.panna.p)}</b></p>
    </div>
    <figure class="poster" data-px="-.18">${photo('colata-macro', 'Pistacchio e fior di latte che colano lungo un cono', '240px')}<figcaption>Ore 16, luglio. Non aspettare troppo.</figcaption></figure>
  </section>`);

  const tubs = F.map((f, i) => {
    const r = rng(f.id), rot = ((r() - 0.5) * 7).toFixed(1);
    const tags = f.tg.map(t => TAGN[t]).join(' · ');
    return `<li class="tub-li"><button class="tub" type="button" data-id="${f.id}" data-i="${i}" style="--c:${f.c};--tr:${rot}deg" aria-label="${esc(f.n)}${tags ? ', ' + tags : ''}. Apri il gusto">
      <span class="tub-shadow" aria-hidden="true"></span>
      ${img('v-' + f.id, '', '(max-width: 760px) 62vw, 30vh', 'tub-img', i > 5)}
      <span class="tub-lid" aria-hidden="true"></span>
      <span class="tag" aria-hidden="true"><span class="tag-pick"></span><span class="tag-card"><b>${esc(f.n)}</b>${tags ? `<i>${tags}</i>` : ''}</span></span>
    </button></li>`;
  }).join('');
  front.push(`<section class="st st-vetrina" data-st="vetrina" aria-label="La vetrina dei gusti">
    <div class="case">
      <div class="case-back" aria-hidden="true"></div>
      <div class="case-led" aria-hidden="true"></div>
      <div class="filters" id="filters" role="group" aria-label="Filtra i gusti">
        ${FILTRI.map(x => `<button type="button" class="ftag" data-f="${x.k}" aria-pressed="false"><span class="ftag-cup" aria-hidden="true"></span>${x.n}</button>`).join('')}
        <p class="f-count" id="fCount" aria-live="polite"></p>
      </div>
      <ul class="tubs" id="tubs">${tubs}</ul>
      <div class="case-tray" aria-hidden="true"></div>
      <div class="glass" aria-hidden="true"><i class="gl gl1" data-px=".14"></i><i class="gl gl2" data-px=".2"></i><i class="gl gl3" data-px=".1"></i></div>
      <a class="sticker" href="https://infoapex.eu" target="_blank" rel="noopener" aria-label="Demo · Apex Media: apri infoapex.eu"><span>Demo</span><b>Apex Media</b><small>attività non reale</small></a>
      <div class="case-cap" aria-hidden="true"></div>
    </div>
  </section>`);

  /* ---------- 2. Componi ---------- */
  back.push(`<section class="st st-coppetta" data-st="coppetta" aria-labelledby="tCop">
    <div class="w-head">${title('Componi|la tua', '', 'h2', 'tCop')}
      <p class="w-p">Coppetta o cono, piccola, media o grande. Le palline cadono davvero: trascinale, lanciale, impilale. Prezzo e allergeni si aggiornano da soli.</p>
    </div>
  </section>`);
  front.push(`<section class="st st-coppetta" data-st="coppetta">
    <div class="counter-top">
      <button class="obj obj-cono" type="button" data-open-banco="cono" aria-label="Componi un cono">
        <span class="obj-sh" aria-hidden="true"></span>
        <img class="o-scoop o-s1" src="assets/img/p-pistacchio-s.webp" alt="" draggable="false" loading="lazy">
        ${img('cono', '', '160px', 'o-ves', true)}
        <span class="obj-tag" aria-hidden="true">Cono</span>
      </button>
      <button class="obj obj-coppetta" type="button" data-open-banco="coppetta" aria-label="Componi una coppetta">
        <span class="obj-sh" aria-hidden="true"></span>
        <img class="o-scoop o-s2" src="assets/img/p-fragola-s.webp" alt="" draggable="false" loading="lazy">
        <img class="o-scoop o-s3" src="assets/img/p-fiordilatte-s.webp" alt="" draggable="false" loading="lazy">
        ${img('coppetta', '', '220px', 'o-ves', true)}
        <span class="obj-tag" aria-hidden="true">Coppetta</span>
      </button>
      <button class="btn btn-red btn-big" type="button" data-open-banco="">Apri il banco <small>le palline cadono davvero</small></button>
    </div>
  </section>`);

  /* ---------- 3. Laboratorio ---------- */
  back.push(`<section class="st st-laboratorio" data-st="laboratorio" aria-labelledby="tLab">
    <div class="w-head">${title('Il|laboratorio', '', 'h2', 'tLab')}
      <p class="w-p">Dietro il bancone c'è una stanza piccola, con una macchina che gira dalle sette di mattina.</p>
    </div>
    <figure class="frame" data-px="-.08">${photo('laboratorio', 'Il laboratorio alle sette: il mantecatore fa uscire il fior di latte nella vaschetta', '(max-width: 760px) 86vw, 560px')}<figcaption>Il mantecatore, ore 7:40</figcaption></figure>
    <div class="chalk" aria-label="Il laboratorio in tre tempi">
      <span class="chalk-nail" aria-hidden="true"></span>
      <ol>${LAB.map(l => `<li><p class="ch-h">${l.h}</p><h3>${esc(l.t)}</h3><p>${esc(l.d)}</p></li>`).join('')}</ol>
    </div>
  </section>`);
  front.push(`<section class="st st-laboratorio" data-st="laboratorio"><div class="counter-top"></div></section>`);

  /* ---------- 4. Che tempo fa ---------- */
  back.push(`<section class="st st-tempo" data-st="tempo" aria-labelledby="tTem">
    <div class="w-head">${title('Che tempo|fa?', '', 'h2', 'tTem')}
      <p class="w-p">Dicci com'è fuori. Ti diciamo cosa ordinare. Il consiglio cambia anche con l'ora: alle quattro del pomeriggio non si sceglie come a mezzanotte.</p>
    </div>
  </section>`);
  front.push(`<section class="st st-tempo" data-st="tempo">
    <div class="counter-top">
      <div class="meteo" role="radiogroup" aria-label="Com'è il tempo fuori" id="meteo">
        <span class="meteo-rod" aria-hidden="true"></span>
        ${Object.entries(OGGI).map(([k, o]) => `<button type="button" role="radio" aria-checked="false" class="mtag" data-w="${k}">${WICO[k]}<span>${o.n}</span></button>`).join('')}
      </div>
      <div class="oggi" id="oggi">
        <div class="oggi-cup" aria-hidden="true"><canvas class="oggi-ball" id="oggiBall" width="300" height="280"></canvas>${img('coppetta', '', '200px', 'oggi-ves', true)}</div>
        <div class="oggi-t" aria-live="polite">
          <p class="oggi-k">Il consiglio</p>
          <h3 id="oggiName">Scegli il tempo</h3>
          <p id="oggiWhy">Tocca un cartellino qui a fianco.</p>
          <button class="btn btn-red" type="button" id="oggiAdd" hidden>Mettilo nella coppetta</button>
        </div>
      </div>
    </div>
  </section>`);

  /* ---------- 5. Asporto ---------- */
  back.push(`<section class="st st-asporto" data-st="asporto" aria-labelledby="tAsp">
    <div class="w-head">${title('Da portare|a casa', '', 'h2', 'tAsp')}
      <p class="w-p">${esc(ASPORTO_NOTA)}</p>
    </div>
  </section>`);
  front.push(`<section class="st st-asporto" data-st="asporto">
    <div class="counter-top boxes">
      ${VASCHETTE.map(v => `<button class="box" type="button" data-order="${v.k}" aria-label="Vaschetta da ${v.n}, ${v.per}, ${euroShort(v.p)}. Ordina">
        ${boxSVG(v.k, v.short)}
        <span class="box-tag"><b>${euroShort(v.p)}</b><span>${v.per}</span><em>Ordina questa</em></span>
      </button>`).join('')}
    </div>
  </section>`);

  /* ---------- 6. Torte ---------- */
  back.push(`<section class="st st-torte" data-st="torte" aria-labelledby="tTor">
    <div class="w-head">${title('Torte|gelato', '', 'h2', 'tTor')}</div>
    <div class="slip" data-px="-.06">
      <span class="slip-pin" aria-hidden="true"></span>
      <p class="slip-k">Su ordinazione</p>
      <ul>${TORTE.tipi.map(t => `<li><span>${esc(t)}</span></li>`).join('')}</ul>
      <p class="slip-p">${esc(TORTE.p)}</p>
      <p class="slip-n">${esc(TORTE.d)} ${esc(TORTE.come)}</p>
      <a class="slip-tel" href="tel:+390131000000">${INFO.tel} <small>(${INFO.telNota})</small></a>
    </div>
  </section>`);
  front.push(`<section class="st st-torte" data-st="torte"><div class="counter-top"></div></section>`);

  /* ---------- 7. Cassa: orari, indirizzo, stato ---------- */
  back.push(`<section class="st st-cassa" data-st="cassa" aria-labelledby="tCas">
    <div class="receipt" id="receipt">
      <span class="rc-clip" aria-hidden="true"></span>
      <div class="rc-in">
        <p class="rc-logo" id="tCas">Colata</p>
        <p class="rc-c">gelato artigianale<br>${INFO.via} · ${INFO.cap}<br>tel. ${INFO.tel} (${INFO.telNota})</p>
        <p class="rc-sep" aria-hidden="true"></p>
        <p class="rc-st" id="rcStatus"><b>…</b><span></span></p>
        <p class="rc-sep" aria-hidden="true"></p>
        <h3 class="rc-h">Orari</h3>
        ${ORARI.map(o => `<p class="rc-row"><span>${o.t}</span><b>${o.d}${o.n ? `<br><em>${o.n}</em>` : ''}</b></p>`).join('')}
        <p class="rc-sep" aria-hidden="true"></p>
        <p class="rc-demo">${DISCLAIMER} Indirizzo, telefono e prezzi sono di esempio.</p>
        <a class="rc-apex" href="https://infoapex.eu" target="_blank" rel="noopener">Demo · Apex Media</a>
        <p class="rc-bar" aria-hidden="true"></p>
        <p class="rc-bye">Grazie e a presto</p>
      </div>
    </div>
    <div class="napkin" data-px="-.07">${MAP}<p class="np-a">${INFO.via}<br>${INFO.cap}</p><p class="np-c">${INFO.come}</p></div>
  </section>`);
  front.push(`<section class="st st-cassa" data-st="cassa"><div class="counter-top"></div></section>`);

  /* ---------- 8. Domande ---------- */
  back.push(`<section class="st st-domande" data-st="domande" aria-labelledby="tDom">
    <div class="w-head">${title('Allergeni|e domande', '', 'h2', 'tDom')}</div>
    <div class="clip">
      <span class="clip-top" aria-hidden="true"></span>
      ${FAQ.map((q, i) => `<details class="faq" name="faq"${i === 0 ? ' open' : ''}><summary>${esc(q.q)}</summary><p>${esc(q.a)}</p></details>`).join('')}
    </div>
  </section>`);
  front.push(`<section class="st st-domande" data-st="domande"><div class="counter-top"></div></section>`);

  /* ---------- 9. Fine ---------- */
  back.push(`<section class="st st-fine" data-st="fine" aria-labelledby="tFin">
    <div class="w-head w-fine">${title('A domani.', '', 'h2', 'tFin', 1)}
      <p class="w-p">${INFO.via}, Alessandria. Fine della vetrina.</p>
      <div class="fine-act">
        <button class="btn btn-red" type="button" data-order="">Ordina una vaschetta</button>
        <button class="btn btn-cream" type="button" data-open-banco="">Componi la coppetta</button>
        <button class="btn btn-ghost" type="button" data-go="vetrina">Torna all'inizio</button>
      </div>
    </div>
  </section>`);
  front.push(`<section class="st st-fine" data-st="fine"><div class="counter-top"></div></section>`);

  return { back: back.join(''), front: front.join('') };
}
