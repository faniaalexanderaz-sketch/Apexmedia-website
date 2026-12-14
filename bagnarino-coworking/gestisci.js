/* =============================================================
   BAGNARINO COWORKING — "La mia prenotazione"
   Codice + email → stato della richiesta o della prenotazione.
   Una richiesta in attesa si può ritirare quando si vuole; una
   prenotazione confermata si annulla gratis fino alle 20:00 del
   giorno prima (regola del server).
   ============================================================= */
(function () {
  'use strict';
  var B = window.BGN;
  if (!B) return;
  var C = B.cfg, $ = B.$;
  var form = $('[data-cerca]'), scheda = $('[data-scheda]'), errore = $('[data-errore]');
  /* BGN_T(chiave, testo di partenza): i testi che la titolare può cambiare dall'app */
  var BGN_T = window.BGN_T;
  var STATI = {
    in_attesa: BGN_T('prenotazione.scheda.stato_attesa', 'In attesa di conferma'), confermata: BGN_T('prenotazione.scheda.stato_confermata', 'Confermata'),
    annullata: BGN_T('prenotazione.scheda.stato_annullata', 'Annullata'), presente: BGN_T('prenotazione.scheda.stato_usata', 'Usata'),
    assente: BGN_T('prenotazione.scheda.stato_assente', 'Non presentato')
  };
  var corrente = null;

  function mostraErrore(t) { errore.textContent = t; errore.classList.add('visibile'); }
  function dataLunga(s) { return B.data(B.daIso(s), 'lungo'); }

  function disegna(p) {
    corrente = p;
    try { localStorage.setItem('bgn-ultima', JSON.stringify({ codice: p.codice, email: form.email.value.trim() })); } catch (x) {}
    scheda.hidden = false;
    var attesa = p.stato === 'in_attesa', nonDisponibile = p.stato === 'annullata' && p.motivo === 'non_disponibile';
    $('[data-s-stato]').textContent = nonDisponibile ? BGN_T('prenotazione.scheda.stato_non_disponibile', 'Non disponibile') : (STATI[p.stato] || p.stato);
    $('[data-s-titolo]').textContent = nonDisponibile ? BGN_T('prenotazione.scheda.titolo_non_disponibile', 'In quella fascia lo spazio non è disponibile.')
      : p.stato === 'annullata' ? BGN_T('prenotazione.scheda.titolo_annullata', 'Questa prenotazione è annullata.')
      : attesa ? BGN_T('prenotazione.scheda.titolo_attesa', 'Ciao {nome}, abbiamo ricevuto la tua richiesta.', { nome: p.nome })
      : BGN_T('prenotazione.scheda.titolo_confermata', 'Ciao {nome}, ecco la tua prenotazione.', { nome: p.nome });
    var notaAttesa = $('[data-s-attesa]');
    notaAttesa.hidden = !(attesa || nonDisponibile);
    notaAttesa.innerHTML = attesa ? BGN_T('prenotazione.scheda.attesa', 'Ti confermiamo la disponibilità a breve via email. Il posto sarà tuo appena ricevi la conferma.')
      : nonDisponibile ? 'Scegli un altro momento, ti confermiamo subito: <a href="/prenota?pacchetto=' + encodeURIComponent(p.pacchetto) + '#giorno">apri il calendario</a>.' : '';
    $('[data-s-codice]').textContent = p.codice;
    $('[data-s-formula]').textContent = p.nomePacchetto;
    var mese = /^mese/.test(p.pacchetto);
    $('[data-s-etichetta]').textContent = mese ? BGN_T('prenotazione.scheda.periodo', 'Periodo') : p.pacchetto === 'carnet' ? BGN_T('prenotazione.scheda.primo_ingresso', 'Primo ingresso') : BGN_T('prenotazione.scheda.giorno', 'Giorno');
    $('[data-s-giorno]').textContent = mese ? B.data(B.daIso(p.data_inizio), 'breve') + ' → ' + B.data(B.daIso(p.data_fine), 'breve') : dataLunga(p.data_inizio);
    $('[data-s-fascia-riga]').hidden = p.pacchetto !== 'giornata';
    $('[data-s-fascia]').textContent = p.nomeFascia || '';
    $('[data-s-prezzo]').textContent = p.prezzo === 0 ? BGN_T('prenotazione.scheda.gia_pagato', 'Niente: già pagato') : p.pagato ? BGN_T('prenotazione.scheda.pagato', '{prezzo} (pagato)', { prezzo: p.prezzoTesto }) : p.prezzoTesto;
    $('[data-zona-annulla]').hidden = !p.annullabile;
    var parti = p.scadenzaDisdetta.split(' ');
    $('[data-s-scadenza]').textContent = attesa ? BGN_T('prenotazione.scheda.ritira_nota', 'Hai cambiato programma? Puoi ritirare la richiesta in qualsiasi momento.')
      : BGN_T('prenotazione.scheda.annulla_nota', 'Puoi annullare gratis fino alle {ora} di {giorno}.', { ora: parti[1], giorno: dataLunga(parti[0]) });
    $('[data-annulla-testo]').textContent = attesa ? BGN_T('prenotazione.scheda.ritira', 'Ritira la richiesta') : BGN_T('prenotazione.scheda.annulla', 'Annulla la prenotazione');
    var tardi = $('[data-s-tardi]');
    tardi.hidden = !(p.stato === 'confermata' && !p.annullabile);
    tardi.textContent = BGN_T('prenotazione.scheda.tardi', 'Il termine per annullare online è passato. Se hai un imprevisto scrivici su WhatsApp: troviamo una soluzione.');
    $('[data-s-wa]').href = B.linkWa('domanda', { codice: p.codice });
    $('[data-s-wa]').target = '_blank';
  }

  function cerca(codice, email) {
    errore.classList.remove('visibile');
    return B.chiamaApi(C.api.prenotazione + '?codice=' + encodeURIComponent(codice) + '&email=' + encodeURIComponent(email))
      .then(disegna)
      .catch(function (e) {
        scheda.hidden = true;
        if (e.message === 'api-assente' || e.stato === 501) mostraErrore(BGN_T('prenotazione.cerca.errore_non_attiva', 'La gestione online delle prenotazioni non è ancora attiva: scrivici su WhatsApp.'));
        else mostraErrore((e.dati && e.dati.messaggio) || BGN_T('prenotazione.cerca.errore_non_trovata', 'Prenotazione non trovata: controlla codice ed email.'));
      });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var codice = form.codice.value.trim().toUpperCase(), email = form.email.value.trim();
    if (!/^BGN-[A-Z0-9]{4}$/.test(codice)) { mostraErrore(BGN_T('prenotazione.cerca.errore_codice', 'Il codice ha questa forma: BGN-4K7Q.')); form.codice.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { mostraErrore(BGN_T('prenotazione.cerca.errore_email', 'Controlla l’email.')); form.email.focus(); return; }
    cerca(codice, email);
  });

  $('[data-annulla]').addEventListener('click', function () { $('[data-conferma]').hidden = false; $('[data-annulla]').hidden = true; });
  $('[data-conferma-no]').addEventListener('click', function () { $('[data-conferma]').hidden = true; $('[data-annulla]').hidden = false; });
  $('[data-conferma-si]').addEventListener('click', function () {
    var b = this;
    b.disabled = true; b.textContent = BGN_T('prenotazione.scheda.annullo', 'Annullo…');
    B.chiamaApi(C.api.annulla, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codice: corrente.codice, email: form.email.value.trim() }) })
      .then(function () {
        $('[data-conferma]').hidden = true; $('[data-annulla]').hidden = false;
        B.traccia('annullamento', { item_id: corrente.pacchetto });
        return cerca(corrente.codice, form.email.value.trim());
      })
      .catch(function (e) { mostraErrore((e.dati && e.dati.messaggio) || BGN_T('prenotazione.scheda.errore_annulla', 'Non è stato possibile annullare. Scrivici su WhatsApp.')); })
      .then(function () { b.disabled = false; b.textContent = BGN_T('prenotazione.scheda.conferma_si', 'Sì, annulla'); });
  });

  /* arrivo dal link nell'email (codice ed email nell'indirizzo) oppure
     prenotazione già fatta da questo telefono: la mostriamo subito */
  var q = new URLSearchParams(location.search), salvata = null;
  try { salvata = JSON.parse(localStorage.getItem('bgn-ultima') || 'null'); } catch (x) {}
  var codiceIniziale = q.get('codice') || (salvata && salvata.codice);
  var emailIniziale = q.get('email') || (salvata && salvata.email);
  /* togli email e codice dall'indirizzo prima che lo leggano le statistiche */
  if (q.get('codice') || q.get('email')) { try { history.replaceState(null, '', location.pathname); } catch (x) {} }
  if (codiceIniziale) form.codice.value = codiceIniziale;
  if (emailIniziale) form.email.value = emailIniziale;
  if (codiceIniziale && emailIniziale) cerca(String(codiceIniziale).toUpperCase(), emailIniziale);
})();
