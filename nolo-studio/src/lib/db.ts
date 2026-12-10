import "server-only";
import postgres from "postgres";

/**
 * Database: Postgres (Neon dal Marketplace di Vercel), letto da DATABASE_URL o POSTGRES_URL.
 * Senza database parte la demo: un Postgres in memoria (PGlite) che si svuota a ogni riavvio.
 * La tabella nolo_richieste si crea da sola al primo uso.
 */

type Riga = Record<string, unknown>;
type Esegui = (testo: string, parametri?: unknown[]) => Promise<Riga[]>;

const URL_DB = process.env.DATABASE_URL || process.env.POSTGRES_URL;
export const MODALITA_DEMO = !URL_DB;

const g = globalThis as unknown as { __noloDb?: Promise<Esegui> };

const SCHEMA = `
create table if not exists nolo_richieste (
  id serial primary key,
  tipo text not null,
  attivita text not null,
  pacchetto text not null,
  modo text,
  nome text not null,
  whatsapp text not null,
  email text,
  origine text,
  pagina text,
  stato text not null default 'nuova',
  note text,
  creato_il timestamptz not null default now()
);
`;

async function apri(): Promise<Esegui> {
  if (URL_DB) {
    const sql = postgres(URL_DB, { ssl: "require", max: 3, idle_timeout: 20, prepare: false });
    await sql.unsafe(SCHEMA);
    return async (t, p = []) => (await sql.unsafe(t, p as never[])) as unknown as Riga[];
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const db = new PGlite();
  await db.exec(SCHEMA);
  return async (t, p = []) => (await db.query<Riga>(t, p)).rows;
}

export async function q<T = Riga>(testo: string, parametri: unknown[] = []): Promise<T[]> {
  g.__noloDb ??= apri().catch((e) => {
    g.__noloDb = undefined;
    throw e;
  });
  const esegui = await g.__noloDb;
  return (await esegui(testo, parametri)) as T[];
}

export type Richiesta = {
  tipo: string;
  attivita: string;
  pacchetto: string;
  modo: string | null;
  nome: string;
  whatsapp: string;
  email: string | null;
  origine: string | null;
  pagina: string | null;
};

export async function salvaRichiesta(r: Richiesta): Promise<number> {
  const [riga] = await q<{ id: number }>(
    `insert into nolo_richieste (tipo, attivita, pacchetto, modo, nome, whatsapp, email, origine, pagina)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id`,
    [r.tipo, r.attivita, r.pacchetto, r.modo, r.nome, r.whatsapp, r.email, r.origine, r.pagina],
  );
  return riga.id;
}
