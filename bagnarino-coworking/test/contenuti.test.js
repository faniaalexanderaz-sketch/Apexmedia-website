/* I contenuti dei due siti: bozza → pubblica → versione → ripristino, cestino,
   offerte con scadenza, dati comuni, richieste del sito s.r.l. */
const test = require('node:test');
const assert = require('node:assert');
const { PGlite } = require('@electric-sql/pglite');

process.env.LINK_SECRET = 'segreto-di-prova';
process.env.REVALIDATE_SECRET = 'segreto-di-prova-1234567';
process.env.SITO_SRL_URL = 'https://srl.esempio.it';
process.env.SITO_COWORKING_URL = 'https://coworking.esempio.it';
process.env.EMAIL_NOTIFICHE = 'info@esempio.it';
const db = require('../api/_db');
const Con = require('../api/_contenuti');
const R = require('../api/_richieste');
const Bk = require('../api/_backup');
const email = require('../api/_email');
const { impostazioni } = require('../api/_impostazioni');

const MODELLO = {
  sito: 'srl',
  pagine: [{ id: 'home', nome: 'Pagina principale', percorso: '/', sezioni: [{ id: 'apertura', nome: 'Apertura', campi: [
    { chiave: 'home.apertura.titolo', tipo: 'testo', etichetta: 'Titolo', max: 40, base: 'Titolo di partenza', obbligatorio: true },
    { chiave: 'home.apertura.foto', tipo: 'foto', etichetta: 'Foto', base: { url: '/foto/a.webp', alt: 'Negozio' } }] }] }],
  elenchi: [{ id: 'faq', nome: 'Domande frequenti', voce: 'domanda', max: 3, campi: [
    { chiave: 'domanda', tipo: 'testo', etichetta: 'Domanda', max: 80, obbligatorio: true }, { chiave: 'risposta', tipo: 'testo-lungo', etichetta: 'Risposta', max: 200 }],
    base: [{ id: 'uno', visibile: true, domanda: 'Prima?', risposta: 'Sì.' }, { id: 'due', visibile: true, domanda: 'Seconda?', risposta: 'No.' }] }],
  prezzi: [{ id: 'calc-a', gruppo: 'Calcolatrici', nome: 'Logos 912', base: 145, mostra: true }]
};
const UTENTE = { id: 1, nome: 'Marcella', ruolo: 'titolare' };
let avvisi = [], posta = [];

test.before(async () => {
  const pg = new PGlite();
  db.impostaAdattatore({
    query: (t, v) => pg.query(t, v || []).then(r => r.rows),
    transazione: (lavoro) => pg.transaction(tx => lavoro((t, v) => tx.query(t, v || []).then(r => r.rows)))
  });
  await db.assicuraSchema();
  Con.impostaLettore(async () => MODELLO);
  Con.impostaAvviso(async url => { avvisi.push(url); return true; });
  email.impostaTrasporto(async m => { posta.push(m); return { inviata: true }; });
});

test('bozza: non va online finché non si pubblica', async () => {
  const cfg = await impostazioni();
  await Con.salvaBozza('srl', { testi: { 'home.apertura.titolo': 'Titolo nuovo' } }, cfg, UTENTE);
  assert.deepStrictEqual((await Con.pubblici('srl', cfg)).testi, {});
  assert.strictEqual((await Con.pubblici('srl', cfg, { bozze: true })).testi['home.apertura.titolo'], 'Titolo nuovo');
  const st = await Con.stato('srl', cfg);
  assert.strictEqual(st.bozze, 1);
  assert.strictEqual(st.pagine[0].sezioni[0].campi[0].valore, 'Titolo nuovo');
});

test('riepilogo a parole, pubblicazione, versione e ripristino', async () => {
  const cfg = await impostazioni();
  const r = await Con.riepilogo('srl', null, cfg);
  assert.match(r.frase, /Hai cambiato 1 testo nella pagina “Pagina principale”/);
  avvisi = [];
  await Con.pubblica('srl', null, cfg, UTENTE);
  assert.deepStrictEqual(avvisi, ['https://srl.esempio.it/api/revalidate']);
  assert.strictEqual((await Con.pubblici('srl', cfg)).testi['home.apertura.titolo'], 'Titolo nuovo');
  const v = (await Con.versioni('srl')).versioni;
  assert.ok(v.length >= 1);
  await Con.ripristina(v[0].id, cfg, UTENTE);
  assert.strictEqual((await Con.pubblici('srl', cfg)).testi['home.apertura.titolo'], undefined);
});

test('testo troppo lungo o campo sconosciuto: rifiutati', async () => {
  const cfg = await impostazioni();
  await assert.rejects(Con.salvaBozza('srl', { testi: { 'home.apertura.titolo': 'x'.repeat(41) } }, cfg, UTENTE), /troppo lungo/);
  const r = await Con.salvaBozza('srl', { testi: { 'non.esiste': 'ciao' } }, cfg, UTENTE);
  assert.strictEqual(r.testi, 0);
  await assert.rejects(Con.salvaBozza('srl', { foto: { 'home.apertura.foto': { url: 'https://altro.example/x.jpg', alt: '' } } }, cfg, UTENTE), /foto/);
});

test('prezzo in offerta: vale fino alla data, poi torna il prezzo normale', async () => {
  const cfg = await impostazioni(), oggi = Con.oggiIso();
  await assert.rejects(Con.salvaBozza('srl', { prezzi: { 'calc-a': { offerta: 150 } } }, cfg, UTENTE), /più basso/);
  await Con.salvaBozza('srl', { prezzi: { 'calc-a': { prezzo: 149, offerta: 129, offertaFino: oggi } } }, cfg, UTENTE);
  await Con.pubblica('srl', { prezzi: true }, cfg, UTENTE);
  const p = (await Con.pubblici('srl', cfg)).prezzi['calc-a'];
  assert.strictEqual(p.prezzo, 149); assert.strictEqual(p.offerta, 129);
  assert.strictEqual(Con.prezzoEffettivo({ prezzo: 149, offerta: 129, offertaFino: '2020-01-01' }, 145, oggi).offerta, undefined);
});

test('elenco: ordine, voce nascosta, voce eliminata nel cestino e recuperata', async () => {
  const cfg = await impostazioni();
  await Con.salvaBozza('srl', { elenco: { id: 'faq', voci: [{ id: 'due', visibile: false, domanda: 'Seconda?', risposta: 'No.' }] } }, cfg, UTENTE);
  await Con.pubblica('srl', { elenchi: ['faq'] }, cfg, UTENTE);
  const e = (await Con.pubblici('srl', cfg)).elenchi.faq;
  assert.strictEqual(e.length, 1); assert.strictEqual(e[0].visibile, false);
  const c = (await Con.cestino()).voci;
  assert.strictEqual(c.length, 1); assert.match(c[0].etichetta, /Prima\?/);
  await Con.recupera(c[0].id, cfg, UTENTE);
  assert.strictEqual((await Con.pubblici('srl', cfg)).elenchi.faq.length, 2);
  await assert.rejects(Con.salvaBozza('srl', { elenco: { id: 'faq', voci: [1, 2, 3, 4].map(n => ({ domanda: 'D' + n })) } }, cfg, UTENTE), /al massimo 3/);
});

test('dati comuni: scritti una volta, valgono per i due siti; email degli avvisi', async () => {
  let cfg = await impostazioni();
  avvisi = [];
  const base = await Con.comune(cfg);
  await Con.salvaComune(Object.assign({}, base, { telefonoFisso: '0131 999888', emailNotifiche: 'avvisi@esempio.it' }), cfg, UTENTE);
  assert.deepStrictEqual(avvisi, ['https://srl.esempio.it/api/revalidate']);
  cfg = await impostazioni();
  assert.strictEqual((await Con.pubblici('srl', cfg)).comune.telefonoFisso, '0131 999888');
  assert.strictEqual((await Con.pubblici('coworking', cfg)).comune.telefonoFisso, '0131 999888');
  assert.strictEqual(email.emailTitolare(), 'avvisi@esempio.it');
});

test('richiesta dal sito s.r.l.: salvata, email con oggetto e "Apri nell’app", stati e note', async () => {
  posta = [];
  const r = await R.riceviRichiesta({ nome: 'Anna', attivita: 'Bar Centrale', telefono: '333 999 8877', tipo: 'registratore' }, 'https://esempio.it');
  assert.ok(r.id);
  assert.match(posta[0].subject, /^\[Bagnarino S\.r\.l\.\] Da richiamare · Bar Centrale/);
  assert.match(posta[0].html, /Apri nell’app/);
  assert.strictEqual(posta[0].to, 'avvisi@esempio.it');
  posta = [];
  await R.riceviRichiesta({ nome: 'Luca', attivita: 'Studio Bianchi', telefono: '3331112222', modello: 'd-Color MF3000' }, 'https://esempio.it');
  assert.match(posta[0].subject, /^\[Bagnarino S\.r\.l\.\] Informazioni su d-Color MF3000 · Studio Bianchi/);
  assert.strictEqual(await R.contaNuove(), 2);
  await R.cambiaStato(r.id, 'richiamato'); await R.salvaNota(r.id, 'Richiamare giovedì');
  const x = await R.leggi(r.id);
  assert.strictEqual(x.stato, 'richiamato'); assert.strictEqual(x.note, 'Richiamare giovedì');
  assert.strictEqual((await R.elenco('chiuse')).richieste.length, 0);
});

test('verifica in scadenza: una sola email, 30 giorni prima', async () => {
  const tra = n => new Date(Date.now() + n * 86400000).toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' });
  await R.ricevePromemoria({ nome: 'Mario', attivita: 'Tabacchi Rossi', telefono: '3335554433', scadenza: tra(20) }, 'https://esempio.it');
  await R.ricevePromemoria({ nome: 'Lontano', telefono: '3335550000', scadenza: tra(200) }, 'https://esempio.it');
  posta = [];
  assert.strictEqual((await R.avvisaScadenze('https://esempio.it')).inviate, 1);
  assert.match(posta[0].subject, /^\[Bagnarino S\.r\.l\.\] Verifica in scadenza il .* · Tabacchi Rossi/);
  assert.strictEqual((await R.avvisaScadenze('https://esempio.it')).inviate, 0);
});

test('copia di sicurezza: cifrata, si rilegge e contiene le tabelle', async () => {
  const b = await Bk.creaBackup('prova');
  assert.ok(b.ok !== false);
  const copie = (await Bk.elenco()).copie;
  assert.ok(copie.length >= 1);
  const dati = await Bk.esporta();
  assert.ok(dati.tabelle && dati.tabelle.contenuti && dati.tabelle.srl_richieste.length >= 2);
  assert.deepStrictEqual(JSON.parse(Bk.decifra(Bk.cifra(Buffer.from(JSON.stringify({ a: 1 })))).toString()), { a: 1 });
});
