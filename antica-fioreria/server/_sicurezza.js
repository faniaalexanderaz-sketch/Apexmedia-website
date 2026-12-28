/* =============================================================
   ANTICA FIORERIA DEL CENTRO: strumenti di sicurezza comuni
   - lettura del corpo JSON
   - IP del cliente (quello scritto da Vercel, non falsificabile)
   - limite di richieste per IP salvato su Postgres
   - pulizia e validazione dei testi scritti dai clienti
   - escape HTML per le email
   ============================================================= */
const { sql } = require('./_db');

function leggiBody(req) {
  var body = req.body || {};
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { return null; }
  }
  return body && typeof body === 'object' ? body : null;
}

/* Vercel scrive l'IP reale in x-real-ip / x-vercel-forwarded-for e
   sovrascrive quello che manda il client: si usa prima quello. */
function ipRichiesta(req) {
  var h = req.headers || {};
  var ip = h['x-real-ip'] || h['x-vercel-forwarded-for'] || h['x-forwarded-for'] || '';
  ip = String(ip).split(',')[0].trim();
  return ip || (req.socket && req.socket.remoteAddress) || 'sconosciuto';
}

let tabellaLimitiPronta = null;
function assicuraTabellaLimiti() {
  if (!tabellaLimitiPronta) {
    tabellaLimitiPronta = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS limiti_richieste (
        id BIGSERIAL PRIMARY KEY,
        chiave TEXT NOT NULL,
        creato_il TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
      await sql`CREATE INDEX IF NOT EXISTS limiti_richieste_chiave_idx ON limiti_richieste (chiave, creato_il)`;
    })().catch((err) => { tabellaLimitiPronta = null; throw err; });
  }
  return tabellaLimitiPronta;
}

/* true se la richiesta è dentro il limite (e la conta), false se va
   bloccata. chiave: es. 'assistente:' + ip. */
async function dentroIlLimite(chiave, massimo, minuti) {
  await assicuraTabellaLimiti();
  var righe = await sql`
    SELECT COUNT(*)::int AS n FROM limiti_richieste
    WHERE chiave = ${chiave} AND creato_il > now() - make_interval(mins => ${minuti})`;
  if (righe[0].n >= massimo) return false;
  await sql`INSERT INTO limiti_richieste (chiave) VALUES (${chiave})`;
  // pulizia leggera: ogni tanto si cancellano le righe più vecchie di 2 giorni
  if (Math.random() < 0.02) {
    await sql`DELETE FROM limiti_richieste WHERE creato_il < now() - interval '2 days'`;
  }
  return true;
}

/* testo libero del cliente: niente caratteri di controllo, niente
   tag HTML, spazi normalizzati, lunghezza massima. */
function pulisciTesto(valore, max, multiriga) {
  var s = String(valore == null ? '' : valore);
  s = s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁦-⁩]/g, '');
  s = s.replace(/<[^>]*>/g, '').replace(/[<>]/g, '');
  s = multiriga ? s.replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/[ \t]+/g, ' ')
                : s.replace(/\s+/g, ' ');
  return s.trim().slice(0, max);
}

const EMAIL_OK = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/;
function emailValida(e) { return typeof e === 'string' && e.length <= 200 && EMAIL_OK.test(e); }

/* dati di consegna: tutti obbligatori tranne il messaggio del biglietto.
   Restituisce { consegna } oppure { errore }. */
function validaConsegna(c, opts) {
  var ritiro = !!(opts && opts.ritiro);
  c = c && typeof c === 'object' ? c : {};
  var out = {
    nome: pulisciTesto(c.nome, 120),
    telefono: pulisciTesto(c.telefono, 30),
    via: pulisciTesto(c.via, 160),
    cap: pulisciTesto(c.cap, 5),
    citta: pulisciTesto(c.citta, 80),
    giorno: pulisciTesto(c.giorno, 10),
    messaggio: pulisciTesto(c.messaggio, 200, true) // biglietto: 200 caratteri
  };
  if (out.nome.length < 3) return { errore: ritiro ? 'Scrivi il nome di chi ritira.' : 'Scrivi il nome di chi riceve la composizione.' };
  if (!/^[+0-9 ()./-]{8,30}$/.test(out.telefono) || out.telefono.replace(/\D/g, '').length < 8) {
    return { errore: 'Controlla il numero di telefono.' };
  }
  if (ritiro) {
    // ritiro in bottega: servono solo nome e telefono
    out.via = 'Ritiro in bottega';
    out.cap = '';
    out.citta = 'Alessandria';
    out.giorno = '';
    return { consegna: out };
  }
  if (out.via.length < 5) return { errore: 'Scrivi via e numero civico.' };
  if (!/^\d{5}$/.test(out.cap)) return { errore: 'Il CAP ha 5 cifre.' };
  if (out.citta.length < 2) return { errore: 'Scrivi la città di consegna.' };
  if (out.giorno && !/^\d{4}-\d{2}-\d{2}$/.test(out.giorno)) out.giorno = '';
  return { consegna: out };
}

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

module.exports = { leggiBody, ipRichiesta, dentroIlLimite, pulisciTesto, emailValida, validaConsegna, escapeHtml };
