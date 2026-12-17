/* Fotografa ogni pagina a misura di progetto: public/istantanee/{d,m}/NN[-variante].webp
   Uso: con il sito acceso su BASE (predefinito http://localhost:3417)  →  node scripts/istantanee.cjs */
const { chromium } = require("playwright");
const sharp = require("sharp");
const path = require("node:path");
const fs = require("node:fs");

const BASE = process.env.BASE || "http://localhost:3417";
const MISURE = { d: [560, 740, 1.5], m: [360, 600, 2] };
const GRUPPI = { a: ["giappone", "islanda", "puglia", "fiordi"], b: ["marocco", "peru", "namibia", "srilanka"] };

(async () => {
  const b = await chromium.launch();
  for (const f of Object.keys(MISURE)) {
    const [w, h, dpr] = MISURE[f];
    const dir = path.resolve(`public/istantanee/${f}`);
    fs.mkdirSync(dir, { recursive: true });
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
    const p = await ctx.newPage();
    const scatta = async (indice, nome, extra = "") => {
      await p.goto(`${BASE}/istantanea?p=${indice}&f=${f}${extra}`, { waitUntil: "networkidle" });
      await p.waitForSelector(".pg:not([hidden])");
      await p.evaluate(() => document.fonts.ready);
      // le foto sono pigre: si aspetta che quelle visibili abbiano finito
      await p.waitForFunction(() => [...document.querySelectorAll(".pg img")].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 15000 }).catch(() => {});
      await p.waitForTimeout(350);
      const png = await p.screenshot({ clip: { x: 0, y: 0, width: w, height: h } });
      await sharp(png).webp({ quality: 82 }).toFile(path.join(dir, `${nome}.webp`));
      process.stdout.write(`${f}/${nome} `);
    };
    for (let i = 0; i < 18; i++) {
      const n = String(i).padStart(2, "0");
      if (i === 4 || i === 6) {
        await scatta(i, n, "&t=0");
        await scatta(i, `${n}-t`, "&t=1");
      } else if (i === 5 || i === 7) {
        for (const v of GRUPPI[i === 5 ? "a" : "b"]) await scatta(i, `${n}-${v}`, `&v=${v}`);
      } else await scatta(i, n);
    }
    await ctx.close();
  }
  await b.close();
  console.log("\nfatto");
})();
