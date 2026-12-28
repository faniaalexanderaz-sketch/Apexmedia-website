// Prova sull'app vera il reel col motore nuovo: testo + voce + clip -> video finito, visibile nella finestra.
// Serve un Python con numpy, scipy, opencv e pillow: APEX_CUT_PYTHON=/percorso/python node strumenti/prova-reel.cjs <cartella>
const { _electron } = require("playwright");
const { execFileSync } = require("node:child_process");
const path = require("node:path"); const fs = require("node:fs");
const OUT = path.resolve(process.argv[2] || "/tmp/prova-reel");
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, "file"), { recursive: true });
let ok = 0, tot = 0; const c = (n, v, d = "") => { tot++; if (v) ok++; console.log(`${v ? "OK  " : "NO  "} ${n}${d ? " — " + d : ""}`); };
const APP = path.resolve(__dirname, ".."); const LINUX = process.platform === "linux";
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a]);
const F = (n) => path.join(OUT, "file", n);
(async () => {
  // materiale finto: due "persone" su verde (un riquadro che si muove), un "ambiente", una voce con tre frasi staccate, una musica
  for (const [n, col] of [["persona1.mp4", "red"], ["persona2.mp4", "blue"]])
    ff("-f", "lavfi", "-i", "color=c=0x00FF00:s=720x1280:r=24:d=3", "-vf", `drawbox=x=180+40*sin(t*3):y=260:w=360:h=900:color=${col}:t=fill`, "-pix_fmt", "yuv420p", F(n));
  ff("-f", "lavfi", "-i", "testsrc2=s=720x1280:r=24:d=3", "-pix_fmt", "yuv420p", F("ambiente.mp4"));
  ff("-f", "lavfi", "-i", "sine=f=220:d=4.2", "-af", "volume='if(between(t,0.2,1.2)+between(t,1.7,2.6)+between(t,3.1,4.0),1,0)':eval=frame", F("voce.wav"));
  ff("-f", "lavfi", "-i", "sine=f=110:d=8", F("musica.mp3"));
  const prima = fs.statSync(F("persona1.mp4")).mtimeMs;
  // un finto Higgsfield sul computer stesso (solo dove c'e' lo strumento di prova): la voce che "genera" e' quella finta qui sopra
  const finto = process.env["APEX_CUT_SENZA_FINTO"] ? null : await require("./finto-higgsfield.cjs").avvia({ voce: fs.readFileSync(F("voce.wav")) });
  // un finto Claude che scrive il copione (la chiave e' finta e vale solo per lui)
  const CHIAVE = "sk-ant-api03-PROVA-finta-000000000000";
  const { fintoClaude } = await import(path.join(APP, "test", "aiuto-claude.ts"));
  const claude = await fintoClaude(CHIAVE); const idee = [];
  claude.copione((corpo) => { idee.push(JSON.stringify(corpo.messages[0].content)); return { blocchi: [{ type: "text", text: "TESTO\nStessa via.\nQuesta è *piena*.\nQuesta è *vuota*.\nFatti *scegliere*.\nCLIP\npersona | a man with a moustache, full body, isolated on a pure solid chroma green #00FF00 background\npersona | a curly boy in a striped shirt, full body, isolated on a pure solid chroma green #00FF00 background\nambiente | a busy pizzeria at night, photorealistic, vertical 9:16\nCHIUSURA\nAPEX MEDIA" }] }; });
  const app = await _electron.launch({ timeout: 60000,
    executablePath: require(path.join(APP, "node_modules", "electron")),
    args: [APP, ...(LINUX ? ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [])],
    env: { ...process.env, APEX_CUT_PROGETTI: path.join(OUT, "progetti"), APEX_CUT_DATI: path.join(OUT, "dati"), APEX_CUT_CLAUDE_PROVA: claude.indirizzo, ...(finto ? { APEX_CUT_HIGGSFIELD_PROVA: finto.indirizzo } : {}) } });
  const w = await app.firstWindow(); const errori = []; w.on("pageerror", (e) => errori.push(String(e)));
  await w.click('[data-prova="a-mano"]'); await w.click('[data-prova="apri-reel"]'); await w.waitForSelector('[data-prova="reel"]');
  await w.waitForFunction(() => !document.body.innerText.includes("Sto controllando"), null, { timeout: 60000 });
  c("il motore video è pronto", !(await w.isVisible(".reel-nota.errore")), await w.isVisible(".reel-nota.errore") ? await w.textContent(".reel-nota.errore") : "");
  c("senza testo e senza clip non si può creare", await w.isDisabled('[data-prova="reel-crea"]'));
  await w.fill('[data-prova="reel-testo"]', "Prima frase di *prova*.\nSeconda frase.\nTerza e *ultima*.");
  await w.waitForTimeout(700); // il testo si salva da solo dopo una pausa
  const senza = await w.evaluate(() => window.apex.chiedi({ tipo: "film.crea", anteprima: true }));
  c("senza clip rifiuta, non disegna forme al loro posto", senza.ok === false && /clip/i.test(senza.errore.messaggio), senza.ok ? "" : senza.errore.messaggio);
  const st = (x) => w.evaluate((r) => window.apex.chiedi(r), x);
  await st({ tipo: "film.aggiungi", cosa: "clip", percorsi: [F("persona1.mp4"), F("persona2.mp4")], genere: "persona" });
  await st({ tipo: "film.aggiungi", cosa: "clip", percorsi: [F("ambiente.mp4")], genere: "ambiente" });
  await st({ tipo: "film.aggiungi", cosa: "voce", percorsi: [F("voce.wav")] });
  await st({ tipo: "film.aggiungi", cosa: "musica", percorsi: [F("musica.mp3")] });
  const no = await st({ tipo: "film.aggiungi", cosa: "clip", percorsi: ["/etc/passwd"] });
  c("un file che non è video o foto viene rifiutato", no.ok === false);
  await w.click('[data-prova="reel-testo"]'); await w.keyboard.press("End");
  await w.waitForFunction(() => document.querySelectorAll(".reel-clip li").length === 3);
  c("le clip scelte compaiono in elenco (3)", true);
  c("la finestra vede solo i nomi dei file, non i percorsi", !(await w.content()).includes(OUT));
  await w.screenshot({ path: path.join(OUT, "01-pronto.png") });
  if (finto) {
    // voce generata: prima il costo, poi il clic; senza clic non si spende
    await st({ tipo: "film.togli", cosa: "voce" });
    await w.evaluate(() => window.apex.chiedi({ tipo: "higgsfield.collega" }));
    await w.waitForSelector('[data-prova="reel-voci"]', { timeout: 30000 });
    c("compaiono le voci dell'account, la mia per prima", (await w.textContent('[data-prova="reel-voci"] option')).includes("La mia voce"));
    await w.click('[data-prova="reel-voce-costo"]'); await w.waitForSelector('[data-prova="reel-costo"]');
    c("mostra il costo e non ha ancora speso niente", (await w.textContent('[data-prova="reel-costo"]')).includes("1.05") && finto.st.generazioni === 0);
    await w.click('[data-prova="reel-voce-genera"]');
    await w.waitForFunction(() => [...document.querySelectorAll(".reel-file")].some((e) => e.textContent.includes(".wav")), null, { timeout: 60000 });
    const inviata = finto.st.chiamate.find((x) => x.name === "generate_audio");
    c("dopo il clic genera una volta sola, col testo senza asterischi", finto.st.generazioni === 1 && inviata && !inviata.a.params.prompt.includes("*") && inviata.a.params.voice_type === "element");
  }
  await w.click('[data-prova="reel-anteprima"]');
  await w.waitForSelector('[data-prova="reel-passo"]', { timeout: 20000 });
  c("parte e mostra l'avanzamento", true);
  await w.waitForSelector('[data-prova="reel-fatto"], [data-prova="reel-errore"]', { timeout: 600000 });
  const fatto = await w.isVisible('[data-prova="reel-fatto"]');
  c("l'anteprima finisce senza errori", fatto, fatto ? await w.textContent('[data-prova="reel-fatto"]') : await w.textContent('[data-prova="reel-errore"]'));
  const reel = fs.existsSync(path.join(OUT, "progetti", "Reel")) ? fs.readdirSync(path.join(OUT, "progetti", "Reel")) : [];
  c("il file è in Reel, senza pezzi lasciati in giro", reel.length === 1 && reel[0].endsWith("-anteprima.mp4"), reel.join(", "));
  if (reel[0]) {
    const p = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,width,height", "-of", "json", path.join(OUT, "progetti", "Reel", reel[0])]).toString());
    const v = p.streams.find((s) => s.codec_type === "video");
    c("anteprima a metà risoluzione, con audio", v && v.width === 540 && v.height === 960 && p.streams.some((s) => s.codec_type === "audio"));
  }
  await w.waitForSelector('[data-prova="reel-video"]');
  if (finto) {
    // tutto da solo: idea -> copione -> preventivo -> un clic -> voce e immagini -> reel
    await w.evaluate((k) => window.apex.chiave.salva(k), CHIAVE);
    const prima = finto.st.generazioni;
    await w.fill('[data-prova="reel-idea"]', "Un video su due pizzerie nella stessa via, una piena e una vuota");
    await w.click('[data-prova="reel-auto-prepara"]');
    await w.waitForSelector('[data-prova="reel-auto-costo"], [data-prova="reel-auto-errore"]', { timeout: 60000 });
    const costo = await w.isVisible('[data-prova="reel-auto-costo"]') ? await w.textContent('[data-prova="reel-auto-costo"]') : await w.textContent('[data-prova="reel-auto-errore"]');
    c("dall'idea arriva il preventivo, senza aver speso", /3 immagini/.test(costo) && finto.st.generazioni === prima, costo);
    c("il copione scritto compare nel testo", (await w.inputValue('[data-prova="reel-testo"]')).includes("Questa è *piena*."));
    c("l'idea arriva a Claude come argomento, dentro <idea>", idee.length === 1 && idee[0].includes("<idea>") && idee[0].includes("due pizzerie"));
    c("il tasto dice il costo totale", /2\.55 crediti/.test(await w.textContent('[data-prova="reel-auto-vai"]')), await w.textContent('[data-prova="reel-auto-vai"]'));
    await w.click('[data-prova="reel-auto-vai"]');
    await w.waitForFunction((n) => document.querySelector('[data-prova="reel-fatto"]') && !document.querySelector('[data-prova="reel-fatto"]').textContent.includes("anteprima") || document.querySelector('[data-prova="reel-errore"]') || document.querySelector('[data-prova="reel-auto-errore"]'), null, { timeout: 600000 });
    const fine = await w.isVisible('[data-prova="reel-fatto"]') ? await w.textContent('[data-prova="reel-fatto"]') : await w.textContent('[data-prova="reel-errore"], [data-prova="reel-auto-errore"]');
    c("un clic: genera voce e 3 immagini e monta il reel", /inquadrature/.test(fine) && finto.st.generazioni === prima + 4, fine);
    c("la chiave non è in nessun file dell'app", !require("node:child_process").spawnSync("grep", ["-rl", CHIAVE, path.join(OUT, "dati"), path.join(OUT, "progetti")]).stdout.toString().trim());
    await w.screenshot({ path: path.join(OUT, "03-automatico.png") });
  }
  await w.waitForFunction(() => { const v = document.querySelector('[data-prova="reel-video"]'); return v && v.readyState >= 2 && v.videoWidth > 0; }, null, { timeout: 30000 });
  c("il reel si vede dentro la finestra", true);
  await w.screenshot({ path: path.join(OUT, "02-fatto.png") });
  c("gli originali non sono stati toccati", fs.statSync(F("persona1.mp4")).mtimeMs === prima);
  c("nessun errore nella finestra", errori.length === 0, errori.join(" | "));
  await app.close(); if (finto) await finto.chiudi(); await claude.chiudi?.();
  console.log(`${ok} su ${tot} controlli passati. Immagini in ${OUT}`); process.exit(ok === tot ? 0 : 1);
})().catch((e) => { console.error("ERRORE", e); process.exit(1); });
