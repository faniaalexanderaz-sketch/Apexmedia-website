/* Render fermi della scena 3D: public/pose/*.webp e public/og.jpg.
   Servono come fondo prima che la scena sia pronta, a chi non ha il 3D (dispositivi deboli, movimento ridotto) e per l'anteprima.
   Uso: sito acceso su BASE (predefinito http://localhost:3417)  →  node scripts/pose.cjs [nome…] */
const { chromium } = require("playwright");
const sharp = require("sharp");
const path = require("node:path");
const fs = require("node:fs");

const BASE = process.env.BASE || "http://localhost:3417";
const FUORI = path.resolve("public/pose");
const W = 8.8;
const chiuso = {};
const socchiuso = { elastico: 1, apertura: 0.4, camera: 0.26, mix: 1, fermaSx: 0, fermaDx: 1 };
const POSE = [
  { nome: "chiuso-d", vp: [1600, 900], dpr: 1.5, stato: chiuso },
  { nome: "chiuso-t", vp: [820, 1100], dpr: 2, stato: chiuso },
  { nome: "chiuso-m", vp: [390, 844], dpr: 3, stato: chiuso },
  { nome: "socchiuso-d", vp: [1600, 900], dpr: 1.5, stato: socchiuso },
  { nome: "socchiuso-t", vp: [820, 1100], dpr: 2, stato: socchiuso },
  { nome: "socchiuso-m", vp: [390, 844], dpr: 3, stato: socchiuso },
  { nome: "tre-quarti", vp: [1600, 900], dpr: 1.5, stato: { vista: { pos: [W / 2 + 9, 8.5, 12], mira: [W / 2 - 0.4, 0, 0.2] } } },
  { nome: "costa", vp: [1600, 900], dpr: 1.5, stato: { vista: { pos: [-8.5, 4.2, 9.5], mira: [W / 2 - 1.5, 0, 0] } } },
  { nome: "oro", vp: [1200, 630], dpr: 2, stato: { vista: { pos: [W * 0.44 - 6.4, 7.4, 6.6], mira: [W * 0.44 - 0.9, 0, -0.9] } } },
  { nome: "aperto-d", vp: [1600, 900], dpr: 1.5, aperto: true, stato: { elastico: 1, apertura: 1, camera: 1, mix: 1, fermaSx: 0, fermaDx: 1 } },
];

(async () => {
  fs.mkdirSync(FUORI, { recursive: true });
  const solo = process.argv.slice(2);
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  for (const posa of POSE) {
    if (solo.length && !solo.includes(posa.nome)) continue;
    const ctx = await b.newContext({ viewport: { width: posa.vp[0], height: posa.vp[1] }, deviceScaleFactor: posa.dpr });
    const p = await ctx.newPage();
    await p.goto(`${BASE}/?statico=0&qa=1`, { waitUntil: "networkidle" });
    await p.getByRole("button", { name: "Senza audio" }).click();
    await p.waitForFunction(() => document.querySelector(".app.tred"), null, { timeout: 60000 });
    await p.addStyleTag({ content: ".barra,.eroe,.comando,.apex,.linguette,.sfoglia,.pagine,.cursore,.orecchia,.fondo img,.fondo .posa{display:none!important}" });
    await p.waitForTimeout(1200);
    await p.evaluate(async ({ stato, aperto }) => {
      const g = window.__gv;
      if (aperto) g.usaLibro.setState({ fase: "aperto" });
      if (stato.mix) {
        document.documentElement.dataset.volo = "1";
        await g.anim.prepara([0, 1]);
      }
      Object.assign(g.anim, stato);
      g.anim.invalida();
    }, { stato: posa.stato, aperto: !!posa.aperto });
    await p.waitForTimeout(1500);
    const png = await p.screenshot();
    await sharp(png).webp({ quality: 80 }).toFile(path.join(FUORI, `${posa.nome}.webp`));
    console.log(posa.nome);
    await ctx.close();
  }
  await b.close();
})();
