import "server-only";
import postgres from "postgres";

/**
 * Database: Postgres collegato da Vercel (tab Storage → Neon), letto da POSTGRES_URL
 * o DATABASE_URL. La tabella `richieste` si crea da sola al primo uso.
 *
 * Senza database (in locale) parte un Postgres in memoria (PGlite) che si svuota a
 * ogni riavvio: serve solo a provare il modulo. In produzione senza database la
 * richiesta NON è salvata: l'email di avviso lo dice chiaramente.
 */

type Riga = Record<string, unknown>;
type Esegui = (testo: string, parametri?: unknown[]) => Promise<Riga[]>;

const URL_DB = process.env.POSTGRES_URL || process.env.DATABASE_URL;
export const SENZA_DATABASE = !URL_DB;

const g = globalThis as unknown as { __bagnarinoDb?: Promise<Esegui> };

const SCHEMA = `
create table if not exists richieste (
  id serial primary key,
  creato_il timestamptz not null default now(),
  nome text not null,
  attivita text,
  telefono text not null,
  tipo text not null,
  fascia_oraria text,
  messaggio text,
  pagina_origine text,
  utm_source text,
  utm_campaign text
);
create index if not exists richieste_creato_il_idx on richieste (creato_il desc);
-- migrazione 2 (piano Plus): il modello per cui si chiedono informazioni
alter table richieste add column if not exists modello text;
`;

async function apri(): Promise<Esegui> {
  if (URL_DB) {
    const locale = /localhost|127\.0\.0\.1/.test(URL_DB);
    const sql = postgres(URL_DB, { ssl: locale ? false : "require", max: 3, idle_timeout: 20, prepare: false, onnotice: () => {} });
    await sql.unsafe(SCHEMA);
    return async (t, p = []) => (await sql.unsafe(t, p as never[])) as unknown as Riga[];
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const db = new PGlite();
  await db.exec(SCHEMA);
  return async (t, p = []) => (await db.query<Riga>(t, p)).rows;
}

export async function q<T = Riga>(testo: string, parametri: unknown[] = []): Promise<T[]> {
  g.__bagnarinoDb ??= apri().catch((e) => {
    g.__bagnarinoDb = undefined;
    throw e;
  });
  const esegui = await g.__bagnarinoDb;
  return (await esegui(testo, parametri)) as T[];
}

export type Richiesta = {
  nome: string;
  attivita: string | null;
  telefono: string;
  tipo: string;
  fascia_oraria: string | null;
  messaggio: string | null;
  pagina_origine: string | null;
  utm_source: string | null;
  utm_campaign: string | null;
  modello: string | null;
};

export async function salvaRichiesta(r: Richiesta): Promise<number> {
  const [riga] = await q<{ id: number }>(
    `insert into richieste (nome, attivita, telefono, tipo, fascia_oraria, messaggio, pagina_origine, utm_source, utm_campaign, modello)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id`,
    [r.nome, r.attivita, r.telefono, r.tipo, r.fascia_oraria, r.messaggio, r.pagina_origine, r.utm_source, r.utm_campaign, r.modello],
  );
  return riga.id;
}

/** Stessa persona che preme due volte: stesso numero negli ultimi 2 minuti */
export async function richiestaRecente(telefono: string): Promise<number | null> {
  const righe = await q<{ id: number }>(
    `select id from richieste where telefono = $1 and creato_il > now() - interval '2 minutes' order by id desc limit 1`,
    [telefono],
  );
  return righe[0]?.id ?? null;
}
