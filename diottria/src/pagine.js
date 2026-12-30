/* La pagina, costruita dai contenuti di data.js. Funzione pura (niente DOM): vite.config.js la usa
   per scrivere l'HTML dentro index.html al build, così il contenuto si legge anche senza script. */
import { INFO, SEZIONI, APERTURA, COLLEZIONI, ESAME, LENTI, NEGOZIO, TIPI, MONTATURE, VISI, LARGHEZZA, GIOCO, ORARIO, DAYN, OPEN, esc } from './data.js';

const IMG = 'assets/img/';
/* Ritagli con sfondo trasparente: misure reali dei file. */
const RITAGLI = {
  'occhiale-tartaruga': [1400, 609], 'occhiale-sole': [1400, 635], 'occhiale-ragazzi': [1400, 608], 'occhiale-sport': [1400, 581],
  volto: [688, 949], lettore: [580, 463], 'prova-volto': [880, 1168]
};
const ritaglio = (n, alt, { cls = '', lazy = true, sizes = '' } = {}) => {
  const [w, h] = RITAGLI[n];
  return `<img class="${cls}" src="${IMG}${n}.webp" width="${w}" height="${h}" alt="${esc(alt)}" draggable="false" decoding="async"${sizes ? ` sizes="${sizes}"` : ''}${lazy ? ' loading="lazy"' : ' fetchpriority="high"'}>`;
};
const foto = (n, alt, cls = '') =>
  `<img class="${cls}" src="${IMG}${n}-s.webp" srcset="${IMG}${n}-s.webp 800w, ${IMG}${n}-l.webp 1024w" sizes="(min-width: 900px) 46vw, 92vw" width="1024" height="688" alt="${esc(alt)}" loading="lazy" decoding="async" draggable="false">`;
const linea = nome => COLLEZIONI.linee.find(l => l.nome === nome);
const montatureDi = nome => MONTATURE.filter(m => m.linea === nome);

/* Le cinque linee: ognuna ha la sua fascia, di misura e colore diversi. */
function fascia(nome, cls, immagine) {
  const l = linea(nome);
  return `<article class="fascia ${cls}">
      <div class="fa-img">${immagine}</div>
      <div class="fa-testo">
        <h3>${esc(l.nome.toLowerCase())}</h3>
        <p>${l.testo}</p>
        <p class="fa-prezzo"><span>da</span> ${l.prezzo} €</p>
      </div>
    </article>`;
}

export function costruisciPagina() {
  const tot = ESAME.tappe.reduce((a, t) => a + t.min, 0);
  const m0 = MONTATURE[0];
  const out = [];

  /* 1 · APERTURA: il volto dietro il banco, la lente, una sola azione --------- */
  out.push(`<section class="apertura" id="apertura" aria-labelledby="ap-t">
    <div class="ap-testo">
      <h1 id="ap-t"><span class="sr-only">Ottica Diottria, Alessandria: </span>${APERTURA.titolo.map(r => `<span class="riga">${r}</span>`).join(' ')}</h1>
      <p class="ap-lede">${APERTURA.lede}</p>
    </div>
    <figure class="ap-volto" id="volto" data-occhi=".425,.295">
      <div class="volto-tela">${ritaglio('volto', 'Donna con occhiali tondi in tartaruga, capelli corti scuri, giacca marrone', { cls: 'volto-nitido', lazy: false })}</div>
      <figcaption>Foto dimostrativa</figcaption>
    </figure>
    <div class="banco">
      <div class="banco-in">
        <a class="btn btn-ink btn-big" href="#prenota" data-prenota="esame">${APERTURA.azione}</a>
        <p class="banco-fatto">${APERTURA.fatto}</p>
        <p class="banco-orari"><span class="stato" id="stato"><i></i>Da martedì a sabato</span><span>${ORARIO}</span></p>
        <a class="banco-prova" href="#prova">Prova le montature sul tuo schermo</a>
      </div>
    </div>
  </section>`);

  /* 2 · PROVA LE MONTATURE ---------------------------------------------------- */
  out.push(`<section class="prova" id="prova" aria-labelledby="prova-t">
    <div class="prova-g">
      <header class="prova-testa">
        <h2 id="prova-t">prova le montature</h2>
        <p class="lede">Otto montature vere, fotografate di fronte. Scegline una dal vassoio, regola la larghezza e trascinala sugli occhi.</p>
      </header>
      <div class="specchio">
        <div class="stage" id="stage">
          ${ritaglio('prova-volto', 'Ritratto frontale di una donna senza occhiali', { cls: 'stage-ph', sizes: '(min-width: 900px) 36vw, 86vw' })}
          <div class="fr" id="fr" tabindex="0" role="img" aria-roledescription="montatura trascinabile" aria-label="Montatura posata sugli occhi">
            <img class="fr-img" id="frImg" src="${IMG}m-${m0.id}-l.webp" alt="" draggable="false">
          </div>
        </div>
        <p class="stage-hint" aria-hidden="true">Trascina la montatura per centrarla</p>
      </div>
      <div class="prova-c">
        <fieldset class="vassoio"><legend>Sul vassoio</legend>
          <div class="vassoio-g" id="vassoio">
            ${MONTATURE.map(m => `<button type="button" class="vm" data-m="${m.id}" aria-pressed="${m.id === m0.id}" aria-label="${esc(m.nome)}, ${esc(m.colore)}, da ${m.prezzo} €"><img src="${IMG}m-${m.id}-s.webp" alt="" width="245" height="95" loading="lazy" draggable="false"><span>${esc(m.colore)}</span></button>`).join('')}
          </div>
        </fieldset>
        <label class="range" for="largh"><span>Larghezza <output id="larghOut" for="largh">${LARGHEZZA.base} mm</output></span>
          <input type="range" id="largh" min="${LARGHEZZA.min}" max="${LARGHEZZA.max}" value="${LARGHEZZA.base}" step="1"></label>
        <fieldset class="visi"><legend>Che forma ha il tuo viso?</legend>
          <div class="chips" id="visi">${Object.entries(VISI).map(([k, v], i) => `<button type="button" class="chip" data-viso="${k}" aria-pressed="${i === 0}">${v.label}</button>`).join('')}</div>
        </fieldset>
        <div class="consiglio" id="consiglio" aria-live="polite">
          <h3>${esc(m0.nome)}, ${esc(m0.colore)}</h3>
          <p class="c-prezzo"><b>da ${m0.prezzo} €</b> <span>linea ${esc(m0.linea)}</span></p>
        </div>
        <p class="nota">Foto dimostrativa. Prezzi indicativi della sola montatura. Il consiglio è una regola generale: dal vivo decide lo specchio.</p>
      </div>
    </div>
  </section>`);

  /* 3 · COLLEZIONI: cinque fasce di misure diverse ---------------------------- */
  const piccole = montatureDi('Tutti i giorni').map(m => `<img src="${IMG}m-${m.id}-l.webp" width="245" height="95" alt="Montatura ${esc(m.nome.toLowerCase())} ${esc(m.colore)}" loading="lazy" draggable="false">`).join('');
  out.push(`<section class="collezioni" id="collezioni" aria-labelledby="coll-t">
    <header class="coll-testa">
      <h2 id="coll-t">collezioni</h2>
      <p class="lede">${COLLEZIONI.intro}</p>
    </header>
    ${fascia('Tutti i giorni', 'fa-giorni', `<div class="fa-fila">${piccole}</div>`)}
    ${fascia('Sole', 'fa-sole', ritaglio('occhiale-sole', 'Occhiali da sole squadrati in acetato nero', { cls: 'occhiale', sizes: '(min-width: 900px) 52vw, 96vw' }))}
    ${fascia('Ragazzi', 'fa-ragazzi', ritaglio('occhiale-ragazzi', 'Occhiali da bambino in gomma flessibile celeste', { cls: 'occhiale', sizes: '(min-width: 900px) 40vw, 80vw' }))}
    ${fascia('Cadore', 'fa-cadore', ritaglio('occhiale-tartaruga', 'Occhiali tondi in acetato tartaruga', { cls: 'occhiale', sizes: '(min-width: 900px) 62vw, 110vw' }))}
    ${fascia('Sport', 'fa-sport', ritaglio('occhiale-sport', 'Occhiali sportivi avvolgenti con lente ambrata', { cls: 'occhiale', sizes: '(min-width: 900px) 44vw, 90vw' }))}
    <p class="coll-nota">${COLLEZIONI.nota} Immagini dimostrative.</p>
  </section>`);

  /* 4 · ESAME DELLA VISTA ----------------------------------------------------- */
  out.push(`<section class="esame" id="esame" aria-labelledby="esame-t">
    <div class="esame-g">
      <div class="esame-a">
        <h2 id="esame-t">l'esame della vista dura <span class="trenta">${ESAME.durata} minuti</span></h2>
        <p class="lede">${ESAME.lede}</p>
        <p class="prezzo">${ESAME.prezzo}</p>
        <a class="btn btn-ink" href="#prenota" data-prenota="esame">Scegli giorno e ora</a>
        <p class="esame-nota">${ESAME.nota}</p>
      </div>
      <div class="esame-b">
        <div class="barra" aria-hidden="true">${ESAME.tappe.map(t => `<span style="flex:${t.min}"></span>`).join('')}</div>
        <ol class="tappe">
          ${ESAME.tappe.map(t => `<li><span class="tp-min">${t.min}<small> min</small></span><div><h3>${t.nome}</h3><p>${t.testo}</p></div></li>`).join('')}
        </ol>
        <p class="tot">Totale: ${tot} minuti.</p>
      </div>
    </div>
    <figure class="lettore">${ritaglio('lettore', 'Uomo sui sessant\'anni con occhiali tondi in metallo dorato che guarda in basso, come chi legge', { sizes: '(min-width: 900px) 30vw, 62vw' })}<figcaption>Foto dimostrativa</figcaption></figure>
  </section>`);

  /* 5 · LENTI ----------------------------------------------------------------- */
  out.push(`<section class="lenti" id="lenti" aria-labelledby="lenti-t">
    <div class="lenti-g">
      <div class="lenti-a">
        <h2 id="lenti-t">lenti, spiegate semplici</h2>
        <p class="lede">Quattro tipi di lente, senza sigle. Scegli una voce e guarda lo schema.</p>
        <div class="voci" role="tablist" aria-label="Tipi di lente">
          ${LENTI.map(l => `<button class="voce" role="tab" type="button" id="tab-${l.id}" aria-controls="pan-${l.id}" aria-selected="${l.id === 'prog'}" data-lente="${l.id}"><span class="voce-t">${l.tab}</span><span class="voce-p">${l.prezzo}</span></button>`).join('')}
        </div>
      </div>
      <div class="lenti-b">
        ${LENTI.map(l => `<div class="lente-pan${l.id === 'prog' ? ' on' : ''}" id="pan-${l.id}" role="tabpanel" aria-labelledby="tab-${l.id}">
          <figure class="schema"><svg viewBox="0 0 400 300" role="img" aria-label="Schema della lente ${esc(l.tab)}">${l.svg}</svg></figure>
          <div class="lente-t"><h3>${l.titolo}</h3><p class="chi">${l.chi}</p><p>${l.testo}</p><p class="l-prezzo">${l.prezzo}</p></div>
        </div>`).join('')}
      </div>
    </div>
  </section>`);

  /* 6 · QUANTO VEDI? ---------------------------------------------------------- */
  out.push(`<section class="gioco" id="gioco" aria-labelledby="gioco-t">
    <div class="gioco-g">
      <div class="gioco-a">
        <h2 id="gioco-t">quanto vedi?</h2>
        <p class="lede">Dieci righe di lettere, sempre più piccole. Scrivi quelle che leggi, da sinistra a destra: con quattro giuste su cinque scendi di una riga.</p>
        <p class="avviso"><b>Non è un esame.</b> ${GIOCO.nota.replace('È un gioco, non un esame della vista. ', '')}</p>
      </div>
      <div class="gioco-b">
        <div class="tavola-g" id="tavolaG">
          <p class="g-lettere" id="gLettere" aria-live="polite">${GIOCO.lettere.slice(0, 5)}</p>
          <p class="g-riga" id="gRiga"><b>Riga 1 di 10</b></p>
        </div>
        <form class="g-form" id="gForm" autocomplete="off" novalidate>
          <label for="gInput">Scrivi le lettere che leggi</label>
          <div class="g-in"><input id="gInput" type="text" inputmode="text" maxlength="5" autocapitalize="characters" spellcheck="false" autocomplete="off"><button class="btn btn-scuro" type="submit">Controlla</button></div>
        </form>
        <div class="g-esito" id="gEsito" aria-live="polite"></div>
      </div>
    </div>
  </section>`);

  /* 7 · NEGOZIO E LABORATORIO ------------------------------------------------- */
  out.push(`<section class="negozio" id="negozio" aria-labelledby="neg-t">
    <div class="neg-foto">
      ${foto('negozio', 'Interno del negozio: scaffali in noce con poche montature, pavimento alla veneziana, specchio tondo sul bancone', 'nf-a')}
      ${foto('laboratorio', 'Mani di un tecnico che regola una montatura in tartaruga sul banco delle lenti', 'nf-b')}
    </div>
    <div class="neg-testo">
      <h2 id="neg-t">negozio e laboratorio</h2>
      <p class="lede">${NEGOZIO.lede}</p>
      <dl class="fatti">${NEGOZIO.fatti.map(f => `<div><dt>${f.k}</dt><dd>${f.v}</dd></div>`).join('')}</dl>
    </div>
  </section>`);

  /* 8 · PRENOTA ---------------------------------------------------------------- */
  out.push(`<section class="prenota" id="prenota" aria-labelledby="pre-t">
    <div class="pre-g">
      <div class="pre-a">
        <h2 id="pre-t">prenota</h2>
        <p class="lede">Scegli cosa ti serve, poi giorno e ora. Mezz'ora, sempre con la stessa persona.</p>
        <div class="ultima" id="ultima" aria-live="polite" hidden></div>
      </div>
      <ul class="tipi">${TIPI.map(t => `<li><button class="tipo" type="button" data-prenota="${t.id}"><b>${t.nome}</b><span>${t.desc}</span><i aria-hidden="true"></i></button></li>`).join('')}</ul>
      <dl class="prima">
        <div><dt>Quando</dt><dd>Da martedì a sabato, ${ORARIO}. Lunedì e domenica chiuso.</dd></div>
        <div><dt>Cosa portare</dt><dd>Gli occhiali che porti adesso, anche se vecchi. Per le lenti a contatto, le lenti e la loro confezione.</dd></div>
        <div><dt>Se non puoi</dt><dd>Chiamaci al ${INFO.tel} (${INFO.telNota}): spostiamo l'appuntamento senza problemi.</dd></div>
      </dl>
      <p class="nota pre-nota">Demo: nessuna prenotazione viene inviata. I dati restano solo in questo browser.</p>
    </div>
  </section>`);

  /* 9 · DOVE SIAMO E ORARI ----------------------------------------------------- */
  out.push(`<section class="dove" id="dove" aria-labelledby="dove-t">
    <div class="dove-g">
      <div class="dove-a">
        <h2 id="dove-t">${INFO.via.toLowerCase()}</h2>
        <p class="indirizzo">${INFO.cap}. ${INFO.optometrista}.</p>
        <p class="tel">Telefono <b>${INFO.tel}</b> <span>(${INFO.telNota})</span></p>
        <table class="orari"><caption>Orari</caption><tbody id="orari">
          ${[1, 2, 3, 4, 5, 6, 0].map(d => `<tr data-g="${d}"><th scope="row">${DAYN[d]}</th><td>${OPEN(d) ? ORARIO : 'Chiuso'}</td></tr>`).join('')}
        </tbody></table>
        <p class="nota">${INFO.accesso}</p>
      </div>
      <figure class="mappa">${MAPPA}<figcaption>Mappa disegnata, non in scala.</figcaption></figure>
    </div>
  </section>`);

  /* PIEDE ---------------------------------------------------------------------- */
  out.push(`<footer class="piede">
    <p class="piede-logo" aria-hidden="true">diottria</p>
    <div class="piede-g">
      <p class="piede-info"><b>${INFO.nome}</b><br>${INFO.via}, ${INFO.cap}<br>${INFO.tel} (${INFO.telNota})</p>
      <ul class="piede-voci">${SEZIONI.map(s => `<li><a href="#${s.id}">${s.titolo}</a></li>`).join('')}<li><a href="#prenota" data-prenota="esame">Prenota</a></li></ul>
      <p class="piede-demo"><a class="badge-demo" href="https://infoapex.eu" target="_blank" rel="noopener">Demo · Apex Media</a><b>${INFO.disclaimer}</b> ${INFO.disclaimer2} Le foto sono immagini dimostrative.</p>
    </div>
  </footer>`);

  return out.join('\n');
}

export const vociTestata = () => SEZIONI.filter(s => ['prova', 'collezioni', 'esame', 'lenti', 'dove'].includes(s.id))
  .map(s => `<a href="#${s.id}">${s.titolo}</a>`).join('');

const MAPPA = `<svg viewBox="0 0 600 380" role="img" aria-label="Mappa stilizzata del centro di Alessandria con la posizione del negozio in via Milano">
  <rect width="600" height="380" fill="#BFE5EC"/>
  <g fill="none" stroke-linecap="round" stroke="#F5EEDD">
    <path d="M-10 270 L610 170" stroke-width="30"/>
    <path d="M120 -10 L200 390" stroke-width="20"/>
    <path d="M390 -10 L340 390" stroke-width="20"/>
    <path d="M-10 80 L610 105" stroke-width="10"/>
  </g>
  <rect x="225" y="38" width="124" height="80" rx="6" fill="#F5EEDD"/>
  <text x="287" y="84" text-anchor="middle" font-size="16" fill="#2C190F">Piazza</text>
  <text x="452" y="186" font-size="17" font-weight="600" fill="#2C190F" transform="rotate(-9 452 186)">via Milano</text>
  <text x="24" y="232" font-size="14" fill="#2C190F">verso la stazione</text>
  <g transform="translate(300 222)"><circle r="34" fill="#E79A2B"/><circle r="15" fill="#2C190F"/><circle r="5" fill="#F5EEDD"/></g>
  <text x="300" y="292" text-anchor="middle" font-weight="800" font-size="26" fill="#2C190F">diottria</text>
</svg>`;
