// Il tavolo da taglio: configuratore completo della camicia.
import gsap from 'gsap';
import { TESSUTI, COLLI, POLSI, COLORI_RICAMO, EXTRA_INIZIALI, SETTIMANE_CONSEGNA, PREZZO_BASE } from './data.js';
import { $, $$, apri, chiudi, euro, esc, img, consegna, dataLunga, RIDOTTO, avviso } from './util.js';
import { conf, cambia, ascolta, prezzo, tessuto, collo, polsi, misureComplete, nuova } from './stato.js';
import { creaCamicia } from './camicia.js';
import { guidaMisure, disegnoCollo, disegnoPolso } from './misure.js';
import { aggiungi, apriCarrello } from './carrello.js';
import { widgetPrenota } from './prenota.js';

const PASSI = [
  { id: 'tessuto', nome: 'Tessuto' },
  { id: 'forma', nome: 'Collo e polsi' },
  { id: 'dettagli', nome: 'Iniziali' },
  { id: 'misure', nome: 'Misure' },
  { id: 'riepilogo', nome: 'Riepilogo' },
];

const lab = $('#lab');
let pronto = false, passo = 0, filtro = 'Tutti';

function scheletro() {
  lab.setAttribute('data-lenis-prevent', '');
  lab.innerHTML = `
    <header class="lab-testa">
      <h2 id="labTit" class="titolo-s">Il tavolo da taglio</h2>
      <ol class="lab-passi" role="tablist">${PASSI.map((p, i) => `<li><button type="button" role="tab" data-passo="${i}"><span class="mono">${i + 1}</span> ${p.nome}</button></li>`).join('')}</ol>
      <button class="chiudi" type="button" data-chiudi aria-label="Chiudi il tavolo da taglio">×</button>
    </header>
    <div class="lab-corpo">
      <div class="lab-anteprima">
        <div class="cam-host" id="camLab" role="img" aria-label="Anteprima della tua camicia"></div>
      </div>
      <div class="lab-pannello" id="labPannello" tabindex="-1"></div>
    </div>
    <footer class="lab-piede">
      <div class="lab-prezzo"><b id="labPrezzo" class="mono"></b><span class="mono piccolo">pronta ${dataLunga(consegna(SETTIMANE_CONSEGNA))} · IVA inclusa</span></div>
      <button class="btn btn-linea" type="button" id="labIndietro">Indietro</button>
      <button class="btn btn-pieno" type="button" id="labAvanti" data-focus>Avanti</button>
    </footer>`;
  creaCamicia($('#camLab'));
  lab.addEventListener('click', clic);
  lab.addEventListener('input', scrive);
  ascolta(() => { if (!lab.hidden) aggiorna(); });
  pronto = true;
}

function rendiPasso(anima = true) {
  const p = $('#labPannello');
  const id = PASSI[passo].id;
  p.innerHTML = { tessuto: pTessuto, forma: pForma, dettagli: pDettagli, misure: pMisure, riepilogo: pRiepilogo }[id]();
  if (id === 'misure') montaMisure();
  $$('.lab-passi button').forEach((b, i) => {
    b.setAttribute('aria-selected', i === passo);
    b.classList.toggle('fatto', i < passo);
  });
  if (anima && !RIDOTTO) gsap.fromTo(p.children, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.04, ease: 'power2.out' });
  p.scrollTop = 0;
  lab.querySelector('.lab-corpo').scrollTop = 0;
  aggiorna();
}

const scelta = (on) => (on ? 'scelto' : '');

function pTessuto() {
  const fam = ['Tutti', 'Oxford', 'Popeline', 'Lino', 'Flanella'];
  const t = tessuto();
  return `
    <h3 class="titolo-m">Scegli il <em>tessuto</em></h3>
    <div class="pezza" aria-hidden="true"><div class="pezza-stoffa" style="background-image:url(${img('t-' + t.id, 'l')})"></div><div class="pezza-rotolo"></div></div>
    <p class="pezza-info"><b>${esc(t.nome)}</b> <span class="mono piccolo">${t.peso} · ${t.extra ? '+' + euro(t.extra) : 'incluso'}</span><br><span class="corpo">${esc(t.nota)}</span></p>
    <div class="filtri" role="group" aria-label="Famiglia">${fam.map((f) => `<button type="button" class="chip ${scelta(f === filtro)}" data-filtro="${f}" aria-pressed="${f === filtro}">${f}</button>`).join('')}</div>
    <div class="griglia-tessuti">${TESSUTI.filter((x) => filtro === 'Tutti' || x.fam === filtro).map((x) => `
      <button type="button" class="sw ${scelta(x.id === conf.tessuto)}" data-sceglitessuto="${x.id}" aria-pressed="${x.id === conf.tessuto}">
        <span class="sw-img" style="background-image:url(${img('t-' + x.id, 's')})" data-zoom="${img('t-' + x.id, 'l')}"></span>
        <span class="sw-n">${esc(x.nome)}</span><span class="sw-p mono">${x.extra ? '+' + euro(x.extra) : 'incluso'}</span>
      </button>`).join('')}</div>`;
}

function pForma() {
  return `
    <h3 class="titolo-m">Il <em>collo</em></h3>
    <div class="opzioni">${COLLI.map((c) => `
      <button type="button" class="opz ${scelta(c.id === conf.collo)}" data-scegli="collo" data-v="${c.id}" aria-pressed="${c.id === conf.collo}">
        ${disegnoCollo(c.id)}<b>${c.nome}</b><span class="corpo">${c.nota}</span></button>`).join('')}</div>
    <h3 class="titolo-m">I <em>polsi</em></h3>
    <div class="opzioni due">${POLSI.map((c) => `
      <button type="button" class="opz ${scelta(c.id === conf.polsi)}" data-scegli="polsi" data-v="${c.id}" aria-pressed="${c.id === conf.polsi}">
        ${disegnoPolso(c.id)}<b>${c.nome} <span class="mono piccolo">${c.extra ? '+' + euro(c.extra) : ''}</span></b><span class="corpo">${c.nota}</span></button>`).join('')}</div>`;
}

function pDettagli() {
  return `
    <h3 class="titolo-m">Taschino e <em>iniziali</em></h3>
    <div class="riga-scelta">
      <p>Taschino sul petto</p>
      <div class="segmenti" role="group" aria-label="Taschino">
        <button type="button" class="chip ${scelta(!conf.taschino)}" data-taschino="0" aria-pressed="${!conf.taschino}">No</button>
        <button type="button" class="chip ${scelta(conf.taschino)}" data-taschino="1" aria-pressed="${conf.taschino}">Sì</button>
      </div>
    </div>
    <label class="campo campo-iniziali">
      <span>Iniziali ricamate a mano <span class="mono piccolo">+${euro(EXTRA_INIZIALI)} · fino a 3 lettere</span></span>
      <input id="inIniziali" type="text" inputmode="text" autocomplete="off" maxlength="3" placeholder="Es. MRB" value="${esc(conf.iniziali)}" aria-describedby="nIniziali">
    </label>
    <p id="nIniziali" class="mono piccolo grigio">Le vedi ricamare sulla camicia, punto per punto.</p>
    <div class="riga-scelta">
      <p>Colore del filo</p>
      <div class="segmenti" role="group" aria-label="Colore del filo">${COLORI_RICAMO.map((c) => `<button type="button" class="chip chip-col ${scelta(c.id === conf.coloreRicamo)}" data-colore="${c.id}" aria-pressed="${c.id === conf.coloreRicamo}"><i style="background:${c.hex}"></i>${c.nome}</button>`).join('')}</div>
    </div>
    <div class="riga-scelta">
      <p>Dove</p>
      <div class="segmenti" role="group" aria-label="Posizione del ricamo">
        <button type="button" class="chip ${scelta(conf.posRicamo === 'petto')}" data-pos="petto" aria-pressed="${conf.posRicamo === 'petto'}">${conf.taschino ? 'Sul taschino' : 'Sul petto'}</button>
        <button type="button" class="chip ${scelta(conf.posRicamo === 'polso')}" data-pos="polso" aria-pressed="${conf.posRicamo === 'polso'}">Sul polso</button>
      </div>
    </div>`;
}

function pMisure() {
  const m = conf.misure.modo;
  return `
    <h3 class="titolo-m">Le <em>misure</em></h3>
    <div class="opzioni due">
      <button type="button" class="opz ${scelta(m === 'sole')}" data-modo="sole" aria-pressed="${m === 'sole'}">
        <b>Le prendo da solo</b><span class="corpo">Sei misure, un metro e cinque minuti. Ti guidiamo una per una.</span><span class="mono piccolo">serve un metro da sarta</span></button>
      <button type="button" class="opz ${scelta(m === 'sartoria')}" data-modo="sartoria" aria-pressed="${m === 'sartoria'}">
        <b>Prendile in sartoria</b><span class="corpo">Venti minuti in Via Trotti, gratis. Le tre settimane partono da lì.</span><span class="mono piccolo">consigliato per la prima camicia</span></button>
    </div>
    <div id="misureQui"></div>`;
}

function montaMisure() {
  const qui = $('#misureQui');
  if (conf.misure.modo === 'sole') guidaMisure(qui);
  else if (conf.misure.modo === 'sartoria') {
    qui.innerHTML = '<div class="prenota-in" id="prenotaIn"></div>';
    widgetPrenota($('#prenotaIn'), {
      servizio: 'misure', compatto: true,
      fatto: (a) => { cambia({ appuntamento: a }); },
      gia: conf.appuntamento,
    });
  }
}

function pRiepilogo() {
  const t = tessuto(), c = collo(), p = polsi();
  const righe = [
    ['Camicia su misura', PREZZO_BASE],
    [`Tessuto: ${t.nome}`, t.extra],
    [`Collo ${c.nome.toLowerCase()}`, c.extra],
    [`Polsi: ${p.nome.toLowerCase()}`, p.extra],
    [conf.taschino ? 'Con taschino' : 'Senza taschino', 0],
  ];
  if (conf.iniziali) righe.push([`Iniziali ${conf.iniziali.toUpperCase()} (${conf.posRicamo === 'polso' ? 'polso' : conf.taschino ? 'taschino' : 'petto'})`, EXTRA_INIZIALI]);
  const mis = conf.misure.modo === 'sartoria'
    ? (conf.appuntamento ? `In sartoria, ${esc(conf.appuntamento.quando)}` : 'In sartoria: scegli il giorno al passo 4')
    : misureComplete() ? 'Prese da te, le controlliamo prima del taglio' : 'Mancano: torna al passo 4';
  return `
    <h3 class="titolo-m">La tua <em>camicia</em></h3>
    <div class="carta scontrino">
      <ul>${righe.map(([n, v]) => `<li><span>${esc(n)}</span><span class="mono">${v ? euro(v) : '—'}</span></li>`).join('')}</ul>
      <p class="tot"><span>Totale</span><b class="mono">${euro(prezzo())}</b></p>
      <p class="mono piccolo">Misure: ${mis}</p>
      <p class="mono piccolo">Vestibilità: ${conf.vestibilita}</p>
      <p class="mono piccolo">Pronta ${dataLunga(consegna(SETTIMANE_CONSEGNA))}. Ritocchi gratis entro 30 giorni.</p>
    </div>`;
}

function aggiorna() {
  if (!pronto) return;
  $('#labPrezzo').textContent = euro(prezzo());
  const av = $('#labAvanti');
  const ultimo = passo === PASSI.length - 1;
  $('#labIndietro').hidden = passo === 0;
  if (ultimo) {
    const ok = misureComplete();
    av.textContent = ok ? 'Aggiungi al carrello' : 'Completa le misure';
    av.dataset.azione = ok ? 'carrello' : 'misure';
  } else if (PASSI[passo].id === 'misure' && !misureComplete()) {
    av.textContent = conf.misure.modo === 'sartoria' ? 'Scegli il giorno, o vai avanti' : 'Avanti';
    av.dataset.azione = 'avanti';
  } else {
    av.textContent = `Avanti: ${PASSI[passo + 1].nome.toLowerCase()}`;
    av.dataset.azione = 'avanti';
  }
}

function stendiPezza() {
  const s = lab.querySelector('.pezza-stoffa');
  const r = lab.querySelector('.pezza-rotolo');
  if (!s || RIDOTTO) return;
  // Il rotolo corre verso destra e il tessuto si srotola dietro di lui.
  gsap.fromTo(s, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.9, ease: 'power3.out' });
  gsap.fromTo(r, { left: '0%', opacity: 1 }, { left: '100%', duration: 0.9, ease: 'power3.out', onComplete: () => gsap.to(r, { opacity: 0, duration: 0.2 }) });
}

function clic(e) {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.matches('[data-chiudi]')) return chiudi(lab);
  if (b.dataset.passo != null) { passo = +b.dataset.passo; return rendiPasso(); }
  if (b.id === 'labIndietro') { passo = Math.max(0, passo - 1); return rendiPasso(); }
  if (b.id === 'labAvanti') {
    if (b.dataset.azione === 'carrello') {
      aggiungi({ ...conf, misure: { ...conf.misure, valori: { ...conf.misure.valori } } }, prezzo());
      nuova();
      chiudi(lab);
      setTimeout(apriCarrello, 300);
      return;
    }
    if (b.dataset.azione === 'misure') { passo = 3; avviso('Prima le misure: da solo o in sartoria.'); return rendiPasso(); }
    passo = Math.min(PASSI.length - 1, passo + 1);
    return rendiPasso();
  }
  if (b.dataset.filtro) { filtro = b.dataset.filtro; return rendiPasso(false); }
  if (b.dataset.sceglitessuto) {
    cambia({ tessuto: b.dataset.sceglitessuto });
    rendiPasso(false);
    stendiPezza();
    return;
  }
  if (b.dataset.scegli) { cambia({ [b.dataset.scegli]: b.dataset.v }); return rendiPasso(false); }
  if (b.dataset.taschino) { cambia({ taschino: b.dataset.taschino === '1' }); return rendiPasso(false); }
  if (b.dataset.colore) { cambia({ coloreRicamo: b.dataset.colore }); return rendiPasso(false); }
  if (b.dataset.pos) { cambia({ posRicamo: b.dataset.pos }); return rendiPasso(false); }
  if (b.dataset.modo) {
    cambia({ misure: { ...conf.misure, modo: b.dataset.modo } });
    rendiPasso(false);
    $('#misureQui')?.scrollIntoView({ behavior: RIDOTTO ? 'auto' : 'smooth', block: 'start' });
  }
}

let tIn;
function scrive(e) {
  if (e.target.id !== 'inIniziali') return;
  const v = e.target.value.toUpperCase().replace(/[^A-ZÀ-Ý]/g, '').slice(0, 3);
  if (v !== e.target.value) e.target.value = v;
  clearTimeout(tIn);
  tIn = setTimeout(() => cambia({ iniziali: v }), 350);
}

export function apriLab(da = 0) {
  if (!pronto) scheletro();
  passo = da;
  rendiPasso(false);
  apri(lab);
}
