/* =============================================================
   ANTICA FIORERIA DEL CENTRO: calcolo dell'ordine LATO SERVER
   Unica fonte dell'importo da pagare. Dal browser arrivano solo:
     - { slug, taglia, qty } per i prodotti
     - { extra, qty } per gli extra del checkout
     - il codice coupon (es. BENVENUTO10)
   Prezzi, sconti, spedizione, soglia dei 99 € e contrassegno si
   leggono dal catalogo (prodotti.js, che sta sul server e il cliente
   non può modificare) e dalle scorte su Postgres. Ogni prezzo, totale
   o percentuale mandati dal browser vengono ignorati.
   ============================================================= */
const { sql } = require('./_db');
const C = require('../catalogo/prodotti');

const MAX_RIGHE = 30;
const MAX_QTY = 20;

class ErroreOrdine extends Error {
  constructor(messaggio, codice) { super(messaggio); this.codice = codice || 'ordine'; }
}

function qtyValida(q) {
  var n = parseInt(q, 10);
  return isFinite(n) && n >= 1 && n <= MAX_QTY ? n : null;
}

/* carrelli salvati prima di questo aggiornamento: niente "taglia" né
   "extra", solo il nome ("Brezza di Provenza (M)", "Vaso in vetro") */
function tagliaDaNome(prod, nome) {
  var m = /\(([^)]+)\)\s*$/.exec(String(nome || ''));
  if (!m) return null;
  var lista = prod.taglie || C.AFC_TAGLIE;
  for (var i = 0; i < lista.length; i++) {
    if (lista[i].nome === m[1] || lista[i].id === m[1]) return lista[i].id;
  }
  return null;
}
function extraDaNome(nome) {
  for (var id in C.AFC_EXTRA) if (C.AFC_EXTRA[id].nome === nome) return id;
  return null;
}

/* righe del carrello -> righe con prezzo deciso dal server */
function risolviRighe(items) {
  if (!Array.isArray(items) || !items.length) throw new ErroreOrdine('Il carrello è vuoto.');
  if (items.length > MAX_RIGHE) throw new ErroreOrdine('Troppi articoli nel carrello.');

  var righe = [];
  var extraVisti = {};
  items.forEach(function (r) {
    r = r && typeof r === 'object' ? r : {};
    var qty = qtyValida(r.qty);
    if (!qty) throw new ErroreOrdine('Quantità non valida nel carrello.');

    var extraId = typeof r.extra === 'string' ? r.extra : (!r.slug ? extraDaNome(r.nome) : null);
    if (extraId) {
      if (!Object.prototype.hasOwnProperty.call(C.AFC_EXTRA, extraId)) {
        throw new ErroreOrdine('Un extra nel carrello non è più disponibile: aggiorna la pagina.');
      }
      if (extraVisti[extraId]) return; // un extra si aggiunge una volta sola
      extraVisti[extraId] = true;
      righe.push({
        tipo: 'extra', id: extraId, nome: C.AFC_EXTRA[extraId].nome, qty: 1,
        prezzo: C.afcPrezzoExtra(extraId), spedizione: 12
      });
      return;
    }

    var prod = typeof r.slug === 'string' ? C.afcProdotto(r.slug) : null;
    if (!prod) throw new ErroreOrdine('Un prodotto nel carrello non è più in catalogo: aggiorna il carrello.');
    var tagliaId = prod.tagliaUnica ? 'U'
      : (typeof r.taglia === 'string' ? r.taglia : tagliaDaNome(prod, r.nome));
    var taglia = C.afcTaglia(prod, tagliaId);
    var prezzo = C.afcPrezzoProdotto(prod, tagliaId);
    if (!taglia || prezzo == null) {
      throw new ErroreOrdine('Scegli di nuovo la taglia di «' + prod.nome + '»: quella nel carrello non esiste più.');
    }
    righe.push({
      tipo: 'prodotto', slug: prod.slug, taglia: taglia.id, qty: qty, prezzo: prezzo,
      nome: prod.tagliaUnica ? prod.nome : prod.nome + ' (' + taglia.nome + ')',
      spedizione: C.afcSpedizioneCosto(prod, prod.tagliaUnica ? null : taglia)
    });
  });
  return righe;
}

async function controllaScorte(righe) {
  var richieste = {};
  righe.forEach(function (r) { if (r.slug) richieste[r.slug] = (richieste[r.slug] || 0) + r.qty; });
  var slugs = Object.keys(richieste);
  if (!slugs.length) return;
  var scorte = await sql`SELECT slug, quantita FROM prodotti_scorte WHERE slug = ANY(${slugs})`;
  scorte.forEach(function (s) {
    if (richieste[s.slug] > s.quantita) {
      var p = C.afcProdotto(s.slug);
      throw new ErroreOrdine(s.quantita > 0
        ? 'Di «' + (p ? p.nome : s.slug) + '» ne restano solo ' + s.quantita + '.'
        : '«' + (p ? p.nome : s.slug) + '» è appena andato esaurito.', 'scorte');
    }
  });
}

/* BENVENUTO10: solo sul primo ordine di quell'email */
async function risolviCoupon(codice, email, iscrivimi) {
  codice = String(codice || '').trim().toUpperCase().slice(0, 30);
  if (!codice) return null;
  var pct = C.AFC_COUPON[codice];
  if (!pct) throw new ErroreOrdine('Il codice ' + codice + ' non è valido.', 'coupon');
  var giaCliente = await sql`SELECT 1 FROM ordini WHERE lower(email) = ${email} LIMIT 1`;
  if (giaCliente.length) {
    throw new ErroreOrdine('Il codice ' + codice + ' vale solo sul primo ordine: l\'abbiamo tolto dal totale.', 'coupon');
  }
  // riservato agli iscritti alla newsletter: chi non lo è può iscriversi
  // con una spunta al pagamento (consenso esplicito), poi il codice vale
  var iscritto = await sql`SELECT 1 FROM newsletter_iscritti WHERE email = ${email} LIMIT 1`;
  if (!iscritto.length) {
    if (!iscrivimi) {
      throw new ErroreOrdine('Il codice ' + codice + ' è riservato agli iscritti alla newsletter: spunta «Iscrivimi alla newsletter» per usarlo.', 'coupon-iscrizione');
    }
    await sql`INSERT INTO newsletter_iscritti (email, origine) VALUES (${email}, 'pagamento') ON CONFLICT (email) DO NOTHING`;
  }
  return { codice: codice, pct: pct };
}

/* calcolo completo. opts: { coupon, email (già validata, minuscola), contrassegno } */
async function calcolaOrdine(items, opts) {
  var righe = risolviRighe(items);
  await controllaScorte(righe);
  var coupon = await risolviCoupon(opts.coupon, opts.email, opts.iscrivimi);
  var pct = coupon ? coupon.pct : 0;

  var subCent = 0, merceCent = 0;
  righe.forEach(function (r) {
    r.unitCent = C.afcCentesimiConCoupon(r.prezzo, pct);
    subCent += Math.round(r.prezzo * 100) * r.qty;
    merceCent += r.unitCent * r.qty;
  });

  var spedizioneCent = 0, contrassegnoCent = 0;
  if (opts.contrassegno) {
    contrassegnoCent = C.AFC_COSTO_CONTRASSEGNO * 100;
  } else {
    var sped = righe.reduce(function (m, r) { return Math.max(m, r.spedizione); }, 0);
    var gratisPossibile = sped > 0 && sped <= 15; // le tariffe fisse (bonsai) restano
    if (gratisPossibile && merceCent >= C.AFC_SOGLIA_SPEDIZIONE_GRATIS * 100) sped = 0;
    if (opts.ritiro) sped = 0; // ritiro in bottega: gratuito
    spedizioneCent = sped * 100;
  }

  var totaleCent = merceCent + spedizioneCent + contrassegnoCent;
  if (!opts.contrassegno && totaleCent < 50) throw new ErroreOrdine('Importo troppo basso per il pagamento online.');

  return {
    righe: righe,
    coupon: coupon,
    subCent: subCent,
    scontoCent: subCent - merceCent,
    merceCent: merceCent,
    spedizioneCent: spedizioneCent,
    contrassegnoCent: contrassegnoCent,
    totaleCent: totaleCent,
    // formato salvato nella colonna ordini.articoli: [slug, qty, taglia]
    // (gli extra hanno slug "extra:<id>" e non toccano le scorte)
    articoli: righe.map(function (r) {
      return r.slug ? [r.slug, r.qty, r.taglia] : ['extra:' + r.id, r.qty];
    })
  };
}

/* nome leggibile di una riga salvata in ordini.articoli */
function nomeArticolo(a) {
  var slug = String(a[0] || '');
  if (slug.indexOf('extra:') === 0) {
    var e = C.AFC_EXTRA[slug.slice(6)];
    return e ? e.nome : slug.slice(6);
  }
  var p = C.afcProdotto(slug);
  var nome = p ? p.nome : slug;
  if (p && !p.tagliaUnica && a[2]) {
    var t = C.afcTaglia(p, a[2]);
    if (t) nome += ' (' + t.nome + ')';
  }
  return nome;
}

/* Crea l'ordine definitivo E scala le scorte in un'unica istruzione
   SQL atomica: o succedono entrambe o nessuna. Se l'ordine con quella
   chiave esiste già (webhook ripetuto da Stripe) non fa nulla e
   restituisce null. Le scorte non scendono mai sotto zero. */
async function registraOrdine(o) {
  var articoli = JSON.stringify(o.articoli || []);
  var righe = await sql`
    WITH nuovo AS (
      INSERT INTO ordini (sessione_stripe, numero_ordine, email, articoli, totale_centesimi, nome_ricevente,
                          telefono, via, cap, citta, messaggio, giorno_consegna, coupon)
      VALUES (${o.chiave}, ${o.numeroOrdine}, ${o.email}, ${articoli}::jsonb, ${o.totaleCent}, ${o.nome},
              ${o.telefono}, ${o.via}, ${o.cap}, ${o.citta}, ${o.messaggio}, ${o.giorno}, ${o.coupon})
      ON CONFLICT (sessione_stripe) DO NOTHING
      RETURNING id
    ),
    richieste AS (
      SELECT x->>0 AS slug, SUM((x->>1)::int) AS qty
      FROM jsonb_array_elements(${articoli}::jsonb) AS x
      WHERE x->>0 NOT LIKE 'extra:%'
      GROUP BY x->>0
    ),
    scalate AS (
      UPDATE prodotti_scorte p SET quantita = GREATEST(0, p.quantita - r.qty)
      FROM richieste r
      WHERE p.slug = r.slug AND EXISTS (SELECT 1 FROM nuovo)
      RETURNING p.slug
    )
    SELECT id, (SELECT COUNT(*) FROM scalate)::int AS scalate FROM nuovo`;
  return righe.length ? righe[0].id : null;
}

module.exports = { calcolaOrdine, nomeArticolo, registraOrdine, ErroreOrdine };
