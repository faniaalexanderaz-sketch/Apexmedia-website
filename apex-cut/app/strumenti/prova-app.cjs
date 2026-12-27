// Prova dell'app vera, dall'inizio alla fine: la apre, monta un video, annulla, riproduce, esporta
// e confronta lo stesso fotogramma tra anteprima ed esportazione.
// Uso:  node strumenti/prova-app.cjs [cartella-risultati]      (su Linux senza schermo: xvfb-run -a -s "-screen 0 1600x1000x24" node ...)
// Serve Playwright installato sul computer (non fa parte dell'app).
const { _electron } = require("playwright");
const { execFileSync, spawnSync } = require("node:child_process");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");

const APP = path.resolve(__dirname, "..");
const OUT = path.resolve(process.argv[2] ?? path.join(os.tmpdir(), "apex-cut-prova"));
const LINUX = process.platform === "linux";
const esiti = [];
function controlla(nome, ok, dettaglio = "") { esiti.push({ nome, ok }); console.log(`${ok ? "OK  " : "NO  "} ${nome}${dettaglio ? ` — ${dettaglio}` : ""}`); }

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const progetti = path.join(OUT, "progetti");
  const video = path.join(OUT, "sorgente.mp4");
  // video di prova con contatore dei fotogrammi ben visibile e un suono
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "testsrc2=size=1080x1920:rate=30:duration=8", "-f", "lavfi", "-i", "sine=frequency=440:duration=8",
    "-vf", "drawtext=text='%{n}':fontsize=260:fontcolor=white:box=1:boxcolor=black:x=(w-tw)/2:y=300", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", video]);
  const prima = fs.statSync(video);

  const app = await _electron.launch({
    executablePath: path.join(APP, "node_modules", "electron", "dist", LINUX ? "electron" : "Electron.app/Contents/MacOS/Electron"),
    args: [APP, ...(LINUX ? ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [])],
    env: { ...process.env, APEX_CUT_PROGETTI: progetti }, timeout: 60000,
  });
  const errori = [];
  const w = await app.firstWindow();
  w.on("pageerror", (e) => errori.push(e.message));
  // l'unico errore atteso e' quello della prova "niente Internet" qui sotto
  w.on("console", (m) => { if (m.type() === "error" && !m.text().includes("example.com")) errori.push(m.text()); });
  const foto = (nome) => w.screenshot({ path: path.join(OUT, nome) });
  const stato = () => w.evaluate(() => document.querySelector(".orologio")?.textContent ?? "");
  const nClip = () => w.locator(".clip").count();

  // sicurezza della finestra
  const sic = await w.evaluate(() => ({ nodo: typeof window.require, processo: typeof window.process, ponte: Object.keys(window.apex).sort().join(",") }));
  controlla("la finestra non ha accesso a Node", sic.nodo === "undefined" && sic.processo === "undefined", sic.ponte);
  const rete = await w.evaluate(() => fetch("https://example.com", { mode: "no-cors" }).then(() => "passa", () => "bloccata"));
  controlla("la finestra non puo' uscire su Internet", rete === "bloccata");
  const finta = await w.evaluate(() => window.apex.chiedi({ tipo: "esegui", comando: "rm -rf /" }));
  controlla("i messaggi non previsti vengono rifiutati", finta.ok === false);

  await w.waitForSelector(".inizio");
  await foto("01-inizio.png");
  await w.fill("#campo-video", "Prova automatica");
  await w.click("text=15 s");
  await w.click("button:has-text('Crea progetto')");
  await w.waitForSelector(".editor");
  controlla("nuovo progetto di 15 secondi", (await stato()).includes("00:15:00"), await stato());

  // importazione (stessa strada del trascinamento: percorso → motore)
  await w.evaluate((v) => window.apex.chiedi({ tipo: "media.importa", percorsi: [v] }), video);
  await w.waitForSelector(".media-voce:not(.in-lavoro) .media-azione", { timeout: 180000 });
  await w.click(".media-voce:not(.in-lavoro) .media-azione");
  await w.waitForFunction(() => document.querySelectorAll(".clip").length === 2);
  controlla("il video entra nel montaggio con il suo audio", (await nClip()) === 2);

  // testo
  await w.click("button:has-text('Testo')");
  await w.waitForFunction(() => document.querySelectorAll(".clip").length === 3);
  await w.fill(".ispettore textarea", "Funziona");
  await w.locator(".ispettore textarea").blur();
  await w.waitForFunction(() => [...document.querySelectorAll(".clip-nome")].some((e) => e.textContent.includes("Funziona")));
  controlla("aggiungo un testo e lo cambio", true);

  // sposto il testo trascinandolo di circa un secondo
  const zoom = await w.evaluate(() => Number(document.querySelector(".zoom input").value));
  const testo = w.locator(".clip.tipo-testo");
  const r0 = await testo.boundingBox();
  await w.mouse.move(r0.x + r0.width / 2, r0.y + r0.height / 2);
  await w.mouse.down();
  await w.mouse.move(r0.x + r0.width / 2 + 30 * zoom, r0.y + r0.height / 2, { steps: 8 });
  await w.mouse.up();
  await w.waitForFunction((x) => Math.abs(document.querySelector(".clip.tipo-testo").getBoundingClientRect().x - x) > 5, r0.x);
  const r1 = await testo.boundingBox();
  controlla("trascino una clip nella timeline", Math.abs((r1.x - r0.x) - 30 * zoom) < 3, `spostata di ${Math.round(r1.x - r0.x)} px`);

  // taglio il video a 4 secondi ed elimino la seconda meta'
  await w.click(".clip.tipo-video");
  await w.evaluate(() => document.activeElement?.blur?.());
  for (let i = 0; i < 12; i++) await w.keyboard.press("Shift+ArrowRight");
  controlla("la testina si muove con le frecce", (await stato()).startsWith("00:04:00"), await stato());
  await w.keyboard.press("s");
  await w.waitForFunction(() => document.querySelectorAll(".clip.tipo-video").length === 2);
  await w.locator(".clip.tipo-video").nth(1).click();
  await w.keyboard.press("Delete");
  await w.waitForFunction(() => document.querySelectorAll(".clip.tipo-video").length === 1);
  controlla("taglio con S ed elimino con Canc", true);
  await w.click("button:has-text('Annulla')");
  await w.waitForFunction(() => document.querySelectorAll(".clip.tipo-video").length === 2);
  await w.click("button:has-text('Ripeti')");
  await w.waitForFunction(() => document.querySelectorAll(".clip.tipo-video").length === 1);
  controlla("annulla e ripeti", true);
  // senza clip scelta, S taglia video e audio insieme e un solo Annulla rimette tutto
  await w.keyboard.press("Escape");
  await w.keyboard.press("ArrowLeft"); await w.keyboard.press("ArrowLeft");
  const primaDelTaglio = await nClip();
  await w.keyboard.press("s");
  await w.waitForFunction((n) => document.querySelectorAll(".clip").length >= n + 2 && document.querySelectorAll(".clip.tipo-audio").length === 2, primaDelTaglio);
  await w.click("button:has-text('Annulla')");
  await w.waitForFunction((n) => document.querySelectorAll(".clip").length === n, primaDelTaglio);
  controlla("S senza scelta taglia video e audio insieme, un Annulla li rimette", true);

  // il file sul disco segue ogni modifica
  const cartella = path.join(progetti, fs.readdirSync(progetti)[0]);
  const doc = JSON.parse(fs.readFileSync(path.join(cartella, "progetto.json"), "utf8"));
  controlla("il progetto e' salvato sul disco", Object.keys(doc.clip).length === 3 && doc.impostazioni.durata === 450);

  // riproduzione
  await w.keyboard.press("Home");
  await w.waitForTimeout(1500);
  await w.keyboard.press("Space");
  await w.waitForTimeout(2000);
  await w.keyboard.press("Space");
  const dopo = await stato();
  const sec = Number(dopo.slice(3, 5)) + Number(dopo.slice(6, 8)) / 30;
  controlla("Spazio riproduce e ferma", sec > 0.8 && sec < 3.5, `fermo a ${dopo.slice(0, 8)}`);

  // confronto anteprima / esportazione sugli stessi fotogrammi
  const fotogrammi = [45, 100];
  for (const f of fotogrammi) {
    await w.keyboard.press("Home");
    for (let i = 0; i < Math.floor(f / 10); i++) await w.keyboard.press("Shift+ArrowRight");
    for (let i = 0; i < f % 10; i++) await w.keyboard.press("ArrowRight");
    await w.waitForTimeout(1200);
    await w.locator(".tela").screenshot({ path: path.join(OUT, `anteprima-${f}.png`) });
    if (process.env.DIAGNOSI) {
      console.log("  lettori:", await w.evaluate(() => [...document.querySelectorAll(".tela hyperframes-player")].map((e) => e.className + " t=" + (e.currentTime * 30).toFixed(1) + (e.paused ? " fermo" : " suona")).join(" ; ")));
      for (const fr of w.frames()) if (fr.url().includes("/anteprima/")) console.log("  pagina:", fr.url().split("?")[1], await fr.evaluate(() => { const v = document.querySelector("video"); const q = v.getVideoPlaybackQuality(); return "video " + (v.currentTime * 30).toFixed(1) + (v.paused ? " fermo" : " suona") + (v.seeking ? " cerca" : "") + " rs=" + v.readyState + " disegnati=" + q.totalVideoFrames + " | timeline " + (window.__timelines.main.time() * 30).toFixed(1) + " | visibile " + document.visibilityState; }).catch((e) => "x " + e.message));
      await w.waitForTimeout(2000);
      await w.locator(".tela").screenshot({ path: path.join(OUT, `anteprima-${f}-dopo.png`) });
      for (const fr of w.frames()) if (fr.url().includes("/anteprima/")) console.log("  spinta:", await fr.evaluate(() => new Promise((ok) => { const v = document.querySelector("video"); const t = setTimeout(() => ok("nessun fotogramma nuovo"), 1500); v.requestVideoFrameCallback((_n, m) => { clearTimeout(t); ok("mostrato " + (m.mediaTime * 30).toFixed(1)); }); v.currentTime = v.currentTime; })));
      await w.waitForTimeout(500);
      await w.locator(".tela").screenshot({ path: path.join(OUT, `anteprima-${f}-spinta.png`) });
    }
  }
  await foto("02-editor.png");

  await w.click("button:has-text('Esporta')");
  await w.waitForSelector("text=Mostra nel Finder", { timeout: 600000 });
  const mp4 = fs.readdirSync(path.join(cartella, "esportazioni")).find((n) => n.endsWith(".mp4"));
  const uscita = path.join(cartella, "esportazioni", mp4);
  const sonda = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-print_format", "json", "-show_streams", uscita]).toString());
  const v = sonda.streams.find((s) => s.codec_type === "video");
  controlla("MP4 esportato: 1080x1920, 30 fps, 15 s, con audio", v.width === 1080 && v.height === 1920 && v.r_frame_rate === "30/1" && Number(v.nb_frames) === 450 && sonda.streams.some((s) => s.codec_type === "audio"), `${v.width}x${v.height} ${v.r_frame_rate} ${v.nb_frames} fotogrammi`);
  controlla("la cartella di lavoro dell'esportazione e' stata tolta", !fs.existsSync(path.join(cartella, "cache", "esporta")));
  for (const f of fotogrammi) {
    const ant = path.join(OUT, `anteprima-${f}.png`), esp = path.join(OUT, `esportato-${f}.png`);
    const dim = execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0", ant]).toString().trim().split(",");
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", uscita, "-vf", `select=eq(n\\,${f}),scale=${dim[0]}:${dim[1]}`, "-frames:v", "1", esp]);
    const r = spawnSync("ffmpeg", ["-hide_banner", "-i", ant, "-i", esp, "-lavfi", "[0:v]format=yuv420p[a];[1:v]format=yuv420p[b];[a][b]ssim", "-f", "null", "-"]).stderr.toString();
    const ssim = Number(/All:([\d.]+)/.exec(r)?.[1] ?? 0);
    controlla(`fotogramma ${f}: anteprima uguale all'esportazione`, ssim > 0.93, `somiglianza ${ssim.toFixed(3)}`);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", ant, "-i", esp, "-filter_complex", "hstack", path.join(OUT, `confronto-${f}.png`)]);
  }
  await foto("03-esportato.png");

  // l'originale non e' stato toccato
  const poi = fs.statSync(video);
  controlla("il video originale e' intatto", poi.size === prima.size && poi.mtimeMs === prima.mtimeMs);

  // il motore si blocca? L'app lo riavvia da sola e il progetto resta aperto
  const pid = await app.evaluate(({ app }) => app.getAppMetrics().find((m) => m.type === "Utility" && (m.name ?? "").includes("motore"))?.pid ?? 0);
  if (pid) process.kill(pid, "SIGKILL");
  await w.waitForSelector("text=Motore riavviato", { timeout: 30000 }).catch(() => {});
  await w.click("button:has-text('Forma')");
  const ripartito = await w.waitForFunction(() => document.querySelectorAll(".clip").length === 4, null, { timeout: 15000 }).then(() => true, () => false);
  controlla("se il motore si ferma, riparte da solo con il progetto aperto", pid > 0 && ripartito, `motore ${pid}`);
  if (ripartito) { await w.click("button:has-text('Annulla')"); await w.waitForFunction(() => document.querySelectorAll(".clip").length === 3); }

  // chiudo e riapro: tutto come prima
  await w.click("button:has-text('Progetti')");
  await w.waitForSelector(".riga-progetto");
  await w.click(".riga-progetto");
  await w.waitForSelector(".editor");
  await w.waitForFunction(() => document.querySelectorAll(".clip").length === 3);
  controlla("riapro il progetto e ritrovo tutto", true);

  controlla("nessun errore nella finestra", errori.length === 0, errori.slice(0, 3).join(" | "));
  await app.close();
  const falliti = esiti.filter((e) => !e.ok);
  console.log(`\n${esiti.length - falliti.length} su ${esiti.length} controlli passati. Immagini in ${OUT}`);
  process.exit(falliti.length ? 1 : 0);
})().catch((e) => { console.error("ERRORE", e); process.exit(1); });
