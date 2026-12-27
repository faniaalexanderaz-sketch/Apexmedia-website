// Prova la password all'apertura sull'app vera: senza password niente passa, con quella giusta si entra.
const { _electron } = require("playwright");
const path = require("node:path"); const fs = require("node:fs");
const OUT = path.resolve(process.argv[2] || "/tmp/prova-blocco");
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
let ok = 0, tot = 0; const c = (n, v, d = "") => { tot++; if (v) ok++; console.log(`${v ? "OK  " : "NO  "} ${n}${d ? " — " + d : ""}`); };
const APP = path.resolve(__dirname, ".."); const LINUX = process.platform === "linux";
const apri = () => _electron.launch({ timeout: 60000,
  executablePath: path.join(APP, "node_modules", "electron", "dist", LINUX ? "electron" : "Electron.app/Contents/MacOS/Electron"),
  args: [APP, ...(LINUX ? ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [])],
  env: { ...process.env, APEX_CUT_PROGETTI: path.join(OUT, "progetti"), APEX_CUT_DATI: path.join(OUT, "dati"), APEX_CUT_BLOCCO: "1" } });
(async () => {
  let app = await apri(); let w = await app.firstWindow();
  await w.waitForSelector('[data-prova="porta"]');
  c("al primo avvio chiede di scegliere una password", (await w.textContent("h1")).includes("Scegli"));
  c("prima della password il motore non risponde", (await w.evaluate(() => window.apex.chiedi({ tipo: "progetti.elenco" }))).ok === false);
  c("prima della password non si legge lo stato della chiave", (await w.evaluate(() => window.apex.chiave.stato())).ok === false);
  await w.fill('[data-prova="porta-password"]', "abc"); await w.fill('[data-prova="porta-ripeti"]', "abc"); await w.click('[data-prova="porta-entra"]');
  c("password corta rifiutata", (await w.textContent(".porta-errore")).includes("6 caratteri"));
  await w.fill('[data-prova="porta-password"]', "girasole-42"); await w.fill('[data-prova="porta-ripeti"]', "girasole-43"); await w.click('[data-prova="porta-entra"]');
  c("password diverse rifiutate", (await w.textContent(".porta-errore")).includes("uguali"));
  await w.screenshot({ path: path.join(OUT, "01-scegli.png") });
  await w.fill('[data-prova="porta-ripeti"]', "girasole-42"); await w.click('[data-prova="porta-entra"]');
  await w.waitForSelector("text=Impostazioni", { timeout: 30000 });
  c("dopo averla scelta si entra", true);
  c("da dentro il motore risponde", (await w.evaluate(() => window.apex.chiedi({ tipo: "progetti.elenco" }))).ok === true);
  const f = fs.readFileSync(path.join(OUT, "dati", "accesso.json"), "utf8");
  c("su disco c'è solo l'impronta, non la password", !f.includes("girasole") && f.includes("impronta"));
  await app.close();
  app = await apri(); w = await app.firstWindow();
  await w.waitForSelector('[data-prova="porta"]');
  c("alla riapertura chiede la password", (await w.textContent("h1")).includes("Scrivi"));
  c("bloccata: il motore non risponde", (await w.evaluate(() => window.apex.chiedi({ tipo: "progetti.elenco" }))).ok === false);
  await w.fill('[data-prova="porta-password"]', "sbagliata"); await w.click('[data-prova="porta-entra"]');
  await w.waitForSelector(".porta-errore");
  c("password sbagliata: resta chiusa", (await w.textContent(".porta-errore")).includes("sbagliata") && await w.isVisible('[data-prova="porta"]'));
  await w.screenshot({ path: path.join(OUT, "02-bloccata.png") });
  for (let i = 0; i < 4; i++) await w.evaluate(() => window.apex.accesso.sblocca("no"));
  const r = await w.evaluate(() => window.apex.accesso.sblocca("girasole-42"));
  c("dopo 5 errori anche quella giusta deve aspettare", r.ok === false && /Troppi/.test(r.errore.messaggio));
  await app.close();
  app = await apri(); w = await app.firstWindow();
  await w.waitForSelector('[data-prova="porta"]');
  await w.fill('[data-prova="porta-password"]', "girasole-42"); await w.click('[data-prova="porta-entra"]');
  await w.waitForSelector("text=Impostazioni", { timeout: 30000 });
  c("con la password giusta si entra", true);
  await app.close();
  console.log(`${ok} su ${tot} controlli passati. Immagini in ${OUT}`); process.exit(ok === tot ? 0 : 1);
})().catch((e) => { console.error("ERRORE", e); process.exit(1); });
