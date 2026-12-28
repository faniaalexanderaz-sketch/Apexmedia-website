/* =============================================================
   ANTICA FIORERIA DEL CENTRO — accesso al database (Vercel Postgres)
   Un unico punto da cui tutte le funzioni leggono/scrivono. Le
   tabelle si creano da sole al primo utilizzo (CREATE TABLE IF NOT
   EXISTS), così non serve una migrazione manuale separata.
   ============================================================= */
const { neon } = require('@neondatabase/serverless');

/* Il collegamento nasce alla prima richiesta: dove il database non c'è
   (anteprime senza variabili) le pagine restano in piedi e le funzioni
   rispondono con un errore chiaro invece di rompersi all'avvio. */
let collegamento = null;
function collegato() {
  return !!process.env.DATABASE_URL;
}
function sql(testi, ...valori) {
  if (!collegamento) {
    if (!process.env.DATABASE_URL) throw new Error('Database non collegato');
    collegamento = neon(process.env.DATABASE_URL);
  }
  return collegamento(testi, ...valori);
}

/* scorte iniziali: ogni slug qui sotto viene inserito una sola
   volta (ON CONFLICT DO NOTHING), la prima volta che compare in
   questo elenco — così si può cambiare catalogo ed espandere
   questa lista senza toccare le quantità già in uso nel database. */
const SCORTE_INIZIALI = {
  provenza: 16,
  'cesta-primavera': 18,
  'cesta-maggio': 15,
  orto: 20,
  'sole-campagna': 17,
  'cuore-rose': 20,
  'sole-agrumi': 16,
  'gatto-giardiniere': 6,
  'pannello-verde': 5,
  tiffany: 4,
  'cappello-fiorito': 9,
  'autunno-in-tavola': 8,
  'bosco-di-rose': 10,
  'trittico-di-rose': 6,
  'agrumi-oro': 9,
  'casetta-welcome': 5,
  'mezzanotte-in-fiore': 5,
  'cristallo-autunno': 8,
  'nautilus-ambra': 7,
  'malva-lavanda': 8,
  'bonsai-premium': 2,
  'pettirosso-in-fiore': 9,
  'zaffiro-lavanda': 5,
  'dame-fiorite': 6,
  'pinguino-panda': 12,
  'borsa-lavanda': 9
};

let schemaPronto = null;

/* Il database è raggiungibile SOLO da queste funzioni server (la
   stringa DATABASE_URL vive su Vercel, mai nel sito): il browser non
   ha alcun accesso diretto, né in lettura né in scrittura. Ogni
   lettura/scrittura passa da un endpoint /api che decide cosa è
   permesso (prodotti e scorte in lettura per tutti; ordini e scorte
   in scrittura solo dal webhook firmato o dal pannello admin). */
async function assicuraSchema() {
  if (schemaPronto) return schemaPronto;
  schemaPronto = (async () => {
    await sql`CREATE TABLE IF NOT EXISTS prodotti_scorte (
      slug TEXT PRIMARY KEY,
      quantita INTEGER NOT NULL DEFAULT 0
    )`;
    await sql`CREATE TABLE IF NOT EXISTS ordini (
      id SERIAL PRIMARY KEY,
      sessione_stripe TEXT UNIQUE NOT NULL,
      email TEXT,
      articoli JSONB NOT NULL,
      totale_centesimi INTEGER NOT NULL,
      nome_ricevente TEXT,
      telefono TEXT,
      via TEXT,
      cap TEXT,
      citta TEXT,
      messaggio TEXT,
      creato_il TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
    await sql`CREATE TABLE IF NOT EXISTS visite (
      id SERIAL PRIMARY KEY,
      percorso TEXT NOT NULL,
      creato_il TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;

    // numero_ordine: le ultime 8 cifre di sessione_stripe, maiuscole — lo
    // stesso numero già mostrato nell'email di conferma, usato per la
    // ricerca dalla pagina "Traccia il tuo ordine" (più veloce di uno
    // sottostringa su sessione_stripe a ogni ricerca).
    // stato: aggiornato a mano dal pannello admin, non da un corriere reale.
    await sql`ALTER TABLE ordini ADD COLUMN IF NOT EXISTS numero_ordine TEXT`;
    await sql`ALTER TABLE ordini ADD COLUMN IF NOT EXISTS stato TEXT NOT NULL DEFAULT 'ricevuto'`;
    await sql`UPDATE ordini SET numero_ordine = UPPER(RIGHT(sessione_stripe, 8)) WHERE numero_ordine IS NULL`;
    await sql`CREATE INDEX IF NOT EXISTS ordini_numero_ordine_idx ON ordini (numero_ordine)`;
    await sql`ALTER TABLE ordini ADD COLUMN IF NOT EXISTS giorno_consegna TEXT`;
    await sql`ALTER TABLE ordini ADD COLUMN IF NOT EXISTS coupon TEXT`;
    await sql`CREATE INDEX IF NOT EXISTS ordini_email_idx ON ordini (lower(email))`;

    // carrello calcolato dal server e in attesa del pagamento: il webhook
    // firmato da Stripe lo legge e solo allora crea l'ordine definitivo.
    // Nessun dato qui è visibile dal sito.
    await sql`CREATE TABLE IF NOT EXISTS checkout_in_attesa (
      sessione_stripe TEXT PRIMARY KEY,
      dati JSONB NOT NULL,
      creato_il TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;

    // ON CONFLICT DO NOTHING rende l'inserimento sicuro anche se la
    // tabella ha già righe di un catalogo precedente: aggiunge solo
    // gli slug nuovi, senza mai toccare le quantità già esistenti.
    // iscritti alla newsletter (il codice BENVENUTO10 è riservato a loro)
    await sql`CREATE TABLE IF NOT EXISTS newsletter_iscritti (
      email TEXT PRIMARY KEY,
      origine TEXT,
      creato_il TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
    for (const slug of Object.keys(SCORTE_INIZIALI)) {
      await sql`INSERT INTO prodotti_scorte (slug, quantita)
                 VALUES (${slug}, ${SCORTE_INIZIALI[slug]})
                 ON CONFLICT (slug) DO NOTHING`;
    }
  })().catch((err) => { schemaPronto = null; throw err; });
  return schemaPronto;
}

module.exports = { sql, assicuraSchema, collegato };
