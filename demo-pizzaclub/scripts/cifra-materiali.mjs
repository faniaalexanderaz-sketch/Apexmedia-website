/* Mette le immagini di .materiali/ in materiali.bin, cifrato (AES-256-GCM) con CHIAVE_MATERIALI.
   Il repository è pubblico e logo e foto sono del cliente: in chiaro qui non ci devono stare. */
import { createCipheriv, randomBytes } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";

const chiave = Buffer.from(process.env.CHIAVE_MATERIALI ?? "", "hex");
if (chiave.length !== 32) throw new Error("Manca CHIAVE_MATERIALI (64 cifre esadecimali).");
const file = {};
for (const n of (await readdir(".materiali")).sort()) file[n] = (await readFile(`.materiali/${n}`)).toString("base64");
const iv = randomBytes(12);
const c = createCipheriv("aes-256-gcm", chiave, iv);
const dati = Buffer.concat([c.update(JSON.stringify(file)), c.final()]);
await writeFile("materiali.bin", Buffer.concat([iv, c.getAuthTag(), dati]));
console.log("materiali.bin scritto:", Object.keys(file).join(", "));
