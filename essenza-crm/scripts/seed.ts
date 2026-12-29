/* npm run db:seed — riempie un database VUOTO di sviluppo o anteprima con i dati di prova.
   Non parte mai in produzione (VERCEL_ENV=production) e mai su un database che ha già utenti. */
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "../src/db/schema";
import { seed } from "../src/db/seed";
import type { Db } from "../src/db/index";

async function main() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw new Error("Serve DATABASE_URL di un database di prova");
  if (process.env.VERCEL_ENV === "production") throw new Error("Dati di prova vietati in produzione");

  const pool = new pg.Pool({ connectionString: url });
  const db = drizzle(pool, { schema }) as unknown as Db;
  const { rows } = await pool.query<{ n: number }>("SELECT count(*)::int AS n FROM users");
  if (rows[0].n > 0) {
    console.log("Il database ha già utenti: non tocco niente.");
  } else {
    await seed(db);
    console.log("Dati di prova inseriti (password demo: essenza-demo-2026).");
  }
  await pool.end();
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
