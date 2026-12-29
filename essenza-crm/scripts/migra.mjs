/* Eseguito prima di `next build` (e con `npm run db:migrate`).
   1. Copia le migrazioni di ./drizzle in src/db/migrazioni.generated.ts
      (servono alla modalità demo/sviluppo, che usa PGlite senza leggere file).
   2. Se c'è un database vero (DATABASE_URL o POSTGRES_URL) applica le migrazioni mancanti. */
import fs from "node:fs";
import path from "node:path";

const dir = path.resolve("drizzle");
const journal = JSON.parse(fs.readFileSync(path.join(dir, "meta/_journal.json"), "utf8"));
const migrazioni = journal.entries.map((e) => ({ tag: e.tag, sql: fs.readFileSync(path.join(dir, `${e.tag}.sql`), "utf8") }));
fs.writeFileSync(
  "src/db/migrazioni.generated.ts",
  "/* Generato da scripts/migra.mjs a partire da ./drizzle. Non modificare a mano. */\n" +
    `export const MIGRAZIONI: { tag: string; sql: string }[] = ${JSON.stringify(migrazioni, null, 1)};\n`,
);
console.log(`[migra] ${migrazioni.length} migrazioni copiate per la modalità demo`);

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) {
  console.log("[migra] nessun DATABASE_URL: salto le migrazioni (modalità demo)");
} else {
  const { default: pg } = await import("pg");
  const { drizzle } = await import("drizzle-orm/node-postgres");
  const { migrate } = await import("drizzle-orm/node-postgres/migrator");
  const pool = new pg.Pool({ connectionString: url });
  await migrate(drizzle(pool), { migrationsFolder: dir });
  await pool.end();
  console.log("[migra] database aggiornato");
}
