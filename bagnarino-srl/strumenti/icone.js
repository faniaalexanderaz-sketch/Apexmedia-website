/**
 * Esporta in PNG il logo e le icone a partire dagli SVG generati da strumenti/logo.py.
 * Serve Playwright (già presente nell'ambiente di lavoro).
 *
 * Uso:  python3 strumenti/logo.py && node strumenti/icone.js
 * Scrive: src/app/apple-icon.png (180), public/brand/bagnarino-srl/*.png
 */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const radice = path.join(__dirname, "..");
const marchio = path.join(radice, "public/brand/bagnarino-srl");

async function png(pagina, svg, larghezza, altezza, uscita, sfondo) {
  await pagina.setViewportSize({ width: larghezza, height: altezza });
  await pagina.setContent(
    `<body style="margin:0;background:${sfondo || "transparent"};display:grid;place-items:center;width:${larghezza}px;height:${altezza}px">${svg.replace(
      "<svg ",
      `<svg style="display:block;width:100%;height:100%" `,
    )}</body>`,
  );
  await pagina.screenshot({ path: uscita, omitBackground: !sfondo });
  console.log("scritto", path.relative(radice, uscita));
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const icona = fs.readFileSync(path.join(marchio, "bagnarino-srl-icona.svg"), "utf8");
  await png(p, icona, 180, 180, path.join(radice, "src/app/apple-icon.png"), "#F1EBE0");
  await png(p, icona, 512, 512, path.join(marchio, "bagnarino-srl-icona-512.png"), "#F1EBE0");
  const orizzontale = fs.readFileSync(path.join(marchio, "bagnarino-srl-orizzontale.svg"), "utf8");
  const [, , w, h] = orizzontale.match(/viewBox="([\d.-]+) ([\d.-]+) ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
  const L = 2400;
  await png(p, orizzontale, L, Math.round((L * h) / w), path.join(marchio, "bagnarino-srl-orizzontale.png"));
  await b.close();
})();
