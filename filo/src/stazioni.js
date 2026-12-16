// L'HTML delle tappe del metro. Ogni tappa ha una parte sopra il nastro (.su) e una sotto (.giu);
// .attraverso passa sotto il metro, da sopra a sotto, come una foto appoggiata sul tavolo.
import { BOTTEGA, TAPPE, TESSUTI, COLLI, METODO, GARANZIE, SERVIZI_APPUNTAMENTO, DOMANDE, PREZZO_BASE, SETTIMANE_CONSEGNA, FINE_METRO } from './data.js';
import { euro, img, esc, consegna, dataLunga } from './util.js';

const pin = (cls = '') => `<i class="pin ${cls}" aria-hidden="true"></i>`;
const tacche = '<i class="tacca t1" aria-hidden="true"></i><i class="tacca t2" aria-hidden="true"></i>';
const span = (i) => (TAPPE[i + 1]?.cm ?? FINE_METRO) - TAPPE[i].cm;

function stazione(i, html) {
  const t = TAPPE[i];
  return `<section class="tappa tp-${t.id}" id="${t.id}" data-cm="${t.cm}" style="--cm:${t.cm};--span:${span(i)}" aria-labelledby="h-${t.id}">${html}</section>`;
}

const famiglie = ['Oxford', 'Popeline', 'Lino', 'Flanella'];
const campione = (t) => `
  <button class="campione" type="button" data-tessuto="${t.id}" aria-label="${esc(t.nome)}, ${t.extra ? 'più ' + euro(t.extra) : 'compreso nel prezzo'}: sceglilo per la tua camicia">
    <span class="c-img" style="background-image:url(${img('t-' + t.id, 's')})" data-zoom="${img('t-' + t.id, 'l')}"></span>
    <span class="c-n">${esc(t.nome)}</span>
    <span class="c-p">${t.extra ? '+' + euro(t.extra) : 'incluso'}</span>
  </button>`;

export function stazioni() {
  const pronta = dataLunga(consegna(SETTIMANE_CONSEGNA));
  return [
    // 0 cm — la sartoria
    stazione(0, `
      <div class="su">
        <div class="hero-t">
          <p class="kicker">Sartoria su misura · ${BOTTEGA.indirizzo}, Alessandria</p>
          <h1 id="h-sartoria" class="titolo-xl" data-entra>Camicie cucite<br>sulle tue <em>misure</em>.</h1>
        </div>
      </div>
      <div class="giu">
        <div class="carta hero-c" data-entra id="heroCarta">
          ${pin()}${tacche}
          <p class="corpo">Scegli il tessuto qui, prendi sei misure da solo o passa in sartoria: Elena taglia il tuo cartamodello e la cuce a mano.</p>
          <ul class="fatti mono">
            <li><b>${euro(PREZZO_BASE)}</b><span>da</span></li>
            <li><b>${SETTIMANE_CONSEGNA} sett.</b><span>pronta</span></li>
            <li><b>gratis</b><span>i ritocchi</span></li>
          </ul>
          <div class="az">
            <a class="btn btn-pieno" href="#crea" data-vai="120">Crea la tua camicia <span aria-hidden="true">→</span></a>
            <button class="btn btn-linea" type="button" data-prenota="misure">Prendi le misure in sartoria</button>
          </div>
        </div>
        <p class="suggerimento mono" aria-hidden="true">Scorri: il metro avanza <span>→</span></p>
      </div>
      <figure class="attraverso foto hero-foto" data-entra id="heroFoto">
        <img src="${img('sarto')}" srcset="${img('sarto', 's')} 700w, ${img('sarto')} 1400w" sizes="(max-width: 900px) 60vw, 30vw" alt="Il sarto di spalle, con il metro sul collo, davanti agli scaffali dei tessuti" fetchpriority="high">
        ${pin('pin-dx')}
        <figcaption class="mono">Tommaso, ${BOTTEGA.indirizzo}</figcaption>
      </figure>
      <figure class="attraverso foto hero-tavolo" data-entra id="heroTavolo">
        <img src="${img('tavolo', 's')}" srcset="${img('tavolo', 's')} 700w, ${img('tavolo')} 1400w" sizes="40vw" loading="lazy" alt="Il tavolo da taglio con i cartamodelli di carta di una camicia, il metro, le forbici e il filo rosso">
        <figcaption class="mono">Il tuo cartamodello resta in archivio: la prossima si ordina con un clic.</figcaption>
      </figure>
      <div class="carta carta-gesso hero-nota" data-entra>
        <p class="gesso-t">misura 1 volta,<br>taglia 1 volta sola</p>
      </div>
    `),

    // 40 cm — i tessuti
    stazione(1, `
      <div class="su">
        <div class="tes-t">
          <p class="kicker">40 cm · Il banco dei tessuti</p>
          <h2 id="h-tessuti" class="titolo-l" data-entra>Dodici tessuti.<br><em>Avvicinati</em> alla trama.</h2>
          <p class="corpo stretto">Passa sopra un campione per vederlo da vicino, toccalo per metterlo sulla tua camicia.</p>
        </div>
        <div class="mazzetta" data-entra>
          ${famiglie.slice(0, 2).map((f) => `<div class="fam"><p class="fam-n mono">${f}</p><div class="fam-c">${TESSUTI.filter((t) => t.fam === f).map(campione).join('')}</div></div>`).join('')}
        </div>
      </div>
      <div class="giu">
        <div class="mazzetta" data-entra>
          ${famiglie.slice(2).map((f) => `<div class="fam"><p class="fam-n mono">${f}</p><div class="fam-c">${TESSUTI.filter((t) => t.fam === f).map(campione).join('')}</div></div>`).join('')}
        </div>
        <div class="carta tes-nota" data-entra>
          ${pin()}
          <p class="mono piccolo">Tutti i tessuti sono cotone o lino, tessuti in Italia. Il campione vero lo tocchi in sartoria.</p>
        </div>
      </div>
    `),

    // 80 cm — come lavoriamo
    stazione(2, `
      <div class="su">
        <div class="met-t">
          <p class="kicker">80 cm · Come lavoriamo</p>
          <h2 id="h-metodo" class="titolo-l" data-entra>Un cartamodello<br>solo <em>tuo</em>.</h2>
        </div>
        ${METODO.slice(0, 2).map((m, i) => `
          <div class="carta passo" data-entra id="passo${i}">${pin()}${tacche}
            <p class="passo-n mono">${m.n}</p><h3>${m.t}</h3><p class="corpo">${m.d}</p>
            <span class="drittofilo mono" aria-hidden="true">dritto filo</span>
          </div>`).join('')}
        <figure class="foto met-f1" data-entra id="metF1"><img src="${img('gesso', 's')}" loading="lazy" alt="Una mano segna col gesso una linea sul tessuto azzurro, lungo un righello"></figure>
      </div>
      <div class="giu">
        <figure class="foto met-f2" data-entra id="metF2"><img src="${img('forbici', 's')}" loading="lazy" alt="Le mani del sarto tagliano il tessuto blu con le forbici, seguendo il gesso"></figure>
        ${METODO.slice(2).map((m, i) => `
          <div class="carta passo" data-entra id="passo${i + 2}">${pin()}${tacche}
            <p class="passo-n mono">${m.n}</p><h3>${m.t}</h3><p class="corpo">${m.d}</p>
            <span class="drittofilo mono" aria-hidden="true">dritto filo</span>
          </div>`).join('')}
        <div class="carta garanzie" data-entra id="garanzie">${pin()}
          <ul>${GARANZIE.map((g) => `<li>${g}</li>`).join('')}</ul>
        </div>
      </div>
      <svg class="cuciture" aria-hidden="true" data-cuci="passo0>passo1;passo1>metF1;metF1>passo2;metF2>passo2;passo2>passo3;passo3>garanzie"></svg>
    `),

    // 120 cm — crea la tua camicia
    stazione(3, `
      <div class="su">
        <div class="crea-t">
          <p class="kicker">120 cm · Il tavolo da taglio</p>
          <h2 id="h-crea" class="titolo-l" data-entra>Crea la tua<br><em>camicia</em>.</h2>
          <p class="corpo stretto">Tocca un tessuto e guardalo stendersi. Poi collo, polsi, iniziali e misure.</p>
        </div>
        <div class="crea-colli" data-entra role="group" aria-label="Collo">
          <p class="fam-n mono">Collo</p>
          ${COLLI.map((c) => `<button class="chip" type="button" data-collo="${c.id}">${c.nome}</button>`).join('')}
        </div>
      </div>
      <div class="attraverso crea-cam" data-entra><div class="cam-host" id="camMetro" role="img" aria-label="Anteprima della tua camicia"></div></div>
      <div class="giu">
        <div class="crea-strip" data-entra role="group" aria-label="Tessuto">
          <p class="fam-n mono">Tessuto · <span id="creaTesN"></span></p>
          <div class="strip">${TESSUTI.map((t) => `<button class="tondo" type="button" data-tessuto="${t.id}" style="background-image:url(${img('t-' + t.id, 's')})" aria-label="${esc(t.nome)}"></button>`).join('')}</div>
        </div>
        <div class="carta crea-c" data-entra>${pin()}
          <p class="prezzo"><span class="mono piccolo">la tua camicia</span><b id="creaPrezzo">${euro(PREZZO_BASE)}</b></p>
          <p class="mono piccolo">Ordini oggi, pronta ${pronta}</p>
          <button class="btn btn-pieno" type="button" data-lab>Continua: iniziali e misure <span aria-hidden="true">→</span></button>
        </div>
      </div>
    `),

    // 150 cm — appuntamento
    stazione(4, `
      <div class="su">
        <div class="app-t">
          <p class="kicker">150 cm · In sartoria</p>
          <h2 id="h-appuntamento" class="titolo-l" data-entra>Venti minuti,<br>e le misure le <em>prendiamo noi</em>.</h2>
          <p class="mono piccolo app-ind">${BOTTEGA.indirizzo} · Alessandria · gratis</p>
        </div>
        <div class="carta orari" data-entra>${pin()}
          <p class="mono piccolo">${BOTTEGA.indirizzo} · ${BOTTEGA.citta}</p>
          <dl>${BOTTEGA.orari.map(([g, o]) => `<div><dt>${g}</dt><dd class="mono">${o}</dd></div>`).join('')}</dl>
          <p class="mono piccolo">${BOTTEGA.telefono} · ${BOTTEGA.sarti}</p>
        </div>
      </div>
      <div class="giu">
        <div class="servizi" data-entra>
          ${SERVIZI_APPUNTAMENTO.map((s) => `
            <button class="carta servizio" type="button" data-prenota="${s.id}">${pin()}
              <span class="mono piccolo">${s.durata} minuti</span>
              <b>${s.nome}</b>
              <span class="corpo">${s.nota}</span>
              <span class="s-cta mono">Scegli il giorno →</span>
            </button>`).join('')}
        </div>
        <div class="domande" data-entra>
          ${DOMANDE.map(([q, a]) => `<details class="carta domanda"><summary>${q}</summary><p class="corpo">${a}</p></details>`).join('')}
        </div>
      </div>
      <div class="carta fine-cta" data-entra>${pin()}${tacche}
        <p class="titolo-m">Il metro finisce qui.<br>La tua camicia <em>comincia</em>.</p>
        <p class="mono piccolo">Da ${euro(PREZZO_BASE)} · pronta ${pronta}</p>
        <div class="az"><a class="btn btn-pieno" href="#crea" data-vai="120">Crea la tua camicia →</a>
        <button class="btn btn-linea" type="button" data-prenota="misure">Prenota le misure</button></div>
      </div>
      <p class="credito mono">Filo è un'attività non reale. Sito dimostrativo realizzato da <a href="https://infoapex.eu" target="_blank" rel="noopener">Apex Media</a>.</p>
    `),
  ].join('');
}
