// Rifà le 24 riprese statiche della medaglietta (public/medaglietta) e l'immagine Open Graph (public/og.jpg).
// 1. copiare pagina-prova.tsx.txt in src/app/prova/page.tsx
// 2. npm run dev -- -p 3111
// 3. node scripts/riprese/scatta.mjs
// 4. cancellare src/app/prova
import { chromium } from "playwright";
import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";

const pubblica = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "public");
const base = process.env.BASE ?? "http://localhost:3111";
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 1 });
for (const forma of ["cane", "gatto"]) {
  for (let i = 0; i < 12; i++) {
    const ang = ((i * Math.PI * 2) / 12).toFixed(5);
    await p.goto(`${base}/prova?forma=${forma}&ang=${ang}&vuota=1&subito=1`, { waitUntil: "networkidle", timeout: 90000 });
    await p.waitForSelector("body[data-pronta]", { timeout: 60000 });
    await p.waitForTimeout(1500);
    const buf = await p.screenshot({ clip: { x: 0, y: 0, width: 900, height: 900 }, omitBackground: true });
    await sharp(buf).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(path.join(pubblica, "medaglietta", `${forma}-${String(i).padStart(2, "0")}.webp`));
  }
}
await p.setViewportSize({ width: 1200, height: 630 });
await p.goto(`${base}/prova?og=1`, { waitUntil: "networkidle" });
await p.waitForSelector("body[data-pronta]");
await p.waitForTimeout(800);
await sharp(await p.screenshot({ clip: { x: 0, y: 0, width: 1200, height: 630 } })).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(pubblica, "og.jpg"));
await b.close();
console.log("Riprese rifatte.");
