// Prova dell'app vera per l'aspetto di video e immagini: un video in timeline, gli aspetti pronti con un clic,
// i ritocchi, Annulla, lo stile che tratta anche il girato, e l'anteprima che cambia davvero (si misura il colore).
// Uso:  node strumenti/prova-aspetto.cjs [cartella-risultati]    (su Linux senza schermo: xvfb-run -a -s "-screen 0 1600x1000x24" node ...)
const { _electron } = require("playwright");
const { execFileSync, spawnSync } = require("node:child_process");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");

const APP = path.resolve(__dirname, "..");
const OUT = path.resolve(process.argv[2] ?? path.join(os.tmpdir(), "apex-cut-prova-aspetto"));
const LINUX = process.platform === "linux";
const esiti = [];
function controlla(nome, ok, dettaglio = "") { esiti.push({ nome, ok }); console.log(`${ok ? "OK  " : "NO  "} ${nome}${dettaglio ? ` — ${dettaglio}` : ""}`); }
/** Quanto colore c'e' in un'immagine (0 = bianco e nero). */
function colore(png) {
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", png, "-vf", "signalstats,metadata=print:file=-", "-f", "null", "-"]).stdout.toString();
  return Number(/SATAVG=([\d.]+)/.exec(r)?.[1] ?? NaN);
}

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const progetti = path.join(OUT, "progetti");
  const video = path.join(OUT, "girato.mp4");
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "testsrc2=size=720x1280:rate=30:duration=6", "-f", "lavfi", "-i", "sine=frequency=330:duration=6", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", video]);

  const app = await _electron.launch({
    executablePath: path.join(APP, "node_modules", "electron", "dist", LINUX ? "electron" : "Electron.app/Contents/MacOS/Electron"),
    args: [APP, ...(LINUX ? ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [])],
    env: { ...process.env, APEX_CUT_PROGETTI: progetti, APEX_CUT_DATI: path.join(OUT, "dati") }, timeout: 60000,
  });
  const errori = [];
  const w = await app.firstWindow();
  w.on("pageerror", (e) => errori.push(e.message));
  w.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errori.push(m.text()); });
  const pronta = () => w.waitForFunction(() => { const l = [...document.querySelectorAll(".tela hyperframes-player")]; return l.length === 1 && !l[0].classList.contains("in-arrivo") && l[0].assetsReady !== false; }, null, { timeout: 30000 }).catch(() => {});
  const fotoAnteprima = async (nome) => { await pronta(); await w.waitForTimeout(900); const f = path.join(OUT, nome); await w.locator(".tela").screenshot({ path: f }); return f; };

  await w.waitForSelector(".inizio"); await w.click('[data-prova="a-mano"]'); await w.waitForSelector("#campo-video");
  await w.fill("#campo-video", "Prova aspetto");
  await w.click("text=15 s");
  await w.click("button:has-text('Monta a mano')");
  await w.waitForSelector(".editor");
  const cartella = path.join(progetti, fs.readdirSync(progetti).find((d) => fs.existsSync(path.join(progetti, d, "progetto.json"))));
  const leggi = () => JSON.parse(fs.readFileSync(path.join(cartella, "progetto.json"), "utf8"));
  const clipVideo = () => Object.values(leggi().clip).find((c) => c.tipo === "video");
  const aspetta = async (cond, ms = 6000) => { const fine = Date.now() + ms; while (Date.now() < fine) { try { if (cond()) return true; } catch { /* file a meta' scrittura */ } await w.waitForTimeout(120); } return false; };

  await w.evaluate((v) => window.apex.chiedi({ tipo: "media.importa", percorsi: [v] }), video);
  await w.waitForSelector(".media-voce:not(.in-lavoro) .media-azione", { timeout: 120000 });
  await w.click(".media-voce:not(.in-lavoro) .media-azione");
  await w.waitForFunction(() => document.querySelectorAll(".clip.tipo-video").length === 1);
  // un secondo dentro il video, cosi' l'anteprima mostra il girato
  for (let k = 0; k < 3; k++) await w.keyboard.press("Shift+ArrowRight");
  await w.click(".clip.tipo-video");
  await w.waitForSelector(".aspetti-pronti");
  const nomi = await w.locator(".aspetto-pronto").allTextContents();
  controlla("il video scelto mostra gli aspetti pronti", nomi.length === 7 && nomi.includes("Pellicola") && nomi.includes("Bianco e nero"), nomi.join(", "));
  controlla("un video appena messo e' «Com'è»", (await w.locator(".aspetto-pronto.scelto").allTextContents()).join() === "Com'è" && clipVideo().aspetto === null);
  const prima = colore(await fotoAnteprima("01-com-e.png"));

  await w.click(".aspetto-pronto:has-text('Pellicola')");
  const pellicola = await aspetta(() => clipVideo().aspetto?.grana === 0.35 && clipVideo().aspetto?.vignettatura === 0.3);
  controlla("Pellicola: un clic e il video ha grana e bordi scuri", pellicola && (await w.locator(".aspetto-pronto.scelto").allTextContents()).join() === "Pellicola");
  await fotoAnteprima("02-pellicola.png");

  await w.click(".aspetto-pronto:has-text('Bianco e nero')");
  await aspetta(() => clipVideo().aspetto?.biancoNero === 1);
  const bn = colore(await fotoAnteprima("03-bianco-nero.png"));
  controlla("Bianco e nero: l'anteprima perde il colore davvero", prima > 40 && bn < prima * 0.25, `colore ${prima.toFixed(0)} → ${bn.toFixed(0)}`);

  await w.click(".aspetto-pronto:has-text('Due colori')");
  await aspetta(() => clipVideo().aspetto?.dueColori?.chiaro === "#FFD84D");
  const due = colore(await fotoAnteprima("04-due-colori.png"));
  controlla("Due colori: il colore torna, ma solo blu e giallo", clipVideo().aspetto.dueColori.scuro === "#1B1464" && due > bn + 10, `colore ${due.toFixed(0)}`);

  // ritocchi fini: lo zoom lento, poi Annulla
  await w.click(".ritocchi summary");
  const zoom = w.locator("label.campo:has-text('Zoom lento') input");
  await zoom.fill("10");
  await zoom.press("Enter");
  controlla("Ritocchi: lo zoom lento si scrive a mano", await aspetta(() => clipVideo().aspetto?.zoomLento === 0.1) && clipVideo().aspetto.dueColori !== null);
  controlla("con un ritocco a mano nessun aspetto pronto resta acceso", (await w.locator(".aspetto-pronto.scelto").count()) === 0);
  await w.click("button:has-text('Annulla')");
  controlla("Annulla toglie solo l'ultimo ritocco", await aspetta(() => clipVideo().aspetto?.zoomLento === 0 && clipVideo().aspetto?.dueColori !== null));

  await w.click(".aspetto-pronto:has-text('Camera a mano')");
  await aspetta(() => clipVideo().aspetto?.tremolio === 0.45);
  // la camera a mano si muove: due momenti diversi della stessa clip, due immagini diverse
  const a = await fotoAnteprima("05-a-mano-a.png");
  for (let k = 0; k < 2; k++) await w.keyboard.press("Shift+ArrowRight");
  const b = await fotoAnteprima("05-a-mano-b.png");
  controlla("Camera a mano: l'anteprima si muove nel tempo", !fs.readFileSync(a).equals(fs.readFileSync(b)));

  await w.click(".aspetto-pronto:has-text(\"Com'è\")");
  controlla("«Com'è» rimette il video com'è stato girato", await aspetta(() => clipVideo().aspetto === null));

  // lo stile tratta anche il girato
  await w.keyboard.press("Escape");
  await w.waitForSelector(".stili-video");
  await w.click(".stile-video:has-text('Notte')");
  controlla("lo stile Notte tratta anche il video girato (bordi scuri e grana)", await aspetta(() => clipVideo().aspetto?.vignettatura === 0.6 && clipVideo().aspetto?.grana === 0.22 && leggi().impostazioni.stile === "notte"));
  await fotoAnteprima("06-stile-notte.png");
  await w.click(".stile-video:has-text('Prova')");
  controlla("uno stile senza trattamento lo rimette com'era", await aspetta(() => clipVideo().aspetto === null && leggi().impostazioni.stile === "prova"));
  await w.click("button:has-text('Annulla')");
  controlla("Annulla riporta lo stile di prima, video compreso", await aspetta(() => clipVideo().aspetto?.vignettatura === 0.6 && leggi().impostazioni.stile === "notte"));
  // una clip bloccata non viene toccata dallo stile
  await w.click(".clip.tipo-video");
  await w.click("button:has-text('Blocca')");
  await aspetta(() => clipVideo().bloccata === true);
  await w.keyboard.press("Escape");
  await w.click(".stile-video:has-text('Artigiano')");
  controlla("una clip bloccata resta com'è quando cambia lo stile", await aspetta(() => leggi().impostazioni.stile === "artigiano") && clipVideo().aspetto?.vignettatura === 0.6);

  controlla("nessun errore nella finestra", errori.length === 0, errori.slice(0, 3).join(" | "));
  await app.close();
  const falliti = esiti.filter((e) => !e.ok);
  console.log(`\n${esiti.length - falliti.length} su ${esiti.length} controlli passati. Immagini in ${OUT}`);
  process.exit(falliti.length ? 1 : 0);
})().catch((e) => { console.error("ERRORE", e); process.exit(1); });
