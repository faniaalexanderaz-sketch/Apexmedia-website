// Prova dell'app vera per il collegamento a Higgsfield, contro un finto server sullo stesso computer:
// Collega (registrazione, accesso, PKCE), saldo visibile, preventivo, niente generazione senza clic, foto generata e scaricata,
// gettoni che si rinnovano da soli, accesso rifiutato, Scollega, e nessun gettone in chiaro su disco.
// Uso:  xvfb-run -a -s "-screen 0 1600x1000x24" node strumenti/prova-higgsfield.cjs [cartella-risultati]
const { _electron } = require("playwright");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { avvia } = require("./finto-higgsfield.cjs");

const APP = path.resolve(__dirname, "..");
const OUT = path.resolve(process.argv[2] ?? path.join(os.tmpdir(), "apex-cut-prova-higgsfield"));
const LINUX = process.platform === "linux";
const esiti = [];
function controlla(nome, ok, dettaglio = "") { esiti.push({ nome, ok }); console.log(`${ok ? "OK  " : "NO  "} ${nome}${dettaglio ? ` — ${dettaglio}` : ""}`); }
function tuttiIFile(dir) { return fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? tuttiIFile(path.join(dir, e.name)) : [path.join(dir, e.name)])) : []; }

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const finto = await avvia({ attese: 2 });
  const dati = path.join(OUT, "dati");
  const lancia = () => _electron.launch({
    executablePath: path.join(APP, "node_modules", "electron", "dist", LINUX ? "electron" : "Electron.app/Contents/MacOS/Electron"),
    args: [APP, ...(LINUX ? ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [])],
    env: { ...process.env, APEX_CUT_PROGETTI: path.join(OUT, "progetti"), APEX_CUT_DATI: dati, APEX_CUT_HIGGSFIELD_PROVA: finto.indirizzo }, timeout: 60000,
  });
  const app = await lancia();
  const errori = [];
  const w = await app.firstWindow();
  w.on("pageerror", (e) => errori.push(e.message));
  w.on("console", (m) => { if (m.type() === "error") errori.push(m.text()); });
  await w.waitForSelector(".inizio"); await w.click('[data-prova="a-mano"]'); await w.waitForSelector("#campo-video");
  await w.click(".inizio button:has-text('Impostazioni')");
  await w.waitForSelector(".higgsfield");
  const testo = (sel) => w.locator(sel).innerText();

  await w.waitForFunction(() => document.querySelector("[data-prova=higgsfield-stato]")?.textContent !== "…");
  controlla("all'inizio non è collegato", /Non collegato/.test(await testo("[data-prova=higgsfield-stato]")));
  await w.screenshot({ path: path.join(OUT, "01-non-collegato.png") });

  // accesso rifiutato: resta scollegato e lo dice
  finto.st.rifiuta = true;
  await w.click("[data-prova=higgsfield-collega]");
  await w.waitForSelector("[data-prova=higgsfield-errore]", { timeout: 20000 });
  controlla("accesso rifiutato: errore chiaro, resta scollegato", /non ha autorizzato/.test(await testo("[data-prova=higgsfield-errore]")) && /Non collegato/.test(await testo("[data-prova=higgsfield-stato]")));
  finto.st.rifiuta = false;

  // Collega
  await w.click("[data-prova=higgsfield-collega]");
  await w.waitForSelector("[data-prova=higgsfield-saldo]", { timeout: 20000 });
  controlla("Collega: collegato", /Collegato al tuo account \(piano plus\)/.test(await testo("[data-prova=higgsfield-stato]")), await testo("[data-prova=higgsfield-stato]"));
  controlla("saldo visibile: 13,42 crediti", /13,42 crediti/.test(await testo("[data-prova=higgsfield-saldo]")), await testo("[data-prova=higgsfield-saldo]"));
  controlla("il ritorno dell'accesso è su 127.0.0.1 con porta casuale", /^http:\/\/127\.0\.0\.1:\d+\/ritorno$/.test(finto.st.ritorni[0]));
  controlla("elenco strumenti letto dal server", finto.st.chiamate.some((c) => c.name === "balance"));
  await w.screenshot({ path: path.join(OUT, "02-collegato-saldo.png") });

  // preventivo: nessuna generazione finché non clicco Genera
  await w.click("[data-prova=higgsfield-costo]");
  await w.waitForSelector("[data-prova=higgsfield-preventivo]");
  const prev = await testo("[data-prova=higgsfield-preventivo]");
  controlla("preventivo: costo, saldo ora e dopo", /Costa 0,5 crediti/.test(prev) && /ora 13,42 crediti/.test(prev) && /dopo 12,92 crediti/.test(prev), prev.split("\n")[0]);
  controlla("senza clic non parte niente", finto.st.generazioni === 0);
  const stima = finto.st.chiamate.find((c) => c.name === "estimate_image_cost");
  controlla("il preventivo usa il modello del file di configurazione e il 9:16", stima?.a.params.model === "nano_banana_3" && stima.a.params.aspect_ratio === "9:16");
  await w.screenshot({ path: path.join(OUT, "03-preventivo.png") });
  // un identificativo inventato non fa partire niente
  const falso = await w.evaluate(() => window.apex.chiedi({ tipo: "higgsfield.foto.genera", preventivo: "0123456789abcdef" }));
  controlla("un preventivo inventato viene rifiutato", falso.ok === false && finto.st.generazioni === 0);

  await w.click("[data-prova=higgsfield-genera]");
  await w.waitForSelector("[data-prova=higgsfield-foto] img, [data-prova=higgsfield-errore-foto]", { timeout: 30000 }).catch(async () => { await w.screenshot({ path: path.join(OUT, "blocco.png") }); console.log("BLOCCO", JSON.stringify(finto.st.chiamate.slice(-4)), await testo(".higgsfield")); });
  if (await w.locator("[data-prova=higgsfield-errore-foto]").count()) console.log("ERRORE FOTO:", await testo("[data-prova=higgsfield-errore-foto]"), JSON.stringify(finto.st.chiamate.slice(-3)));
  controlla("una sola generazione partita", finto.st.generazioni === 1);
  const archivio = path.join(dati, "agente", "higgsfield", "archivio");
  const scaricati = tuttiIFile(archivio);
  controlla("foto scaricata sul computer", scaricati.length === 1 && scaricati[0].endsWith(".png") && fs.readFileSync(scaricati[0]).subarray(1, 4).toString() === "PNG", scaricati.map((f) => path.basename(f)).join(", "));
  const registro = JSON.parse(fs.readFileSync(path.join(dati, "agente", "higgsfield", "lavori.json"), "utf8"));
  controlla("il lavoro pagato è nel registro, scaricato", registro.length === 1 && registro[0].stato === "scaricato" && registro[0].costo === 0.5);
  controlla("la foto si vede nella finestra", await w.locator("[data-prova=higgsfield-foto] img").evaluate((i) => i.naturalWidth === 90 && i.naturalHeight === 160));
  await w.waitForFunction(() => /12,92/.test(document.querySelector("[data-prova=higgsfield-saldo]")?.textContent ?? ""), null, { timeout: 10000 }).catch(() => {});
  controlla("saldo aggiornato dopo la foto: 12,92", /12,92 crediti/.test(await testo("[data-prova=higgsfield-saldo]")));
  await w.screenshot({ path: path.join(OUT, "04-foto-generata.png") });

  // i gettoni scadono: si rinnovano da soli, senza riaprire il browser
  const prima = finto.st.autorizzazioni;
  finto.scadi();
  await w.locator("[data-prova=higgsfield-saldo] button").click();
  await w.waitForTimeout(2500);
  controlla("gettone scaduto: rinnovato da solo", finto.st.rinnovi === 1 && finto.st.autorizzazioni === prima && /Collegato/.test(await testo("[data-prova=higgsfield-stato]")), `rinnovi ${finto.st.rinnovi}`);

  // niente gettoni in chiaro su disco, né nella finestra
  const segreti = /accesso-[0-9a-f]{24}|rinnovo-[0-9a-f]{24}/;
  const sporchi = tuttiIFile(OUT).filter((f) => { try { return !/\.png$/.test(f) && fs.statSync(f).size < 5e6 && segreti.test(fs.readFileSync(f, "latin1")); } catch { return false; } });
  controlla("nessun gettone in chiaro nei file dell'app", sporchi.length === 0, sporchi.map((f) => path.relative(OUT, f)).join(", "));
  const pagina = await w.evaluate(() => document.documentElement.outerHTML + JSON.stringify(Object.keys(window.apex)));
  controlla("nessun gettone arriva alla finestra", !segreti.test(pagina));
  const stato = await w.evaluate(() => window.apex.chiedi({ tipo: "higgsfield.stato" }));
  controlla("lo stato per la finestra non contiene gettoni", !segreti.test(JSON.stringify(stato)));

  // Scollega
  await w.click("[data-prova=higgsfield-scollega]");
  await w.waitForSelector("[data-prova=higgsfield-collega]");
  controlla("Scollega: torna non collegato", /Non collegato/.test(await testo("[data-prova=higgsfield-stato]")));
  const dopo = await w.evaluate(() => window.apex.chiedi({ tipo: "higgsfield.foto.preventivo", richiesta: "una foto" }));
  controlla("da scollegato non si chiede niente a Higgsfield", dopo.ok === false && /non è collegato/.test(dopo.errore.messaggio));

  controlla("nessun errore nella finestra", errori.length === 0, errori.slice(0, 3).join(" | "));
  await app.close(); await finto.chiudi();
  const no = esiti.filter((e) => !e.ok);
  console.log(`\n${esiti.length - no.length}/${esiti.length} controlli passati`);
  process.exit(no.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
