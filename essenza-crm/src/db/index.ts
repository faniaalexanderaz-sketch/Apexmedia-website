import "server-only";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

/* =============================================================
   Connessione al database.
   - Produzione: DATABASE_URL (o POSTGRES_URL), creato collegando Neon
     dal Marketplace di Vercel (regione Frankfurt). Driver node-postgres.
   - Sviluppo senza database: DB_LOCAL_DIR=.pglite salva su disco con PGlite.
   - Nessuna delle due (preview): MODALITÀ DEMO, PGlite in memoria con i
     dati di prova. Si azzera a ogni riavvio del server.
   ============================================================= */

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

declare global {
  var __essenzaDb: Promise<Db> | undefined;
}

export function databaseUrl(): string | undefined {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || undefined;
}

/** Sito di produzione (Vercel) senza database collegato: il gestionale non parte e
    NON mostra mai i clienti di prova. Si sblocca collegando Neon (DATABASE_URL). */
export function missingProductionDb(): boolean {
  const env = process.env.VERCEL_ENV || process.env.VERCEL_TARGET_ENV;
  return env === "production" && !databaseUrl();
}

export function isDemo(): boolean {
  return !databaseUrl() && !process.env.DB_LOCAL_DIR && !missingProductionDb();
}

async function pglite(dir?: string): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  const { pg_trgm } = await import("@electric-sql/pglite/contrib/pg_trgm");
  const { drizzle } = await import("drizzle-orm/pglite");
  const client = await PGlite.create({ dataDir: dir, extensions: { pg_trgm } });
  await client.exec(`CREATE TABLE IF NOT EXISTS __migrazioni (tag text PRIMARY KEY, at timestamptz DEFAULT now())`);
  const done = new Set((await client.query<{ tag: string }>(`SELECT tag FROM __migrazioni`)).rows.map((r) => r.tag));
  const { MIGRAZIONI } = await import("./migrazioni.generated");
  for (const m of MIGRAZIONI) {
    if (done.has(m.tag)) continue;
    for (const stmt of m.sql.split("--> statement-breakpoint")) {
      const s = stmt.trim();
      if (s) await client.exec(s);
    }
    await client.query(`INSERT INTO __migrazioni (tag) VALUES ($1)`, [m.tag]);
  }
  const db = drizzle(client, { schema }) as unknown as Db;
  const { rows } = await client.query<{ n: number }>(`SELECT count(*)::int AS n FROM users`);
  if (missingProductionDb()) {
    // in produzione i dati di prova non entrano mai: solo listino e modelli dei messaggi
    const { ensureBaseData } = await import("./base-data");
    await ensureBaseData(db);
  } else if (rows[0].n === 0) {
    const { seed } = await import("./seed");
    await seed(db);
  }
  return db;
}

async function create(): Promise<Db> {
  const url = databaseUrl();
  if (url) {
    const { Pool } = await import("pg");
    const { drizzle } = await import("drizzle-orm/node-postgres");
    const pool = new Pool({ connectionString: url, max: 5 });
    const db = drizzle(pool, { schema }) as unknown as Db;
    const { ensureBaseData } = await import("./base-data");
    await ensureBaseData(db);
    return db;
  }
  return pglite(process.env.DB_LOCAL_DIR || undefined);
}

export function getDb(): Promise<Db> {
  if (!globalThis.__essenzaDb) {
    globalThis.__essenzaDb = create().catch((e) => {
      globalThis.__essenzaDb = undefined;
      throw e;
    });
  }
  return globalThis.__essenzaDb;
}

export { schema };
