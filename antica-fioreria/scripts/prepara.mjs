/* Prima di ogni avvio e di ogni build:
   1. copia i fogli di stile in public/css (li usa la tavola di stile /stile, che è HTML puro);
   2. copia il catalogo accanto al pannello della bottega, che lo legge come script;
   3. rigenera il feed di Google Merchant Center con gli indirizzi nuovi delle composizioni. */
import { createRequire } from "node:module";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const radice = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const C = require("../catalogo/prodotti.js");
const indirizzi = JSON.parse(await readFile(join(radice, "catalogo/indirizzi.json"), "utf8"));
const DOMINIO = "https://anticafioreriadelcentro.it";

await mkdir(join(radice, "public/css"), { recursive: true });
for (const f of ["variabili.css", "base.css", "componenti.css"]) {
  await copyFile(join(radice, "src/stili", f), join(radice, "public/css", f));
}

await mkdir(join(radice, "public/gestione"), { recursive: true });
await copyFile(join(radice, "catalogo/prodotti.js"), join(radice, "public/gestione/prodotti.js"));

/* Feed di Google Merchant Center: resta quello di oggi (stessi identificativi, titoli e categorie, che Merchant
   Center conosce già). Cambiano solo gli indirizzi delle schede e i prezzi, riletti dal catalogo.
   Le immagini aggiuntive non sono più pubblicate e vengono tolte. */
const sorgente = await readFile(join(radice, "catalogo/feed-google.xml"), "utf8");
let quante = 0;
const feed = sorgente.replace(/<item>[\s\S]*?<\/item>/g, (voce) => {
  const id = /<g:id>([^<]+)<\/g:id>/.exec(voce)?.[1];
  const p = id && C.afcProdotto(id);
  if (!p || !indirizzi[id]) throw new Error(`Feed: composizione sconosciuta «${id}»`);
  const taglia = /[?&](?:amp;)?taglia=([A-Za-z0-9]+)/.exec(voce)?.[1] ?? null;
  // senza taglia nell'indirizzo vale la prima del catalogo (o la taglia unica)
  const prezzo = C.afcPrezzoProdotto(p, taglia || (p.tagliaUnica ? "U" : (p.taglie || C.AFC_TAGLIE)[0].id));
  if (!(prezzo > 0)) throw new Error(`Feed: prezzo mancante per «${id}»`);
  quante++;
  return voce
    .replace(/<g:link>[^<]*<\/g:link>/, `<g:link>${DOMINIO}/composizioni/${indirizzi[id]}${taglia ? `?taglia=${taglia}` : ""}</g:link>`)
    .replace(/^(\s*)<g:price>[^<]*<\/g:price>\s*$/m, `$1<g:price>${prezzo.toFixed(2)} EUR</g:price>`)
    .replace(/^\s*<g:additional_image_link>[^<]*<\/g:additional_image_link>\s*\n/gm, "");
});
await mkdir(join(radice, "public/merchant-center"), { recursive: true });
await writeFile(join(radice, "public/merchant-center/feed-google.xml"), feed);
console.log(`prepara: fogli di stile copiati, feed con ${quante} composizioni`);
