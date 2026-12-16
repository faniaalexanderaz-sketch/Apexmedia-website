// Prenotazione in sartoria: servizio, giorno, ora, nome e telefono. File .ics vero.
// Niente viene inviato: appuntamenti in localStorage (filo:appuntamenti).
import { $, apri, chiudi, esc, leggi, scrivi, codice, ics, dataLunga, giornoBreve, avviso } from './util.js';
import { SERVIZI_APPUNTAMENTO, FASCE, BOTTEGA } from './data.js';

function giorni(n = 12) {
  const out = [];
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  while (out.length < n) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 1) out.push(new Date(d));
  }
  return out;
}

// Alcune fasce sono già prese: sempre le stesse per lo stesso giorno.
function occupata(d, f) {
  const h = (d.getDate() * 31 + d.getMonth() * 7 + f.length * 13 + parseInt(f, 10) * 17 + parseInt(f.split(':')[1], 10)) % 10;
  return h < 3;
}
const fasceDel = (d) => (d.getDay() === 6 ? FASCE.filter((f) => parseInt(f, 10) < 13) : FASCE);

export function widgetPrenota(host, { servizio = 'misure', compatto = false, fatto, gia } = {}) {
  const st = { servizio, giorno: null, ora: null, nome: '', tel: '' };
  const lista = giorni();

  function rendi() {
    if (gia) return conferma(gia);
    const s = SERVIZI_APPUNTAMENTO.find((x) => x.id === st.servizio);
    host.innerHTML = `
      <form class="prenota" novalidate>
        ${compatto ? `<p class="mono piccolo">${s.nome} · ${s.durata} minuti · gratis</p>` : `
        <fieldset><legend class="mono piccolo">Per cosa</legend>
          <div class="segmenti">${SERVIZI_APPUNTAMENTO.map((x) => `<button type="button" class="chip ${x.id === st.servizio ? 'scelto' : ''}" data-serv="${x.id}" aria-pressed="${x.id === st.servizio}">${x.nome} <span class="mono">${x.durata}'</span></button>`).join('')}</div>
          <p class="corpo grigio">${s.nota}</p></fieldset>`}
        <fieldset><legend class="mono piccolo">Il giorno</legend>
          <div class="giorni">${lista.map((d, i) => `<button type="button" class="giorno ${st.giorno === i ? 'scelto' : ''}" data-g="${i}" aria-pressed="${st.giorno === i}"><span class="mono">${giornoBreve(d)}</span><b>${d.getDate()}</b></button>`).join('')}</div></fieldset>
        ${st.giorno != null ? `<fieldset><legend class="mono piccolo">L'ora · ${dataLunga(lista[st.giorno])}</legend>
          <div class="ore">${fasceDel(lista[st.giorno]).map((f) => {
            const occ = occupata(lista[st.giorno], f);
            return `<button type="button" class="ora ${st.ora === f ? 'scelto' : ''}" data-o="${f}" ${occ ? 'disabled aria-label="' + f + ', già presa"' : ''} aria-pressed="${st.ora === f}">${f}</button>`;
          }).join('')}</div></fieldset>` : ''}
        ${st.ora ? `<div class="campi-2">
          <label class="campo"><span>Nome</span><input name="nome" autocomplete="name" required value="${esc(st.nome)}"></label>
          <label class="campo"><span>Telefono</span><input name="tel" type="tel" autocomplete="tel" required value="${esc(st.tel)}"></label></div>
          <button type="submit" class="btn btn-pieno largo">Prenota ${dataLunga(lista[st.giorno])} alle ${st.ora}</button>` : ''}
      </form>`;
  }

  function conferma(a) {
    host.innerHTML = `
      <div class="prenotato carta">
        <p class="mono piccolo">Prenotato · ${a.cod}</p>
        <p class="titolo-s">${esc(a.servizio)}, <em>${esc(a.quando)}</em></p>
        <p class="corpo">${BOTTEGA.indirizzo}, Alessandria. Porta una camicia che ti piace: ci aiuta.</p>
        <div class="az"><button type="button" class="btn btn-linea" data-ics>Aggiungi al calendario</button>
        <button type="button" class="link" data-cambia>Cambia giorno</button></div>
        <p class="nota-demo mono piccolo">Demo: la prenotazione resta solo in questo browser.</p>
      </div>`;
    host.querySelector('[data-ics]').onclick = () => ics({
      titolo: `Filo sartoria: ${a.servizio}`, inizio: new Date(a.inizio), minuti: a.minuti,
      luogo: `${BOTTEGA.indirizzo}, ${BOTTEGA.citta}`, descrizione: `Appuntamento ${a.cod}. Demo Apex Media, attività non reale.`,
    });
    host.querySelector('[data-cambia]').onclick = () => { gia = null; rendi(); };
  }

  host.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !host.querySelector('.prenota')) return;
    if (b.dataset.serv) { st.servizio = b.dataset.serv; rendi(); }
    if (b.dataset.g) { st.giorno = +b.dataset.g; st.ora = null; rendi(); host.querySelector('.ore')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    if (b.dataset.o) { st.ora = b.dataset.o; rendi(); host.querySelector('input[name="nome"]')?.focus(); }
  });
  host.addEventListener('input', (e) => { if (e.target.name) st[e.target.name] = e.target.value; });
  host.addEventListener('submit', (e) => {
    e.preventDefault();
    const n = host.querySelector('[name="nome"]'), t = host.querySelector('[name="tel"]');
    const okN = n.value.trim().length > 1, okT = t.value.replace(/\D/g, '').length >= 8;
    n.closest('.campo').classList.toggle('errato', !okN);
    t.closest('.campo').classList.toggle('errato', !okT);
    if (!okN || !okT) { (okN ? t : n).focus(); avviso('Servono nome e telefono.'); return; }
    const d = new Date(lista[st.giorno]);
    const [h, m] = st.ora.split(':').map(Number);
    d.setHours(h, m);
    const s = SERVIZI_APPUNTAMENTO.find((x) => x.id === st.servizio);
    const a = { cod: codice('APP'), servizio: s.nome, quando: `${dataLunga(d)} alle ${st.ora}`, inizio: d.toISOString(), minuti: s.durata, nome: st.nome };
    const tutti = leggi('filo:appuntamenti', []);
    tutti.push(a);
    scrivi('filo:appuntamenti', tutti);
    gia = a;
    conferma(a);
    fatto?.(a);
  });

  rendi();
}

const foglio = $('#foglio');
export function apriPrenota({ servizio = 'misure' } = {}) {
  foglio.setAttribute('data-lenis-prevent', '');
  foglio.innerHTML = `
    <header class="pan-testa"><h2 id="foglioTit" class="titolo-s">Prenota in sartoria</h2><button class="chiudi" type="button" aria-label="Chiudi" data-focus>×</button></header>
    <p class="corpo pan-intro">${BOTTEGA.sarti} ti aspettano in ${BOTTEGA.indirizzo}. Scegli giorno e ora: ti confermiamo con un messaggio.</p>
    <div id="prenotaFoglio"></div>`;
  foglio.querySelector('.chiudi').onclick = () => chiudi(foglio);
  widgetPrenota($('#prenotaFoglio'), { servizio: SERVIZI_APPUNTAMENTO.some((s) => s.id === servizio) ? servizio : 'misure' });
  apri(foglio);
}
