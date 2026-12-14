/* =============================================================
   BAGNARINO COWORKING — script comune a tutte le pagine
   Legge config.js e riempie la pagina: prezzi, contatti, link
   WhatsApp, posti liberi, avviso, foto, dati strutturati per Google.
   Espone window.BGN con le utilità usate anche da prenota.js.
   ============================================================= */
(function () {
  'use strict';
  var C = window.BGN_CONFIG;
  if (!C) return;

  /* ---------- utilità di base ---------- */
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function euro(n) { return '€' + String(n).replace('.', ','); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function daIso(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function leggi(percorso) {
    return percorso.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, C);
  }
  function pacchetto(id) {
    for (var i = 0; i < C.listino.length; i++) if (C.listino[i].id === id) return C.listino[i];
    return null;
  }

  /* ---------- calendario ----------
     Il coworking è aperto tutti i giorni su prenotazione. I giorni e le
     mezze giornate chiusi dalla titolare arrivano con i posti liberi
     (/api/disponibilita); qui restano solo le chiusure fisse di config.js. */
  var FASCE = ['mattina', 'pomeriggio', 'giornata'];
  function aperto(d) { return (C.chiusure || []).indexOf(iso(d)) === -1; }
  function fascia(id) {
    for (var i = 0; i < (C.fasce || []).length; i++) if (C.fasce[i].id === id) return C.fasce[i];
    return null;
  }
  /* quella fascia si può ancora chiedere per oggi? */
  function fasciaOggi(id, ora) {
    var f = fascia(id);
    return (ora || new Date()).getHours() < (f && f.ultimaRichiestaOggi != null ? f.ultimaRichiestaOggi : 11);
  }
  function oggiPrenotabile(ora) {
    ora = ora || new Date();
    return aperto(ora) && FASCE.some(function (id) { return fasciaOggi(id, ora); });
  }
  /* primo giorno in cui si può ancora chiedere un posto */
  function primoGiornoUtile(ora) {
    ora = ora || new Date();
    var d = new Date(ora.getFullYear(), ora.getMonth(), ora.getDate());
    if (oggiPrenotabile(ora)) return d;
    for (var i = 0; i < 30; i++) { d.setDate(d.getDate() + 1); if (aperto(d)) return d; }
    return d;
  }
  /* prezzo della formula "Giornata" per la fascia scelta */
  function prezzoFascia(id) {
    var g = pacchetto('giornata');
    return id && id !== 'giornata' ? C.prezzoMezzaGiornata : (g ? g.prezzo : 0);
  }

  /* ---------- posti liberi in modalità dimostrativa ----------
     Numeri finti ma realistici e stabili (stesso giorno = stesso
     numero). Oggi usa il valore di config.js. In fase 2 tutto
     questo viene sostituito dai dati di /api/disponibilita. */
  function liberiDemo(d) {
    var tot = C.postazioni;
    if (!aperto(d)) return 0;
    if (iso(d) === iso(primoGiornoUtile())) return Math.max(0, Math.min(tot, C.demo.postiLiberiOggi));
    var s = iso(d), h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    var scala = [tot - 1, tot - 2, tot - 2, tot - 3, 2, 1, 0, tot - 1, 3];
    return Math.max(0, Math.min(tot, scala[h % scala.length]));
  }

  /* ---------- date in italiano ---------- */
  var FMT = {
    lungo: { weekday: 'long', day: 'numeric', month: 'long' },
    breve: { weekday: 'short', day: 'numeric', month: 'short' }
  };
  function data(d, tipo) { return d.toLocaleDateString('it-IT', FMT[tipo || 'lungo']); }
  function relativa(d) {
    var oggi = new Date(); oggi.setHours(0, 0, 0, 0);
    var diff = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - oggi) / 864e5);
    if (diff === 0) return 'Oggi';
    if (diff === 1) return 'Domani';
    var g = d.toLocaleDateString('it-IT', { weekday: 'long' });
    return g.charAt(0).toUpperCase() + g.slice(1);
  }

  /* ---------- WhatsApp ---------- */
  function testoWa(chiave, valori) {
    var t = (C.whatsappTesti && C.whatsappTesti[chiave]) || C.whatsappTesti.generico;
    return t.replace(/\{(\w+)\}/g, function (_, k) { return valori && valori[k] != null ? valori[k] : ''; });
  }
  function linkWa(chiave, valori) {
    return 'https://wa.me/' + C.contatti.whatsapp + '?text=' + encodeURIComponent(testoWa(chiave, valori));
  }

  /* ---------- misurazione (si accende in fase 3) ----------
     Un solo punto da cui passano tutti gli eventi: GA4 via
     dataLayer e Meta Pixel, solo se caricati dopo il consenso. */
  var META = { view_item: 'ViewContent', begin_checkout: 'InitiateCheckout', generate_lead: 'Contact', purchase: 'Schedule' };
  function consensoMisurazione() { try { return localStorage.getItem('bgn-cookie') === 'tutti'; } catch (e) { return false; } }
  function traccia(evento, dati) {
    dati = dati || {};
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: evento, parametri: dati });
      if (window.gtag && C.ga4) window.gtag('event', evento, dati);
      /* eventID: lo stesso codice parte anche dal server (Conversions API),
         così Meta conta la prenotazione una volta sola */
      if (window.fbq && META[evento]) window.fbq('track', META[evento], dati.value ? { value: dati.value, currency: 'EUR' } : {}, dati.event_id ? { eventID: dati.event_id } : undefined);
    } catch (e) {}
  }

  /* ---------- provenienza della visita (utm) ----------
     Salvata alla prima pagina vista e allegata alla prenotazione:
     in fase 3 la dashboard dice da dove arrivano i clienti. */
  function origine() {
    try { return JSON.parse(sessionStorage.getItem('bgn-origine') || '{}'); } catch (e) { return {}; }
  }
  (function salvaOrigine() {
    try {
      if (sessionStorage.getItem('bgn-origine')) return;
      var q = new URLSearchParams(location.search), o = {};
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'gclid', 'fbclid'].forEach(function (k) {
        if (q.get(k)) o[k] = q.get(k);
      });
      if (document.referrer && document.referrer.indexOf(location.host) === -1) o.referrer = document.referrer;
      o.pagina = location.pathname;
      sessionStorage.setItem('bgn-origine', JSON.stringify(o));
    } catch (e) {}
  })();

  /* ---------- API (fase 2): risponde? ----------
     Se l'indirizzo non esiste ancora (404) o non risponde entro
     pochi secondi, si resta in modalità dimostrativa. */
  function chiamaApi(url, opzioni) {
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl && setTimeout(function () { ctrl.abort(); }, 6000);
    opzioni = opzioni || {};
    if (ctrl) opzioni.signal = ctrl.signal;
    return fetch(url, opzioni).then(function (r) {
      if (timer) clearTimeout(timer);
      var tipo = r.headers.get('content-type') || '';
      if (tipo.indexOf('application/json') === -1) throw new Error('api-assente');
      return r.json().then(function (j) { if (!r.ok) { var e = new Error(j.errore || 'errore'); e.dati = j; e.stato = r.status; throw e; } return j; });
    });
  }
  /* giorni[data] = posti liberi; fasce[data] = { mattina, pomeriggio,
     giornata, nd } dove nd elenca le fasce non disponibili */
  function disponibilita(da, giorni, pacchettoId) {
    return chiamaApi(C.api.disponibilita + '?da=' + iso(da) + '&giorni=' + giorni + (pacchettoId ? '&pacchetto=' + pacchettoId : ''))
      .then(function (j) { if (j.modalita === 'demo' || !j.giorni) throw new Error('demo'); return { reale: true, giorni: j.giorni, fasce: j.fasce || {} }; })
      .catch(function () {
        if (console && console.info) console.info('[Bagnarino] Motore di prenotazione non attivo: modalità dimostrativa.');
        var out = {}, fasce = {}, d = new Date(da), oggi = iso(new Date());
        for (var i = 0; i < giorni; i++) {
          var s = iso(d), n = liberiDemo(d), f = { mattina: n, pomeriggio: n, giornata: n, nd: [] };
          FASCE.forEach(function (id) { if (!aperto(d) || (s === oggi && !fasciaOggi(id))) { f[id] = 0; f.nd.push(id); } });
          fasce[s] = f; out[s] = Math.max(f.mattina, f.pomeriggio, f.giornata);
          d.setDate(d.getDate() + 1);
        }
        return { reale: false, giorni: out, fasce: fasce };
      });
  }

  window.BGN = {
    cfg: C, $: $, $$: $$, euro: euro, iso: iso, daIso: daIso, pacchetto: pacchetto,
    aperto: aperto, oggiPrenotabile: oggiPrenotabile, primoGiornoUtile: primoGiornoUtile,
    fascia: fascia, prezzoFascia: prezzoFascia,
    data: data, relativa: relativa, testoWa: testoWa, linkWa: linkWa, traccia: traccia,
    origine: origine, chiamaApi: chiamaApi, disponibilita: disponibilita, consensoMisurazione: consensoMisurazione
  };

  /* =============================================================
     Contenuti cambiati dall'app (Il mio sito)
     Arrivano in window.BGN_CONTENUTI dallo script /api/impostazioni,
     prima di questo file: { testi, foto, elenchi, comune }, solo i
     valori cambiati. Senza BGN_CONTENUTI la pagina non viene toccata.

     Nelle pagine:
     - data-t="pagina.sezione.nome"  testo che si può cambiare
       (con data-t-attr="content" il testo sta in quell'attributo);
     - data-foto="chiave"            foto che si può cambiare;
     - data-elenco / data-voce / data-e   gruppi di voci (domande, servizi);
     - data-fisso                    pezzo che resta com'è (numero, icona).
     Chi scrive usa solo testo: {postazioni} e simili per i dati,
     *così* per il corsivo, **così** per il neretto, [così] per le parole
     che portano al collegamento già previsto, a capo per andare a capo.
     Niente HTML: i pezzi si costruiscono uno per uno, mai con innerHTML.
     Il modello per l'app lo genera strumenti/modello.js leggendo le
     pagine e le due tabelle qui sotto.
     ============================================================= */
  var CONT = window.BGN_CONTENUTI || {};

  /* i segnaposto ammessi: nome → che cosa diventa */
  /* modello:segnaposto-inizio */
  var SEGNAPOSTO = {
    'postazioni': ['cfg', 'postazioni'],
    'anno di apertura': ['cfg', 'azienda.dal'],
    'indirizzo': ['cfg', 'azienda.indirizzo'],
    'cap': ['cfg', 'azienda.cap'],
    'citta': ['cfg', 'azienda.citta'],
    'provincia': ['cfg', 'azienda.provincia'],
    'apertura': ['cfg', 'apertura.testo'],
    'apertura breve': ['cfg', 'apertura.breve'],
    'disdetta': ['cfg', 'disdetta.testo'],
    'ora disdetta': ['cfg', 'disdetta.ora'],
    'nome card': ['cfg', 'fidelity.nome'],
    'prezzo giornata': ['prezzo', 'giornata'],
    'prezzo carnet': ['prezzo', 'carnet'],
    'prezzo mese': ['prezzo', 'mese_flessibile'],
    'prezzo mese fisso': ['prezzo', 'mese_fisso'],
    'anno': ['anno', ''],
    'telefono': ['tel', ''],
    'telefono negozio': ['tel', 'fisso'],
    'email': ['mail', '']
  };
  /* modello:segnaposto-fine */

  /* testi che stanno in config.js (listino, fasce, card): chiave → dove.
     "#giornata" = la voce con quell'id. Il sito li disegna da config.js,
     quindi qui il nuovo testo viene scritto lì prima di disegnare. */
  /* modello:config-inizio */
  var TESTI_CONFIG = [
    ['home.prezzi.giornata_nome', 'listino.#giornata.nome'],
    ['home.prezzi.giornata_perchi', 'listino.#giornata.perChi'],
    ['home.prezzi.giornata_include1', 'listino.#giornata.include.0'],
    ['home.prezzi.giornata_include2', 'listino.#giornata.include.1'],
    ['home.prezzi.giornata_include3', 'listino.#giornata.include.2'],
    ['home.prezzi.carnet_nome', 'listino.#carnet.nome'],
    ['home.prezzi.carnet_perchi', 'listino.#carnet.perChi'],
    ['home.prezzi.carnet_include1', 'listino.#carnet.include.0'],
    ['home.prezzi.carnet_include2', 'listino.#carnet.include.1'],
    ['home.prezzi.carnet_include3', 'listino.#carnet.include.2'],
    ['home.prezzi.mese_nome', 'listino.#mese_flessibile.nome'],
    ['home.prezzi.mese_etichetta', 'listino.#mese_flessibile.etichetta'],
    ['home.prezzi.mese_perchi', 'listino.#mese_flessibile.perChi'],
    ['home.prezzi.mese_include1', 'listino.#mese_flessibile.include.0'],
    ['home.prezzi.mese_include2', 'listino.#mese_flessibile.include.1'],
    ['home.prezzi.mese_include3', 'listino.#mese_flessibile.include.2'],
    ['home.prezzi.fisso_nome', 'listino.#mese_fisso.nome'],
    ['home.prezzi.fisso_perchi', 'listino.#mese_fisso.perChi'],
    ['home.prezzi.fisso_include1', 'listino.#mese_fisso.include.0'],
    ['home.prezzi.fisso_include2', 'listino.#mese_fisso.include.1'],
    ['home.prezzi.fisso_include3', 'listino.#mese_fisso.include.2'],
    ['tutte.pulsanti.richiedi', 'listino.#giornata.cta'],
    ['tutte.pulsanti.richiedi', 'listino.#carnet.cta'],
    ['tutte.pulsanti.richiedi', 'listino.#mese_flessibile.cta'],
    ['tutte.pulsanti.richiedi', 'listino.#mese_fisso.cta'],
    ['home.card.nome', 'fidelity.nome'],
    ['home.card.premio1_titolo', 'fidelity.premi.0.titolo'],
    ['home.card.premio1_testo', 'fidelity.premi.0.testo'],
    ['home.card.premio2_titolo', 'fidelity.premi.1.titolo'],
    ['home.card.premio2_testo', 'fidelity.premi.1.testo'],
    ['home.card.premio3_titolo', 'fidelity.premi.2.titolo'],
    ['home.card.premio3_testo', 'fidelity.premi.2.testo'],
    ['home.card.premio4_titolo', 'fidelity.premi.3.titolo'],
    ['home.card.premio4_testo', 'fidelity.premi.3.testo'],
    ['home.card.mese_titolo', 'vantaggiMese.titolo'],
    ['home.card.mese_breve', 'vantaggiMese.breve'],
    ['home.card.mese1_titolo', 'vantaggiMese.voci.0.titolo'],
    ['home.card.mese1_testo', 'vantaggiMese.voci.0.testo'],
    ['home.card.mese2_titolo', 'vantaggiMese.voci.1.titolo'],
    ['home.card.mese2_testo', 'vantaggiMese.voci.1.testo'],
    ['home.card.mese3_titolo', 'vantaggiMese.voci.2.titolo'],
    ['home.card.mese3_testo', 'vantaggiMese.voci.2.testo'],
    ['home.card.mese4_titolo', 'vantaggiMese.voci.3.titolo'],
    ['home.card.mese4_testo', 'vantaggiMese.voci.3.testo'],
    ['prenota.passo2.titolo_carnet', 'listino.#carnet.etichettaData'],
    ['prenota.passo2.titolo_mese', 'listino.#mese_flessibile.etichettaData'],
    ['prenota.passo2.titolo_mese', 'listino.#mese_fisso.etichettaData'],
    ['prenota.passo2.fascia_mattina', 'fasce.#mattina.nome'],
    ['prenota.passo2.fascia_pomeriggio', 'fasce.#pomeriggio.nome'],
    ['prenota.passo2.fascia_giornata', 'fasce.#giornata.nome'],
    ['card.cerca.intro', 'fidelity.titolo']
  ];
  /* modello:config-fine */

  function testoNuovo(chiave) {
    var t = CONT.testi ? CONT.testi[chiave] : null;
    return t == null ? '' : String(t).replace(/\r/g, '').trim();
  }
  function nomeSegnaposto(n) {
    return String(n).toLowerCase().replace(/[àá]/g, 'a').replace(/[èé]/g, 'e').replace(/[ìí]/g, 'i').replace(/[òó]/g, 'o').replace(/[ùú]/g, 'u').replace(/\s+/g, ' ').trim();
  }
  /* il valore di un segnaposto, in parole */
  function valoreSegnaposto(d) {
    var p;
    if (d[0] === 'cfg') return leggi(d[1]);
    if (d[0] === 'prezzo') { p = pacchetto(d[1]); return p ? euro(p.prezzo) : ''; }
    if (d[0] === 'anno') return new Date().getFullYear();
    if (d[0] === 'tel') return d[1] === 'fisso' ? C.azienda.telefonoFissoVisibile : C.contatti.cellulareVisibile;
    return C.azienda.email;
  }
  /* testo senza disegno (titolo per Google, scritte dentro le caselle, testi
     scritti da JavaScript): i segnaposto diventano parole, niente < > e asterischi */
  function semplice(t, valori) {
    return String(t).replace(/[<>*]/g, '').replace(/\s+/g, ' ').replace(/\{([^{}]+)\}/g, function (tutto, nome) {
      if (valori && valori[nome] != null) return valori[nome];
      var d = SEGNAPOSTO[nomeSegnaposto(nome)], v = d ? valoreSegnaposto(d) : null;
      return v == null ? tutto : v;
    });
  }
  /* per gli altri script: BGN_T('prenota.barra.inizia', 'Inizia') dà il testo
     cambiato dall'app oppure quello di partenza; {nome} e simili si riempiono
     con i valori passati */
  window.BGN_T = function (chiave, base, valori) { return semplice(testoNuovo(chiave) || base, valori); };
  var BGN_T = window.BGN_T;

  /* un pezzo che non fa parte del testo: icona, numero, luce, casella */
  function tipoSegnaposto(n) {
    if (n.nodeType !== 1) return '';
    if (n.hasAttribute('data-cfg')) return 'cfg|' + n.getAttribute('data-cfg');
    if (n.hasAttribute('data-prezzo')) return 'prezzo|' + n.getAttribute('data-prezzo');
    if (n.hasAttribute('data-anno')) return 'anno|';
    if (n.hasAttribute('data-tel-testo')) return 'tel|' + (n.getAttribute('data-tel') || '');
    if (n.hasAttribute('data-mail')) return 'mail|';
    return '';
  }
  function pezzoFisso(n) {
    if (n.nodeType !== 1 || tipoSegnaposto(n)) return false;
    var tag = n.tagName.toLowerCase();
    return tag === 'svg' || tag === 'img' || tag === 'input' || n.getAttribute('aria-hidden') === 'true' ||
      n.hasAttribute('data-fisso') || n.hasAttribute('data-t') || (tag !== 'br' && !n.firstChild);
  }
  function soloSpazi(n) { return n.nodeType === 8 || (n.nodeType === 3 && !n.nodeValue.trim()); }
  /* davanti e dietro restano i pezzi fissi; in mezzo c'è il testo */
  function parti(el) {
    var figli = [].slice.call(el.childNodes), a = 0, b = figli.length, i;
    for (i = 0; i < figli.length; i++) { if (pezzoFisso(figli[i])) a = i + 1; else if (!soloSpazi(figli[i])) break; }
    for (i = figli.length - 1; i >= a; i--) { if (pezzoFisso(figli[i])) b = i; else if (!soloSpazi(figli[i])) break; }
    var mezzo = figli.slice(a, b), modelli = {}, link = [];
    mezzo.forEach(function (n) {
      if (n.nodeType !== 1) return;
      [n].concat($$('*', n)).forEach(function (x) {
        var tipo = tipoSegnaposto(x);
        if (tipo) (modelli[tipo] = modelli[tipo] || []).push(x);
        else if (x.tagName.toLowerCase() === 'a') link.push(x);
      });
    });
    return {
      prima: figli.slice(0, a), mezzo: mezzo, dopo: figli.slice(b), modelli: modelli, link: link,
      spazioPrima: !!mezzo.length && mezzo[0].nodeType === 3 && /^\s/.test(mezzo[0].nodeValue),
      spazioDopo: !!mezzo.length && mezzo[mezzo.length - 1].nodeType === 3 && /\s$/.test(mezzo[mezzo.length - 1].nodeValue)
    };
  }
  function nuovoSegnaposto(nome, cx) {
    var d = SEGNAPOSTO[nomeSegnaposto(nome)];
    if (!d) return null;
    var tipo = d[0] + '|' + d[1], pronti = cx.p.modelli[tipo], n = cx.usati[tipo] || 0, el;
    cx.usati[tipo] = n + 1;
    /* se nel testo di partenza c'era già, si riprende quello (con i suoi attributi) */
    if (pronti && pronti.length) return pronti[Math.min(n, pronti.length - 1)].cloneNode(true);
    el = document.createElement(d[0] === 'tel' || d[0] === 'mail' ? 'a' : 'span');
    if (d[0] === 'cfg') el.setAttribute('data-cfg', d[1]);
    else if (d[0] === 'prezzo') el.setAttribute('data-prezzo', d[1]);
    else if (d[0] === 'anno') el.setAttribute('data-anno', '');
    else if (d[0] === 'tel') { el.setAttribute('data-tel', d[1]); el.setAttribute('data-tel-testo', ''); }
    else el.setAttribute('data-mail', '');
    return el;
  }
  /* il piccolo interprete: testo → pezzi della pagina */
  var SEGNI = /\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\[\]]+)\]|\{([^{}]+)\}|\n/g;
  function componi(t, padre, cx) {
    var re = new RegExp(SEGNI.source, 'g'), m, da = 0, el;
    var scrivi = function (s) { if (s) padre.appendChild(document.createTextNode(s)); };
    while ((m = re.exec(t))) {
      scrivi(t.slice(da, m.index)); da = re.lastIndex;
      if (m[1] != null || m[2] != null) {
        el = document.createElement(m[1] != null ? 'strong' : 'em');
        componi(m[1] != null ? m[1] : m[2], el, cx); padre.appendChild(el);
      } else if (m[3] != null) {
        el = cx.p.link[cx.link];
        if (el) { cx.link++; el = el.cloneNode(false); componi(m[3], el, cx); padre.appendChild(el); }
        else componi(m[3], padre, cx);
      } else if (m[4] != null) {
        el = nuovoSegnaposto(m[4], cx);
        if (el) padre.appendChild(el); else scrivi(m[0]);
      } else padre.appendChild(document.createElement('br'));
    }
    scrivi(t.slice(da));
  }
  /* mette in mezzo i pezzi nuovi (o rimette quelli di partenza) */
  function cambiaMezzo(el, p, nodi) {
    [].slice.call(el.childNodes).forEach(function (n) { if (p.prima.indexOf(n) === -1 && p.dopo.indexOf(n) === -1) el.removeChild(n); });
    var dopo = p.dopo[0] && p.dopo[0].parentNode === el ? p.dopo[0] : null;
    nodi.forEach(function (n) { el.insertBefore(n, dopo); });
  }
  function scriviTesto(el, testo) {
    var p = el.__parti || (el.__parti = parti(el));
    var cx = { p: p, usati: {}, link: 0 }, scatola = document.createDocumentFragment();
    if (p.spazioPrima) scatola.appendChild(document.createTextNode(' '));
    componi(String(testo).replace(/\s*\n\s*/g, '\n').trim(), scatola, cx);
    if (p.spazioDopo) scatola.appendChild(document.createTextNode(' '));
    cambiaMezzo(el, p, [].slice.call(scatola.childNodes));
    el.__cambiato = true;
  }
  function applicaTesto(el) {
    var t = testoNuovo(el.getAttribute('data-t')), attr = el.getAttribute('data-t-attr');
    if (attr) {
      if (el.__attr == null) { if (!t) return; el.__attr = el.getAttribute(attr) || ''; }
      el.setAttribute(attr, t ? semplice(t) : el.__attr);
    } else if (el.tagName.toLowerCase() === 'title') {
      if (el.__attr == null) { if (!t) return; el.__attr = document.title; }
      document.title = t ? semplice(t) : el.__attr;
    } else if (t) scriviTesto(el, t);
    else if (el.__cambiato) { cambiaMezzo(el, el.__parti, el.__parti.mezzo); el.__cambiato = false; }
  }

  /* foto: una sola immagine per tutte le misure dello schermo */
  function applicaFoto(el) {
    var f = CONT.foto ? CONT.foto[el.getAttribute('data-foto')] : null;
    var img = el.tagName.toLowerCase() === 'img' ? el : $('img', el), fonti = $$('source', el);
    var url = f && f.url ? String(f.url).trim() : '';
    if (!img || (url && !/^(https?:\/\/|\/)[^\s"'<>]+$/.test(url))) return;
    if (!el.__foto) {
      if (!url) return;
      el.__foto = { src: img.getAttribute('src'), srcset: img.getAttribute('srcset'), sizes: img.getAttribute('sizes'), alt: img.getAttribute('alt'),
        fonti: fonti.map(function (s) { return s.getAttribute('srcset'); }) };
    }
    var v = el.__foto;
    var metti = function (nodo, nome, valore) { if (valore == null) nodo.removeAttribute(nome); else nodo.setAttribute(nome, valore); };
    fonti.forEach(function (s, i) { metti(s, 'srcset', url || v.fonti[i]); });
    metti(img, 'srcset', url ? null : v.srcset);
    metti(img, 'sizes', url ? null : v.sizes);
    metti(img, 'src', url || v.src);
    metti(img, 'alt', url && f.alt != null && String(f.alt).trim() ? String(f.alt).trim() : v.alt);
  }

  /* elenchi (domande, passi, servizi): si ridisegnano con lo stesso markup
     delle voci di partenza; una voce nuova prende la forma della prima */
  function applicaElenco(box) {
    var voci = CONT.elenchi ? CONT.elenchi[box.getAttribute('data-elenco')] : null;
    if (!box.__voci) {
      if (!Array.isArray(voci)) return;
      box.__voci = $$('[data-voce]', box);
      if (!box.__voci.length) { box.__voci = null; return; }
      box.__figli = [].slice.call(box.childNodes);
    }
    while (box.firstChild) box.removeChild(box.firstChild);
    if (!Array.isArray(voci)) { box.__figli.forEach(function (n) { box.appendChild(n); }); return; }
    voci.forEach(function (v) {
      if (!v || v.visibile === false) return;
      var modello = box.__voci.filter(function (x) { return x.getAttribute('data-voce') === String(v.id); })[0];
      var nuova = (modello || box.__voci[0]).cloneNode(true), icona = box.getAttribute('data-elenco-icona'), uso = $('use', nuova);
      nuova.setAttribute('data-voce', v.id == null ? '' : v.id);
      nuova.removeAttribute('hidden'); nuova.removeAttribute('data-cfg-attivo'); nuova.removeAttribute('open');
      if (!modello && icona && uso) uso.setAttribute('href', '#' + icona);
      $$('[data-e]', nuova).forEach(function (el) {
        var t = v[el.getAttribute('data-e')];
        scriviTesto(el, t == null ? '' : t);
      });
      box.appendChild(nuova);
    });
  }

  /* telefono, email, indirizzo, apertura e social uguali sui due siti */
  var datiDiPartenza = null;
  var aperturaDiPagina = (function () {
    var el = document.querySelector('[data-cfg="apertura.testo"]');
    return el ? el.textContent.trim() : null;
  })();
  function applicaComune() {
    var k = CONT.comune;
    if (!datiDiPartenza) {
      if (!k) return;
      datiDiPartenza = JSON.stringify({ azienda: C.azienda, contatti: C.contatti, apertura: C.apertura, social: C.social || null });
    }
    var d = JSON.parse(datiDiPartenza);
    C.azienda = d.azienda; C.contatti = d.contatti; C.apertura = d.apertura; C.social = d.social;
    if (!k) return;
    var metti = function (dove, campo, v) { if (v != null && String(v).trim()) dove[campo] = String(v).replace(/[<>]/g, '').trim(); };
    metti(C.contatti, 'cellulareVisibile', k.telefono);
    metti(C.contatti, 'cellulare', k.telefonoE164);
    metti(C.contatti, 'whatsapp', k.whatsapp == null ? null : String(k.whatsapp).replace(/\D/g, ''));
    metti(C.azienda, 'telefonoFissoVisibile', k.telefonoFisso);
    metti(C.azienda, 'telefonoFisso', k.telefonoFissoE164);
    ['email', 'indirizzo', 'cap', 'citta', 'provincia'].forEach(function (c) { metti(C.azienda, c, k[c]); });
    metti(C.apertura, 'testo', k.apertura);
    /* la frase corta in alto cambia solo se l'apertura non è più quella scritta nella pagina */
    if (aperturaDiPagina == null || String(k.apertura || '').trim() !== aperturaDiPagina) metti(C.apertura, 'breve', k.apertura);
    if (k.social) C.social = { instagram: String(k.social.instagram || '').trim(), facebook: String(k.social.facebook || '').trim() };
  }

  /* i testi di config.js: il valore di partenza resta da parte */
  function applicaConfig() {
    TESTI_CONFIG.forEach(function (r) {
      var passi = r[1].split('.'), o = C, ultimo = passi.pop();
      passi.forEach(function (k) {
        if (o == null) return;
        o = k.charAt(0) === '#' ? (o.filter(function (x) { return x && x.id === k.slice(1); })[0]) : o[k];
      });
      if (o == null || typeof o !== 'object') return;
      var t = testoNuovo(r[0]);
      if (r.length < 3) { if (!t) return; r[2] = o[ultimo]; }
      o[ultimo] = t ? semplice(t) : r[2];
    });
  }

  function applicaContenuti() {
    applicaComune();
    applicaConfig();
    $$('[data-elenco]').forEach(applicaElenco);
    $$('[data-t]').forEach(applicaTesto);
    $$('[data-foto]').forEach(applicaFoto);
  }
  applicaContenuti();

  /* =============================================================
     Riempimento della pagina
     ============================================================= */
  function sitoUrl() { return (C.sitoUrl || location.origin).replace(/\/$/, ''); }

  var indirizzoCompleto;
  function riempi() {
    /* testi semplici: <span data-cfg="azienda.indirizzo"> */
    $$('[data-cfg]').forEach(function (el) {
      var v = leggi(el.getAttribute('data-cfg'));
      if (v != null && v !== '') el.textContent = v;
    });
    /* prezzi: <span data-prezzo="giornata"> */
    $$('[data-prezzo]').forEach(function (el) {
      var p = pacchetto(el.getAttribute('data-prezzo'));
      if (p) el.textContent = euro(p.prezzo);
    });
    /* blocchi legati a un dato non confermato */
    $$('[data-cfg-attivo]').forEach(function (el) {
      if (!leggi(el.getAttribute('data-cfg-attivo'))) el.hidden = true; else el.hidden = false;
    });
    $$('[data-anno]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    $$('[data-anni]').forEach(function (el) { el.textContent = new Date().getFullYear() - C.azienda.dal; });

    /* telefoni, email, WhatsApp, mappe */
    $$('[data-tel]').forEach(function (el) {
      var fisso = el.getAttribute('data-tel') === 'fisso';
      el.href = 'tel:' + (fisso ? C.azienda.telefonoFisso : C.contatti.cellulare);
      if (el.hasAttribute('data-tel-testo')) el.textContent = fisso ? C.azienda.telefonoFissoVisibile : C.contatti.cellulareVisibile;
    });
    $$('[data-mail]').forEach(function (el) { el.href = 'mailto:' + C.azienda.email; if (!el.children.length) el.textContent = C.azienda.email; });
    $$('[data-wa]').forEach(function (el) {
      var chiave = el.getAttribute('data-wa') || 'generico';
      var valori = {};
      if (chiave === 'pacchetto') { var p = pacchetto(el.getAttribute('data-wa-pacchetto')); valori.pacchetto = p ? p.nome.toLowerCase() : ''; }
      el.href = linkWa(chiave, valori);
      el.target = '_blank'; el.rel = 'noopener';
    });
    indirizzoCompleto = C.azienda.indirizzo + ', ' + C.azienda.cap + ' ' + C.azienda.citta + ' ' + C.azienda.provincia;
    $$('[data-indicazioni]').forEach(function (el) {
      el.href = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent('Bagnarino, ' + indirizzoCompleto);
      el.target = '_blank'; el.rel = 'noopener';
    });
    /* collegamenti ai social: compaiono solo se l'indirizzo c'è */
    $$('[data-social]').forEach(function (el) {
      var u = C.social && C.social[el.getAttribute('data-social')];
      el.hidden = !(u && /^https:\/\//.test(u));
      if (!el.hidden) { el.href = u; el.target = '_blank'; el.rel = 'noopener'; }
    });
  }
  riempi();

  /* ogni contatto diretto è un contatto commerciale */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    if (a.href.indexOf('wa.me') !== -1) traccia('generate_lead', { metodo: 'whatsapp', posizione: a.getAttribute('data-pos') || '' });
    else if (a.href.indexOf('tel:') === 0) traccia('generate_lead', { metodo: 'telefono', posizione: a.getAttribute('data-pos') || '' });
    else if (a.href.indexOf('prenota') !== -1 && a.hasAttribute('data-pos')) traccia('select_item', { posizione: a.getAttribute('data-pos') });
  });

  /* ---------- premi della Bagnarino Card (home e pagina card) ---------- */
  function premiScala(timbri) {
    var premi = (C.fidelity && C.fidelity.premi) || [];
    return premi.map(function (z, i) {
      var preso = typeof timbri === 'number' && timbri >= z.timbri;
      return '<li class="' + (i === premi.length - 1 ? 'premi-top' : '') + (preso ? ' premi-preso' : '') + '">' +
        '<span class="premi-n">' + (preso ? '<svg class="ico" aria-hidden="true"><use href="#i-check"/></svg>' : z.timbri) + '</span>' +
        '<div><strong>' + z.titolo + '</strong><span>' + (preso ? 'Sbloccato · ' : z.timbri + '° timbro · ') + z.testo + '</span></div></li>';
    }).join('');
  }
  window.BGN.premiScala = premiScala;
  var scalaHome = $('[data-premi]'), mese = $('[data-vantaggi-mese]'), listino = $('[data-listino]');
  function disegnaCard() {
    if (scalaHome && C.fidelity && C.fidelity.premi) scalaHome.innerHTML = scalaHome.classList.contains('bc-premi')
      ? C.fidelity.premi.map(function (z, i) { return '<li' + (i === C.fidelity.premi.length - 1 ? ' class="bc-premio-top"' : '') + '><span class="bc-premio-n">' + z.timbri + '</span><div><strong>' + z.titolo + '</strong><span>' + z.testo + '</span></div></li>'; }).join('')
      : premiScala();
    if (mese && C.vantaggiMese) {
      $('[data-vm-titolo]', mese).textContent = C.vantaggiMese.titolo;
      $('[data-vm-voci]', mese).innerHTML = C.vantaggiMese.voci.map(function (v) {
        return '<li><div><strong>' + v.titolo + '</strong><span>' + v.testo + '</span></div></li>';
      }).join('');
    }
  }
  disegnaCard();

  /* ---------- listino (home): card generate da config.js ---------- */
  function disegnaListino() {
    listino.innerHTML = C.listino.map(function (p) {
      var cifra = euro(p.prezzo).replace('€', '');
      return '<article class="prezzo prezzo-' + p.id + (p.evidenza ? ' prezzo-evidenza' : '') + '" data-card-prezzo>' +
        '<div class="prezzo-testa"><h3 class="prezzo-nome">' + p.nome + '</h3>' +
        (p.etichetta ? '<p class="prezzo-etichetta">' + p.etichetta + '</p>' : '') + '</div>' +
        (p.perChi ? '<p class="prezzo-perchi">' + p.perChi + '</p>' : '') +
        '<p class="prezzo-cifra"><span class="visually-hidden">' + euro(p.prezzo) + ' ' + p.unita + '</span><span class="prezzo-valuta" aria-hidden="true">€</span>' +
        '<span class="prezzo-valore" aria-hidden="true" data-cifra="' + p.prezzo + '">' + cifra + '</span>' +
        '<span class="prezzo-unita" aria-hidden="true">' + p.unita + '</span></p>' +
        '<p class="prezzo-nota">' + p.nota + '</p>' +
        '<ul class="prezzo-include">' + p.include.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
        (p.id.indexOf('mese') === 0 && C.vantaggiMese ? '<a class="prezzo-regalo" href="#card">' + C.vantaggiMese.breve + '</a>' : '') +
        '<a class="btn btn-largo ' + (p.evidenza ? 'btn-pieno btn-prezzo-top' : 'btn-prezzo') + '" href="/prenota?pacchetto=' + p.id + '" data-pos="prezzi-' + p.id + '">' + p.cta +
        '<svg class="ico" aria-hidden="true"><use href="#i-arrow-right"/></svg></a>' +
        '</article>';
    }).join('');
  }
  if (listino) {
    disegnaListino();
    if ('IntersectionObserver' in window) {
      var visto = false;
      new IntersectionObserver(function (voci, oss) {
        if (visto || !voci[0].isIntersecting) return;
        visto = true; oss.disconnect();
        traccia('view_item', { item_list: 'listino', value: pacchetto('giornata') ? pacchetto('giornata').prezzo : 0 });
      }, { threshold: 0.3 }).observe(listino);
    }
  }

  /* ---------- posti liberi: badge dell'apertura ---------- */
  var badge = $$('[data-posti-oggi]');
  if (badge.length) {
    var giornoBadge = primoGiornoUtile();
    var mostraBadge = function (liberi) {
      var quando = relativa(giornoBadge);
      var testo = liberi === 0 ? BGN_T('home.apertura.posti_completo', '{quando}: completo', { quando: quando })
        : liberi === 1 ? BGN_T('home.apertura.posti_uno', '{quando}: {numero} posto libero', { quando: quando, numero: liberi })
        : BGN_T('home.apertura.posti_tanti', '{quando}: {numero} posti liberi', { quando: quando, numero: liberi });
      badge.forEach(function (el) {
        el.textContent = testo;
        el.closest('.badge') && el.closest('.badge').classList.toggle('badge-pieno', liberi === 0);
      });
    };
    mostraBadge(liberiDemo(giornoBadge));
    disponibilita(giornoBadge, 1).then(function (r) { if (r.reale && r.giorni[iso(giornoBadge)] != null) mostraBadge(r.giorni[iso(giornoBadge)]); });
  }

  /* ---------- testi cambiati dall'app (Il mio sito → Testi del sito) ----------
     Solo testo: il disegno resta quello della pagina. Sono gli otto testi
     di prima (data-testo): valgono finché lo stesso punto non ha un testo
     nuovo (data-t), che vince. */
  function testiDiPrima() {
    if (C.testi) $$('[data-testo]').forEach(function (el) {
      var t = C.testi[el.getAttribute('data-testo')];
      if (t && String(t).trim() && !el.__cambiato) el.textContent = String(t).trim();
    });
  }
  testiDiPrima();

  /* ---------- negozio chiuso (Il mio sito → Negozio) ----------
     Fascia scura in cima e cartellino girato su "Chiuso". */
  var negozio = $('[data-negozio]');
  if (negozio && C.negozio && C.negozio.chiuso) {
    $('[data-negozio-testo]', negozio).textContent = String(C.negozio.messaggio || '').trim();
    negozio.hidden = false;
    document.body.classList.add('con-avviso');
    var cart = $('[data-cartellino]');
    if (cart) {
      cart.classList.remove('aperto'); cart.classList.add('chiuso');
      var st = $('.cartellino-stato span:last-child', cart), qd = $('.cartellino-quando', cart);
      if (st) st.textContent = BGN_T('home.negozio.cartello_chiuso', 'Oggi chiuso');
      if (qd) qd.textContent = C.negozio.messaggio ? String(C.negozio.messaggio) : BGN_T('home.negozio.cartello_chiuso_testo', 'Puoi comunque richiedere un posto per i prossimi giorni.');
    }
  }

  /* ---------- avviso in evidenza (home) ----------
     Lo scrive e lo accende la titolare dall'app di gestione. Solo testo:
     niente HTML, niente link, il disegno resta quello del sito. */
  var avviso = $('[data-avviso]');
  if (avviso) {
    var testoAvviso = C.avviso && C.avviso.attivo ? String(C.avviso.testo || '').trim() : '';
    if (testoAvviso) {
      $('[data-avviso-testo]', avviso).textContent = testoAvviso;
      avviso.hidden = false;
      document.body.classList.add('con-avviso');
    } else avviso.hidden = true;
  }

  /* ---------- foto dello spazio ----------
     Le due foto di partenza sono già nella pagina. Se la titolare ne ha
     aggiunte, tolte o riordinate dall'app, la galleria si ridisegna con
     lo stesso identico markup (stesse cornici, stessa animazione). */
  var galleria = $('[data-galleria]');
  if (galleria && C.galleria && C.galleria.length) {
    var gia = $$('[data-foto-id]', galleria).map(function (f) { return f.getAttribute('data-foto-id'); }).join(',');
    var adesso = C.galleria.map(function (f) { return f.id; }).join(',');
    if (gia !== adesso) {
      var esc = function (t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
      galleria.setAttribute('data-n', C.galleria.length);
      galleria.innerHTML = C.galleria.map(function (f, i) {
        var alt = f.alt || 'Foto dello spazio del Bagnarino Coworking';
        return '<figure class="foto-cornice" data-foto-rivela data-foto-id="' + esc(f.id) + '">' +
          '<div class="foto-maschera"><img src="' + esc(f.p) + '" srcset="' + esc(f.p) + ' 720w, ' + esc(f.g) + ' 1280w" ' +
          'sizes="(min-width: 900px) ' + (i % 2 ? '38vw' : '56vw') + ', 100vw" width="' + (f.l || 1280) + '" height="' + (f.a || 960) + '" ' +
          'loading="lazy" decoding="async" alt="' + esc(alt) + '"></div>' +
          '<figcaption>' + (f.didascalia ? '<span>' + esc(f.didascalia) + '</span>' : '<span></span>') + '<span>Foto dello spazio</span></figcaption></figure>';
      }).join('');
    }
  }

  /* ---------- quando entrano in vista: la freccia sulla foto, il cartellino che dondola ---------- */
  if ('IntersectionObserver' in window) {
    var vista = new IntersectionObserver(function (voci) {
      voci.forEach(function (v) {
        if (!v.isIntersecting) return;
        v.target.classList.add('visto');
        var segno = $('[data-segno]', v.target);
        if (segno) segno.classList.add('visto');
        vista.unobserve(v.target);
      });
    }, { threshold: 0.45 });
    $$('.neg-foto, [data-cartellino]').forEach(function (el) { vista.observe(el); });
  } else {
    $$('.neg-foto, [data-cartellino], [data-segno]').forEach(function (el) { el.classList.add('visto'); });
  }

  /* ---------- la macchina da scrivere: batte la prenotazione, timbra, cambia foglio ---------- */
  var macchina = $('[data-macchina]');
  if (macchina) {
    var carrello = $('[data-carrello]', macchina), foglio = $('[data-foglio]', macchina);
    var righe = $$('[data-riga]', macchina), timbro = $('[data-timbro]', macchina), ding = $('[data-ding]', macchina);
    var tastiMc = $$('.mc-tasto', macchina), spazio = $('.mc-spazio', macchina);
    var PASSO = 4.8, X0 = 56, INTERLINEA = 13, AVANZA = 7; /* 4 righe + 3 a vuoto prima del timbro */
    var NOMI_ESEMPIO = ['Giulia R.', 'Marco T.', 'Sara B.', 'Luca P.', 'Elena F.'];
    var prezzoGiorno = pacchetto('giornata') ? pacchetto('giornata').prezzo : 25;
    var testiFoglio = function (n) {
      var d = new Date(); d.setHours(0, 0, 0, 0);
      for (var i = 0; i < 30; i++) { d.setDate(d.getDate() + 1); if (aperto(d)) break; }
      var giorno = d.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'long' }).replace('.', '');
      return [
        'Giorno  ' + giorno,
        'Nome    ' + NOMI_ESEMPIO[n % NOMI_ESEMPIO.length],
        'Posto   scrivania ' + (1 + (n * 3 + 2) % Math.max(1, C.postazioni)),
        'Si paga in negozio, ' + euro(prezzoGiorno)
      ];
    };
    var muovi = function (el, trasf, ms) {
      el.style.transition = ms ? 'transform ' + ms + 'ms cubic-bezier(.2, .7, .1, 1), opacity ' + ms + 'ms ease' : 'none';
      el.style.transform = trasf;
    };
    var fermo = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var visibile = false, partita = false;
    var attendi = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    var quandoVisibile = function () {
      return new Promise(function (r) { (function guarda() { if (visibile && !document.hidden) r(); else setTimeout(guarda, 300); })(); });
    };
    var premi = function (car) {
      var t = car === ' ' ? spazio : tastiMc[Math.floor(Math.random() * tastiMc.length)];
      if (!t) return;
      t.classList.add('giu');
      setTimeout(function () { t.classList.remove('giu'); }, 85);
    };
    var finale = function (testi) { /* stato completo, per chi riduce le animazioni */
      righe.forEach(function (r, k) { r.textContent = testi[k] || ''; });
      muovi(carrello, 'translate(' + X0 + 'px, 0)', 0);
      muovi(foglio, 'translate(0, ' + (-INTERLINEA * AVANZA) + 'px)', 0);
      timbro.classList.add('giu');
    };
    var giro = function (n) {
      var testi = testiFoglio(n);
      righe.forEach(function (r) { r.textContent = ''; });
      timbro.classList.remove('giu');
      muovi(carrello, 'translate(' + X0 + 'px, 0)', 0);
      return testi.reduce(function (catena, riga, k) {
        return catena.then(function () {
          return riga.split('').reduce(function (c, car, i) {
            return c.then(quandoVisibile).then(function () {
              premi(car);
              righe[k].textContent = riga.slice(0, i + 1);
              muovi(carrello, 'translate(' + (X0 - (i + 1) * PASSO) + 'px, 0)', 60);
              return attendi(car === ' ' ? 120 : 55 + Math.random() * 75);
            });
          }, Promise.resolve()).then(function () {
            return attendi(240);
          }).then(function () {
            if (riga.length > 16) { ding.classList.remove('suona'); void ding.getBBox(); ding.classList.add('suona'); }
            muovi(carrello, 'translate(' + X0 + 'px, 0)', 420);
            var avanza = k === testi.length - 1 ? AVANZA : k + 1;
            muovi(foglio, 'translate(0, ' + (-INTERLINEA * avanza) + 'px)', k === testi.length - 1 ? 700 : 260);
            return attendi(k === testi.length - 1 ? 800 : 520);
          });
        });
      }, Promise.resolve()).then(function () {
        timbro.classList.add('giu');
        return attendi(3400);
      }).then(quandoVisibile).then(function () {
        /* il foglio esce dal rullo e ne entra uno nuovo */
        foglio.style.opacity = '0';
        muovi(foglio, 'translate(0, ' + (-INTERLINEA * AVANZA - 70) + 'px)', 900);
        return attendi(950);
      }).then(function () {
        righe.forEach(function (r) { r.textContent = ''; });
        timbro.classList.remove('giu');
        muovi(foglio, 'translate(0, 30px)', 0);
        void foglio.getBBox();
        foglio.style.opacity = '1';
        muovi(foglio, 'translate(0, 0)', 600);
        return attendi(900);
      });
    };
    var avvia = function () {
      if (partita) return;
      partita = true;
      macchina.classList.add('acceso');
      if (fermo) { finale(testiFoglio(0)); return; }
      var n = 0;
      (function ciclo() { giro(n++).then(ciclo); })();
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (voci) {
        visibile = voci[0].isIntersecting;
        if (visibile) avvia();
      }, { threshold: 0.3 }).observe(macchina);
    } else { visibile = true; avvia(); }
  }

  /* ---------- mappa ----------
     L'iframe di Google usa cookie di terze parti: parte subito se i cookie
     sono già stati accettati, altrimenti al tocco (o appena si accetta). */
  function caricaMappa() {
    $$('[data-mappa]').forEach(function (btn) {
      var f = document.createElement('iframe');
      f.src = 'https://www.google.com/maps?q=' + encodeURIComponent('Bagnarino, ' + indirizzoCompleto) + '&z=16&output=embed';
      f.title = 'Mappa: ' + indirizzoCompleto;
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      f.className = 'mappa-iframe';
      btn.parentNode.replaceChild(f, btn);
      var nota = $('.mappa-nota'); if (nota) nota.remove();
    });
  }
  function consensoTutti() { try { return localStorage.getItem('bgn-cookie') === 'tutti'; } catch (e) { return false; } }
  if ($('[data-mappa]')) {
    if (consensoTutti()) caricaMappa();
    $$('[data-mappa]').forEach(function (btn) { btn.addEventListener('click', caricaMappa); });
    document.addEventListener('click', function (e) { if (e.target.closest('[data-cookie="tutti"]')) setTimeout(caricaMappa, 50); });
  }

  /* ---------- copia indirizzo ---------- */
  $$('[data-copia-indirizzo]').forEach(function (b) {
    var testo = $('span', b), orig = testo ? testo.textContent : '';
    b.addEventListener('click', function () {
      var fatto = function () { b.classList.add('copiato'); if (testo) testo.textContent = BGN_T('home.dove.copiato', 'Copiato'); setTimeout(function () { b.classList.remove('copiato'); if (testo) testo.textContent = orig; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(indirizzoCompleto).then(fatto, fatto); else fatto();
    });
  });

  /* ---------- FAQ: una risposta aperta alla volta ---------- */
  var faq = [];
  function legaFaq() {
    faq = $$('.faq details');
    faq.forEach(function (d) {
      if (d.__legata) return;
      d.__legata = true;
      d.addEventListener('toggle', function () {
        if (d.open) faq.forEach(function (x) { if (x !== d) x.open = false; });
      });
    });
  }
  legaFaq();

  /* ---------- testata: ombra quando si scorre ---------- */
  var testata = $('.testata');
  if (testata) {
    var su = function () { testata.classList.toggle('scorsa', window.scrollY > 8); };
    window.addEventListener('scroll', su, { passive: true }); su();
  }

  /* ---------- barra delle schede: evidenzia dove si trova l'utente ---------- */
  var schede = $$('.tab-app [data-tab]');
  if (schede.length) {
    var segna = function (nome) {
      schede.forEach(function (t) {
        if (t.getAttribute('data-tab') === nome) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
      });
    };
    var percorso = location.pathname.replace(/\/$/, '') || '/';
    if (percorso === '/' || percorso === '/index') {
      segna(location.hash === '#prezzi' ? 'prezzi' : 'home');
      var sezPrezzi = $('#prezzi');
      if (sezPrezzi && 'IntersectionObserver' in window) {
        new IntersectionObserver(function (voci) { segna(voci[0].isIntersecting ? 'prezzi' : 'home'); },
          { rootMargin: '-45% 0px -45% 0px' }).observe(sezPrezzi);
      }
    } else if (percorso === '/prenotazione') segna('prenotazione');
  }

  /* ---------- menu (hamburger in alto, "Contatti" in basso) ---------- */
  var menu = $('#menu');
  if (menu && typeof menu.showModal === 'function') {
    var pulsanti = $$('[data-menu-apri]');
    var chiudi = function () { if (menu.open) menu.close(); };
    menu.addEventListener('close', function () {
      document.body.classList.remove('menu-aperto');
      pulsanti.forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    });
    pulsanti.forEach(function (b) {
      b.addEventListener('click', function () {
        menu.showModal();
        document.body.classList.add('menu-aperto');
        b.setAttribute('aria-expanded', 'true');
        var soloContatti = b.getAttribute('data-menu-apri') === 'contatti';
        menu.classList.toggle('solo-contatti', soloContatti);
        menu.scrollTop = 0;
        if (soloContatti) traccia('apri_contatti', { posizione: 'tab' });
      });
    });
    $$('[data-menu-chiudi]', menu).forEach(function (b) { b.addEventListener('click', chiudi); });
    /* tocco fuori dal pannello = chiudi */
    menu.addEventListener('click', function (e) { if (e.target === menu) chiudi(); });
    /* le voci del menu portano altrove o a una sezione: chiudi subito */
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setTimeout(chiudi, 0); }); });
  } else if (menu) {
    /* browser molto vecchi: il menu resta una lista in fondo alla pagina */
    menu.setAttribute('open', '');
    menu.style.position = 'static';
  }

  /* ---------- SEO: indirizzi assoluti e dati strutturati ---------- */
  var base = sitoUrl();
  var can = $('link[rel="canonical"]');
  if (can) can.href = base + (can.getAttribute('href') || '/').replace(base, '');
  $$('meta[property="og:url"], meta[property="og:image"], meta[name="twitter:image"]').forEach(function (m) {
    var v = m.getAttribute('content') || '';
    if (v.charAt(0) === '/') m.setAttribute('content', base + v);
  });

  function jsonLd(oggetto) {
    var s = document.createElement('script');
    s.type = 'application/ld+json';
    s.textContent = JSON.stringify(oggetto);
    document.head.appendChild(s);
    return s;
  }
  if (document.body.hasAttribute('data-schema-attivita')) {
    var social = C.social ? [C.social.instagram, C.social.facebook].filter(function (u) { return /^https:\/\//.test(u || ''); }) : [];
    jsonLd({
      '@context': 'https://schema.org',
      '@type': ['LocalBusiness', 'CoworkingSpace'],
      '@id': base + '/#coworking',
      name: C.azienda.marchio,
      legalName: C.azienda.ragioneSociale,
      description: 'Coworking nel centro di Alessandria, ' + C.apertura.testo.toLowerCase() + ': postazioni a giornata, carnet e mensili con wi-fi in fibra incluso. Da ' + euro(C.listino[0].prezzo) + ' al giorno.',
      areaServed: { '@type': 'City', name: C.azienda.citta },
      url: base + '/',
      logo: base + '/img/logo-quadrato.png',
      image: base + '/img/og-bagnarino-coworking.jpg',
      telephone: C.contatti.cellulare,
      email: C.azienda.email,
      sameAs: social.length ? social : undefined,
      vatID: 'IT' + C.azienda.piva,
      foundingDate: String(C.azienda.dal),
      priceRange: euro(C.listino[0].prezzo) + ' - ' + euro(Math.max.apply(null, C.listino.map(function (p) { return p.prezzo; }))),
      address: {
        '@type': 'PostalAddress', streetAddress: C.azienda.indirizzo, postalCode: C.azienda.cap,
        addressLocality: C.azienda.citta, addressRegion: C.azienda.provincia, addressCountry: 'IT'
      },
      geo: { '@type': 'GeoCoordinates', latitude: C.azienda.geo.lat, longitude: C.azienda.geo.lng },
      makesOffer: C.listino.map(function (p) {
        return {
          '@type': 'Offer', name: p.nome, price: p.prezzo, priceCurrency: 'EUR',
          url: base + '/prenota?pacchetto=' + p.id,
          itemOffered: { '@type': 'Service', name: 'Postazione coworking: ' + p.nome }
        };
      })
    });
  }
  /* le domande per Google sono quelle che si vedono nella pagina */
  var schemaFaq = null;
  function datiFaq() {
    return {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map(function (d) {
        return {
          '@type': 'Question',
          name: $('summary', d).textContent.trim(),
          acceptedAnswer: { '@type': 'Answer', text: $('.faq-risposta', d).textContent.trim().replace(/\s+/g, ' ') }
        };
      })
    };
  }
  if (faq.length) schemaFaq = jsonLd(datiFaq());

  /* ---------- anteprima dall'app: i contenuti si possono riapplicare ----------
     BGN.contenuti({ testi, foto, elenchi, comune }) rimette la pagina com'era
     e applica i nuovi valori (oggetto vuoto = pagina di partenza). L'app può
     anche mandarli alla pagina aperta in un riquadro, con
     postMessage({ tipo: 'bgn-contenuti', contenuti: {…} }) dallo stesso sito. */
  window.BGN.contenuti = function (nuovi) {
    CONT = window.BGN_CONTENUTI = nuovi || {};
    applicaContenuti();
    riempi();
    disegnaCard();
    if (listino) disegnaListino();
    testiDiPrima();
    legaFaq();
    if (schemaFaq) schemaFaq.textContent = JSON.stringify(datiFaq());
    else if (faq.length) schemaFaq = jsonLd(datiFaq());
  };
  /* aperta dall'app con ?anteprima=…: si vedono le modifiche non ancora pubblicate (solo con il permesso firmato dall'app) */
  var permesso = /[?&]anteprima=([^&#]+)/.exec(location.search);
  if (permesso && window.fetch) {
    fetch('/api/impostazioni?formato=contenuti&sito=coworking&anteprima=' + permesso[1]).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.testi) window.BGN.contenuti({ testi: d.testi, foto: d.foto, elenchi: d.elenchi, comune: d.comune, prezzi: d.prezzi, offerte: (window.BGN_CONTENUTI || {}).offerte });
    }).catch(function () { /* resta la pagina pubblicata */ });
  }
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data || e.data.tipo !== 'bgn-contenuti') return;
    window.BGN.contenuti(e.data.contenuti);
  });
})();
