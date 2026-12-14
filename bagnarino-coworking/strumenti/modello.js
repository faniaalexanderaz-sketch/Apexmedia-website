#!/usr/bin/env node
/* =============================================================
   BAGNARINO COWORKING — modello dei contenuti per l'app di gestione

   Legge le pagine pubbliche e scrive api/_modello-coworking.json:
   l'elenco di tutto quello che la titolare può cambiare dall'app
   (testi, foto, elenchi), con il testo di partenza di ogni campo.

   Da dove prende i campi:
   - data-t="pagina.sezione.nome" nelle pagine (testi) e data-foto (foto);
   - data-elenco / data-voce / data-e (domande, passi, servizi);
   - BGN_T('chiave', 'testo') negli script (testi scritti da JavaScript);
   - TESTI_CONFIG in main.js (testi che stanno in config.js).
   Etichette e aiuti, in italiano semplice, sono nella tabella ETICHETTE
   in fondo a questo file: un campo nuovo va aggiunto lì.

   Si ferma con un messaggio chiaro se trova una chiave doppia, un campo
   senza etichetta, un'etichetta senza campo o un pezzo di pagina che
   l'app non saprebbe riscrivere.

   Uso:  node strumenti/modello.js            scrive il file
         node strumenti/modello.js --mancanti elenca i campi senza etichetta
   ============================================================= */
'use strict';
const fs = require('fs');
const path = require('path');
const RADICE = path.join(__dirname, '..');
const USCITA = path.join(RADICE, 'api', '_modello-coworking.json');

const PAGINE = [
  { id: 'home', file: 'index.html', nome: 'Pagina principale', percorso: '/' },
  { id: 'prenota', file: 'prenota.html', nome: 'Pagina per prenotare', percorso: '/prenota' },
  { id: 'prenotazione', file: 'prenotazione.html', nome: 'La mia prenotazione', percorso: '/prenotazione' },
  { id: 'card', file: 'card.html', nome: 'Bagnarino Card', percorso: '/card' },
  { id: 'errore', file: '404.html', nome: 'Pagina non trovata', percorso: '/404' },
  { id: 'tutte', file: null, nome: 'In tutte le pagine', percorso: '/' }
];
const SCRIPT = ['main.js', 'prenota.js', 'gestisci.js', 'tessera.js'];

function errore(messaggio) { const e = new Error(messaggio); e.modello = true; throw e; }
function leggi(file) { return fs.readFileSync(path.join(RADICE, file), 'utf8'); }

/* ---------- un piccolo lettore di HTML: basta per le nostre pagine ---------- */
const VUOTI = ['meta', 'link', 'img', 'br', 'input', 'source', 'hr', 'base', 'area', 'col', 'embed', 'track', 'wbr'];
function entita(t) {
  return t.replace(/&(amp|lt|gt|quot|nbsp|#39|#\d+|#x[0-9a-f]+);/gi, (tutto, n) => {
    n = n.toLowerCase();
    if (n === 'amp') return '&';
    if (n === 'lt') return '<';
    if (n === 'gt') return '>';
    if (n === 'quot') return '"';
    if (n === 'nbsp') return '\u00a0';
    if (n === '#39') return '\'';
    return String.fromCodePoint(n.charAt(1) === 'x' ? parseInt(n.slice(2), 16) : parseInt(n.slice(1), 10));
  });
}
function albero(html) {
  const radice = { tag: '#radice', attr: {}, figli: [], padre: null };
  const re = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/([a-zA-Z][\w:-]*)\s*>|<([a-zA-Z][\w:-]*)((?:\s+[^\s"'<>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'<>]+))?)*)\s*(\/?)>/gi;
  let qui = radice, da = 0, m;
  const testo = fino => { if (fino > da) qui.figli.push({ testo: entita(html.slice(da, fino)), padre: qui }); };
  while ((m = re.exec(html))) {
    testo(m.index); da = re.lastIndex;
    if (m[1]) {                                   /* chiusura: risale fino al tag giusto, se c'è */
      const nome = m[1].toLowerCase();
      let n = qui;
      while (n && n.tag !== nome) n = n.padre;
      if (n && n.padre) qui = n.padre;
    } else if (m[2]) {
      const nodo = { tag: m[2].toLowerCase(), attr: {}, figli: [], padre: qui };
      (m[3] || '').replace(/([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+)))?/g, (tutto, k, a, b, c) => {
        nodo.attr[k.toLowerCase()] = entita(a != null ? a : b != null ? b : c != null ? c : '');
      });
      qui.figli.push(nodo);
      if (nodo.tag === 'script' || nodo.tag === 'style') {   /* il contenuto non è HTML */
        const fine = html.toLowerCase().indexOf('</' + nodo.tag, da);
        da = re.lastIndex = html.indexOf('>', fine) + 1;
      } else if (!m[4] && VUOTI.indexOf(nodo.tag) === -1) qui = nodo;
    }
  }
  testo(html.length);
  return radice;
}
function ha(n, a) { return !!n.tag && Object.prototype.hasOwnProperty.call(n.attr, a); }
function visita(n, fn) { fn(n); (n.figli || []).forEach(f => visita(f, fn)); }
function antenato(n, fn) { for (let p = n.padre; p; p = p.padre) if (fn(p)) return p; return null; }

/* ---------- le due tabelle di main.js: una sola fonte per sito e modello ---------- */
function tabella(nome) {
  const js = leggi('main.js');
  const m = new RegExp('/\\* modello:' + nome + '-inizio \\*/\\s*var \\w+ = ([\\s\\S]*?);\\s*/\\* modello:' + nome + '-fine \\*/').exec(js);
  if (!m) errore('In main.js non trovo la tabella tra "modello:' + nome + '-inizio" e "modello:' + nome + '-fine".');
  return new Function('return ' + m[1])();
}

/* ---------- dalla pagina al testo che scrive la titolare ----------
   Deve restare lo specchio di parti() e componi() in main.js:
   {segnaposto}, *corsivo*, **neretto**, [collegamento], a capo. */
function tipoSegnaposto(n) {
  if (!n.tag) return '';
  if (ha(n, 'data-cfg')) return 'cfg|' + n.attr['data-cfg'];
  if (ha(n, 'data-prezzo')) return 'prezzo|' + n.attr['data-prezzo'];
  if (ha(n, 'data-anno')) return 'anno|';
  if (ha(n, 'data-tel-testo')) return 'tel|' + (n.attr['data-tel'] || '');
  if (ha(n, 'data-mail')) return 'mail|';
  return '';
}
function pezzoFisso(n) {
  if (!n.tag || tipoSegnaposto(n)) return false;
  return n.tag === 'svg' || n.tag === 'img' || n.tag === 'input' || n.attr['aria-hidden'] === 'true' ||
    ha(n, 'data-fisso') || ha(n, 'data-t') || (n.tag !== 'br' && !n.figli.length);
}
function soloSpazi(n) { return !n.tag && !n.testo.trim(); }
function mezzo(el) {
  const figli = el.figli;
  let a = 0, b = figli.length, i;
  for (i = 0; i < figli.length; i++) { if (pezzoFisso(figli[i])) a = i + 1; else if (!soloSpazi(figli[i])) break; }
  for (i = figli.length - 1; i >= a; i--) { if (pezzoFisso(figli[i])) b = i; else if (!soloSpazi(figli[i])) break; }
  return figli.slice(a, b);
}
function inTesto(el, dove, nomi) {
  const scrivi = n => {
    if (!n.tag) {
      if (/[*{}\[\]]/.test(n.testo)) errore(dove + ': il testo contiene * { } [ o ], che nei testi modificabili hanno un significato. Toglili dalla pagina.');
      return n.testo.replace(/\s+/g, ' ');
    }
    const tipo = tipoSegnaposto(n);
    if (tipo) {
      if (!nomi[tipo]) errore(dove + ': <' + n.tag + '> con ' + tipo.replace('|', ' "') + '" non ha un segnaposto in SEGNAPOSTO (main.js).');
      return '{' + nomi[tipo] + '}';
    }
    const dentro = () => n.figli.map(scrivi).join('');
    const nudo = Object.keys(n.attr).length === 0;
    if (n.tag === 'br') return '\n';
    if (n.tag === 'em' && nudo) return '*' + dentro().trim() + '*';
    if (n.tag === 'strong' && nudo) return '**' + dentro().trim() + '**';
    if (n.tag === 'a') return '[' + dentro().trim() + ']';
    if (n.tag === 'span' && ha(n, 'data-testo')) return dentro();   /* i testi di prima: contenitore trasparente */
    return errore(dove + ': dentro il testo c\'è <' + n.tag + (n.attr.class ? ' class="' + n.attr.class + '"' : '') +
      '>, che l\'app non saprebbe riscrivere. Dagli un suo data-t, segnalo con data-fisso o sposta data-t più in dentro.');
  };
  return mezzo(el).map(scrivi).join('').replace(/[ \t]*\n[ \t]*/g, '\n').replace(/ {2,}/g, ' ').trim();
}

/* ---------- lettura delle pagine ---------- */
function leggiPagina(pagina, nomi, raccolta) {
  const radice = albero(leggi(pagina.file));
  visita(radice, n => {
    if (!n.tag) return;
    const dove = pagina.file + ', ' + (n.attr['data-t'] || n.attr['data-foto'] || n.attr['data-elenco'] || '');
    const sezione = () => { const s = n.attr['data-sez'] != null ? n : antenato(n, p => ha(p, 'data-sez')); return s ? { id: s.attr['data-sez'], ancora: s.attr.id || '' } : null; };
    if (ha(n, 'data-sez') && n.attr.id) raccolta.ancore[pagina.id + '.' + n.attr['data-sez']] = raccolta.ancore[pagina.id + '.' + n.attr['data-sez']] || n.attr.id;
    if (ha(n, 'data-t')) {
      const attr = n.attr['data-t-attr'], semplice = !!attr || n.tag === 'title';
      const base = attr ? (n.attr[attr] || '') : n.tag === 'title' ? n.figli.map(f => f.testo || '').join('').replace(/\s+/g, ' ').trim() : inTesto(n, dove, nomi);
      if (antenato(n, p => ha(p, 'data-t') && mezzo(p).indexOf(n) !== -1)) errore(dove + ': un data-t non può stare in mezzo al testo di un altro data-t.');
      if (antenato(n, p => ha(p, 'data-voce'))) errore(dove + ': dentro una voce di elenco si usa data-e, non data-t.');
      raccolta.campi.push({ chiave: n.attr['data-t'], base, semplice, pagina: pagina.id, sez: sezione(), dove,
        copia: ha(n, 'data-t-copia') || !!antenato(n, p => ha(p, 'data-t-copia')) });
    }
    if (ha(n, 'data-foto')) {
      let img = n.tag === 'img' ? n : null;
      if (!img) visita(n, x => { if (!img && x.tag === 'img') img = x; });
      if (!img) errore(dove + ': data-foto senza <img>.');
      raccolta.campi.push({ chiave: n.attr['data-foto'], foto: true, base: { url: img.attr.src || '', alt: img.attr.alt || '' },
        larga: +img.attr.width || 0, alta: +img.attr.height || 0, pagina: pagina.id, sez: sezione(), dove });
    }
    if (ha(n, 'data-elenco')) {
      const voci = [];
      n.figli.forEach(v => {
        if (!v.tag) { if (v.testo.trim()) errore(dove + ': dentro un elenco ci sono solo voci (data-voce).'); return; }
        if (!ha(v, 'data-voce') || !v.attr['data-voce']) errore(dove + ': una voce dell\'elenco non ha data-voce.');
        const voce = { id: v.attr['data-voce'], visibile: !ha(v, 'hidden') };
        visita(v, x => { if (x.tag && ha(x, 'data-e')) voce[x.attr['data-e']] = inTesto(x, dove + ' › ' + voce.id, nomi); });
        if (voci.some(x => x.id === voce.id)) errore(dove + ': la voce "' + voce.id + '" compare due volte.');
        voci.push(voce);
      });
      if (raccolta.elenchi[n.attr['data-elenco']]) errore(dove + ': l\'elenco compare in più punti.');
      raccolta.elenchi[n.attr['data-elenco']] = voci;
    }
  });
}

/* BGN_T('chiave', 'testo di partenza'…) negli script */
function leggiScript(file, raccolta) {
  const js = leggi(file), re = /BGN_T\(\s*'([^']+)'\s*,\s*'((?:[^'\\]|\\.)*)'/g;
  let m;
  while ((m = re.exec(js))) {
    raccolta.campi.push({ chiave: m[1], base: m[2].replace(/\\(.)/g, '$1'), semplice: true, script: true, pagina: m[1].split('.')[0], dove: file + ', ' + m[1] });
  }
}

function daConfig(config, percorso) {
  return percorso.split('.').reduce((o, k) => o == null ? o : k.charAt(0) === '#' ? o.find(x => x && x.id === k.slice(1)) : o[k], config);
}

function massimo(base) { return Math.max(20, Math.round(String(base).length * 1.3 / 10) * 10); }
function formato(l, a) {
  if (!l || !a) return '';
  const r = l / a, noti = [['1:1', 1], ['4:3', 4 / 3], ['3:2', 1.5], ['16:9', 16 / 9], ['3:4', 0.75], ['4:5', 0.8]];
  return noti.slice().sort((x, y) => Math.abs(x[1] - r) - Math.abs(y[1] - r))[0][0];
}

/* ---------- il modello ---------- */
function genera(opzioni) {
  const segnaposto = tabella('segnaposto'), testiConfig = tabella('config');
  delete require.cache[require.resolve('../config.js')];
  const config = require('../config.js');
  const nomi = {};
  Object.keys(segnaposto).forEach(n => { nomi[segnaposto[n][0] + '|' + segnaposto[n][1]] = nomi[segnaposto[n][0] + '|' + segnaposto[n][1]] || n; });

  const raccolta = { campi: [], elenchi: {}, ancore: {} };
  PAGINE.filter(p => p.file).forEach(p => leggiPagina(p, nomi, raccolta));
  SCRIPT.forEach(f => leggiScript(f, raccolta));
  testiConfig.forEach(r => {
    const base = daConfig(config, r[1]);
    if (typeof base !== 'string') errore('TESTI_CONFIG (main.js): in config.js non trovo "' + r[1] + '".');
    raccolta.campi.push({ chiave: r[0], base, semplice: true, script: true, config: r[1], pagina: r[0].split('.')[0], dove: 'config.js, ' + r[1] });
  });

  /* chiavi: una sola volta, salvo le copie volute */
  const campi = {}, ordine = [], sezioni = {}, ordineSezioni = [];
  raccolta.campi.forEach(c => {
    const pezzi = c.chiave.split('.');
    if (pezzi.length !== 3 || !/^[a-z0-9_.]+$/.test(c.chiave)) errore(c.dove + ': la chiave deve avere la forma pagina.sezione.nome (minuscole, cifre, _).');
    if (!PAGINE.some(p => p.id === pezzi[0])) errore(c.dove + ': "' + pezzi[0] + '" non è una pagina del modello.');
    if (!c.script && pezzi[0] !== 'tutte' && pezzi[0] !== c.pagina) errore(c.dove + ': la chiave comincia con "' + pezzi[0] + '" ma sta nella pagina "' + c.pagina + '".');
    const idSez = pezzi[0] + '.' + pezzi[1];
    if (!c.script && !c.copia && pezzi[0] !== 'tutte' && pezzi[1] !== 'google' && (!c.sez || c.sez.id !== pezzi[1])) {
      errore(c.dove + ': la chiave dice sezione "' + pezzi[1] + '" ma il campo sta in ' + (c.sez ? 'data-sez="' + c.sez.id + '"' : 'nessuna sezione (manca data-sez)') + '.');
    }
    const gia = campi[c.chiave];
    if (gia) {
      const voluta = c.copia || gia.copia || c.script || gia.script || pezzi[0] === 'tutte';
      if (!voluta) errore('Chiave doppia: "' + c.chiave + '" compare in ' + gia.dove + ' e in ' + c.dove + '. Se è la stessa scritta ripetuta, metti data-t-copia sulla seconda.');
      if (JSON.stringify(gia.base) !== JSON.stringify(c.base)) errore('Chiave doppia con testi diversi: "' + c.chiave + '" vale "' + gia.base + '" in ' + gia.dove + ' e "' + c.base + '" in ' + c.dove + '.');
      if (gia.semplice && !c.semplice && !c.script) gia.semplice = false;
      if (c.config) (gia.configAltri = gia.configAltri || []).push(c.config);
      return;
    }
    campi[c.chiave] = c; ordine.push(c.chiave);
    if (!sezioni[idSez]) { sezioni[idSez] = []; ordineSezioni.push(idSez); }
    sezioni[idSez].push(c.chiave);
  });

  /* etichette: una per ogni campo, nessuna di troppo */
  const senza = ordine.filter(k => !E.CAMPI[k]);
  if (opzioni && opzioni.mancanti) return { mancanti: senza.map(k => ({ chiave: k, base: campi[k].base })) };
  if (senza.length) errore('Campi senza etichetta in strumenti/modello.js (tabella ETICHETTE) (' + senza.length + '):\n  ' + senza.join('\n  '));
  const inPiu = Object.keys(E.CAMPI).filter(k => !campi[k]);
  if (inPiu.length) errore('Etichette senza campo in strumenti/modello.js (tabella ETICHETTE):\n  ' + inPiu.join('\n  '));
  const senzaSez = ordineSezioni.filter(s => !E.SEZIONI[s]);
  if (senzaSez.length) errore('Sezioni senza nome in strumenti/modello.js (tabella ETICHETTE):\n  ' + senzaSez.join('\n  '));
  const vietate = /\b(hero|cta|seo|slug|footer|header|placeholder|link|tag|banner|popup|layout|form|input|url|html|widget|bottone)\b/i;
  const controlla = (dove, frasi) => frasi.forEach(f => {
    if (!f || !String(f).trim()) errore(dove + ': etichetta o aiuto vuoti.');
    if (vietate.test(f)) errore(dove + ': "' + f + '" contiene una parola tecnica. Usa parole semplici.');
  });

  const fatto = k => {
    const c = campi[k], e = E.CAMPI[k];
    controlla(k, [e[0], e[1]]);
    if (c.foto) return { chiave: k, tipo: 'foto', etichetta: e[0], aiuto: e[1], formato: e[2] || formato(c.larga, c.alta), base: c.base };
    const lungo = /\n/.test(c.base) || c.base.length > 90;
    const campo = { chiave: k, tipo: lungo ? 'testo-lungo' : 'testo', etichetta: e[0], aiuto: e[1], max: e[2] || massimo(c.base), base: c.base };
    if (c.semplice) campo.semplice = true;
    if (c.config) campo.config = [c.config].concat(c.configAltri || []);
    return campo;
  };

  const modello = { sito: 'coworking', pagine: [], elenchi: [], prezzi: [], segnaposto: [] };
  PAGINE.forEach(p => {
    const sue = ordineSezioni.filter(s => s.split('.')[0] === p.id);
    /* le sezioni nell'ordine della pagina; per "tutte" nell'ordine della tabella */
    if (p.id === 'tutte') sue.sort((a, b) => Object.keys(E.SEZIONI).indexOf(a) - Object.keys(E.SEZIONI).indexOf(b));
    modello.pagine.push({ id: p.id, nome: p.nome, percorso: p.percorso, sezioni: sue.map(s => {
      controlla(s, E.SEZIONI[s]);
      return { id: s.split('.')[1], nome: E.SEZIONI[s][0], spiegazione: E.SEZIONI[s][1], ancora: raccolta.ancore[s] || '', campi: sezioni[s].map(fatto) };
    }) });
  });

  Object.keys(raccolta.elenchi).forEach(id => {
    const e = E.ELENCHI[id], voci = raccolta.elenchi[id];
    if (!e) errore('L\'elenco "' + id + '" non ha una descrizione in strumenti/modello.js (tabella ETICHETTE).');
    controlla('elenco ' + id, [e.nome, e.spiegazione]);
    const chiavi = e.campi.map(c => c.chiave);
    voci.forEach(v => {
      chiavi.forEach(c => { if (typeof v[c] !== 'string') errore('Elenco "' + id + '", voce "' + v.id + '": manca data-e="' + c + '".'); });
      Object.keys(v).forEach(c => { if (c !== 'id' && c !== 'visibile' && chiavi.indexOf(c) === -1) errore('Elenco "' + id + '", voce "' + v.id + '": data-e="' + c + '" non è tra i campi dell\'elenco.'); });
    });
    modello.elenchi.push({ id, nome: e.nome, spiegazione: e.spiegazione, voce: e.voce, max: e.max, pagina: e.pagina, ancora: e.ancora,
      campi: e.campi.map(c => { controlla('elenco ' + id, [c.etichetta]); return Object.assign({}, c, { max: c.max || Math.max.apply(null, voci.map(v => massimo(v[c.chiave]))) }); }),
      base: voci });
  });
  Object.keys(E.ELENCHI).forEach(id => { if (!raccolta.elenchi[id]) errore('L\'elenco "' + id + '" è descritto nella tabella ETICHETTE ma non c\'è nelle pagine.'); });

  Object.keys(segnaposto).forEach(n => {
    const e = E.SEGNAPOSTO[n];
    if (!e) errore('Il segnaposto {' + n + '} non ha una spiegazione in strumenti/modello.js (tabella ETICHETTE).');
    modello.segnaposto.push({ nome: n, scrivi: '{' + n + '}', spiegazione: e[0], esempio: e[1] });
  });
  return modello;
}

/* =============================================================
   ETICHETTE: come l'app chiama ogni campo, in italiano semplice.
   chiave: ['Etichetta', 'Aiuto', massimo di lettere (facoltativo; per le foto: formato)]
   Niente parole tecniche: si dice "Titolo grande in alto", "Scritta sul
   pulsante", "Frase sotto il titolo", "In fondo alla pagina".
   ============================================================= */
const QUADRE = ' Le parole tra parentesi quadre sono quelle che si toccano per andare avanti: lascia le parentesi.';
const E = {
  SEZIONI: {
    'home.google': ['Come appare su Google', 'Il titolo e la descrizione che si leggono nei risultati di Google'],
    'home.avvisi': ['Avviso di negozio chiuso', 'La fascia scura che compare in cima quando segni il negozio come chiuso'],
    'home.apertura': ['Apertura', 'La prima cosa che si vede aprendo il sito: la foto grande con il titolo'],
    'home.nastro': ['Scritte che scorrono', 'La striscia sotto la foto con le cose essenziali che scorrono'],
    'home.posti': ['Prenota', 'La parte blu con la macchina per scrivere'],
    'home.negozio': ['Il negozio', 'La foto dell\'ingresso e il cartello "Aperto"'],
    'home.olivetti': ['Olivetti', 'La fascia che ricorda vendita e assistenza in negozio'],
    'home.prezzi': ['Prezzi', 'Le quattro formule con quello che comprendono. I prezzi si cambiano nella parte "Prezzi" dell\'app'],
    'home.come': ['Come funziona', 'La spiegazione che si lavora solo su prenotazione'],
    'home.spazio': ['Lo spazio', 'Le foto della sala e i servizi compresi'],
    'home.card': ['Bagnarino Card', 'La tessera con i timbri e i premi'],
    'home.perchi': ['Per chi è', 'Le quattro schede: professionisti, lavoro da remoto, studenti, piccoli gruppi'],
    'home.dove': ['Dove siamo', 'Indirizzo, pulsanti per arrivare e mappa'],
    'home.faq': ['Domande frequenti', 'Il titolo sopra le domande. Le domande stanno in "Elenchi"'],
    'home.finale': ['Invito finale', 'L\'ultima parte prima del fondo pagina'],
    'prenota.google': ['Come appare su Google', 'Il titolo e la descrizione che si leggono nei risultati di Google'],
    'prenota.inizio': ['In alto', 'Il titolo della pagina e le quattro rassicurazioni'],
    'prenota.prova': ['Versione di prova', 'Si vede solo se le richieste online sono spente e si passa da WhatsApp'],
    'prenota.passo1': ['Passo 1: la formula', 'Dove il cliente sceglie giornata, carnet o mese'],
    'prenota.passo2': ['Passo 2: giorno e fascia', 'Il calendario con i posti liberi'],
    'prenota.passo3': ['Passo 3: i dati', 'Nome, email, telefono e consensi'],
    'prenota.invio': ['Invio della richiesta', 'Il pulsante finale e i messaggi se qualcosa non va'],
    'prenota.riepilogo': ['Riepilogo', 'Il riquadro che ripete che cosa si sta chiedendo'],
    'prenota.ricevuta': ['Richiesta ricevuta', 'Quello che il cliente legge dopo aver inviato la richiesta'],
    'prenota.barra': ['Barra in basso sul telefono', 'La barra con il prezzo e il pulsante per andare avanti'],
    'prenotazione.google': ['Come appare su Google', 'Il titolo della pagina nella scheda del telefono o del computer'],
    'prenotazione.cerca': ['Cerca la prenotazione', 'Dove il cliente scrive codice ed email'],
    'prenotazione.scheda': ['La prenotazione trovata', 'Lo stato della prenotazione e i pulsanti per annullarla'],
    'card.google': ['Come appare su Google', 'Il titolo della pagina nella scheda del telefono o del computer'],
    'card.cerca': ['Cerca la card', 'Dove il cliente scrive email e codice'],
    'card.scheda': ['La card trovata', 'La tessera con i timbri del cliente'],
    'errore.google': ['Come appare su Google', 'Il titolo della pagina nella scheda del telefono o del computer'],
    'errore.pagina': ['Pagina non trovata', 'Quello che si legge quando un indirizzo è sbagliato'],
    'tutte.menu': ['Menu', 'Le voci del menu in alto e del menu che si apre sul telefono'],
    'tutte.barra': ['Barra in basso sul telefono', 'Le cinque scritte sotto le icone'],
    'tutte.pulsanti': ['Pulsanti', 'Le scritte dei pulsanti che si ripetono in tutto il sito'],
    'tutte.marchio': ['Olivetti', 'La scritta accanto al marchio Olivetti'],
    'tutte.piede': ['In fondo alla pagina', 'La parte scura in fondo a ogni pagina']
  },

  CAMPI: {
    /* ---------- pagina principale ---------- */
    'home.google.titolo': ['Titolo della pagina su Google', 'È la riga blu che si legge nei risultati di Google. Meglio breve, con città e prezzo', 70],
    'home.google.descrizione': ['Descrizione su Google', 'Le due righe grigie sotto il titolo nei risultati di Google', 180],
    'home.avvisi.negozio_chiuso': ['Scritta "negozio chiuso"', 'Compare in cima al sito nei giorni in cui segni il negozio come chiuso'],
    'home.apertura.foto': ['Foto grande in alto', 'La foto dietro il titolo. Sul telefono viene tagliata in verticale: tieni la cosa importante al centro', '16:9'],
    'home.apertura.titolo': ['Titolo grande in alto', 'Questo è il titolo grande che si vede appena si apre il sito. La parte tra asterischi esce in corsivo color ocra', 90],
    'home.apertura.sotto': ['Frase sotto il titolo', 'Due o tre righe che spiegano che cos\'è il coworking'],
    'home.apertura.fatto_dal': ['Scritta sopra l\'anno', 'Sta sopra "1983", nella riga dei quattro dati in basso'],
    'home.apertura.fatto_scrivanie': ['Scritta sopra il numero di scrivanie', 'Sta sopra il numero delle scrivanie'],
    'home.apertura.fatto_apertura': ['Scritta sopra l\'apertura', 'Sta sopra "Su prenotazione, tutti i giorni"'],
    'home.apertura.posti_completo': ['Posti liberi: tutto pieno', 'La scritta con il pallino verde quando non c\'è più posto. Lascia {quando}: lì compare "Oggi" o "Domani"'],
    'home.apertura.posti_uno': ['Posti liberi: un solo posto', 'Quando resta un posto. Lascia {quando} e {numero}'],
    'home.apertura.posti_tanti': ['Posti liberi: più posti', 'Quando ci sono più posti. Lascia {quando} e {numero}'],
    'home.nastro.voce1': ['Prima scritta che scorre', 'Poche parole: la striscia scorre veloce'],
    'home.nastro.voce2': ['Seconda scritta che scorre', 'Poche parole: la striscia scorre veloce'],
    'home.nastro.voce3': ['Terza scritta che scorre', 'Poche parole: la striscia scorre veloce'],
    'home.nastro.voce4': ['Quarta scritta che scorre', 'Poche parole: la striscia scorre veloce'],
    'home.nastro.voce5': ['Quinta scritta che scorre', 'Poche parole: la striscia scorre veloce'],
    'home.posti.occhiello': ['Scritta piccola sopra il titolo', 'La parola accanto al numero 01'],
    'home.posti.titolo': ['Titolo', 'Va su due righe: vai a capo dove vuoi spezzarlo. La parte tra asterischi esce in corsivo'],
    'home.posti.testo': ['Frase sotto il titolo', 'Spiega in due righe come si prenota'],
    'home.posti.nota': ['Riga piccola sotto il pulsante', 'Ricorda la disdetta gratuita.' + QUADRE],
    'home.negozio.foto': ['Foto dell\'ingresso', 'La foto quadrata del negozio visto da fuori', '1:1'],
    'home.negozio.freccia': ['Scritta accanto alla freccia', 'La scritta a mano sulla foto che indica la porta'],
    'home.negozio.occhiello': ['Scritta piccola sopra il titolo', 'La parola accanto al numero 02'],
    'home.negozio.titolo': ['Titolo', 'La parte tra asterischi esce in corsivo', 90],
    'home.negozio.testo': ['Frase sotto il titolo', 'Racconta il negozio in due righe'],
    'home.negozio.cartello_titolo': ['Cartello: scritta grande', 'La prima riga del cartello appeso, quando il negozio è aperto'],
    'home.negozio.cartello_testo': ['Cartello: scritta piccola', 'La seconda riga del cartello appeso'],
    'home.negozio.cartello_chiuso': ['Cartello quando è chiuso: scritta grande', 'Prende il posto della scritta grande nei giorni in cui segni il negozio come chiuso'],
    'home.negozio.cartello_chiuso_testo': ['Cartello quando è chiuso: scritta piccola', 'Si vede solo se non hai scritto un tuo messaggio di chiusura'],
    'home.negozio.telefono': ['Riga del telefono', 'Lascia {telefono}: lì compare il tuo numero, che si cambia in "Telefono e WhatsApp"'],
    'home.negozio.mappa': ['Scritta sul pulsante della mappa', 'Il pulsante che apre Google Maps'],
    'home.negozio.whatsapp': ['Scritta sul pulsante di WhatsApp', 'Il pulsante verde accanto a quello della mappa'],
    'home.olivetti.titolo': ['Titolo', 'Una riga sulla vendita e l\'assistenza'],
    'home.olivetti.testo': ['Frase sotto il titolo', 'Che cosa si trova in negozio'],
    'home.olivetti.voce1': ['Prima voce', 'Una delle quattro voci con l\'icona'],
    'home.olivetti.voce2': ['Seconda voce', 'Una delle quattro voci con l\'icona'],
    'home.olivetti.voce3': ['Terza voce', 'Una delle quattro voci con l\'icona'],
    'home.olivetti.voce4': ['Quarta voce', 'Una delle quattro voci con l\'icona'],
    'home.prezzi.occhiello': ['Scritta piccola sopra il titolo', 'La parola accanto al numero 03'],
    'home.prezzi.titolo': ['Titolo', 'La parte tra asterischi esce in corsivo', 70],
    'home.prezzi.intro': ['Frase sotto il titolo', 'Dice che cosa è compreso in ogni formula'],
    'home.prezzi.garanzia1_titolo': ['Prima rassicurazione: titolo', 'Sotto i prezzi ci sono quattro rassicurazioni con un\'icona'],
    'home.prezzi.garanzia1_testo': ['Prima rassicurazione: frase', 'La riga piccola sotto il titolo'],
    'home.prezzi.garanzia2_titolo': ['Seconda rassicurazione: titolo', 'Sotto i prezzi ci sono quattro rassicurazioni con un\'icona'],
    'home.prezzi.garanzia2_testo': ['Seconda rassicurazione: frase', 'Lascia {ora disdetta}: lì compare l\'ora entro cui si può disdire'],
    'home.prezzi.garanzia3_titolo': ['Terza rassicurazione: titolo', 'Sotto i prezzi ci sono quattro rassicurazioni con un\'icona'],
    'home.prezzi.garanzia3_testo': ['Terza rassicurazione: frase', 'La riga piccola sotto il titolo'],
    'home.prezzi.garanzia4_titolo': ['Quarta rassicurazione: titolo', 'Questa porta alla Bagnarino Card'],
    'home.prezzi.garanzia4_testo': ['Quarta rassicurazione: frase', 'La riga piccola sotto il titolo'],
    'home.prezzi.sala': ['Riga della sala riunioni', 'Oggi è nascosta: si vedrà quando la sala riunioni sarà attiva.' + QUADRE],
    'home.prezzi.giornata_nome': ['Giornata: nome', 'Il nome della formula, come si legge sul sito e nella pagina per prenotare'],
    'home.prezzi.giornata_perchi': ['Giornata: per chi è', 'La riga sotto il nome'],
    'home.prezzi.giornata_include1': ['Giornata: prima cosa compresa', 'Una delle tre righe con la spunta'],
    'home.prezzi.giornata_include2': ['Giornata: seconda cosa compresa', 'Una delle tre righe con la spunta'],
    'home.prezzi.giornata_include3': ['Giornata: terza cosa compresa', 'Una delle tre righe con la spunta'],
    'home.prezzi.carnet_nome': ['Carnet: nome', 'Il nome della formula, come si legge sul sito e nella pagina per prenotare'],
    'home.prezzi.carnet_perchi': ['Carnet: per chi è', 'La riga sotto il nome'],
    'home.prezzi.carnet_include1': ['Carnet: prima cosa compresa', 'Una delle tre righe con la spunta'],
    'home.prezzi.carnet_include2': ['Carnet: seconda cosa compresa', 'Una delle tre righe con la spunta'],
    'home.prezzi.carnet_include3': ['Carnet: terza cosa compresa', 'Una delle tre righe con la spunta'],
    'home.prezzi.mese_nome': ['Mese flessibile: nome', 'Il nome della formula, come si legge sul sito e nella pagina per prenotare'],
    'home.prezzi.mese_etichetta': ['Mese flessibile: bollino', 'La scritta in evidenza sulla formula consigliata'],
    'home.prezzi.mese_perchi': ['Mese flessibile: per chi è', 'La riga sotto il nome'],
    'home.prezzi.mese_include1': ['Mese flessibile: prima cosa compresa', 'Una delle tre righe con la spunta'],
    'home.prezzi.mese_include2': ['Mese flessibile: seconda cosa compresa', 'Una delle tre righe con la spunta'],
    'home.prezzi.mese_include3': ['Mese flessibile: terza cosa compresa', 'Una delle tre righe con la spunta'],
    'home.prezzi.fisso_nome': ['Postazione fissa: nome', 'Il nome della formula, come si legge sul sito e nella pagina per prenotare'],
    'home.prezzi.fisso_perchi': ['Postazione fissa: per chi è', 'La riga sotto il nome'],
    'home.prezzi.fisso_include1': ['Postazione fissa: prima cosa compresa', 'Una delle tre righe con la spunta'],
    'home.prezzi.fisso_include2': ['Postazione fissa: seconda cosa compresa', 'Una delle tre righe con la spunta'],
    'home.prezzi.fisso_include3': ['Postazione fissa: terza cosa compresa', 'Una delle tre righe con la spunta'],
    'home.come.occhiello': ['Scritta piccola sopra il titolo', 'La parola accanto al numero 04'],
    'home.come.titolo': ['Titolo', 'La parte tra asterischi esce in corsivo', 60],
    'home.come.testo': ['Frase sotto il titolo', 'Spiega perché si lavora solo su prenotazione'],
    'home.come.nota': ['Riga accanto al pulsante', 'Un consiglio per chi vuole organizzarsi prima'],
    'home.spazio.occhiello': ['Scritta piccola sopra il titolo', 'La parola accanto al numero 05'],
    'home.spazio.titolo': ['Titolo', 'Lascia {postazioni}: lì compare il numero delle scrivanie. La parte tra asterischi esce in corsivo', 80],
    'home.spazio.servizi_titolo': ['Titolo dei servizi', 'Sta sopra i riquadri colorati dei servizi'],
    'home.spazio.servizi_testo': ['Frase sotto il titolo dei servizi', 'Lascia {prezzo giornata}: lì compare il prezzo della giornata'],
    'home.spazio.senza_titolo': ['Titolo "nessun costo in più"', 'Sta sopra le tre righe con la crocetta'],
    'home.spazio.senza1': ['Prima riga con la crocetta', 'Una cosa che il cliente non deve pagare'],
    'home.spazio.senza2': ['Seconda riga con la crocetta', 'Una cosa che il cliente non deve pagare'],
    'home.spazio.senza3': ['Terza riga con la crocetta', 'Lascia {disdetta}: lì compare la regola della disdetta'],
    'home.spazio.porta': ['Ultima riga', 'Che cosa deve portare il cliente'],
    'home.card.occhiello': ['Scritta piccola sopra il titolo', 'La parola accanto al numero 06'],
    'home.card.nome': ['Nome della card', 'Il nome della tessera, usato come titolo e nella pagina della card', 30],
    'home.card.promessa': ['Frase in corsivo sotto il nome', 'La promessa della card in una riga'],
    'home.card.testo': ['Spiegazione', 'Come funzionano timbri e premi'],
    'home.card.premio1_titolo': ['Primo premio: nome', 'Il premio del terzo timbro'],
    'home.card.premio1_testo': ['Primo premio: frase', 'Una riga che lo spiega'],
    'home.card.premio2_titolo': ['Secondo premio: nome', 'Il premio del quinto timbro'],
    'home.card.premio2_testo': ['Secondo premio: frase', 'Una riga che lo spiega'],
    'home.card.premio3_titolo': ['Terzo premio: nome', 'Il premio del settimo timbro'],
    'home.card.premio3_testo': ['Terzo premio: frase', 'Una riga che lo spiega'],
    'home.card.premio4_titolo': ['Quarto premio: nome', 'Il premio del decimo timbro'],
    'home.card.premio4_testo': ['Quarto premio: frase', 'Una riga che lo spiega'],
    'home.card.mese_domanda': ['Abbonati al mese: domanda', 'La riga piccola del riquadro che si apre'],
    'home.card.mese_titolo': ['Abbonati al mese: titolo', 'La riga grande del riquadro che si apre'],
    'home.card.mese_breve': ['Abbonati al mese: riga nei prezzi', 'Si legge dentro le due formule mensili, nella parte dei prezzi'],
    'home.card.mese1_titolo': ['Abbonati al mese: primo vantaggio', 'Il nome del vantaggio'],
    'home.card.mese1_testo': ['Abbonati al mese: primo vantaggio, frase', 'Una riga che lo spiega'],
    'home.card.mese2_titolo': ['Abbonati al mese: secondo vantaggio', 'Il nome del vantaggio'],
    'home.card.mese2_testo': ['Abbonati al mese: secondo vantaggio, frase', 'Una riga che lo spiega'],
    'home.card.mese3_titolo': ['Abbonati al mese: terzo vantaggio', 'Il nome del vantaggio'],
    'home.card.mese3_testo': ['Abbonati al mese: terzo vantaggio, frase', 'Una riga che lo spiega'],
    'home.card.mese4_titolo': ['Abbonati al mese: quarto vantaggio', 'Il nome del vantaggio'],
    'home.card.mese4_testo': ['Abbonati al mese: quarto vantaggio, frase', 'Una riga che lo spiega'],
    'home.card.mese_link': ['Abbonati al mese: scritta per scegliere il mese', 'Lascia {prezzo mese}: lì compare il prezzo del mese flessibile'],
    'home.card.link_timbri': ['Scritta per chi ha già la card', 'Porta alla pagina dove si vedono i timbri'],
    'home.card.esempio_nome': ['Tessera disegnata: nome', 'Il nome scritto sulla tessera di esempio', 20],
    'home.card.esempio_sotto': ['Tessera disegnata: riga piccola', 'La riga sotto il nome, sulla tessera di esempio', 40],
    'home.card.esempio_regalo': ['Tessera disegnata: scritta del regalo', 'In basso a destra sulla tessera di esempio', 30],
    'home.perchi.occhiello': ['Scritta piccola sopra il titolo', 'La parola accanto al numero 07'],
    'home.perchi.titolo1': ['Titolo: prima riga', 'Il titolo è fatto di tre righe corte, una parola o due ciascuna'],
    'home.perchi.titolo2': ['Titolo: seconda riga', 'Una parola o due'],
    'home.perchi.titolo3': ['Titolo: terza riga', 'Esce in corsivo color ocra'],
    'home.perchi.testo': ['Frase sotto il titolo', 'Due righe per dire a chi serve il coworking'],
    'home.perchi.scheda1_tipo': ['Prima scheda: formula', 'La scritta piccola in alto nella scheda'],
    'home.perchi.scheda1_titolo': ['Prima scheda: titolo', 'Il tipo di persona a cui parla la scheda'],
    'home.perchi.scheda1_testo': ['Prima scheda: frase', 'Perché questa formula fa per lei'],
    'home.perchi.scheda1_unita': ['Prima scheda: scritta accanto al prezzo', 'Per esempio "al mese"'],
    'home.perchi.scheda2_tipo': ['Seconda scheda: formula', 'La scritta piccola in alto nella scheda'],
    'home.perchi.scheda2_titolo': ['Seconda scheda: titolo', 'Il tipo di persona a cui parla la scheda'],
    'home.perchi.scheda2_testo': ['Seconda scheda: frase', 'Perché questa formula fa per lei. Se cambi i prezzi, controlla la cifra scritta qui'],
    'home.perchi.scheda2_unita': ['Seconda scheda: scritta accanto al prezzo', 'Per esempio "al mese"'],
    'home.perchi.scheda3_tipo': ['Terza scheda: formula', 'La scritta piccola in alto nella scheda'],
    'home.perchi.scheda3_titolo': ['Terza scheda: titolo', 'Il tipo di persona a cui parla la scheda'],
    'home.perchi.scheda3_testo': ['Terza scheda: frase', 'Perché questa formula fa per lei. Se cambi i prezzi, controlla la cifra scritta qui'],
    'home.perchi.scheda3_unita': ['Terza scheda: scritta accanto al prezzo', 'Per esempio "10 giornate"'],
    'home.perchi.scheda4_tipo': ['Quarta scheda: formula', 'La scritta piccola in alto nella scheda'],
    'home.perchi.scheda4_titolo': ['Quarta scheda: titolo', 'Il tipo di persona a cui parla la scheda'],
    'home.perchi.scheda4_testo': ['Quarta scheda: frase', 'Perché questa formula fa per loro'],
    'home.perchi.scheda4_prezzo': ['Quarta scheda: scritta al posto del prezzo', 'Questa scheda non ha un prezzo: porta su WhatsApp'],
    'home.dove.occhiello': ['Scritta piccola sopra il titolo', 'La parola accanto al numero 08'],
    'home.dove.titolo': ['Titolo', 'La parte tra asterischi esce in corsivo', 70],
    'home.dove.testo': ['Frase sotto il titolo', 'Come si arriva'],
    'home.dove.copia': ['Scritta sul pulsante che copia l\'indirizzo', 'Toccandolo il cliente copia l\'indirizzo'],
    'home.dove.copiato': ['Scritta dopo aver copiato', 'Compare per un attimo sul pulsante dopo il tocco'],
    'home.dove.visita': ['Riga per chi vuole visitare lo spazio', 'Invita a scrivere prima di prenotare.' + QUADRE],
    'home.dove.mappa_qui': ['Scritta sulla mappa', 'L\'etichetta con la puntina sopra la mappa'],
    'home.dove.mappa_mostra': ['Scritta sul pulsante della mappa', 'Si tocca per caricare la mappa di Google'],
    'home.dove.mappa_nota': ['Riga piccola sotto la mappa', 'Spiega perché la mappa non si vede subito.' + QUADRE],
    'home.faq.occhiello': ['Scritta piccola sopra il titolo', 'La parola accanto al numero 09'],
    'home.faq.titolo': ['Titolo', 'La parte tra asterischi esce in corsivo', 40],
    'home.faq.altro': ['Riga sotto il titolo', 'Per chi ha un\'altra domanda.' + QUADRE],
    'home.finale.titolo': ['Titolo', 'Va su due righe: vai a capo dove vuoi spezzarlo. La parte tra asterischi esce in corsivo'],
    'home.finale.testo': ['Frase sotto il titolo', 'Lascia {prezzo giornata}: lì compare il prezzo della giornata'],

    /* ---------- pagina per prenotare ---------- */
    'prenota.google.titolo': ['Titolo della pagina su Google', 'È la riga blu che si legge nei risultati di Google', 80],
    'prenota.google.descrizione': ['Descrizione su Google', 'Le due righe grigie sotto il titolo. Se cambi i prezzi, correggi le cifre scritte qui', 190],
    'prenota.inizio.aiuto': ['Scritta per chiedere aiuto', 'In alto a destra, porta su WhatsApp'],
    'prenota.inizio.sopra': ['Scritta piccola sopra il titolo', 'Una riga sopra il titolo grande'],
    'prenota.inizio.titolo': ['Titolo grande in alto', 'La parte tra asterischi esce in corsivo', 40],
    'prenota.inizio.punto1': ['Prima rassicurazione', 'Una delle quattro righe con la spunta'],
    'prenota.inizio.punto2': ['Seconda rassicurazione', 'Una delle quattro righe con la spunta'],
    'prenota.inizio.punto3': ['Terza rassicurazione', 'Una delle quattro righe con la spunta'],
    'prenota.inizio.punto4': ['Quarta rassicurazione', 'Lascia {disdetta}: lì compare la regola della disdetta'],
    'prenota.inizio.passo1': ['Nome del primo passo', 'Nella riga dei tre passi, sotto il titolo'],
    'prenota.inizio.passo2': ['Nome del secondo passo', 'Nella riga dei tre passi, sotto il titolo'],
    'prenota.inizio.passo3': ['Nome del terzo passo', 'Nella riga dei tre passi, sotto il titolo'],
    'prenota.prova.avviso': ['Avviso in alto', 'La parte tra due asterischi esce in neretto'],
    'prenota.prova.titolo': ['Titolo dopo l\'invio', 'Lascia {nome}: lì compare il nome del cliente'],
    'prenota.prova.testo': ['Frase dopo l\'invio', 'Invita a mandare il messaggio su WhatsApp'],
    'prenota.prova.ultimo_passo': ['Riquadro "ultimo passo"', 'La parte tra due asterischi esce in neretto'],
    'prenota.prova.invia': ['Scritta sul pulsante di WhatsApp', 'Il pulsante che manda la richiesta su WhatsApp'],
    'prenota.passo1.titolo': ['Titolo del passo', 'Accanto al numero 1'],
    'prenota.passo1.cambia': ['Scritta per cambiare formula', 'Compare dopo aver scelto la formula'],
    'prenota.passo2.titolo': ['Titolo del passo', 'Accanto al numero 2, prima di aver scelto la formula'],
    'prenota.passo2.titolo_fascia': ['Titolo del passo per la giornata', 'Quando il cliente ha scelto la giornata'],
    'prenota.passo2.titolo_carnet': ['Titolo del passo per il carnet', 'Quando il cliente ha scelto il carnet'],
    'prenota.passo2.titolo_mese': ['Titolo del passo per il mese', 'Quando il cliente ha scelto una formula mensile'],
    'prenota.passo2.legenda_liberi': ['Spiegazione dei colori: posti liberi', 'Sopra il calendario'],
    'prenota.passo2.legenda_ultimi': ['Spiegazione dei colori: ultimi posti', 'Sopra il calendario'],
    'prenota.passo2.legenda_completo': ['Spiegazione dei colori: completo', 'Sopra il calendario e sui giorni pieni'],
    'prenota.passo2.legenda_chiuso': ['Spiegazione dei colori: non disponibile', 'Sopra il calendario e sui giorni chiusi'],
    'prenota.passo2.nota': ['Riga sotto la spiegazione dei colori', 'Spiega i pallini dentro ogni giorno'],
    'prenota.passo2.stato_ultimo': ['Sul giorno: un solo posto', 'La scritta dentro il giorno quando resta un posto'],
    'prenota.passo2.stato_ultimi': ['Sul giorno: pochi posti', 'Lascia {numero}: lì compare quanti posti restano'],
    'prenota.passo2.stato_liberi': ['Sul giorno: posti liberi', 'Lascia {numero}: lì compare quanti posti ci sono'],
    'prenota.passo2.errore_giorno': ['Messaggio se manca il giorno', 'Compare se il cliente prova ad andare avanti senza scegliere il giorno'],
    'prenota.passo2.cambia': ['Scritta per cambiare giorno', 'Compare dopo aver scelto il giorno'],
    'prenota.passo2.fascia_titolo': ['Titolo sopra le fasce', 'Sopra mattina, pomeriggio e giornata intera'],
    'prenota.passo2.fascia_mattina': ['Nome della fascia del mattino', 'Come si chiama sul sito', 20],
    'prenota.passo2.fascia_pomeriggio': ['Nome della fascia del pomeriggio', 'Come si chiama sul sito', 20],
    'prenota.passo2.fascia_giornata': ['Nome della giornata intera', 'Come si chiama sul sito', 20],
    'prenota.passo2.errore_fascia': ['Messaggio se manca la fascia', 'Compare se il cliente prova ad andare avanti senza scegliere la fascia'],
    'prenota.passo2.info_giornata': ['Riga dopo la scelta: giornata', 'Lascia {giorno}: lì compare il giorno scelto'],
    'prenota.passo2.info_carnet': ['Riga dopo la scelta: carnet', 'Lascia {giorno}, {numero} e {scadenza}: si riempiono da soli'],
    'prenota.passo2.info_mese': ['Riga dopo la scelta: mese', 'Lascia {inizio} e {fine}: lì compaiono le due date'],
    'prenota.passo3.titolo': ['Titolo del passo', 'Accanto al numero 3'],
    'prenota.passo3.nome': ['Scritta sopra la casella del nome', 'Dice al cliente che cosa scrivere'],
    'prenota.passo3.nome_errore': ['Messaggio se manca il nome', 'Compare in rosso sotto la casella'],
    'prenota.passo3.cognome': ['Scritta sopra la casella del cognome', 'Dice al cliente che cosa scrivere'],
    'prenota.passo3.cognome_errore': ['Messaggio se manca il cognome', 'Compare in rosso sotto la casella'],
    'prenota.passo3.email': ['Scritta sopra la casella dell\'email', 'Dice al cliente che cosa scrivere'],
    'prenota.passo3.email_aiuto': ['Riga di aiuto sotto l\'email', 'Spiega a che cosa serve l\'email'],
    'prenota.passo3.email_errore': ['Messaggio se l\'email è sbagliata', 'Compare in rosso sotto la casella'],
    'prenota.passo3.telefono': ['Scritta sopra la casella del telefono', 'Dice al cliente che cosa scrivere'],
    'prenota.passo3.telefono_esempio': ['Scritta grigia dentro la casella del telefono', 'Un numero di esempio che sparisce appena si scrive'],
    'prenota.passo3.telefono_aiuto': ['Riga di aiuto sotto il telefono', 'Spiega a che cosa serve il numero'],
    'prenota.passo3.telefono_errore': ['Messaggio se il telefono è sbagliato', 'Compare in rosso sotto la casella'],
    'prenota.passo3.fattura': ['Riga che apre la parte della fattura', 'Si tocca per far comparire la casella della partita IVA'],
    'prenota.passo3.piva': ['Scritta sopra la casella della partita IVA', 'Dice al cliente che cosa scrivere'],
    'prenota.passo3.facoltativo': ['Scritta "facoltativo"', 'Sta accanto alle caselle che si possono lasciare vuote'],
    'prenota.passo3.piva_errore': ['Messaggio se la partita IVA è sbagliata', 'Compare in rosso sotto la casella'],
    'prenota.passo3.nota_apri': ['Riga che apre la nota', 'Si tocca per far comparire la casella della nota'],
    'prenota.passo3.nota': ['Scritta sopra la casella della nota', 'Dice al cliente che cosa scrivere'],
    'prenota.passo3.nota_esempio': ['Scritta grigia dentro la casella della nota', 'Un esempio che sparisce appena si scrive'],
    'prenota.passo3.privacy': ['Consenso al trattamento dei dati', 'La frase accanto alla casella da spuntare.' + QUADRE],
    'prenota.passo3.privacy_errore': ['Messaggio se manca il consenso', 'Compare in rosso se la casella non è spuntata'],
    'prenota.passo3.marketing': ['Consenso a ricevere offerte', 'La frase accanto alla seconda casella da spuntare'],
    'prenota.passo3.facoltativo_breve': ['Scritta "Facoltativo." dopo le offerte', 'In fondo alla frase sulle offerte'],
    'prenota.invio.nota': ['Riga sotto il pulsante', 'Ricorda che non si paga adesso'],
    'prenota.invio.attesa': ['Scritta sul pulsante mentre invia', 'Si vede per un attimo dopo il tocco'],
    'prenota.invio.errore': ['Messaggio se l\'invio non riesce', 'Lascia {whatsapp}: lì compaiono le parole che portano su WhatsApp'],
    'prenota.invio.errore_posto': ['Messaggio se il posto è appena stato preso', 'Lascia {whatsapp}: lì compaiono le parole che portano su WhatsApp'],
    'prenota.invio.errore_data': ['Messaggio se quel momento non è disponibile', 'Lascia {whatsapp}: lì compaiono le parole che portano su WhatsApp'],
    'prenota.invio.errore_whatsapp': ['Parole che portano su WhatsApp nei messaggi', 'Prendono il posto di {whatsapp} nei tre messaggi qui sopra'],
    'prenota.riepilogo.titolo': ['Titolo del riepilogo', 'In cima al riquadro'],
    'prenota.riepilogo.formula': ['Voce "Formula"', 'Nel riepilogo e nella schermata finale'],
    'prenota.riepilogo.giorno': ['Voce "Giorno"', 'Nel riepilogo e nella schermata finale'],
    'prenota.riepilogo.primo_ingresso': ['Voce del giorno per il carnet', 'Al posto di "Giorno" quando si sceglie il carnet'],
    'prenota.riepilogo.periodo': ['Voce del giorno per il mese', 'Al posto di "Giorno" quando si sceglie un mese'],
    'prenota.riepilogo.da_scegliere': ['Scritta quando manca la scelta', 'Si legge finché il cliente non ha scelto giorno o fascia'],
    'prenota.riepilogo.fascia': ['Voce "Fascia"', 'Nel riepilogo e nella schermata finale'],
    'prenota.riepilogo.totale': ['Voce "Totale"', 'Accanto al prezzo'],
    'prenota.riepilogo.paga': ['Riga sul pagamento', 'Ricorda come e quando si paga'],
    'prenota.riepilogo.aiuto': ['Riga per chi preferisce scrivere', 'In fondo al riepilogo.' + QUADRE],
    'prenota.ricevuta.titolo': ['Titolo', 'La prima cosa che il cliente legge dopo l\'invio'],
    'prenota.ricevuta.testo': ['Frase sotto il titolo', 'Spiega che il posto è suo solo dopo la tua conferma'],
    'prenota.ricevuta.omaggio': ['Frase se usa la giornata in regalo', 'Compare solo a chi usa il regalo della card'],
    'prenota.ricevuta.carnet': ['Frase se usa il carnet', 'Lascia {numero}: lì compare quanti ingressi restano'],
    'prenota.ricevuta.codice': ['Scritta sopra il codice', 'Sopra il codice della richiesta'],
    'prenota.ricevuta.da_pagare': ['Voce "Da pagare in sede"', 'Accanto al prezzo'],
    'prenota.ricevuta.gia_pagato': ['Scritta quando non c\'è niente da pagare', 'Per giornate in regalo o già pagate con il carnet'],
    'prenota.ricevuta.dove': ['Voce "Dove"', 'Accanto all\'indirizzo'],
    'prenota.ricevuta.domanda': ['Scritta sul pulsante di WhatsApp', 'Per chi ha una domanda sulla richiesta'],
    'prenota.ricevuta.vedi': ['Scritta per vedere la richiesta', 'Porta alla pagina "La mia prenotazione"'],
    'prenota.ricevuta.torna': ['Scritta per tornare al sito', 'Porta alla pagina principale'],
    'prenota.barra.da': ['Prezzo di partenza', 'Lascia {prezzo}: lì compare il prezzo più basso'],
    'prenota.barra.formula': ['Scritta piccola all\'inizio', 'Prima che il cliente scelga la formula'],
    'prenota.barra.inizia': ['Scritta sul pulsante: inizio', 'Prima di scegliere la formula'],
    'prenota.barra.giorno': ['Scritta sul pulsante: manca il giorno', 'Dopo aver scelto la formula'],
    'prenota.barra.fascia': ['Scritta sul pulsante: manca la fascia', 'Dopo aver scelto il giorno'],
    'prenota.barra.richiedi': ['Scritta sul pulsante: invio', 'Quando è tutto pronto. Deve essere corta'],

    /* ---------- la mia prenotazione ---------- */
    'prenotazione.google.titolo': ['Titolo della pagina', 'Si legge nella scheda del telefono o del computer', 60],
    'prenotazione.google.descrizione': ['Descrizione della pagina', 'Una riga che dice a che cosa serve la pagina', 160],
    'prenotazione.cerca.titolo': ['Titolo grande in alto', 'Il titolo della pagina'],
    'prenotazione.cerca.intro': ['Frase sotto il titolo', 'Spiega dove trovare il codice'],
    'prenotazione.cerca.codice': ['Scritta sopra la casella del codice', 'Dice al cliente che cosa scrivere'],
    'prenotazione.cerca.email': ['Scritta sopra la casella dell\'email', 'Dice al cliente che cosa scrivere'],
    'prenotazione.cerca.mostra': ['Scritta sul pulsante', 'Il pulsante che cerca la prenotazione'],
    'prenotazione.cerca.aiuto': ['Riga per chi non trova il codice', 'Sotto il riquadro.' + QUADRE],
    'prenotazione.cerca.errore_codice': ['Messaggio se il codice è scritto male', 'Compare in rosso'],
    'prenotazione.cerca.errore_email': ['Messaggio se l\'email è scritta male', 'Compare in rosso'],
    'prenotazione.cerca.errore_non_trovata': ['Messaggio se la prenotazione non si trova', 'Compare in rosso'],
    'prenotazione.cerca.errore_non_attiva': ['Messaggio se le prenotazioni online sono spente', 'Si vede solo in versione di prova'],
    'prenotazione.scheda.stato_attesa': ['Stato: in attesa', 'La scritta piccola in alto quando devi ancora rispondere'],
    'prenotazione.scheda.stato_confermata': ['Stato: confermata', 'La scritta piccola in alto dopo la tua conferma'],
    'prenotazione.scheda.stato_annullata': ['Stato: annullata', 'La scritta piccola in alto se è stata annullata'],
    'prenotazione.scheda.stato_usata': ['Stato: usata', 'Quando il cliente è venuto'],
    'prenotazione.scheda.stato_assente': ['Stato: non presentato', 'Quando il cliente non è venuto'],
    'prenotazione.scheda.stato_non_disponibile': ['Stato: non disponibile', 'Quando hai risposto che non c\'era posto'],
    'prenotazione.scheda.titolo_attesa': ['Titolo: richiesta in attesa', 'Lascia {nome}: lì compare il nome del cliente'],
    'prenotazione.scheda.titolo_confermata': ['Titolo: prenotazione confermata', 'Lascia {nome}: lì compare il nome del cliente'],
    'prenotazione.scheda.titolo_annullata': ['Titolo: prenotazione annullata', 'Quello che legge chi ha annullato'],
    'prenotazione.scheda.titolo_non_disponibile': ['Titolo: non disponibile', 'Quello che legge chi non ha trovato posto'],
    'prenotazione.scheda.attesa': ['Frase mentre è in attesa', 'Spiega che il posto è suo solo dopo la conferma'],
    'prenotazione.scheda.codice': ['Voce "Codice"', 'Accanto al codice'],
    'prenotazione.scheda.formula': ['Voce "Formula"', 'Accanto alla formula scelta'],
    'prenotazione.scheda.giorno': ['Voce "Giorno"', 'Accanto al giorno'],
    'prenotazione.scheda.primo_ingresso': ['Voce del giorno per il carnet', 'Al posto di "Giorno" per chi ha il carnet'],
    'prenotazione.scheda.periodo': ['Voce del giorno per il mese', 'Al posto di "Giorno" per chi ha un mese'],
    'prenotazione.scheda.fascia': ['Voce "Fascia"', 'Accanto a mattina, pomeriggio o giornata intera'],
    'prenotazione.scheda.da_pagare': ['Voce "Da pagare in sede"', 'Accanto al prezzo'],
    'prenotazione.scheda.gia_pagato': ['Scritta quando non c\'è niente da pagare', 'Per giornate in regalo o del carnet'],
    'prenotazione.scheda.pagato': ['Scritta quando ha già pagato', 'Lascia {prezzo}: lì compare la cifra'],
    'prenotazione.scheda.ritira_nota': ['Riga sopra il pulsante: richiesta in attesa', 'Dice che la richiesta si può ritirare'],
    'prenotazione.scheda.annulla_nota': ['Riga sopra il pulsante: prenotazione confermata', 'Lascia {ora} e {giorno}: si riempiono da soli'],
    'prenotazione.scheda.ritira': ['Scritta sul pulsante per ritirare', 'Quando la richiesta è ancora in attesa'],
    'prenotazione.scheda.annulla': ['Scritta sul pulsante per annullare', 'Quando la prenotazione è confermata'],
    'prenotazione.scheda.conferma': ['Domanda prima di annullare', 'La parte tra due asterischi esce in neretto'],
    'prenotazione.scheda.conferma_si': ['Scritta sul pulsante "sì"', 'Conferma l\'annullamento'],
    'prenotazione.scheda.conferma_no': ['Scritta sul pulsante "no"', 'Lascia tutto com\'è'],
    'prenotazione.scheda.annullo': ['Scritta sul pulsante mentre annulla', 'Si vede per un attimo'],
    'prenotazione.scheda.errore_annulla': ['Messaggio se non riesce ad annullare', 'Compare in rosso'],
    'prenotazione.scheda.tardi': ['Riga quando è troppo tardi per annullare', 'Invita a scrivere su WhatsApp'],
    'prenotazione.scheda.card': ['Scritta sul pulsante della card', 'Porta alla Bagnarino Card'],
    'prenotazione.scheda.arrivare': ['Scritta sul pulsante per arrivare', 'Apre Google Maps'],

    /* ---------- bagnarino card ---------- */
    'card.google.titolo': ['Titolo della pagina', 'Si legge nella scheda del telefono o del computer', 60],
    'card.google.descrizione': ['Descrizione della pagina', 'Una riga che dice a che cosa serve la pagina', 160],
    'card.cerca.titolo': ['Titolo grande in alto', 'Il titolo della pagina'],
    'card.cerca.intro': ['Frase sotto il titolo', 'La promessa della card in una riga'],
    'card.cerca.aiuto': ['Spiegazione sopra le caselle', 'Dice che cosa serve per vedere i timbri'],
    'card.cerca.email': ['Scritta sopra la casella dell\'email', 'Dice al cliente che cosa scrivere'],
    'card.cerca.codice': ['Scritta sopra la casella del codice', 'Dice al cliente che cosa scrivere'],
    'card.cerca.mostra': ['Scritta sul pulsante', 'Il pulsante che mostra la card'],
    'card.cerca.errore_email': ['Messaggio se l\'email è scritta male', 'Compare in rosso'],
    'card.cerca.errore_codice': ['Messaggio se il codice è scritto male', 'Compare in rosso'],
    'card.cerca.errore_non_trovata': ['Messaggio se la card non si trova', 'Compare in rosso'],
    'card.cerca.errore_non_attiva': ['Messaggio se la card online è spenta', 'Si vede solo in versione di prova'],
    'card.scheda.nome': ['Nome sulla tessera', 'Lascia {nome}: lì compare il nome del cliente'],
    'card.scheda.regalo': ['Scritta del regalo sulla tessera', 'Lascia {numero}: lì compare quale giornata è in regalo'],
    'card.scheda.premi': ['Titolo sopra i premi', 'Sopra la scala dei premi'],

    /* ---------- pagina non trovata ---------- */
    'errore.google.titolo': ['Titolo della pagina', 'Si legge nella scheda del telefono o del computer', 60],
    'errore.google.descrizione': ['Descrizione della pagina', 'Una riga per chi arriva su un indirizzo sbagliato', 180],
    'errore.pagina.sopra': ['Scritta piccola sopra il titolo', 'Una riga sopra il titolo grande'],
    'errore.pagina.titolo': ['Titolo grande', 'Va su due righe: vai a capo dove vuoi spezzarlo'],
    'errore.pagina.testo': ['Frase sotto il titolo', 'Spiega che cosa è successo e che cosa fare'],
    'errore.pagina.torna': ['Scritta sul pulsante per tornare', 'Porta alla pagina principale'],

    /* ---------- in tutte le pagine ---------- */
    'tutte.menu.salta': ['Scritta per saltare il menu', 'La vede solo chi usa la tastiera al posto delle dita'],
    'tutte.menu.home': ['Voce del menu: inizio', 'Nel menu che si apre sul telefono'],
    'tutte.menu.posti': ['Voce del menu: posti liberi', 'Una parola o due'],
    'tutte.menu.prezzi': ['Voce del menu: prezzi', 'Una parola o due'],
    'tutte.menu.spazio': ['Voce del menu: lo spazio', 'Una parola o due'],
    'tutte.menu.card': ['Voce del menu: la card', 'Una parola o due'],
    'tutte.menu.dove': ['Voce del menu: dove siamo', 'Una parola o due'],
    'tutte.menu.faq': ['Voce del menu: domande', 'Nel menu che si apre sul telefono'],
    'tutte.menu.prenotazione': ['Voce del menu: la mia prenotazione', 'Porta alla pagina dove il cliente ritrova la sua prenotazione'],
    'tutte.menu.contatti': ['Titolo dei contatti nel menu', 'Sopra i pulsanti WhatsApp, Chiama e Indicazioni'],
    'tutte.barra.home': ['Prima scritta', 'Sotto la casetta. Una parola sola'],
    'tutte.barra.prezzi': ['Seconda scritta', 'Sotto l\'etichetta del prezzo. Una parola sola'],
    'tutte.barra.richiedi': ['Scritta al centro', 'Sotto il cerchio color ocra. Una parola sola'],
    'tutte.barra.mie': ['Quarta scritta', 'Sotto il biglietto. Una o due parole corte'],
    'tutte.barra.contatti': ['Quinta scritta', 'Sotto il fumetto. Una parola sola'],
    'tutte.pulsanti.richiedi': ['Scritta sul pulsante per richiedere il posto', 'È il pulsante più importante: si ripete in tutto il sito', 30],
    'tutte.pulsanti.whatsapp_scrivici': ['Scritta sul pulsante di WhatsApp, lunga', 'Dove c\'è spazio per una frase'],
    'tutte.pulsanti.whatsapp': ['Scritta sul pulsante di WhatsApp, corta', 'Dove c\'è poco spazio'],
    'tutte.pulsanti.chiama': ['Scritta sul pulsante per telefonare', 'Una parola sola'],
    'tutte.pulsanti.indicazioni': ['Scritta sul pulsante per arrivare', 'Apre Google Maps. Una parola sola'],
    'tutte.marchio.concessionario': ['Scritta accanto al marchio Olivetti', 'Si legge in alto, nella fascia Olivetti e in fondo alla pagina'],
    'tutte.piede.descrizione': ['Presentazione in fondo', 'Due righe sotto il logo. Lascia {anno di apertura}'],
    'tutte.piede.contatti': ['Titolo dei contatti', 'Sopra indirizzo e telefoni'],
    'tutte.piede.cellulare': ['Riga del cellulare', 'Lascia {telefono}: lì compare il tuo numero'],
    'tutte.piede.negozio': ['Riga del telefono del negozio', 'Lascia {telefono negozio}: lì compare il numero fisso'],
    'tutte.piede.apertura': ['Titolo dell\'apertura', 'Sopra la riga che dice quando siete aperti'],
    'tutte.piede.pagine': ['Titolo dell\'elenco delle pagine', 'Sopra l\'elenco delle pagine del sito'],
    'tutte.piede.privacy': ['Voce: privacy', 'Porta alla pagina della privacy'],
    'tutte.piede.cookie': ['Voce: cookie', 'Porta alla pagina dei cookie'],
    'tutte.piede.area': ['Voce: area riservata', 'Porta all\'app di gestione'],
    'tutte.piede.nota_foto': ['Nota sulle foto', 'L\'ultima riga in fondo: dice quali foto sono vere']
  },

  ELENCHI: {
    faq: { nome: 'Domande frequenti', spiegazione: 'Le domande con la risposta che si apre, in fondo alla pagina principale. Le stesse vanno anche a Google',
      voce: 'domanda', max: 12, pagina: 'home', ancora: 'faq',
      campi: [{ chiave: 'domanda', tipo: 'testo', etichetta: 'Domanda', max: 120, obbligatorio: true },
        { chiave: 'risposta', tipo: 'testo-lungo', etichetta: 'Risposta', max: 500, obbligatorio: true }] },
    passi: { nome: 'Come funziona: i tre passi', spiegazione: 'I passi numerati nella parte "Come funziona". Ci stanno al massimo tre passi',
      voce: 'passo', max: 3, pagina: 'home', ancora: 'come-funziona',
      campi: [{ chiave: 'titolo', tipo: 'testo', etichetta: 'Titolo del passo', max: 30, obbligatorio: true },
        { chiave: 'testo', tipo: 'testo', etichetta: 'Frase sotto il titolo', max: 110, obbligatorio: true }] },
    servizi: { nome: 'Servizi compresi', spiegazione: 'I riquadri colorati dei servizi nella parte "Lo spazio". Un servizio nuovo prende l\'icona con la spunta',
      voce: 'servizio', max: 9, pagina: 'home', ancora: 'spazio',
      campi: [{ chiave: 'titolo', tipo: 'testo', etichetta: 'Nome del servizio', max: 30, obbligatorio: true },
        { chiave: 'testo', tipo: 'testo', etichetta: 'Frase sotto il nome', max: 70, obbligatorio: true }] }
  },

  SEGNAPOSTO: {
    'postazioni': ['Il numero delle scrivanie', '8'],
    'anno di apertura': ['L\'anno in cui è nato il negozio', '1983'],
    'indirizzo': ['Via e numero', 'Corso Lamarmora 46'],
    'cap': ['Il codice postale', '15121'],
    'citta': ['La città', 'Alessandria'],
    'provincia': ['La sigla della provincia', 'AL'],
    'apertura': ['Quando siete aperti, frase intera', 'Aperto tutti i giorni su prenotazione'],
    'apertura breve': ['Quando siete aperti, frase corta', 'Su prenotazione, tutti i giorni'],
    'disdetta': ['Entro quando si può disdire', 'entro le 20:00 del giorno prima'],
    'ora disdetta': ['L\'ora entro cui si può disdire', '20:00'],
    'nome card': ['Il nome della tessera', 'Bagnarino Card'],
    'prezzo giornata': ['Il prezzo della giornata', '€20'],
    'prezzo carnet': ['Il prezzo del carnet', '€180'],
    'prezzo mese': ['Il prezzo del mese flessibile', '€240'],
    'prezzo mese fisso': ['Il prezzo del mese con postazione fissa', '€280'],
    'anno': ['L\'anno in corso', '2026'],
    'telefono': ['Il cellulare, che si può toccare per chiamare', '347 224 9457'],
    'telefono negozio': ['Il telefono fisso del negozio, che si può toccare per chiamare', '0131 444845'],
    'email': ['L\'indirizzo email, che si può toccare per scrivere', 'info@bagnarino.it']
  }
};

function scritto(modello) { return JSON.stringify(modello, null, 2) + '\n'; }

module.exports = { genera, scritto, albero, USCITA };

if (require.main === module) {
  try {
    if (process.argv.indexOf('--mancanti') !== -1) {
      genera({ mancanti: true }).mancanti.forEach(c => console.log(c.chiave + '\t' + JSON.stringify(c.base)));
    } else {
      const modello = genera();
      fs.writeFileSync(USCITA, scritto(modello));
      const campi = modello.pagine.reduce((n, p) => n + p.sezioni.reduce((m, s) => m + s.campi.length, 0), 0);
      console.log('scritto ' + path.relative(RADICE, USCITA) + ': ' + campi + ' campi, ' + modello.elenchi.length + ' elenchi');
    }
  } catch (e) {
    if (!e.modello) throw e;
    console.error('\nModello NON generato.\n' + e.message + '\n');
    process.exit(1);
  }
}
