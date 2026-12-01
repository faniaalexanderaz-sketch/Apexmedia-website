import "server-only";
import postgres from "postgres";

/**
 * Database: Postgres (Neon dal Marketplace di Vercel), letto da DATABASE_URL o POSTGRES_URL.
 * Senza database parte la modalità demo: un Postgres in memoria (PGlite) che si svuota a ogni riavvio.
 * Le tabelle si creano da sole al primo uso.
 */

type Riga = Record<string, unknown>;
type Esegui = (testo: string, parametri?: unknown[]) => Promise<Riga[]>;

const URL_DB = process.env.DATABASE_URL || process.env.POSTGRES_URL;
export const MODALITA_DEMO = !URL_DB;

const g = globalThis as unknown as { __ybdDb?: Promise<Esegui> };

const SCHEMA = `
create table if not exists ybd_clienti (
  id serial primary key,
  email text not null unique,
  nome text,
  stripe_cliente text,
  stripe_abbonamento text,
  piano text,
  periodo text,
  stato text not null default 'nessuno',
  fondatore boolean not null default false,
  prova_il timestamptz,
  prova_usata boolean not null default false,
  codice_sconto text,
  codice_sconto_id text,
  codice_scade timestamptz,
  creato_il timestamptz not null default now()
);
create table if not exists ybd_richieste (
  id serial primary key,
  cliente_id integer not null references ybd_clienti(id) on delete cascade,
  obiettivo text not null,
  stile text not null,
  formato text not null,
  testo text not null,
  link text,
  logo_url text,
  scadenza date,
  note text,
  stato text not null default 'coda',
  video_url text,
  modifiche jsonb not null default '[]'::jsonb,
  da_prova boolean not null default false,
  creato_il timestamptz not null default now(),
  aggiornato_il timestamptz not null default now()
);
create index if not exists ybd_richieste_cliente on ybd_richieste(cliente_id);
alter table ybd_richieste add column if not exists durata integer not null default 30;
create table if not exists ybd_accessi (
  token_hash text primary key,
  email text not null,
  scade timestamptz not null,
  usato boolean not null default false
);
create table if not exists ybd_eventi_stripe (
  id text primary key,
  creato_il timestamptz not null default now()
);
`;

async function apri(): Promise<Esegui> {
  let esegui: Esegui;
  if (URL_DB) {
    const sql = postgres(URL_DB, { ssl: "require", max: 3, idle_timeout: 20, prepare: false });
    esegui = async (t, p = []) => (await sql.unsafe(t, p as never[])) as unknown as Riga[];
    await sql.unsafe(SCHEMA);
  } else {
    const { PGlite } = await import("@electric-sql/pglite");
    const db = new PGlite();
    await db.exec(SCHEMA);
    esegui = async (t, p = []) => (await db.query<Riga>(t, p)).rows;
  }
  return esegui;
}

export async function q<T = Riga>(testo: string, parametri: unknown[] = []): Promise<T[]> {
  g.__ybdDb ??= apri().catch((e) => {
    g.__ybdDb = undefined;
    throw e;
  });
  const esegui = await g.__ybdDb;
  return (await esegui(testo, parametri)) as T[];
}

export async function uno<T = Riga>(testo: string, parametri: unknown[] = []): Promise<T | null> {
  return (await q<T>(testo, parametri))[0] ?? null;
}

// ---- Tipi delle tabelle ----

export type StatoCliente = "nessuno" | "prova" | "attivo" | "pausa" | "insoluto" | "disdetto";

export type Cliente = {
  id: number;
  email: string;
  nome: string | null;
  stripe_cliente: string | null;
  stripe_abbonamento: string | null;
  piano: "start" | "growth" | "scale" | "youtube" | null;
  periodo: "mensile" | "annuale" | null;
  stato: StatoCliente;
  fondatore: boolean;
  prova_il: string | null;
  prova_usata: boolean;
  codice_sconto: string | null;
  codice_sconto_id: string | null;
  codice_scade: string | null;
  creato_il: string;
};

export type StatoRichiesta = "coda" | "lavorazione" | "revisione" | "consegnato";

export const STATI_RICHIESTA: Record<StatoRichiesta, string> = {
  coda: "In coda",
  lavorazione: "In lavorazione",
  revisione: "Da rivedere",
  consegnato: "Consegnato",
};

export type Richiesta = {
  id: number;
  cliente_id: number;
  obiettivo: string;
  stile: string;
  formato: string;
  testo: string;
  link: string | null;
  logo_url: string | null;
  scadenza: string | null;
  note: string | null;
  stato: StatoRichiesta;
  video_url: string | null;
  modifiche: { testo: string; quando: string }[];
  da_prova: boolean;
  durata: number; // secondi: 30, 60 o 600 (YouTube, oltre 10 minuti)
  creato_il: string;
  aggiornato_il: string;
};

export async function clientePerEmail(email: string) {
  return uno<Cliente>("select * from ybd_clienti where email = $1", [email.toLowerCase().trim()]);
}

export async function assicuraCliente(email: string, nome?: string | null) {
  const e = email.toLowerCase().trim();
  return (await uno<Cliente>(
    `insert into ybd_clienti (email, nome) values ($1, $2)
     on conflict (email) do update set nome = coalesce(ybd_clienti.nome, excluded.nome)
     returning *`,
    [e, nome ?? null],
  ))!;
}
