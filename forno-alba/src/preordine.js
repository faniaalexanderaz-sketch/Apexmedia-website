// Preordina il pane: giorno e ora di ritiro, cosa mettere da parte, a che nome.
// Il cestino si riempie con i pani che cadono. Niente viene inviato: tutto in localStorage.
import { PRODOTTI, FORNO, GIORNI } from './data.js';
import { giorniRitiro, fasce, inStagione, oraTesto, euro, chiave, testoStagione } from './tempo.js';
import { creaCesto } from './cesto.js';

const K_BOZZA = 'forno-alba:bozza', K_ORDINI = 'forno-alba:ordini';
const P = Object.fromEntries(PRODOTTI.map((p) => [p.id, p]));
const leggi = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const scrivi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* privato */ } };
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const dataLunga = (dt) => `${GIORNI[dt.getUTCDay()].toLowerCase()} ${dt.getUTCDate()} ${MESI[dt.getUTCMonth()]}`;

export function creaPreordine({ root, box, ridotto, onApri, onChiudi }) {
  let giorni = giorniRitiro();
  const s = Object.assign({ giorno: chiave(giorni[0]), ora: 8, qta: {}, taglio: {}, nome: '', note: '' }, leggi(K_BOZZA, {}));
  if (!giorni.some((g) => chiave(g) === s.giorno)) s.giorno = chiave(giorni[0]);
  let cesto = null, aperto = false, ultimoFocus = null, conferma = null;

  const giornoSel = () => giorni.find((g) => chiave(g) === s.giorno) || giorni[0];
  const disponibile = (p, dt = giornoSel()) => !p.stagione || (dt.getUTCDay() === 6 && inStagione(p.stagione, dt));
  const totale = () => PRODOTTI.reduce((t, p) => t + (s.qta[p.id] || 0) * p.prezzo, 0);
  const pezzi = () => PRODOTTI.reduce((t, p) => t + (s.qta[p.id] || 0), 0);
  const salva = () => scrivi(K_BOZZA, { giorno: s.giorno, ora: s.ora, qta: s.qta, taglio: s.taglio, nome: s.nome, note: s.note });

  function rendi() {
    const dt = giornoSel();
    const fs = fasce(dt);
    if (!fs.includes(s.ora)) s.ora = fs.includes(8) ? 8 : fs[0];
    box.innerHTML = `
      <div class="po-testa">
        <p class="po-kicker">Preordine · ritiri senza fila</p>
        <h2 id="poTitolo">Il pane di <em>${dataLunga(dt).split(' ')[0]}</em></h2>
        <button class="po-chiudi" type="button" data-chiudi aria-label="Chiudi il preordine"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>
      </div>
      <div class="po-corpo">
        <div class="po-cesto" id="poCesto">
          <p class="po-cesto-n" id="poCestoN" aria-live="polite"></p>
        </div>
        <form class="po-form" id="poForm" novalidate>
          <fieldset>
            <legend><span>1</span> Quando passi a ritirarlo</legend>
            <div class="chips giorni" role="radiogroup" aria-label="Giorno di ritiro">
              ${giorni.map((g) => `<button type="button" role="radio" class="chip${chiave(g) === s.giorno ? ' on' : ''}" aria-checked="${chiave(g) === s.giorno}" data-giorno="${chiave(g)}">
                <small>${GIORNI[g.getUTCDay()].slice(0, 3)}</small><strong>${g.getUTCDate()}</strong>${g.getUTCDay() === 6 ? '<i>dolci</i>' : ''}</button>`).join('')}
            </div>
            <div class="chips ore" role="radiogroup" aria-label="Ora di ritiro">
              ${fs.map((h) => `<button type="button" role="radio" class="chip chip-ora${h === s.ora ? ' on' : ''}" aria-checked="${h === s.ora}" data-ora="${h}">${oraTesto(h)}</button>`).join('')}
            </div>
            <p class="po-nota">Ordini entro le ${FORNO.scadenza} del giorno prima. ${dt.getUTCDay() === 0 ? 'La domenica chiudiamo alle 12:30.' : ''}</p>
          </fieldset>
          <fieldset>
            <legend><span>2</span> Cosa ti mettiamo da parte</legend>
            <ul class="righe">${PRODOTTI.map((p) => {
              const ok = disponibile(p, dt), q = s.qta[p.id] || 0;
              return `<li class="riga-p${ok ? '' : ' no'}${q ? ' piena' : ''}" data-id="${p.id}">
                <img src="assets/img/p-${p.foto}.webp" alt="" width="64" height="56" loading="lazy">
                <div class="rp-testo"><strong>${p.nome}</strong><span>${p.peso} · ${euro(p.prezzo)}</span>
                  ${ok ? '' : `<em>${p.stagione ? 'Solo il sabato · ' + testoStagione(p.stagione) : ''}</em>`}
                  ${p.taglio && ok ? `<label class="taglio"><input type="checkbox" data-taglio="${p.id}"${s.taglio[p.id] ? ' checked' : ''}><span>Tagliato a fette</span></label>` : ''}
                </div>
                <div class="stepper" role="group" aria-label="Quantità: ${p.nome}">
                  <button type="button" data-meno="${p.id}" aria-label="Uno in meno"${!q ? ' disabled' : ''}>−</button>
                  <output aria-live="polite">${q}</output>
                  <button type="button" data-piu="${p.id}" aria-label="Uno in più"${ok ? '' : ' disabled'}>+</button>
                </div>
              </li>`;
            }).join('')}</ul>
          </fieldset>
          <fieldset>
            <legend><span>3</span> A che nome</legend>
            <label class="campo"><span>Nome sul sacchetto</span><input id="poNome" name="nome" autocomplete="given-name" value="${s.nome.replace(/"/g, '&quot;')}" placeholder="Es. Giulia" required></label>
            <label class="campo"><span>Una nota per il fornaio <small>(facoltativa)</small></span><input id="poNote" name="note" value="${s.note.replace(/"/g, '&quot;')}" placeholder="Es. pagnotta ben cotta"></label>
            <p class="po-nota">Demo: niente viene inviato. Paghi al ritiro.</p>
          </fieldset>
        </form>
      </div>
      <div class="po-piede">
        <p class="po-tot"><span id="poPezzi"></span><strong id="poTot"></strong></p>
        <p class="po-err" id="poErr" role="alert"></p>
        <button class="btn btn-pieno" type="button" id="poOk">Conferma il preordine</button>
      </div>`;
    if (cesto) cesto.distruggi();
    cesto = creaCesto(box.querySelector('#poCesto'), PRODOTTI, { ridotto });
    cesto.sincronizza(s.qta);
    conti();
  }

  function conti() {
    const n = pezzi();
    box.querySelector('#poPezzi').textContent = n ? `${n} ${n === 1 ? 'pezzo' : 'pezzi'} · ${dataLunga(giornoSel())}, ${oraTesto(s.ora)}` : 'Il cestino è vuoto';
    box.querySelector('#poTot').textContent = euro(totale());
    box.querySelector('#poCestoN').textContent = n ? `${n} nel cestino` : 'Tocca + e guarda il cestino';
  }

  function cambiaQta(id, d) {
    const p = P[id];
    if (d > 0 && !disponibile(p)) return;
    s.qta[id] = Math.max(0, Math.min(20, (s.qta[id] || 0) + d));
    if (!s.qta[id]) delete s.qta[id];
    const li = box.querySelector(`.riga-p[data-id="${id}"]`);
    if (li) {
      li.querySelector('output').textContent = s.qta[id] || 0;
      li.querySelector('[data-meno]').disabled = !s.qta[id];
      li.classList.toggle('piena', !!s.qta[id]);
    }
    cesto?.sincronizza(s.qta);
    box.querySelector('#poErr').textContent = '';
    conti(); salva();
  }

  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.chiudi !== undefined) return chiudi();
    if (b.dataset.giorno) {
      s.giorno = b.dataset.giorno;
      // i dolci del sabato spariscono se il giorno non va bene
      for (const p of PRODOTTI) if (s.qta[p.id] && !disponibile(p)) delete s.qta[p.id];
      salva(); const y = box.querySelector('.po-corpo')?.scrollTop; rendi();
      box.querySelector('.po-corpo').scrollTop = y || 0;
      box.querySelector(`[data-giorno="${s.giorno}"]`)?.focus();
      return;
    }
    if (b.dataset.ora) {
      s.ora = +b.dataset.ora; salva();
      box.querySelectorAll('[data-ora]').forEach((x) => { const on = +x.dataset.ora === s.ora; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
      return conti();
    }
    if (b.dataset.piu) return cambiaQta(b.dataset.piu, 1);
    if (b.dataset.meno) return cambiaQta(b.dataset.meno, -1);
    if (b.id === 'poOk') return conferma();
    if (b.dataset.ics !== undefined) return scaricaIcs();
    if (b.dataset.nuovo !== undefined) { s.qta = {}; s.taglio = {}; salva(); giorni = giorniRitiro(); rendi(); return; }
  });
  box.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.taglio) { s.taglio[t.dataset.taglio] = t.checked; salva(); }
  });
  box.addEventListener('input', (e) => {
    if (e.target.id === 'poNome') { s.nome = e.target.value; box.querySelector('#poErr').textContent = ''; salva(); }
    if (e.target.id === 'poNote') { s.note = e.target.value; salva(); }
  });

  let ordine = null;
  conferma = () => {
    const err = box.querySelector('#poErr');
    if (!pezzi()) { err.textContent = 'Il cestino è vuoto: aggiungi almeno un pane.'; return; }
    if (!s.nome.trim()) { err.textContent = 'Scrivi un nome per il sacchetto.'; box.querySelector('#poNome').focus(); return; }
    const alfabeto = 'ACDEFHJKLMNPRTUVWXY3479';
    let codice = 'ALBA-';
    for (let i = 0; i < 4; i++) codice += alfabeto[Math.floor(Math.random() * alfabeto.length)];
    const dt = giornoSel();
    ordine = {
      codice, giorno: s.giorno, ora: s.ora, nome: s.nome.trim(), note: s.note.trim(), totale: totale(),
      righe: PRODOTTI.filter((p) => s.qta[p.id]).map((p) => ({ id: p.id, nome: p.nome, qta: s.qta[p.id], prezzo: p.prezzo, tagliato: !!(p.taglio && s.taglio[p.id]) })),
      creato: new Date().toISOString(),
    };
    scrivi(K_ORDINI, [ordine, ...leggi(K_ORDINI, [])].slice(0, 20));
    box.querySelector('.po-corpo').classList.add('fatto');
    box.querySelector('.po-corpo').innerHTML = `
      <div class="po-cesto" id="poCesto"></div>
      <div class="po-ok">
        <p class="po-kicker">Messo da parte</p>
        <p class="po-codice" tabindex="-1" aria-label="Codice ${codice.split('').join(' ')}">${codice}</p>
        <p class="po-quando">${dataLunga(dt)}, alle ${oraTesto(s.ora)}<br>a nome di <strong>${ordine.nome.replace(/</g, '&lt;')}</strong></p>
        <ul class="po-riep">${ordine.righe.map((r) => `<li><span>${r.qta} × ${r.nome}${r.tagliato ? ', tagliato' : ''}</span><strong>${euro(r.qta * r.prezzo)}</strong></li>`).join('')}
          <li class="tot"><span>Da pagare al ritiro</span><strong>${euro(ordine.totale)}</strong></li></ul>
        <p class="po-nota">In bottega di' il codice: il sacchetto è già pronto. ${FORNO.via}, Alessandria.</p>
        <div class="azioni"><button class="btn btn-pieno" type="button" data-ics>Aggiungi al calendario</button><button class="btn btn-vuoto" type="button" data-nuovo>Nuovo preordine</button></div>
        <p class="po-nota">Demo: è un ordine finto, il forno non lo riceve.</p>
      </div>`;
    if (cesto) cesto.distruggi();
    cesto = creaCesto(box.querySelector('#poCesto'), PRODOTTI, { ridotto });
    cesto.sincronizza(s.qta);
    box.querySelector('.po-piede').hidden = true;
    s.qta = {}; s.taglio = {}; salva();
    box.querySelector('.po-corpo').scrollTop = 0;
    box.querySelector('.po-codice').focus({ preventScroll: true });
  };

  function scaricaIcs() {
    if (!ordine) return;
    const [y, m, d] = ordine.giorno.split('-');
    const hh = Math.floor(ordine.ora), mm = Math.round((ordine.ora - hh) * 60);
    const t = (h, mi) => `${y}${m}${d}T${String(h).padStart(2, '0')}${String(mi).padStart(2, '0')}00`;
    const fine = mm + 15 >= 60 ? t(hh + 1, mm - 45) : t(hh, mm + 15);
    const esc = (x) => x.replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
    const desc = `Codice ${ordine.codice}\n` + ordine.righe.map((r) => `${r.qta} x ${r.nome}${r.tagliato ? ' (tagliato)' : ''}`).join('\n') + `\nDa pagare: ${euro(ordine.totale)}\nDemo Apex Media: ordine non reale.`;
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Forno Alba demo//IT', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      `UID:${ordine.codice}-${Date.now()}@forno-alba.demo`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
      `DTSTART;TZID=Europe/Rome:${t(hh, mm)}`, `DTEND;TZID=Europe/Rome:${fine}`,
      `SUMMARY:${esc('Ritiro pane · Forno Alba · ' + ordine.codice)}`,
      `LOCATION:${esc(FORNO.via + ', ' + FORNO.citta)}`,
      `DESCRIPTION:${esc(desc)}`,
      'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:Il pane ti aspetta', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = `forno-alba-${ordine.codice}.ics`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function apri({ aggiungi, sabato } = {}) {
    giorni = giorniRitiro();
    if (!giorni.some((g) => chiave(g) === s.giorno)) s.giorno = chiave(giorni[0]);
    if (sabato) {
      const sab = giorni.find((g) => g.getUTCDay() === 6 && disponibile(P[sabato], g));
      if (sab) { s.giorno = chiave(sab); aggiungi = sabato; }
    }
    if (aggiungi && disponibile(P[aggiungi])) s.qta[aggiungi] = (s.qta[aggiungi] || 0) + 1;
    salva();
    ultimoFocus = document.activeElement;
    root.hidden = false;
    document.documentElement.classList.add('bloccato');
    rendi();
    requestAnimationFrame(() => root.classList.add('on'));
    aperto = true;
    onApri?.();
    setTimeout(() => {
      if (aggiungi) box.querySelector(`.riga-p[data-id="${aggiungi}"]`)?.scrollIntoView({ block: 'center' });
      box.querySelector('.po-chiudi')?.focus({ preventScroll: true });
    }, 60);
  }

  function chiudi() {
    if (!aperto) return;
    aperto = false;
    root.classList.remove('on');
    document.documentElement.classList.remove('bloccato');
    setTimeout(() => { root.hidden = true; cesto?.distruggi(); cesto = null; }, ridotto ? 0 : 420);
    onChiudi?.();
    ultimoFocus?.focus?.({ preventScroll: true });
  }

  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') chiudi();
    if (e.key === 'Tab') trappola(e, root);
  });
  root.addEventListener('click', (e) => { if (e.target === root) chiudi(); });

  return { apri, chiudi, get aperto() { return aperto; } };
}

export function trappola(e, root) {
  const f = [...root.querySelectorAll('button:not([disabled]), a[href], input, select, textarea, summary, [tabindex]:not([tabindex="-1"])')].filter((x) => x.offsetParent !== null);
  if (!f.length) return;
  const primo = f[0], ultimo = f[f.length - 1];
  if (e.shiftKey && document.activeElement === primo) { e.preventDefault(); ultimo.focus(); }
  else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primo.focus(); }
}
