// Prova dell'app vera per stili ed elementi nuovi: tre scene, numero che sale, grafico e telefono dal pannello,
// poi ogni stile con un clic, con Annulla, e una foto dell'anteprima per ognuno.
// Uso:  node strumenti/prova-stili.cjs [cartella-risultati]      (su Linux senza schermo: xvfb-run -a -s "-screen 0 1600x1000x24" node ...)
const { _electron } = require("playwright");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");

const APP = path.resolve(__dirname, "..");
const OUT = path.resolve(process.argv[2] ?? path.join(os.tmpdir(), "apex-cut-prova-stili"));
const LINUX = process.platform === "linux";
const STILI = ["manifesto", "apex", "notte", "editoriale", "prova", "prodotto", "diretto", "artigiano"];
const esiti = [];
function controlla(nome, ok, dettaglio = "") { esiti.push({ nome, ok }); console.log(`${ok ? "OK  " : "NO  "} ${nome}${dettaglio ? ` — ${dettaglio}` : ""}`); }

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const progetti = path.join(OUT, "progetti");
  // una schermata finta da mettere nel telefono (righe e colori, nessun marchio)
  const schermata = path.join(OUT, "schermata.png");
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "testsrc2=size=600x1300:rate=1:duration=1", "-frames:v", "1", schermata]);

  const app = await _electron.launch({
    executablePath: path.join(APP, "node_modules", "electron", "dist", LINUX ? "electron" : "Electron.app/Contents/MacOS/Electron"),
    args: [APP, ...(LINUX ? ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [])],
    env: { ...process.env, APEX_CUT_PROGETTI: progetti, APEX_CUT_DATI: path.join(OUT, "dati") }, timeout: 60000,
  });
  const errori = [];
  const w = await app.firstWindow();
  w.on("pageerror", (e) => errori.push(e.message));
  w.on("console", (m) => { if (m.type() === "error") errori.push(m.text()); });
  const pronta = () => w.waitForFunction(() => { const l = [...document.querySelectorAll(".tela hyperframes-player")]; return l.length === 1 && !l[0].classList.contains("in-arrivo") && l[0].assetsReady; }, null, { timeout: 60000 }).then(() => true, () => false);
  const foto = async (nome) => { await pronta(); await w.waitForTimeout(700); await w.screenshot({ path: path.join(OUT, nome) }); };
  const fotoAnteprima = async (nome) => { await pronta(); await w.waitForTimeout(700); await w.locator(".tela").screenshot({ path: path.join(OUT, nome) }); };

  await w.waitForSelector(".inizio"); await w.click('[data-prova="a-mano"]'); await w.waitForSelector("#campo-video");
  await w.fill("#campo-video", "Prova stili");
  await w.click("text=15 s");
  await w.click("button:has-text('Monta a mano')");
  await w.waitForSelector(".editor");
  const cartella = path.join(progetti, fs.readdirSync(progetti).find((d) => fs.existsSync(path.join(progetti, d, "progetto.json"))));
  const leggi = () => JSON.parse(fs.readFileSync(path.join(cartella, "progetto.json"), "utf8"));
  const scene = () => Object.values(leggi().clip).filter((c) => c.tipo === "scena").sort((a, b) => a.inizio - b.inizio);
  const aspetta = async (cond, ms = 6000) => { const fine = Date.now() + ms; while (Date.now() < fine) { try { if (cond()) return true; } catch { /* file a meta' scrittura */ } await w.waitForTimeout(120); } return false; };

  // la schermata entra in libreria
  await w.evaluate((v) => window.apex.chiedi({ tipo: "media.importa", percorsi: [v] }), schermata);
  await w.waitForSelector(".media-voce:not(.in-lavoro)", { timeout: 120000 });

  // tre scene attaccate dall'inizio
  const PAROLE = [["Like", "non pagano le bollette"], ["+38%", "richieste in tre mesi"], ["Clienti", "non applausi"]];
  await w.keyboard.press("Home");
  for (const [k, [parola, frase]] of PAROLE.entries()) {
    await w.click("button:has-text('Scena collage')");
    await w.waitForFunction((n) => document.querySelectorAll(".clip.tipo-scena").length === n, k + 1);
    await w.fill(".ispettore input[type=text]", parola);
    await w.locator(".ispettore input[type=text]").first().blur();
    await w.fill(".ispettore textarea", frase);
    await w.locator(".ispettore textarea").blur();
    await aspetta(() => scene()[k]?.scena.frase === frase);
  }
  controlla("tre scene attaccate", scene().length === 3 && scene()[1].inizio === scene()[0].durata, scene().map((c) => `${c.scena.parola.testo}@${c.inizio}`).join(" "));

  // seconda scena: numero che sale nella parola, un numero su cartellino, un grafico, un telefono con la schermata
  await w.locator(".clip.tipo-scena").nth(1).click();
  await w.waitForSelector(".ispettore h2:has-text('Scena collage')");
  const spunta = w.locator(".ispettore label.spunta:has-text('Il numero sale da zero') input");
  controlla("la spunta «Il numero sale da zero» c'e' solo dove la parola ha un numero", (await spunta.count()) === 1);
  await spunta.click(); // la spunta cambia quando il motore risponde: si aspetta il file, non la casella
  await aspetta(() => scene()[1].scena.parola.conta === true);
  const nPrima = scene()[1].scena.elementi.length;
  await w.click(".ispettore button:has-text('Numero che sale')");
  await aspetta(() => scene()[1].scena.elementi.length === nPrima + 1);
  await w.click(".ispettore button:has-text('Grafico')");
  await aspetta(() => scene()[1].scena.elementi.length === nPrima + 2);
  await w.click(".ispettore button:has-text('Telefono')");
  await aspetta(() => scene()[1].scena.elementi.length === nPrima + 3);
  const el = () => scene()[1].scena.elementi;
  const tipi = el().slice(-3).map((e) => e.tipo).join(",");
  controlla("numero, grafico e telefono aggiunti dal pannello", tipi === "contatore,barre,telefono" && scene()[1].scena.parola.conta === true, tipi);
  controlla("il telefono prende la schermata della libreria", el().at(-1).media !== null && leggi().media[el().at(-1).media]?.tipo === "immagine");
  // il numero vero: apro il cartellino e scrivo 1200
  await w.locator(".ispettore details.elemento:has-text('Numero')").first().locator("summary").click();
  const arriva = w.locator(".ispettore details.elemento[open] label:has-text('Arriva a') input");
  await arriva.fill("1200");
  await arriva.blur();
  await aspetta(() => el().find((e) => e.tipo === "contatore").numero.a === 1200);
  controlla("cambio il numero finale del contatore", el().find((e) => e.tipo === "contatore").numero.a === 1200);
  // a meta' della seconda scena
  await w.keyboard.press("Escape");
  await w.evaluate(() => document.activeElement?.blur?.());
  await w.keyboard.press("Home");
  for (let i = 0; i < 10; i++) await w.keyboard.press("Shift+ArrowRight"); // dieci fotogrammi a colpo: dentro la seconda scena, a numeri gia' saliti
  for (let i = 0; i < 15; i++) await w.keyboard.press("ArrowRight");
  await foto("01-dati.png");

  // gli stili: uno alla volta, con una foto dell'anteprima
  const libero = scene();
  const riquadri = await w.evaluate(() => { const p = document.querySelector(".ispettore").getBoundingClientRect(); return [...document.querySelectorAll(".stile-video")].map((b) => { const r = b.getBoundingClientRect(); return r.width > 80 && r.left >= p.left && r.right <= p.right + 1; }); });
  controlla("il pannello del video mostra gli otto stili, dentro il pannello", riquadri.length === 8 && riquadri.every(Boolean), (await w.locator(".stile-video-nome").allTextContents()).join(", "));
  const contenuti = (c) => JSON.stringify(c.scena.elementi.filter((e) => e.tipo !== "solido").map(({ colore, ...resto }) => resto));
  for (const [k, id] of STILI.entries()) {
    await w.locator(".stile-video").nth(k).click();
    const fatto = await aspetta(() => leggi().impostazioni.stile === id, 10000);
    const ora = scene();
    const intatto = ora.every((c, i) => c.inizio === libero[i].inizio && c.durata === libero[i].durata && c.scena.parola.testo === libero[i].scena.parola.testo && c.scena.frase === libero[i].scena.frase && contenuti(c) === contenuti(libero[i]));
    controlla(`stile ${id}: un clic veste le tre scene, parole tagli e contenuti restano`, fatto && intatto, ora.map((c) => `${c.scena.ambiente}/${c.scena.camera}/${c.scena.entrata}`).join(" "));
    await w.waitForFunction((n) => document.querySelectorAll(".stile-video.scelto").length === 1 && [...document.querySelectorAll(".stile-video")].findIndex((b) => b.classList.contains("scelto")) === n, k).catch(() => {});
    await fotoAnteprima(`stile-${k + 1}-${id}.png`);
    if (k === 2) await foto("02-notte.png");
  }
  // Annulla: torna allo stile di prima, in un colpo solo
  await w.click("button:has-text('Annulla')");
  const indietro = await aspetta(() => leggi().impostazioni.stile === "diretto");
  controlla("un Annulla riporta lo stile di prima, tutto insieme", indietro && scene().every((c) => c.scena.colori.parete === "#111111"), `stile ${leggi().impostazioni.stile}`);
  // una scena nuova nasce nello stile del video
  await w.keyboard.press("End");
  await w.click("button:has-text('Scena collage')");
  await aspetta(() => scene().length === 4);
  const nuova = scene().at(-1);
  controlla("una scena nuova nasce gia' nello stile del video", nuova && nuova.scena.colori.parete === "#111111" && nuova.scena.ambiente === "fondale" && nuova.scena.elementi.length === 0, nuova ? `${nuova.scena.ambiente}, ${nuova.scena.colori.parete}, ${nuova.scena.elementi.length} oggetti` : "manca");
  await foto("03-diretto.png");

  controlla("nessun errore nella finestra", errori.length === 0, errori.slice(0, 3).join(" | "));
  await app.close();
  const falliti = esiti.filter((e) => !e.ok);
  console.log(`\n${esiti.length - falliti.length} su ${esiti.length} controlli passati. Immagini in ${OUT}`);
  process.exit(falliti.length ? 1 : 0);
})().catch((e) => { console.error("ERRORE", e); process.exit(1); });
