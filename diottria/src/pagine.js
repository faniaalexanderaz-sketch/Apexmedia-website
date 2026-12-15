/* Le doppie pagine della rivista, costruite dai contenuti di data.js. */
import { INFO, CAPITOLI, EDITORIALE, COLLEZIONI, ESAME, LENTI, NEGOZIO, TIPI, MONTATURE, VISI, LARGHEZZA, GIOCO, ORARIO, esc } from './data.js';

/* Misure reali dei file (le -l non superano i 1024 px). */
const SIZE = {
  'ritratto-tartaruga': [538, 688], 'ritratto-oro': [538, 688], 'ritratto-nero': [538, 688],
  'ritratto-prova': [603, 880], negozio: [800, 1024], laboratorio: [800, 1024]
};
export const foto = (n, alt, { cls = '', sizes = '50vw', lazy = true, pos = '', fuoco = '' } = {}) => {
  const [s, l] = SIZE[n];
  return `<figure class="ph ${cls}"${fuoco ? ` data-fuoco="${fuoco}"` : ''}><img data-lens src="assets/img/${n}-s.webp" srcset="assets/img/${n}-s.webp ${s}w, assets/img/${n}-l.webp ${l}w" sizes="${sizes}" alt="${esc(alt)}"${pos ? ` style="object-position:${pos}"` : ''} draggable="false" decoding="async"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'}></figure>`;
};

let n = 0;
/* Una pagina: folio (numero di pagina) e piede di pagina come in una rivista. */
const pg = (html, { cls = '', piede = true, scuro = false } = {}) => {
  n += 1;
  const lato = n % 2 ? 'pg-l' : 'pg-r';
  const f = piede ? `<p class="piede${scuro ? ' piede-chiaro' : ''}" aria-hidden="true"><b>${String(n).padStart(2, '0')}</b><span>Diottria · ${INFO.numero} · ${INFO.stagione}</span></p>` : '';
  return `<div class="pg ${lato} ${cls}" data-pagina="${n}">${html}${f}</div>`;
};
const cap = id => CAPITOLI.find(c => c.id === id);
const spread = (id, pagine, cls = '') =>
  `<section class="spread ${cls}" id="${id}" data-capitolo="${id}" aria-label="${esc(cap(id).titolo)}">${pagine.join('')}</section>`;

export function costruisciRivista() {
  n = 0;
  const out = [];

  /* 1 · COPERTINA ------------------------------------------------------- */
  out.push(spread('copertina', [
    pg(`${foto('ritratto-tartaruga', "Donna con occhiali in tartaruga davanti a un muro color ocra, luce di fine pomeriggio", { cls: 'ph-full', lazy: false, sizes: '(min-width: 900px) 50vw, 100vw', pos: '35% 30%', fuoco: '.36,.33' })}
      <div class="cover">
        <p class="cover-k"><span>Ottica</span><span>Optometria</span><span>Alessandria</span></p>
        <h1 class="mast"><span class="sr-only">Ottica Diottria, Alessandria. </span><span aria-hidden="true">Diottria</span></h1>
        <ul class="cover-lines">
          <li><b>30 minuti</b> per sapere come vedi davvero</li>
          <li><b>700 montature</b> dai piccoli laboratori del Cadore</li>
          <li><b>Provale qui</b> otto montature sul tuo schermo</li>
        </ul>
        <div class="cover-foot">
          <p class="cover-num">${INFO.numero} <span>${INFO.stagione}</span></p>
          <a class="cover-demo" href="https://infoapex.eu" target="_blank" rel="noopener"><span class="code" aria-hidden="true"></span><span><b>Demo · Apex Media</b>${INFO.disclaimer}</span></a>
        </div>
      </div>`, { cls: 'pg-photo pg-cover', piede: false }),
    pg(`<div class="col edit">
        <p class="kicker">Editoriale</p>
        <p class="edit-q fuoco">${EDITORIALE.citazione}</p>
        <p class="lede">${EDITORIALE.lede}</p>
        ${EDITORIALE.testo.map((t, i) => `<p class="${i === 0 ? 'drop' : ''}">${t}</p>`).join('')}
        <div class="azioni">
          <button class="btn btn-ink" type="button" data-prenota="esame">Prenota l'esame della vista</button>
          <button class="btn btn-line" type="button" data-vai="prova">Prova le montature</button>
        </div>
        <p class="istruzioni" aria-hidden="true"><span class="freccia"></span><span class="ist-desk">Scorri con la rotellina o con le frecce: la rivista si sfoglia di lato.</span><span class="ist-touch">Scorri in su col dito: le pagine girano di lato.</span></p>
      </div>`, { cls: 'pg-edit' })
  ]));

  /* 2 · COLLEZIONI ------------------------------------------------------- */
  out.push(spread('collezioni', [
    pg(`${foto('ritratto-nero', 'Ragazzo con occhiali squadrati in acetato nero davanti a un muro verde petrolio', { cls: 'ph-full', pos: '62% 30%', fuoco: '.62,.32' })}
      <p class="didascalia didascalia-basso"><b>Nella foto</b> Rettangolare in acetato nero, linea Tutti i giorni. Da 119 €.</p>`, { cls: 'pg-photo', scuro: true }),
    pg(`<div class="col">
        <p class="kicker">Servizio · ${cap('collezioni').acuita}</p>
        <h2 class="titolo fuoco">Collezioni</h2>
        <p class="lede">${COLLEZIONI.intro}</p>
        <ol class="listino">
          ${COLLEZIONI.linee.map((l, i) => `<li><span class="li-n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><div><h3>${l.nome}</h3><p>${l.testo}</p></div><span class="li-p">da ${l.prezzo} €</span></li>`).join('')}
        </ol>
        <p class="nota">${COLLEZIONI.nota}</p>
      </div>`),
    pg(`${foto('ritratto-oro', 'Uomo di sessant\'anni con occhiali tondi in metallo dorato che legge il giornale sotto i portici', { cls: 'ph-full', pos: '50% 25%', fuoco: '.55,.27' })}
      <blockquote class="strillo"><p>«Le scegliamo andando dai produttori, una per una.»</p></blockquote>
      <p class="didascalia didascalia-basso"><b>Nella foto</b> Tonda in metallo dorato, linea Tutti i giorni. Da 129 €.</p>`, { cls: 'pg-photo', scuro: true })
  ]));

  /* 3 · ESAME ------------------------------------------------------------ */
  const tot = ESAME.tappe.reduce((a, t) => a + t.min, 0);
  out.push(spread('esame', [
    pg(`<div class="col esame-a">
        <p class="kicker">Servizio · ${cap('esame').acuita}</p>
        <p class="trenta fuoco" aria-hidden="true">30<span>'</span></p>
        <h2 class="titolo titolo-m">L'esame della vista</h2>
        <p class="lede">${ESAME.lede}</p>
        <p class="prezzo"><strong>Gratuito</strong> se poi scegli gli occhiali da noi. Altrimenti <strong>30 €</strong>, e ti porti a casa la tua prescrizione scritta.</p>
        <button class="btn btn-ink" type="button" data-prenota="esame">Scegli giorno e ora</button>
      </div>`, { cls: 'pg-ocra' }),
    pg(`<div class="col esame-b">
        <p class="kicker">Come funziona, minuto per minuto</p>
        <div class="barra" aria-hidden="true">${ESAME.tappe.map(t => `<span style="flex:${t.min}"><i>${t.min}'</i></span>`).join('')}</div>
        <ol class="tappe">
          ${ESAME.tappe.map((t, i) => `<li><span class="tp-min">${t.min}<small> min</small></span><div><h3><span class="tp-n">${i + 1}</span> ${t.nome}</h3><p>${t.testo}</p></div></li>`).join('')}
        </ol>
        <p class="tot">Totale: ${tot} minuti.</p>
        <p class="nota nota-riga">${ESAME.nota}</p>
      </div>`)
  ]));

  /* 4 · LENTI ------------------------------------------------------------ */
  out.push(spread('lenti', [
    pg(`<div class="col">
        <p class="kicker">Glossario · ${cap('lenti').acuita}</p>
        <h2 class="titolo titolo-m fuoco">Lenti, spiegate semplici</h2>
        <p class="lede">Quattro tipi di lente, senza sigle. Scegli una voce e guarda lo schema.</p>
        <div class="voci" role="tablist" aria-label="Tipi di lente" aria-orientation="vertical">
          ${LENTI.map((l, i) => `<button class="voce" role="tab" type="button" id="tab-${l.id}" aria-controls="pannello-lente" aria-selected="${l.id === 'prog'}" tabindex="${l.id === 'prog' ? 0 : -1}" data-lente="${l.id}"><span class="voce-l" aria-hidden="true">${'ABCD'[i]}</span><span class="voce-t">${l.tab}</span><span class="voce-p">${l.prezzo}</span></button>`).join('')}
        </div>
      </div>`),
    pg(`<div class="col lente-pan" id="pannello-lente" role="tabpanel" tabindex="0"></div>`, { cls: 'pg-carta2' })
  ]));

  /* 5 · PROVA MONTATURE --------------------------------------------------- */
  out.push(spread('prova', [
    pg(`<div class="prova-a">
        <div class="stage" id="stage">
          <img class="stage-ph" src="assets/img/ritratto-prova-s.webp" srcset="assets/img/ritratto-prova-s.webp 603w, assets/img/ritratto-prova-l.webp 880w" sizes="(min-width: 900px) 34vw, 70vw" alt="Ritratto frontale di una donna senza occhiali, sfondo grigio caldo" draggable="false" loading="lazy" decoding="async">
          <div class="fr" id="fr" tabindex="0" role="img" aria-roledescription="montatura trascinabile">
            <img class="fr-img" id="frImg" alt="" draggable="false">
            <span class="riflesso r1" aria-hidden="true"></span><span class="riflesso r2" aria-hidden="true"></span>
          </div>
          <p class="stage-hint" aria-hidden="true">Trascina per centrarla</p>
        </div>
        <fieldset class="vassoio"><legend class="sr-only">Montatura e colore</legend>
          <div class="vassoio-g" id="vassoio">
            ${MONTATURE.map(m => `<button type="button" class="vm" data-m="${m.id}" aria-pressed="false" aria-label="${m.nome}, ${m.colore}, da ${m.prezzo} €"><img src="assets/img/m-${m.id}-s.webp" alt="" loading="lazy" draggable="false"><span>${m.colore}</span></button>`).join('')}
          </div>
        </fieldset>
        <label class="range" for="largh"><span>Larghezza <output id="larghOut" for="largh">${LARGHEZZA.base} mm</output></span>
          <input type="range" id="largh" min="${LARGHEZZA.min}" max="${LARGHEZZA.max}" value="${LARGHEZZA.base}" step="1"></label>
      </div>`, { cls: 'pg-carta2 pg-stage' }),
    pg(`<div class="col prova-b">
        <p class="kicker">Prova · ${cap('prova').acuita}</p>
        <h2 class="titolo titolo-m fuoco">Prova le montature</h2>
        <p class="lede">Otto montature vere, fotografate di fronte. Scegline una dal vassoio, regola la larghezza e trascinala sugli occhi.</p>
        <fieldset class="visi"><legend>Che forma ha il tuo viso?</legend>
          <div class="chips" id="visi">${Object.entries(VISI).map(([k, v]) => `<button type="button" class="chip" data-viso="${k}" aria-pressed="false">${v.label}</button>`).join('')}</div>
        </fieldset>
        <div class="consiglio" id="consiglio" aria-live="polite"></div>
        <p class="nota">Foto dimostrativa. Prezzi indicativi della sola montatura. Il consiglio è una regola generale: dal vivo decide lo specchio.</p>
      </div>`)
  ]));

  /* 6 · QUANTO VEDI ------------------------------------------------------- */
  out.push(spread('gioco', [
    pg(`<div class="col gioco-a">
        <p class="kicker">Gioco · ${cap('gioco').acuita}</p>
        <h2 class="titolo fuoco">Quanto vedi?</h2>
        <p class="lede">Dieci righe di lettere, sempre più piccole. Scrivi quelle che leggi, da sinistra a destra: con quattro giuste su cinque scendi di una riga.</p>
        <p class="avviso"><b>Non è un esame.</b> ${GIOCO.nota.replace('È un gioco, non un esame della vista. ', '')}</p>
      </div>`, { cls: 'pg-ink', scuro: true }),
    pg(`<div class="col gioco-b">
        <div class="tavola-g" id="tavolaG">
          <p class="g-lettere" id="gLettere" aria-live="polite"></p>
          <p class="g-riga" id="gRiga"></p>
        </div>
        <form class="g-form" id="gForm" autocomplete="off" novalidate>
          <label for="gInput">Scrivi le lettere che leggi</label>
          <div class="g-in"><input id="gInput" type="text" inputmode="text" maxlength="5" autocapitalize="characters" spellcheck="false" autocomplete="off"><button class="btn btn-ink" type="submit">Controlla</button></div>
        </form>
        <div class="g-esito" id="gEsito" aria-live="polite"></div>
      </div>`)
  ]));

  /* 7 · NEGOZIO E LABORATORIO -------------------------------------------- */
  out.push(spread('negozio', [
    pg(`${foto('negozio', 'Interno del negozio: scaffali in noce con poche montature, pavimento alla veneziana, specchio tondo sul bancone', { cls: 'ph-full', pos: '42% 50%', fuoco: '.38,.5' })}
      <p class="didascalia didascalia-basso"><b>Via Milano 41</b> La vetrina, il bancone in noce e, in fondo, la stanza dell'esame.</p>`, { cls: 'pg-photo', scuro: true }),
    pg(`<div class="col">
        <p class="kicker">Reportage · ${cap('negozio').acuita}</p>
        <h2 class="titolo titolo-m fuoco">Negozio e laboratorio</h2>
        <p class="lede">${NEGOZIO.lede}</p>
        <dl class="fatti">${NEGOZIO.fatti.map(f => `<div><dt>${f.k}</dt><dd>${f.v}</dd></div>`).join('')}</dl>
      </div>`),
    pg(`${foto('laboratorio', 'Mani di un tecnico che regola una montatura in tartaruga sul banco delle lenti', { cls: 'ph-full', pos: '62% 50%', fuoco: '.66,.62' })}
      <p class="didascalia didascalia-basso"><b>Il banco lenti</b> Molatura, montaggio, viti e naselli: tutto qui, in negozio.</p>`, { cls: 'pg-photo', scuro: true })
  ]));

  /* 8 · PRENOTA ---------------------------------------------------------- */
  out.push(spread('prenota', [
    pg(`<div class="col prenota-a">
        <p class="kicker">Appuntamento · ${cap('prenota').acuita}</p>
        <h2 class="titolo titolo-xl fuoco">Prenota</h2>
        <p class="lede">Scegli cosa ti serve, poi giorno e ora. Mezz'ora, sempre con la stessa persona.</p>
        <ul class="tipi">${TIPI.map(t => `<li><button class="tipo" type="button" data-prenota="${t.id}"><b>${t.nome}</b><span>${t.desc}</span><i aria-hidden="true"></i></button></li>`).join('')}</ul>
      </div>`, { cls: 'pg-petrolio', scuro: true }),
    pg(`<div class="col prenota-b">
        <p class="kicker">Prima di venire</p>
        <div class="ultima" id="ultima" aria-live="polite"></div>
        <dl class="fatti fatti-s">
          <div><dt>Quando</dt><dd>Da martedì a sabato, ${ORARIO}. Lunedì e domenica chiuso.</dd></div>
          <div><dt>Cosa portare</dt><dd>Gli occhiali che porti adesso, anche se vecchi. Per le lenti a contatto, le lenti e la loro confezione.</dd></div>
          <div><dt>Se non puoi</dt><dd>Chiamaci al ${INFO.tel} (${INFO.telNota}): spostiamo l'appuntamento senza problemi.</dd></div>
        </dl>
        <p class="nota">Demo: nessuna prenotazione viene inviata. I dati restano solo in questo browser.</p>
      </div>`)
  ]));

  /* 9 · DOVE SIAMO E COLOPHON -------------------------------------------- */
  out.push(spread('colophon', [
    pg(`<div class="col dove">
        <p class="kicker">Dove siamo · ${cap('colophon').acuita}</p>
        <h2 class="titolo titolo-s">Via Milano 41</h2>
        <figure class="mappa">${MAPPA}<figcaption>Mappa disegnata, non in scala.</figcaption></figure>
        <div class="dove-g">
          <div><p class="indirizzo">${INFO.via}<br>${INFO.cap}</p><p class="stato" id="stato"></p>
            <p class="tel">Telefono <b>${INFO.tel}</b> <span>(${INFO.telNota})</span></p></div>
          <table class="orari"><caption class="sr-only">Orari di apertura</caption><tbody id="orari"></tbody></table>
        </div>
        <p class="nota">${INFO.accesso}</p>
      </div>`),
    pg(`<div class="col colo">
        <p class="kicker">Colophon</p>
        <p class="colo-mast" aria-hidden="true">Diottria</p>
        <p class="colo-t">${INFO.nome} · ${INFO.via}, Alessandria<br>${INFO.optometrista}</p>
        <p class="colo-t">${INFO.font} I titoli sono in Big Shoulders Display.</p>
        <p class="colo-t"><b>${INFO.disclaimer}</b> ${INFO.disclaimer2} Le foto sono immagini dimostrative.</p>
        <a class="pubblicita" href="https://infoapex.eu" target="_blank" rel="noopener">
          <span class="pub-k">Pubblicità</span>
          <span class="pub-t">Demo · Apex Media</span>
          <span class="pub-d">Vuoi un sito così per la tua attività? Lo progettiamo su misura, con prenotazioni incluse.</span>
          <span class="pub-u">infoapex.eu</span>
        </a>
        <button class="btn btn-line" type="button" data-vai="copertina">Torna alla copertina</button>
      </div>`)
  ]));

  return out.join('');
}

const MAPPA = `<svg viewBox="0 0 600 340" role="img" aria-label="Mappa stilizzata del centro di Alessandria con la posizione del negozio in via Milano">
  <rect width="600" height="340" fill="#E4DCCB"/>
  <g fill="none" stroke-linecap="round">
    <path d="M-10 250 L610 150" stroke="#EFE9DE" stroke-width="22"/><path d="M-10 250 L610 150" stroke="#17140F" stroke-width="2"/>
    <path d="M120 -10 L200 350" stroke="#EFE9DE" stroke-width="16"/><path d="M120 -10 L200 350" stroke="#17140F" stroke-width="1.5"/>
    <path d="M390 -10 L340 350" stroke="#EFE9DE" stroke-width="16"/><path d="M390 -10 L340 350" stroke="#17140F" stroke-width="1.5"/>
    <path d="M-10 70 L610 95" stroke="#17140F" stroke-width="1" stroke-dasharray="4 6"/>
  </g>
  <rect x="225" y="40" width="120" height="74" fill="none" stroke="#17140F" stroke-width="1.5"/>
  <text x="285" y="83" text-anchor="middle" font-family="Atkinson Hyperlegible" font-size="15" fill="#17140F">Piazza</text>
  <text x="458" y="168" font-family="Atkinson Hyperlegible" font-size="16" fill="#17140F" transform="rotate(-9 458 168)">via Milano</text>
  <text x="26" y="212" font-family="Atkinson Hyperlegible" font-size="14" fill="#17140F">verso la stazione</text>
  <g transform="translate(300 202)"><circle r="30" fill="#D49B3A" opacity=".45"/><circle r="15" fill="#0F4542"/><circle r="5" fill="#EFE9DE"/></g>
  <text x="300" y="262" text-anchor="middle" font-family="Big Shoulders Display" font-weight="900" font-size="26" fill="#17140F">DIOTTRIA</text>
</svg>`;
