/* Prove dei conti dell'ordine e delle regole di sicurezza.
   Il database è finto: una funzione che risponde come Postgres alle poche domande che servono. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

/* stato del database finto, cambiato da ogni prova */
const banco = { scorte: {}, ordiniDi: [], iscritti: [], scritture: [] };
function sqlFinto(testi, ...valori) {
  const q = testi.join('?');
  if (/FROM prodotti_scorte/.test(q)) {
    return Promise.resolve(valori[0].filter((s) => s in banco.scorte).map((s) => ({ slug: s, quantita: banco.scorte[s] })));
  }
  if (/FROM ordini/.test(q)) return Promise.resolve(banco.ordiniDi.includes(valori[0]) ? [{ ok: 1 }] : []);
  if (/SELECT 1 FROM newsletter_iscritti/.test(q)) return Promise.resolve(banco.iscritti.includes(valori[0]) ? [{ ok: 1 }] : []);
  if (/INSERT INTO newsletter_iscritti/.test(q)) { banco.iscritti.push(valori[0]); banco.scritture.push(valori[0]); return Promise.resolve([]); }
  throw new Error('Domanda non prevista dalla prova: ' + q);
}
require.cache[require.resolve(path.join(__dirname, '..', '_db.js'))] = {
  id: 'db-finto', filename: 'db-finto', loaded: true,
  exports: { sql: sqlFinto, assicuraSchema: async () => {}, collegato: () => true },
};
const { calcolaOrdine, ErroreOrdine } = require('../_prezzi');
const { validaConsegna } = require('../_sicurezza');

function pulisci() { banco.scorte = {}; banco.ordiniDi = []; banco.iscritti = []; banco.scritture = []; }
const cliente = { email: 'maria@example.com' };

test('il prezzo viene dal catalogo, non dal browser', async () => {
  pulisci();
  const o = await calcolaOrdine([{ slug: 'cuore-rose', taglia: 'S', qty: 1, prezzo: 1, nome: 'x' }], cliente);
  assert.equal(o.merceCent, 6900);
  assert.equal(o.spedizioneCent, 1200);
  assert.equal(o.totaleCent, 8100);
});

test('sopra 99 € la spedizione è gratuita', async () => {
  pulisci();
  const o = await calcolaOrdine([{ slug: 'cuore-rose', taglia: 'M', qty: 2 }], cliente);
  assert.equal(o.merceCent, 17000);
  assert.equal(o.spedizioneCent, 0);
  assert.equal(o.totaleCent, 17000);
});

test('ritiro in bottega: nessuna spedizione', async () => {
  pulisci();
  const o = await calcolaOrdine([{ slug: 'cuore-rose', taglia: 'S', qty: 1 }], { ...cliente, ritiro: true });
  assert.equal(o.totaleCent, 6900);
});

test('contrassegno: 15 € al posto della spedizione', async () => {
  pulisci();
  const o = await calcolaOrdine([{ slug: 'cuore-rose', taglia: 'S', qty: 1 }], { ...cliente, contrassegno: true });
  assert.equal(o.spedizioneCent, 0);
  assert.equal(o.contrassegnoCent, 1500);
  assert.equal(o.totaleCent, 8400);
});

test('un extra si aggiunge una volta sola, qualunque quantità arrivi', async () => {
  pulisci();
  const o = await calcolaOrdine([{ slug: 'cuore-rose', taglia: 'M', qty: 2 }, { extra: 'candela', qty: 9 }, { extra: 'candela', qty: 1 }], cliente);
  assert.equal(o.merceCent, 18200);
  assert.deepEqual(o.articoli, [['cuore-rose', 2, 'M'], ['extra:candela', 1]]);
});

test('BENVENUTO10 vale per chi è iscritto alla newsletter', async () => {
  pulisci();
  banco.iscritti = ['maria@example.com'];
  const o = await calcolaOrdine([{ slug: 'cuore-rose', taglia: 'M', qty: 2 }, { extra: 'candela', qty: 1 }], { ...cliente, coupon: 'benvenuto10' });
  assert.equal(o.subCent, 18200);
  assert.equal(o.scontoCent, 1820);
  assert.equal(o.totaleCent, 16380);
});

test('BENVENUTO10 senza iscrizione: rifiutato, e nessuno viene iscritto di nascosto', async () => {
  pulisci();
  await assert.rejects(
    calcolaOrdine([{ slug: 'cuore-rose', taglia: 'S', qty: 1 }], { ...cliente, coupon: 'BENVENUTO10' }),
    (e) => e instanceof ErroreOrdine && e.codice === 'coupon-iscrizione',
  );
  assert.deepEqual(banco.scritture, []);
});

test('BENVENUTO10 con la spunta «Iscrivimi»: vale e l’iscrizione viene salvata', async () => {
  pulisci();
  const o = await calcolaOrdine([{ slug: 'cuore-rose', taglia: 'S', qty: 1 }], { ...cliente, coupon: 'BENVENUTO10', iscrivimi: true });
  assert.equal(o.merceCent, 6210);
  assert.deepEqual(banco.scritture, ['maria@example.com']);
});

test('BENVENUTO10 non vale dal secondo ordine', async () => {
  pulisci();
  banco.ordiniDi = ['maria@example.com'];
  banco.iscritti = ['maria@example.com'];
  await assert.rejects(
    calcolaOrdine([{ slug: 'cuore-rose', taglia: 'S', qty: 1 }], { ...cliente, coupon: 'BENVENUTO10' }),
    (e) => e instanceof ErroreOrdine && e.codice === 'coupon',
  );
});

test('scorte: non si vende più di quello che c’è', async () => {
  pulisci();
  banco.scorte = { 'cuore-rose': 1 };
  await assert.rejects(
    calcolaOrdine([{ slug: 'cuore-rose', taglia: 'S', qty: 2 }], cliente),
    (e) => e instanceof ErroreOrdine && e.codice === 'scorte' && /ne restano solo 1/.test(e.message),
  );
});

test('prodotto o taglia che non esistono: ordine rifiutato', async () => {
  pulisci();
  await assert.rejects(calcolaOrdine([{ slug: 'non-esiste', taglia: 'S', qty: 1 }], cliente), ErroreOrdine);
  await assert.rejects(calcolaOrdine([{ slug: 'cuore-rose', taglia: 'ZZ', qty: 1 }], cliente), ErroreOrdine);
  await assert.rejects(calcolaOrdine([{ slug: 'cuore-rose', taglia: 'S', qty: 0 }], cliente), ErroreOrdine);
  await assert.rejects(calcolaOrdine([], cliente), ErroreOrdine);
});

test('formati con nome proprio (pinguino, panda, coppia)', async () => {
  pulisci();
  const o = await calcolaOrdine([{ slug: 'pinguino-panda', taglia: 'coppia', qty: 1 }], cliente);
  assert.equal(o.merceCent, 5200);
});

test('consegna: con il ritiro bastano nome e telefono', () => {
  const r = validaConsegna({ nome: 'Maria Rossi', telefono: '333 123 4567' }, { ritiro: true });
  assert.equal(r.errore, undefined);
  assert.equal(r.consegna.via, 'Ritiro in bottega');
  assert.match(validaConsegna({ nome: 'Maria Rossi', telefono: '333 123 4567' }).errore, /via/i);
});

test('biglietto: al massimo 200 caratteri, senza codice dentro', () => {
  const r = validaConsegna({ nome: 'Maria Rossi', telefono: '3331234567', via: 'Via Roma 1', cap: '15121', citta: 'Alessandria', messaggio: '<b>Auguri</b> ' + 'a'.repeat(400) });
  assert.equal(r.consegna.messaggio.length, 200);
  assert.ok(!/[<>]/.test(r.consegna.messaggio));
});

test('chiave di pagamento: quella reale si usa solo sul dominio vero', () => {
  const { chiaveStripe } = require('../_ambiente');
  const vera = 'sk_' + 'live_' + 'finta';
  const prova = 'sk_' + 'test_' + 'finta';
  const anteprima = { headers: { host: 'antica-fioreria-anteprima.vercel.app' } };
  const dominio = { headers: { host: 'www.anticafioreriadelcentro.it' } };
  const prima = process.env.STRIPE_SECRET_KEY;
  try {
    process.env.STRIPE_SECRET_KEY = vera;
    assert.equal(chiaveStripe(anteprima), null);
    assert.equal(chiaveStripe(dominio), vera);
    process.env.STRIPE_SECRET_KEY = prova;
    assert.equal(chiaveStripe(anteprima), prova);
    delete process.env.STRIPE_SECRET_KEY;
    assert.equal(chiaveStripe(dominio), null);
  } finally {
    if (prima === undefined) delete process.env.STRIPE_SECRET_KEY; else process.env.STRIPE_SECRET_KEY = prima;
  }
});
