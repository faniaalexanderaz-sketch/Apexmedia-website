import "server-only";
import { randomUUID } from "node:crypto";
import { APERTI, IN_APERTURA, nomeLocale } from "@/data/locali";
import { nuovoCodice, type TipoCodice } from "../codici";
import { db, segnaCambio, type Esecutore } from "../db";
import { Errore } from "../sessione";
import { orariLiberi } from "../orari";
import { adesso, oggi } from "../tempo";

export type Codice = { codice: string; tipo: TipoCodice; locale_id: string; punto: string; versione: number };

export async function cercaCodice(codice: string): Promise<Codice | null> {
  if (!/^[2-9a-z]{9}$/.test(codice)) return null;
  const [c] = await (await db()).q<Codice>("select codice, tipo, locale_id, punto, versione from codici where codice = $1 and attivo", [codice]);
  return c ?? null;
}
export async function codiceAttivo(tipo: TipoCodice, locale = "", punto = ""): Promise<string> {
  const [c] = await (await db()).q<Codice>("select codice from codici where tipo = $1 and locale_id = $2 and punto = $3 and attivo", [tipo, locale, punto]);
  if (!c) throw new Errore(404, "Codice non trovato.");
  return c.codice;
}
/** Spegne un QR: quello vecchio smette di funzionare e ne nasce uno nuovo per lo stesso punto. */
export async function revoca(codice: string): Promise<string> {
  return (await db()).tx(async (e) => {
    const [v] = await e.q<Codice>("update codici set attivo = false where codice = $1 and attivo returning *", [codice]);
    if (!v) throw new Errore(404, "Codice non trovato.");
    const n = nuovoCodice(v.tipo, v.locale_id, v.punto, v.versione + 1);
    await e.q("insert into codici (codice, tipo, locale_id, punto, versione) values ($1, $2, $3, $4, $5)", [n, v.tipo, v.locale_id, v.punto, v.versione + 1]);
    return n;
  });
}

const testo = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "");
export function telefonoValido(v: unknown): string | null {
  const t = String(v ?? "").replace(/[\s().-]/g, "").replace(/^(\+39|0039)/, "");
  return /^3\d{8,9}$/.test(t) ? t : null;
}
function persona(b: Record<string, unknown>) {
  const campi: Record<string, string> = {};
  const nome = testo(b.nome, 60);
  if (nome.length < 2 || !/\p{L}/u.test(nome)) campi.nome = "Scrivi il tuo nome.";
  const telefono = telefonoValido(b.telefono);
  if (!telefono) campi.telefono = "Controlla il numero: serve un cellulare italiano, per esempio 333 1234567.";
  const g = Number(b.nato_giorno) || null, m = Number(b.nato_mese) || null;
  if ((g && !m) || (m && !g)) campi.compleanno = "Metti sia il giorno sia il mese, oppure lascia vuoto.";
  else if (g && m && (m < 1 || m > 12 || g < 1 || g > new Date(Date.UTC(2024, m, 0)).getUTCDate())) campi.compleanno = "Questa data non esiste.";
  const [primo, ...resto] = nome.split(" ");
  return { campi, nome: primo, cognome: resto.join(" "), intero: nome, telefono, nato_giorno: g, nato_mese: m, consenso: b.consenso === true };
}
const chiaveDi = (b: Record<string, unknown>) => (typeof b.chiave === "string" && /^[0-9a-f-]{36}$/.test(b.chiave) ? b.chiave : randomUUID());

async function nuovoCliente(e: Esecutore, p: ReturnType<typeof persona>, locale: string, provenienza: string, chiave: string | null, simulato = false): Promise<string | null> {
  const id = randomUUID();
  const ora = adesso().toISOString();
  const r = await e.q(
    `insert into clienti (id, nome, cognome, telefono, nato_giorno, nato_mese, locale_id, provenienza, consenso, consenso_il, creato_il, temporaneo, simulato, chiave)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,true,$12,$13) on conflict do nothing returning id`,
    [id, p.nome, p.cognome, p.telefono, p.nato_giorno, p.nato_mese, locale, provenienza, p.consenso, p.consenso ? ora : null, ora, simulato, chiave]);
  return r.length ? id : null;
}

export async function iscrivi(c: Codice, b: Record<string, unknown>) {
  const p = persona(b);
  if (Object.keys(p.campi).length) throw new Errore(422, "Controlla i campi segnati.", { campi: p.campi });
  const chiave = chiaveDi(b);
  return (await db()).tx(async (e) => {
    const id = await nuovoCliente(e, p, c.locale_id, c.tipo === "attesa" ? "attesa" : c.punto, chiave);
    if (!id) {
      // stesso invio ripetuto dopo una caduta di rete: la prima volta era andata a buon fine
      const [mio] = await e.q("select 1 from clienti where chiave = $1", [chiave]);
      return mio ? { esito: "iscritto" as const, nome: p.nome } : { esito: "gia" as const };
    }
    if (c.tipo === "iscrizione")
      await e.q("insert into visite (id, cliente_id, locale_id, giorno, quando, origine) values ($1,$2,$3,$4,$5,'iscrizione')", [randomUUID(), id, c.locale_id, oggi(), adesso().toISOString()]);
    await segnaCambio(e);
    return { esito: "iscritto" as const, nome: p.nome };
  });
}

export async function prenota(b: Record<string, unknown>) {
  const p = persona(b);
  const campi = p.campi;
  const loc = String(b.locale ?? ""), g = String(b.giorno ?? ""), ora = String(b.ora ?? "");
  if (IN_APERTURA.some((l) => l.id === loc)) throw new Errore(409, "Questo locale non è ancora aperto. Puoi metterti in lista.");
  if (!APERTI.some((l) => l.id === loc)) campi.locale = "Scegli il locale.";
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(g) || !orariLiberi(loc, g, adesso()).includes(ora)) campi.ora = "In quel giorno e a quell'ora il locale non prende prenotazioni.";
  const persone = Number(b.persone), bambini = Number(b.bambini ?? 0);
  if (!Number.isInteger(persone) || persone < 1 || persone > 30) campi.persone = "Da 1 a 30 persone.";
  else if (!Number.isInteger(bambini) || bambini < 0 || bambini > persone) campi.bambini = "I bambini non possono essere più delle persone.";
  const occasione = ["compleanno", "gruppo", "altro"].includes(String(b.occasione)) ? String(b.occasione) : "";
  if (Object.keys(campi).length) throw new Errore(422, "Controlla i campi segnati.", { campi });
  const chiave = chiaveDi(b);
  return (await db()).tx(async (e) => {
    const [mia] = await e.q("select 1 from prenotazioni where chiave = $1", [chiave]);
    if (mia) return { ok: true };
    let id = await nuovoCliente(e, p, loc, "prenotazione", null);
    if (!id) {
      const [c] = await e.q<{ id: string }>("select id from clienti where telefono = $1", [p.telefono]);
      if (!c) throw new Errore(409, "Riprova tra un momento.");
      id = c.id;
      // il consenso dato si aggiunge; quello già dato non si toglie da qui
      if (p.consenso) await e.q("update clienti set consenso = true, consenso_il = $2 where id = $1 and not consenso", [id, adesso().toISOString()]);
    }
    await e.q(
      `insert into prenotazioni (id, cliente_id, locale_id, giorno, ora, persone, bambini, nome, telefono, occasione, stato, creato_il, temporaneo, chiave)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'da_confermare',$11,true,$12) on conflict (chiave) do nothing`,
      [randomUUID(), id, loc, g, ora, persone, bambini, p.intero, p.telefono, occasione, adesso().toISOString(), chiave]);
    await segnaCambio(e);
    return { ok: true };
  });
}

/** Contatto finto, come se arrivasse da un modulo di Meta. */
export async function simulaInstagram(loc: string) {
  const nomi = ["Giada Moroni", "Luca Ferrario", "Marta Colombo", "Davide Riva", "Elisa Galli", "Simone Crespi", "Chiara Landoni", "Andrea Mauri"];
  const nome = nomi[Math.floor(Math.random() * nomi.length)];
  const [n, c] = nome.split(" ");
  const p = { campi: {}, nome: n, cognome: c, intero: nome, telefono: "00090" + String(Math.floor(Math.random() * 100000)).padStart(5, "0"), nato_giorno: null, nato_mese: null, consenso: true };
  return (await db()).tx(async (e) => {
    const id = await nuovoCliente(e, p, loc, "instagram", null, true);
    await segnaCambio(e);
    return { id, nome: n, locale: nomeLocale(loc) };
  });
}
