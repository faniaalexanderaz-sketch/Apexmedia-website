// Carrello e cassa finta. Niente viene inviato: ordini in localStorage (filo:ordini).
import { $, apri, chiudi, euro, esc, img, leggi, scrivi, codice, consegna, dataLunga, avviso } from './util.js';
import { TESSUTI, COLLI, POLSI, SPEDIZIONE, SETTIMANE_CONSEGNA, BOTTEGA } from './data.js';

const car = $('#carrello');
const foglio = $('#foglio');
let voci = leggi('filo:carrello', []);

const salva = () => { scrivi('filo:carrello', voci); contaCarrello(); };
const totale = () => voci.reduce((s, v) => s + v.prezzo * v.qta, 0);

export function contaCarrello() {
  const n = voci.reduce((s, v) => s + v.qta, 0);
  $('#nCarrello').textContent = n;
  $('#apriCarrello').setAttribute('aria-label', `Carrello, ${n} ${n === 1 ? 'camicia' : 'camicie'}`);
  $('#apriCarrello').classList.toggle('pieno', n > 0);
}

export function aggiungi(c, prezzo) {
  voci.push({ id: Date.now(), c, prezzo, qta: 1 });
  salva();
  const b = $('#apriCarrello');
  b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25) rotate(-8deg)' }, { transform: 'scale(1)' }], { duration: 420 });
}

function descr(c) {
  const t = TESSUTI.find((x) => x.id === c.tessuto), co = COLLI.find((x) => x.id === c.collo), p = POLSI.find((x) => x.id === c.polsi);
  const parti = [`collo ${co.nome.toLowerCase()}`, `polsi ${p.nome.toLowerCase()}`, c.taschino ? 'taschino' : null, c.iniziali ? `iniziali ${c.iniziali}` : null];
  return { nome: t.nome, det: parti.filter(Boolean).join(' · '), mis: c.misure.modo === 'sartoria' ? 'misure in sartoria' : 'misure prese da te', t };
}

function rendi() {
  car.setAttribute('data-lenis-prevent', '');
  if (!voci.length) {
    car.innerHTML = `
      <header class="pan-testa"><h2 id="carTit" class="titolo-s">Il carrello</h2><button class="chiudi" type="button" data-chiudi aria-label="Chiudi il carrello">×</button></header>
      <div class="vuoto"><p class="corpo">Ancora nessuna camicia sul tavolo.</p><button class="btn btn-pieno" type="button" data-lab data-focus>Crea la tua camicia</button></div>`;
    return;
  }
  car.innerHTML = `
    <header class="pan-testa"><h2 id="carTit" class="titolo-s">Il carrello</h2><button class="chiudi" type="button" data-chiudi aria-label="Chiudi il carrello">×</button></header>
    <ul class="car-lista">${voci.map((v) => {
      const d = descr(v.c);
      return `<li class="car-voce">
        <span class="car-img" style="background-image:url(${img('t-' + d.t.id, 's')})"></span>
        <div><b>Camicia in ${esc(d.nome.toLowerCase())}</b><p class="mono piccolo">${esc(d.det)}</p><p class="mono piccolo grigio">${d.mis}</p>
          <div class="qta"><button type="button" data-qta="${v.id}" data-d="-1" aria-label="Una in meno">−</button><span class="mono">${v.qta}</span><button type="button" data-qta="${v.id}" data-d="1" aria-label="Una in più">+</button>
          <button type="button" class="link" data-togli="${v.id}">Togli</button></div></div>
        <b class="mono">${euro(v.prezzo * v.qta)}</b></li>`;
    }).join('')}</ul>
    <footer class="car-piede">
      <p class="tot"><span>Totale</span><b class="mono">${euro(totale())}</b></p>
      <p class="mono piccolo grigio">IVA inclusa · ritiro in sartoria gratis · pronta ${dataLunga(consegna(SETTIMANE_CONSEGNA))}</p>
      <button class="btn btn-pieno largo" type="button" id="vaiCassa" data-focus>Vai alla cassa</button>
      <button class="btn btn-linea largo" type="button" data-lab>Aggiungi un'altra camicia</button>
    </footer>`;
}

car.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.matches('[data-chiudi]')) return chiudi(car);
  if (b.matches('[data-lab]')) { chiudi(car); return; } // il clic globale apre il tavolo
  if (b.dataset.qta) {
    const v = voci.find((x) => x.id === +b.dataset.qta);
    v.qta = Math.max(1, Math.min(9, v.qta + +b.dataset.d));
    salva(); return rendi();
  }
  if (b.dataset.togli) { voci = voci.filter((x) => x.id !== +b.dataset.togli); salva(); return rendi(); }
  if (b.id === 'vaiCassa') { chiudi(car); setTimeout(apriCassa, 250); }
});

export function apriCarrello() { rendi(); apri(car); }

// --- Cassa in 3 passi --------------------------------------------------------------------------
let dati = { nome: '', email: '', tel: '', consegna: 'ritiro', indirizzo: '', cap: '', citta: '', pagamento: 'ritiro' };
let passoCassa = 0;

function rendiCassa() {
  foglio.setAttribute('data-lenis-prevent', '');
  const sped = dati.consegna === 'casa' ? SPEDIZIONE : 0;
  const passi = ['I tuoi dati', 'Consegna', 'Pagamento'];
  let corpo = '';
  if (passoCassa === 0) corpo = `
    <label class="campo"><span>Nome e cognome</span><input name="nome" autocomplete="name" required value="${esc(dati.nome)}" data-focus></label>
    <label class="campo"><span>Email</span><input name="email" type="email" autocomplete="email" required value="${esc(dati.email)}"></label>
    <label class="campo"><span>Telefono <span class="mono piccolo grigio">ti chiamiamo solo se una misura non torna</span></span><input name="tel" type="tel" autocomplete="tel" required value="${esc(dati.tel)}"></label>`;
  if (passoCassa === 1) corpo = `
    <div class="opzioni due" role="radiogroup" aria-label="Consegna">
      <button type="button" class="opz ${dati.consegna === 'ritiro' ? 'scelto' : ''}" data-cons="ritiro" role="radio" aria-checked="${dati.consegna === 'ritiro'}"><b>Ritiro in sartoria</b><span class="corpo">${BOTTEGA.indirizzo}. La provi lì, se serve la ritocchiamo subito.</span><span class="mono piccolo">gratis</span></button>
      <button type="button" class="opz ${dati.consegna === 'casa' ? 'scelto' : ''}" data-cons="casa" role="radio" aria-checked="${dati.consegna === 'casa'}"><b>A casa</b><span class="corpo">Corriere in 24 ore dalla fine del lavoro.</span><span class="mono piccolo">${euro(SPEDIZIONE)}</span></button>
    </div>
    ${dati.consegna === 'casa' ? `
      <label class="campo"><span>Indirizzo</span><input name="indirizzo" autocomplete="street-address" required value="${esc(dati.indirizzo)}"></label>
      <div class="campi-2"><label class="campo"><span>CAP</span><input name="cap" inputmode="numeric" autocomplete="postal-code" maxlength="5" required value="${esc(dati.cap)}"></label>
      <label class="campo"><span>Città</span><input name="citta" autocomplete="address-level2" required value="${esc(dati.citta)}"></label></div>` : ''}`;
  if (passoCassa === 2) corpo = `
    <div class="opzioni due" role="radiogroup" aria-label="Pagamento">
      <button type="button" class="opz ${dati.pagamento === 'ritiro' ? 'scelto' : ''}" data-pag="ritiro" role="radio" aria-checked="${dati.pagamento === 'ritiro'}"><b>Paga alla consegna</b><span class="corpo">In sartoria o al corriere, con carta o contanti.</span></button>
      <button type="button" class="opz ${dati.pagamento === 'bonifico' ? 'scelto' : ''}" data-pag="bonifico" role="radio" aria-checked="${dati.pagamento === 'bonifico'}"><b>Bonifico</b><span class="corpo">Ti mandiamo i dati per email. Iniziamo a tagliare all'arrivo.</span></button>
    </div>
    <p class="nota-demo mono piccolo">Questa è una cassa dimostrativa: non chiediamo dati di carte e non parte nessun ordine.</p>`;

  foglio.innerHTML = `
    <header class="pan-testa"><h2 id="foglioTit" class="titolo-s">Cassa</h2><button class="chiudi" type="button" data-chiudi aria-label="Chiudi la cassa">×</button></header>
    <ol class="cassa-passi">${passi.map((p, i) => `<li class="${i === passoCassa ? 'ora' : i < passoCassa ? 'fatto' : ''}"><span class="mono">${i + 1}</span> ${p}</li>`).join('')}</ol>
    <form class="cassa" novalidate>
      ${corpo}
      <div class="cassa-tot carta">
        <p><span>Camicie (${voci.reduce((s, v) => s + v.qta, 0)})</span><span class="mono">${euro(totale())}</span></p>
        <p><span>Consegna</span><span class="mono">${sped ? euro(sped) : 'gratis'}</span></p>
        <p class="tot"><span>Totale</span><b class="mono">${euro(totale() + sped)}</b></p>
      </div>
      <div class="cassa-az">
        ${passoCassa ? '<button type="button" class="btn btn-linea" data-cassa="-1">Indietro</button>' : ''}
        <button type="submit" class="btn btn-pieno">${passoCassa === 2 ? 'Conferma l\'ordine' : 'Avanti'}</button>
      </div>
    </form>`;
  setTimeout(() => foglio.querySelector('[data-focus], input')?.focus(), 50);
}

foglio.addEventListener('input', (e) => { if (e.target.name in dati) dati[e.target.name] = e.target.value; });
foglio.addEventListener('click', (e) => {
  if (!foglio.querySelector('.cassa') && !foglio.querySelector('.conferma')) return;
  const b = e.target.closest('button');
  if (!b) return;
  if (b.matches('[data-chiudi]')) return chiudi(foglio);
  if (b.dataset.cassa) { passoCassa += +b.dataset.cassa; return rendiCassa(); }
  if (b.dataset.cons) { dati.consegna = b.dataset.cons; return rendiCassa(); }
  if (b.dataset.pag) { dati.pagamento = b.dataset.pag; return rendiCassa(); }
});
foglio.addEventListener('submit', (e) => {
  if (!foglio.querySelector('.cassa')) return;
  e.preventDefault();
  const f = e.target;
  const campi = [...f.querySelectorAll('input[required]')];
  let primo = null;
  campi.forEach((c) => {
    let ok = c.value.trim().length > 1;
    if (c.type === 'email') ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.value);
    if (c.name === 'tel') ok = c.value.replace(/\D/g, '').length >= 8;
    if (c.name === 'cap') ok = /^\d{5}$/.test(c.value);
    c.closest('.campo').classList.toggle('errato', !ok);
    c.setAttribute('aria-invalid', !ok);
    if (!ok && !primo) primo = c;
  });
  if (primo) { primo.focus(); avviso('Controlla i campi segnati in rosso.'); return; }
  if (passoCassa < 2) { passoCassa++; return rendiCassa(); }
  conferma();
});

function conferma() {
  const cod = codice('FILO');
  const sped = dati.consegna === 'casa' ? SPEDIZIONE : 0;
  const ordini = leggi('filo:ordini', []);
  ordini.push({ cod, quando: new Date().toISOString(), voci, dati: { ...dati }, totale: totale() + sped });
  scrivi('filo:ordini', ordini);
  const pronta = dataLunga(consegna(SETTIMANE_CONSEGNA));
  const inSartoria = voci.some((v) => v.c.misure.modo === 'sartoria');
  foglio.innerHTML = `
    <header class="pan-testa"><h2 id="foglioTit" class="titolo-s">Ordine ricevuto</h2><button class="chiudi" type="button" data-chiudi aria-label="Chiudi">×</button></header>
    <div class="conferma">
      <svg class="conf-cuc" viewBox="0 0 120 60" aria-hidden="true"><path d="M10 34 L44 52 L110 8"/></svg>
      <p class="mono">Codice ${cod}</p>
      <h3 class="titolo-m">Grazie, ${esc(dati.nome.split(' ')[0])}. Ora tocca a <em>noi</em>.</h3>
      <p class="corpo">${inSartoria ? 'Ci vediamo in sartoria per le misure: le tre settimane partono da lì.' : 'Controlliamo le tue misure e disegniamo il cartamodello.'} ${dati.consegna === 'casa' ? 'Spediamo' : 'Ti aspettiamo per il ritiro'} intorno a ${pronta}.</p>
      <p class="corpo">Totale ${euro(totale() + sped)}, ${dati.pagamento === 'bonifico' ? 'con bonifico' : 'alla consegna'}.</p>
      <p class="nota-demo mono piccolo">Demo: nessun ordine è stato inviato, niente è stato addebitato.</p>
      <button class="btn btn-pieno" type="button" data-chiudi data-focus>Torna alla sartoria</button>
    </div>`;
  voci = []; salva();
  passoCassa = 0;
}

function apriCassa() {
  if (!voci.length) return apriCarrello();
  passoCassa = 0;
  rendiCassa();
  apri(foglio);
}
