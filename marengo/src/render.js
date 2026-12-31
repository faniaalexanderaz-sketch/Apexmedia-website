/* Autoscuola Ravera · le sezioni in HTML, scritte a partire da data.js.
   Girano al build (vite.config.js le mette dentro index.html): così la pagina si legge tutta
   anche se lo script non parte, e i numeri vengono da un posto solo. */
import { SCUOLA, PATENTI, PATENTI_NOTA, TAPPE, TEORIA, ISTRUTTORI, GENITORI, PORTARE, QUIZ, DOMANDE, APEX, esc } from './data.js';

const B = PATENTI.find(p => p.id === 'B');
const soldi = s => (s.match(/(\d[\d.]*) ?€/) || [])[1];
const prima = s => s.replace(/\s*\d[\d.]* ?€.*/, '');
export const PREZZO_B = soldi(B.prezzo);
const minuti = Math.round(QUIZ.limite / 60);
/* "650 €" non va mai a capo tra numero e simbolo */
const nb = s => String(s).replace(/(\d) €/g, '$1&nbsp;€');

/* Cono disegnato (logo e segnaposto piccoli): forma semplice, niente marchi. */
export const CONO = `<svg class="cono-svg" viewBox="0 0 40 44" aria-hidden="true" focusable="false"><path d="M17 3h6l9.5 32h-25z" fill="#FF5A12"/><path d="M13.2 17h13.6l2.4 8H10.8z" fill="#fff"/><rect x="2" y="35" width="36" height="6" rx="1.5" fill="#1B1B1E"/></svg>`;
/* Il nome in due pezzi: "Autoscuola" + cognome */
const [NOME_1, ...NOME_2] = SCUOLA.nome.split(' ');
const COGNOME = NOME_2.join(' ');
/* In alto solo il simbolo (il nome è il titolo grande, subito sotto); nel piede il logo intero. */
export const SIMBOLO = CONO;
export const LOGO = `${CONO}<span class="logo-t"><small>${NOME_1}</small><b>${COGNOME}</b></span>`;

const img = (n, w, h, alt, extra = '') => `<img src="assets/img/${n}.webp" width="${w}" height="${h}" alt="${alt}" ${extra}>`;

/* ---------- apertura: il nome, poi il prezzo della B ---------- */
export const apertura = () => `
    <div class="ap-t">
      <h1 id="h1">${NOME_1} <span>${COGNOME}</span></h1>
      <p class="ap-cosa">${SCUOLA.cosa} in ${SCUOLA.via} ad ${SCUOLA.citta}</p>
      <p class="ap-b"><span class="ap-da">${B.nome}, ${prima(B.prezzo).toLowerCase()}</span> <span class="ap-prezzo">${PREZZO_B}<span class="eur">&nbsp;€</span></span></p>
      <dl class="modulo ap-dentro">
        ${B.righe.map(r => `<div><dt>${r[0]}</dt><dd>${nb(r[1])}</dd></div>`).join('')}
        <div><dt>Pagamento</dt><dd>3 rate senza interessi</dd></div>
      </dl>
      <div class="ap-azione">
        <a class="btn btn-vai btn-xl" href="#iscriviti" data-iscrivi="B">Iscriviti alla B</a>
        <a class="link" href="#quiz">Prima prova il quiz</a>
      </div>
    </div>`;

/* ---------- patenti e prezzi: una tabella sola ---------- */
export const patenti = () => `
      <table class="listino">
        <caption class="sr">Patenti, per chi sono, guide ed età minima, prezzo</caption>
        <thead><tr><th scope="col">Patente</th><th scope="col">Per chi è</th><th scope="col">Guide ed età</th><th scope="col" class="num">Prezzo</th><td></td></tr></thead>
        <tbody>
        ${PATENTI.map(p => `<tr class="${p.id === 'B' ? 'is-b' : ''}">
          <th scope="row"><span class="sigla${p.sigla.length > 3 ? ' lunga' : ''}">${p.sigla.replace(/ · /g, '<i>·</i>')}</span><span class="nome">${p.nome}</span></th>
          <td class="chi">${p.cosa}</td>
          <td class="dentro">${p.righe.length ? `<dl>${p.righe.map(r => `<div><dt>${r[0]}</dt><dd>${nb(r[1])}</dd></div>`).join('')}</dl>` : ''}${p.nota ? `<p>${p.nota}</p>` : ''}</td>
          <td class="prezzo num"><small>${prima(p.prezzo)}</small><b>${soldi(p.prezzo)}&nbsp;€</b></td>
          <td class="az"><a class="btn ${p.id === 'B' ? 'btn-vai' : 'btn-linea'}" href="#iscriviti" data-iscrivi="${p.id === 'A' ? 'A2' : p.id}">${p.cta}</a></td>
        </tr>`).join('')}
        </tbody>
      </table>
      <p class="nota-listino">${PATENTI_NOTA}</p>`;

/* ---------- la strada per la patente: 7 tappe ---------- */
export const tappe = () => TAPPE.map((t, i) => `
        <li class="tappa${/foglio rosa/i.test(t.t) ? ' is-foglio' : ''}">
          <span class="tappa-cono" aria-hidden="true">${img('cono', 120, 229, '', 'loading="lazy" decoding="async"')}</span>
          <div class="tappa-t"><p class="tappa-q">${t.q}</p><h3><span class="tappa-n">${i + 1}</span> ${t.t}</h3><p>${t.d}</p></div>
        </li>`).join('');

/* ---------- quiz: quello che si vede prima che parta ---------- */
export const quizRegole = () => `<ul class="qz-rules"><li><b>${DOMANDE.length}</b> domande vero o falso</li><li><b>${minuti}</b> minuti</li><li><b>${QUIZ.maxErr}</b> errore ammesso</li></ul>`;
export const quizFermo = () => `${quizRegole()}<p class="fine">La simulazione parte dal browser: se non la vedi, attiva JavaScript.</p>`;
export const quizSotto = () => `${DOMANDE.length} domande vero o falso, come all'esame. Hai ${minuti} minuti e puoi sbagliarne al massimo ${QUIZ.maxErr === 1 ? 'una' : QUIZ.maxErr}.`;

/* ---------- teoria ---------- */
export const settimana = () => `
        <table class="sett" id="orari"><caption class="sr">Argomenti della settimana</caption>
          <thead class="sr"><tr><th scope="col">Giorno</th><th scope="col">Argomento</th></tr></thead>
          <tbody>${TEORIA.giorni.map((g, i) => `<tr data-g="${i}"><th scope="row">${g.g}</th><td>${g.a}</td></tr>`).join('')}</tbody>
        </table>`;
export const teoriaIntro = () => TEORIA.intro;
export const teoriaOra = () => TEORIA.ora;

/* ---------- istruttori: nomi e ruoli, nessun volto ---------- */
export const istruttori = () => ISTRUTTORI.map(p => `
        <li class="ist-i"><h3>${p.n}</h3><p class="ist-r">${p.r}</p><p class="ist-d">${p.d}</p></li>`).join('');

/* ---------- genitori ---------- */
export const genitori = () => GENITORI.map(g => `<div class="gen-i"><dt>${g.t}</dt><dd>${g.d}</dd></div>`).join('');

/* ---------- dove siamo ---------- */
export const MAPPA = `<svg class="mappa" viewBox="0 0 640 420" role="img" aria-label="Mappa: la sede è sullo Spalto Marengo, tra la Cittadella e il centro di Alessandria">
  <rect width="640" height="420" fill="#FDE6EB"/>
  <path d="M-20 70C90 50 140 170 240 200s80 170 160 250" fill="none" stroke="#fff" stroke-width="34" stroke-linecap="round"/>
  <text x="62" y="136" font-size="25" font-weight="500" fill="#5A2E3A" transform="rotate(27 62 136)">Tanaro</text>
  <path d="M70 300l38-22 38 22v42l-38 22-38-22z" fill="#F9C9D4" stroke="#1B1B1E" stroke-width="3"/>
  <text x="46" y="402" font-size="25" font-weight="500" fill="#1B1B1E">Cittadella</text>
  <g fill="#F9C9D4"><path d="M440 70h64v58h-64zM518 70h68v40h-68zM440 142h46v70h-46zM500 126h86v86h-86zM440 226h146v64h-146z"/></g>
  <text x="472" y="330" font-size="25" font-weight="500" fill="#1B1B1E">Centro</text>
  <path d="M340 30c-40 100-40 250 40 380" fill="none" stroke="#1B1B1E" stroke-width="30" stroke-linecap="round"/>
  <path d="M340 30c-40 100-40 250 40 380" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="16 14"/>
  <text x="372" y="236" font-size="25" font-weight="700" fill="#1B1B1E" transform="rotate(-84 372 236)">Spalto Marengo</text>
  <g transform="translate(318 244)"><ellipse cx="0" cy="2" rx="20" ry="6" fill="#1B1B1E" opacity=".25"/><path d="M0 0c-22-26-34-44-34-62a34 34 0 0 1 68 0c0 18-12 36-34 62z" fill="#FF5A12"/><circle cy="-62" r="13" fill="#1B1B1E"/></g>
</svg>`;
export const dove = () => `
        <address class="addr"><span class="addr-via">${SCUOLA.via}</span><span>${SCUOLA.cap}</span></address>
        <p class="tel"><a href="tel:+390131000000">${SCUOLA.tel}</a> <span class="fine">(${SCUOLA.telNota})</span></p>
        <p class="stato-dove" id="statoDove" hidden></p>
        <dl class="modulo seg">${SCUOLA.segreteria.map(s => `<div><dt>${s.g}</dt><dd>${s.h}</dd></div>`).join('')}</dl>
        <p class="arrivare">${SCUOLA.arrivare}</p>
        <a class="btn btn-linea" href="https://www.openstreetmap.org/search?query=Spalto%20Marengo%2C%20Alessandria" target="_blank" rel="noopener">Apri la mappa</a>`;
export const segreteriaBreve = () => {
  const s = SCUOLA.segreteria[0];
  return `${s.g.replace('Lunedì–venerdì', 'Lun–ven')} ${s.h.replace(/:00/g, '').replace(' e ', ' · ')}`;
};

/* ---------- iscrizione ---------- */
export const portare = () => `<ul class="portare">${PORTARE.map(p => `<li>${p}</li>`).join('')}</ul>`;
export const iscrizioneFerma = () => `
          <div class="isc-fermo">
            <h3>Il modulo si compila dal browser</h3>
            <p>Se non lo vedi, attiva JavaScript. Oppure passa in segreteria in ${SCUOLA.via} o chiama lo ${SCUOLA.tel} (${SCUOLA.telNota}).</p>
          </div>`;

/* ---------- piede ---------- */
export const piede = () => `
      <p class="disclaimer">${SCUOLA.disclaimer}</p>
      <a class="apex-badge" href="${APEX.url}" target="_blank" rel="noopener">${APEX.t}</a>`;

/* Tutti i segnaposto di index.html: <!--@nome--> */
export const PEZZI = {
  logo: () => LOGO,
  simbolo: () => SIMBOLO,
  nome: () => SCUOLA.nome,
  apertura, patenti, tappe, quizFermo, quizSotto, settimana, teoriaIntro, teoriaOra, istruttori, genitori,
  mappa: () => MAPPA, dove, segreteriaBreve, portare, iscrizioneFerma, piede,
  prezzoB: () => PREZZO_B,
  via: () => SCUOLA.via,
  cap: () => SCUOLA.cap,
  dal: () => String(SCUOLA.dal),
  nTappe: () => String(TAPPE.length),
  titoloQuiz: () => `${DOMANDE.length} domande, ${minuti} minuti`
};
export { esc };
