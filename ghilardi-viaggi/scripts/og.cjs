/* Immagine di anteprima 1200×630: il render "oro" della copertina con il nome in Petrona. Uso: node scripts/og.cjs */
const { chromium } = require("playwright");
const sharp = require("sharp");
const BASE = process.env.BASE || "http://localhost:3417";
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await p.goto(`${BASE}/istantanea?p=0`, { waitUntil: "networkidle" });
  await p.evaluate(() => {
    document.body.innerHTML = `
      <div style="position:fixed;left:0;top:0;width:700px;height:630px;background:#0f131a url(/pose/tre-quarti.webp) 46% 50%/auto 760px no-repeat"></div>
      <div style="position:fixed;left:700px;top:0;width:500px;height:630px;background:#0f131a;border-left:1px solid #2a3140"></div>
      <div style="position:fixed;left:756px;bottom:64px;width:390px;color:#efebe2;font-family:var(--serif)">
        <div style="font-family:var(--mono);font-size:15px;letter-spacing:.2em;text-transform:uppercase;color:#b49654">Alessandria · dal 1986</div>
        <div style="font-size:64px;line-height:1;margin-top:16px">Ghilardi<br>Viaggi</div>
        <div style="height:1px;background:#b49654;margin:24px 0 20px;width:120px"></div>
        <div style="font-size:24px;line-height:1.32;color:#d8d2c4">Viaggi su misura, viaggi di nozze e tour di gruppo. <i>Otto itinerari con il programma giorno per giorno.</i></div>
      </div>`;
  });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(800);
  await sharp(await p.screenshot()).jpeg({ quality: 86, mozjpeg: true }).toFile("public/og.jpg");
  await b.close();
  console.log("og.jpg");
})();
