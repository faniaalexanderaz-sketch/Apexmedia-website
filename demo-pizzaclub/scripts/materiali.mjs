/* Prima del build: apre materiali.bin e mette logo e foto in public/materiali. */
import { createDecipheriv } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";

if (existsSync(".env.local") && !process.env.CHIAVE_MATERIALI) process.loadEnvFile(".env.local");
const chiave = Buffer.from(process.env.CHIAVE_MATERIALI ?? "", "hex");
if (chiave.length !== 32) throw new Error("Manca CHIAVE_MATERIALI: senza, logo e foto non si aprono.");
const b = await readFile("materiali.bin");
const d = createDecipheriv("aes-256-gcm", chiave, b.subarray(0, 12));
d.setAuthTag(b.subarray(12, 28));
const file = JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString());
await mkdir("public/materiali", { recursive: true });
for (const [n, v] of Object.entries(file)) await writeFile(`public/materiali/${n}`, Buffer.from(v, "base64"));
console.log("Materiali pronti:", Object.keys(file).join(", "));
