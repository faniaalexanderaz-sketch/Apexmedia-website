import "server-only";
import { APERTI, IN_APERTURA, LOCALE_ESEMPIO } from "@/data/locali";
import { nuovoCodice, type TipoCodice } from "./codici";
import { genera } from "./seme";
import { adesso, oggi } from "./tempo";

export type Riga = Record<string, unknown>;
export type Esecutore = { q<T = Riga>(sql: string, p?: unknown[]): Promise<T[]> };
type Archivio = Esecutore & { tx<T>(fn: (e: Esecutore) => Promise<T>): Promise<T>; schema(sql: string): Promise<void> };

const indirizzoDb = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
/** Senza Postgres collegato i dati stanno solo nella memoria del server: vanno bene per guardare, non per la chiamata. */
export const archivioProvvisorio = () => !indirizzoDb();

const isoTz = (v: string) => new Date(v).toISOString();

async function postgres(url: string): Promise<Archivio> {
  const pg = (await import("pg")).default;
  const tipi = {
    getTypeParser: ((oid: number, f?: "text" | "binary") => (oid === 1184 ? isoTz : pg.types.getTypeParser(oid, f as "text"))) as typeof pg.types.getTypeParser,
  };
  const pool = new pg.Pool({ connectionString: url, max: 5, idleTimeoutMillis: 20000, connectionTimeoutMillis: 12000, types: tipi });
  pool.on("error", () => {});
  const con = (c: { query: (s: string, p?: unknown[]) => Promise<{ rows: unknown[] }> }): Esecutore => ({
    q: async <T,>(s: string, p: unknown[] = []) => (await c.query(s, p)).rows as T[],
  });
  return {
    ...con(pool as never),
    async schema(s) {
      await pool.query(s);
    },
    async tx(fn) {
      const c = await pool.connect();
      try {
        await c.query("begin");
        const r = await fn(con(c as never));
        await c.query("commit");
        return r;
      } catch (e) {
        await c.query("rollback").catch(() => {});
        throw e;
      } finally {
        c.release();
      }
    },
  };
}

async function memoria(): Promise<Archivio> {
  const { PGlite } = await import("@electric-sql/pglite");
  const db = await PGlite.create({ parsers: { 1184: isoTz } });
  return {
    q: async <T,>(s: string, p: unknown[] = []) => (await db.query(s, p)).rows as T[],
    schema: async (s) => void (await db.exec(s)),
    tx: async (fn) => (await db.transaction(async (t) => fn({ q: async <T,>(s: string, p: unknown[] = []) => (await t.query(s, p)).rows as T[] }))) as never,
  };
}

/* Il blocco all'inizio mette in fila i server che partono insieme: tutto l'invio è una sola transazione. */
const SCHEMA = `
select pg_advisory_xact_lock(36001);
create table if not exists stato (id int primary key, base text not null default '', rev int not null default 1);
insert into stato (id) values (1) on conflict do nothing;
create table if not exists clienti (
  id text primary key, nome text not null, cognome text not null default '', telefono text not null unique,
  nato_giorno int, nato_mese int, locale_id text not null, provenienza text not null,
  consenso boolean not null default false, consenso_il timestamptz, nota text not null default '',
  premi int not null default 0, creato_il timestamptz not null, temporaneo boolean not null default false,
  simulato boolean not null default false, chiave text unique);
create index if not exists clienti_locale on clienti (locale_id, creato_il);
create table if not exists prenotazioni (
  id text primary key, cliente_id text not null references clienti(id) on delete cascade, locale_id text not null,
  giorno text not null, ora text not null, persone int not null, bambini int not null default 0, nome text not null, telefono text not null,
  occasione text not null default '', stato text not null default 'da_confermare', creato_il timestamptz not null,
  temporaneo boolean not null default false, chiave text unique);
create index if not exists prenotazioni_giorno on prenotazioni (giorno, locale_id);
create table if not exists visite (
  id text primary key, cliente_id text not null references clienti(id) on delete cascade, locale_id text not null,
  giorno text not null, quando timestamptz not null, origine text not null,
  prenotazione_id text unique references prenotazioni(id) on delete cascade, annullata boolean not null default false);
create index if not exists visite_cliente on visite (cliente_id);
create table if not exists incassi (
  locale_id text not null, giorno text not null, sala int not null, asporto int not null, consegne int not null, primary key (locale_id, giorno));
create table if not exists codici (
  codice text primary key, tipo text not null, locale_id text not null default '', punto text not null default '',
  versione int not null default 1, attivo boolean not null default true, creato_il timestamptz not null default now());
create unique index if not exists codici_attivi on codici (tipo, locale_id, punto) where attivo;
create table if not exists limiti (chiave text primary key, inizio timestamptz not null, n int not null);
`;

type Globale = { archivio?: Promise<Archivio>; pronto?: string; pulito?: number; attesa?: Promise<void> };
const g = globalThis as unknown as { __pizzaclub?: Globale };
const stato: Globale = (g.__pizzaclub ??= {});

async function apri(): Promise<Archivio> {
  if (!stato.archivio) {
    stato.archivio = (async () => {
      const a = indirizzoDb() ? await postgres(indirizzoDb()) : await memoria();
      await a.schema(SCHEMA);
      await seminaCodici(a);
      return a;
    })();
    stato.archivio.catch(() => (stato.archivio = undefined));
  }
  return stato.archivio;
}

async function seminaCodici(e: Esecutore) {
  const voci: [TipoCodice, string, string][] = [["iscrizione", LOCALE_ESEMPIO, "presenta"], ["prenotazione", "", ""]];
  for (const l of APERTI) {
    for (const p of ["tavolo", "cassa", "asporto"]) voci.push(["iscrizione", l.id, p]);
    voci.push(["prenotazione", l.id, ""]);
  }
  for (const l of IN_APERTURA) voci.push(["attesa", l.id, "lista"]);
  const righe = voci.map(([tipo, locale_id, punto]) => ({ codice: nuovoCodice(tipo, locale_id, punto, 1), tipo, locale_id, punto }));
  await e.q(
    `insert into codici (codice, tipo, locale_id, punto)
     select x.codice, x.tipo, x.locale_id, x.punto from jsonb_to_recordset($1::text::jsonb) as x(codice text, tipo text, locale_id text, punto text)
     where not exists (select 1 from codici c where c.tipo = x.tipo and c.locale_id = x.locale_id and c.punto = x.punto)
     on conflict do nothing`,
    [JSON.stringify(righe)],
  );
}

async function semina(e: Esecutore, base: string, tutto: boolean) {
  const s = genera(base);
  await e.q(tutto ? "delete from clienti" : "delete from clienti where not temporaneo");
  await e.q("delete from incassi");
  const j = (x: unknown) => [JSON.stringify(x)];
  await e.q(
    `insert into clienti (id, nome, cognome, telefono, nato_giorno, nato_mese, locale_id, provenienza, consenso, consenso_il, nota, premi, creato_il)
     select * from jsonb_to_recordset($1::text::jsonb) as x(id text, nome text, cognome text, telefono text, nato_giorno int, nato_mese int, locale_id text, provenienza text, consenso boolean, consenso_il timestamptz, nota text, premi int, creato_il timestamptz)`,
    j(s.clienti),
  );
  await e.q(
    `insert into prenotazioni (id, cliente_id, locale_id, giorno, ora, persone, bambini, nome, telefono, occasione, stato, creato_il)
     select * from jsonb_to_recordset($1::text::jsonb) as x(id text, cliente_id text, locale_id text, giorno text, ora text, persone int, bambini int, nome text, telefono text, occasione text, stato text, creato_il timestamptz)`,
    j(s.prenotazioni),
  );
  await e.q(
    `insert into visite (id, cliente_id, locale_id, giorno, quando, origine, prenotazione_id)
     select * from jsonb_to_recordset($1::text::jsonb) as x(id text, cliente_id text, locale_id text, giorno text, quando timestamptz, origine text, prenotazione_id text)`,
    j(s.visite),
  );
  await e.q(
    `insert into incassi (locale_id, giorno, sala, asporto, consegne)
     select * from jsonb_to_recordset($1::text::jsonb) as x(locale_id text, giorno text, sala int, asporto int, consegne int)`,
    j(s.incassi),
  );
  await e.q("update stato set base = $1, rev = rev + 1 where id = 1", [base]);
}

const ORE = 3600_000;
/** Toglie davvero le persone iscritte dal vivo: visite e prenotazioni vanno via con loro. */
export async function cancellaVecchi(e: Esecutore, ore: number): Promise<number> {
  const via = await e.q("delete from clienti where temporaneo and creato_il < $1 returning id", [new Date(adesso().getTime() - ore * ORE).toISOString()]);
  if (via.length) await e.q("update stato set rev = rev + 1 where id = 1");
  await e.q("delete from limiti where inizio < $1", [new Date(adesso().getTime() - 24 * ORE).toISOString()]);
  return via.length;
}

/** Archivio pronto: tabelle create, dati di oggi, iscrizioni vecchie cancellate. */
export async function db(): Promise<Archivio> {
  const a = await apri();
  const base = oggi();
  if (stato.pronto !== base) {
    stato.attesa ??= a
      .tx(async (e) => {
        await e.q("select pg_advisory_xact_lock(36000)");
        const [s] = await e.q<{ base: string }>("select base from stato where id = 1");
        if (s.base !== base) await semina(e, base, false);
      })
      .then(() => void (stato.pronto = base))
      .finally(() => (stato.attesa = undefined));
    await stato.attesa;
  }
  if (Date.now() - (stato.pulito ?? 0) > 10 * 60_000) {
    stato.pulito = Date.now();
    await cancellaVecchi(a, 23);
  }
  return a;
}

export async function ricomincia() {
  const a = await db();
  await a.tx(async (e) => {
    await e.q("select pg_advisory_xact_lock(36000)");
    await semina(e, oggi(), true);
  });
}

export const segnaCambio = (e: Esecutore) => e.q("update stato set rev = rev + 1 where id = 1");
