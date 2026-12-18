#!/usr/bin/env node
/* Controllo traduzioni (npm run check:i18n):
   1. zh-CN.json e it-IT.json hanno esattamente le stesse chiavi;
   2. nessun testo è vuoto;
   3. ogni chiave scritta nel codice (k="...", tb("..."), label="...") esiste;
   4. le variabili tra graffe ({name}) sono le stesse nelle due lingue.
   Esce con errore se qualcosa non torna. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const zh = JSON.parse(readFileSync(join(root, "messages/zh-CN.json"), "utf8"));
const it = JSON.parse(readFileSync(join(root, "messages/it-IT.json"), "utf8"));

function flat(obj, prefix = "", out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith("_")) continue;
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object") flat(v, key, out);
    else out[key] = v;
  }
  return out;
}
const fz = flat(zh);
const fi = flat(it);
const problems = [];

for (const k of Object.keys(fz)) if (!(k in fi)) problems.push(`manca in it-IT.json: ${k}`);
for (const k of Object.keys(fi)) if (!(k in fz)) problems.push(`manca in zh-CN.json: ${k}`);
for (const [k, v] of Object.entries({ ...fz, ...fi })) if (typeof v !== "string" || !v.trim()) problems.push(`testo vuoto: ${k}`);

// variabili semplici {nome}; nei plurali ICU si controlla solo il nome della variabile
const vars = (s) => new Set([...String(s).matchAll(/\{\s*(\w+)\s*(?:,|\})/g)].map((m) => m[1]));
for (const k of Object.keys(fz)) {
  if (!(k in fi)) continue;
  const a = [...vars(fz[k])].sort().join(",");
  const b = [...vars(fi[k])].sort().join(",");
  if (a !== b) problems.push(`variabili diverse in ${k}: zh {${a}} · it {${b}}`);
}

// chiavi usate nel codice
function walk(dir, files = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, files);
    else if (/\.(tsx?|mjs)$/.test(n)) files.push(p);
  }
  return files;
}
const KEY = /^[a-z][A-Za-z0-9]*(\.[A-Za-z0-9_]+)+$/;
const patterns = [
  /\bk=["']([^"'$]+)["']/g,
  /\b(?:label|hint|error|title|emptyKey|confirm|body|okKey)=["']([^"'$]+)["']/g,
  /\b(?:tb|t|zh|it|toast|tPrimary|tBoth|tZh|tIt)\(\s*(?:mode,\s*)?["']([^"'$]+)["']/g,
  /\b(?:title|body|confirm|label|error|k):\s*["']([^"'$]+)["']/g,
  /\b(?:fail|fieldFail)\(\s*(?:["'][^"']+["'],\s*)?["']([^"'$]+)["']/g,
  // qualsiasi stringa che inizia con un gruppo di chiavi noto (anche dentro i ternari)
  /["'`]((?:nav|auth|profile|theme|data|common|clients?|visits|vouchers|packages|loyalty|home|fields|enum|errors|settings|users|stats|import|export|files|whatsapp|login|templates|log|backup|search|privacy|lang|calendar|pwa|kpi)\.[A-Za-z0-9_.]+)["'`]/g,
  /z\.[^;]*?["']((?:errors|clients|visits|vouchers|packages|loyalty|settings|users|import|files)\.[A-Za-z0-9_.]+)["']/g,
];
const used = new Map();
for (const f of walk(join(root, "src"))) {
  const src = readFileSync(f, "utf8");
  for (const re of patterns) {
    for (const m of src.matchAll(re)) {
      const key = m[1];
      if (!KEY.test(key)) continue;
      if (!used.has(key)) used.set(key, f.replace(root, ""));
    }
  }
}
for (const [k, f] of used) if (!(k in fz)) problems.push(`chiave usata ma non tradotta: ${k} (${f})`);

if (problems.length) {
  console.error(`check:i18n — ${problems.length} problemi:\n` + problems.map((p) => `  · ${p}`).join("\n"));
  process.exit(1);
}
console.log(`check:i18n — ok: ${Object.keys(fz).length} chiavi in entrambe le lingue, ${used.size} usate nel codice.`);
