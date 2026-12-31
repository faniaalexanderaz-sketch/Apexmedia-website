/* Chiude in presentazione.bin il materiale commerciale (repository pubblico: mai in chiaro).
   Chiudere: node scripts/cifra-presentazione.mjs      Riaprire: node scripts/cifra-presentazione.mjs apri */
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { gzipSync, gunzipSync } from "node:zlib";

if (existsSync(".env.local") && !process.env.CHIAVE_MATERIALI) process.loadEnvFile(".env.local");
const chiave = Buffer.from(process.env.CHIAVE_MATERIALI ?? "", "hex");
if (chiave.length !== 32) throw new Error("Manca CHIAVE_MATERIALI.");
const FILE = ["prezzi.json", "uscita/genera.cjs", "uscita/scatti.cjs", "uscita/PizzaClub-Apex-Media.pdf"];
if (process.argv[2] === "apri") {
  const b = await readFile("presentazione.bin");
  const d = createDecipheriv("aes-256-gcm", chiave, b.subarray(0, 12));
  d.setAuthTag(b.subarray(12, 28));
  const v = JSON.parse(gunzipSync(Buffer.concat([d.update(b.subarray(28)), d.final()])).toString());
  await mkdir("presentazione/uscita", { recursive: true });
  for (const [n, x] of Object.entries(v)) await writeFile(`presentazione/${n}`, Buffer.from(x, "base64"));
} else {
  const v = {};
  for (const n of FILE) v[n] = (await readFile(`presentazione/${n}`)).toString("base64");
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", chiave, iv);
  const t = Buffer.concat([c.update(gzipSync(JSON.stringify(v))), c.final()]);
  await writeFile("presentazione.bin", Buffer.concat([iv, c.getAuthTag(), t]));
}
