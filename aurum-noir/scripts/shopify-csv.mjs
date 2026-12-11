// Esporta il catalogo d'esempio in un CSV importabile da Shopify
// (Admin → Prodotti → Importa). Uso: npm run shopify:csv  →  shopify-prodotti.csv
// Il nome-handle di Shopify deve restare uguale allo slug: il sito unisce i dati così.
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const radice = new URL("..", import.meta.url).pathname;
const tmp = mkdtempSync(join(tmpdir(), "an-csv-"));
const compila = (sorgente, destinazione, sostituzioni = []) => {
  let js = ts.transpileModule(readFileSync(join(radice, sorgente), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  for (const [da, a] of sostituzioni) js = js.replaceAll(da, a);
  writeFileSync(join(tmp, destinazione), js);
};
compila("src/lib/site.ts", "site.mjs");
compila("src/lib/catalog/data.ts", "data.mjs", [['from "../site"', 'from "./site.mjs"']]);
const { PRODOTTI, CATEGORIE } = await import(pathToFileURL(join(tmp, "data.mjs")).href);

const COLONNE = [
  "Handle", "Title", "Body (HTML)", "Vendor", "Type", "Tags", "Published",
  "Option1 Name", "Option1 Value", "Variant SKU", "Variant Grams", "Variant Inventory Tracker",
  "Variant Inventory Qty", "Variant Inventory Policy", "Variant Fulfillment Service", "Variant Price",
  "Variant Requires Shipping", "Variant Taxable", "Variant Weight Unit", "Status",
  "Conservazione (product.metafields.custom.conservazione)",
  "Origine (product.metafields.custom.origine)",
  "CITES (product.metafields.custom.cites)",
];
const cella = (v) => {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};
const html = (s) => `<p>${s.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</p>`;

const righe = [COLONNE];
for (const p of PRODOTTI) {
  if (p.tipo === "servizio") continue; // i servizi si richiedono al Concierge, non si vendono a carrello
  const categoria = CATEGORIE.find((c) => c.id === p.categoria)?.nome ?? p.categoria;
  p.varianti.forEach((v, i) => {
    const prima = i === 0;
    righe.push([
      p.slug,
      prima ? p.nome : "",
      prima ? html(p.descrizione) : "",
      prima ? "Aurum Noir" : "",
      prima ? categoria : "",
      prima ? [p.categoria, ...p.occasioni, p.conservazione, p.riserva ? "riserva" : ""].filter(Boolean).join(", ") : "",
      prima ? "TRUE" : "",
      prima ? "Formato" : "",
      v.label,
      v.id.startsWith(p.slug) ? v.id : `${p.slug}-${v.id}`,
      v.grammi ?? 0,
      "shopify",
      v.stock,
      "deny",
      "manual",
      (v.prezzo / 100).toFixed(2),
      "TRUE",
      "TRUE",
      "g",
      prima ? "active" : "",
      prima ? p.conservazione : "",
      prima ? p.tracciabilita.origine : "",
      prima ? (p.tracciabilita.cites ?? "") : "",
    ]);
  });
}
const out = join(radice, "shopify-prodotti.csv");
writeFileSync(out, righe.map((r) => r.map(cella).join(",")).join("\n") + "\n");
console.log(`Scritte ${righe.length - 1} righe (varianti) in ${out}`);
