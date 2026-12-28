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
    env: { ...process.env, APEX_CUT_PROGETTI: progetti, APEX_CUT_DATI: path.join(OUT, "dati") }, timeout: 60000,
  });
  const errori = [];
  const w = await app.firstWindow();
  w.on("pageerror", (e) => errori.push(e.message));
  // di una risposta rifiutata si dice quale file era e dopo quale controllo (senza il codice segreto dell'indirizzo)
  w.on("response", (r) => { if (r.status() >= 400) errori.push(`${r.status()} ${new URL(r.url()).pathname.split("/").slice(2).join("/")} dopo «${esiti.at(-1)?.nome ?? "avvio"}»`); });
  // l'unico errore atteso e' quello della prova "niente Internet" qui sotto
  w.on("console", (m) => { if (m.type() === "error" && !m.text().includes("example.com") && !m.text().startsWith("Failed to load resource")) errori.push(m.text()); });
  if (process.env.DIAGNOSI) w.on("console", async (m) => { if (m.type() === "warning") console.log("  avviso:", m.text().slice(0, 200), JSON.stringify(await Promise.all(m.args().slice(1).map((a) => a.jsonValue().catch(() => "?")))).slice(0, 500)); });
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

  await w.waitForSelector(".inizio"); await w.click('[data-prova="a-mano"]'); await w.waitForSelector("#campo-video");
  await foto("01-inizio.png");
  await w.fill("#campo-video", "Prova automatica");
  await w.click("text=15 s");
  await w.click("button:has-text('Monta a mano')");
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
  const cartellaProgetto = cartella;

  // scene collage: due scene attaccate a 5 secondi, cambio la parola, aggiungo un'etichetta, un Annulla la toglie
  await w.keyboard.press("Home");
  for (let i = 0; i < 15; i++) await w.keyboard.press("Shift+ArrowRight");
  await w.click("button:has-text('Scena collage')");
  await w.waitForFunction(() => document.querySelectorAll(".clip.tipo-scena").length === 1);
  await w.fill(".ispettore input[type=text]", "Fatture");
  await w.locator(".ispettore input[type=text]").first().blur();
  await w.waitForFunction(() => [...document.querySelectorAll(".clip.tipo-scena .clip-nome")].some((e) => e.textContent === "FATTURE"));
  await w.fill(".ispettore textarea", "I like non pagano le");
  await w.locator(".ispettore textarea").blur();
  await w.click("button:has-text('Scena collage')");
  await w.waitForFunction(() => document.querySelectorAll(".clip.tipo-scena").length === 2);
  await w.fill(".ispettore input[type=text]", "Clienti");
  await w.locator(".ispettore input[type=text]").first().blur();
  await w.waitForFunction(() => [...document.querySelectorAll(".clip.tipo-scena .clip-nome")].some((e) => e.textContent === "CLIENTI"));
  const conScene = () => Object.values(JSON.parse(fs.readFileSync(path.join(cartella, "progetto.json"), "utf8")).clip).filter((c) => c.tipo === "scena").sort((a, b) => a.inizio - b.inizio);
  await w.waitForTimeout(400);
  let scene = conScene();
  controlla("due scene collage attaccate, con camera e transizione diverse", scene.length === 2 && scene[0].inizio === 150 && scene[1].inizio === 210 && scene[0].scena.camera !== scene[1].scena.camera && scene[1].scena.entrata !== "taglio" && scene[0].scena.parola.testo === "Fatture" && scene[0].scena.frase === "I like non pagano le",
    scene.map((c) => `${c.scena.parola.testo}: ${c.scena.ambiente}, ${c.scena.camera}, ${c.scena.entrata}`).join(" | "));
  await w.waitForFunction(() => { const l = [...document.querySelectorAll(".tela hyperframes-player")]; return l.length === 1 && !l[0].classList.contains("in-arrivo") && l[0].assetsReady; }, null, { timeout: 30000 }).catch(() => {});
  await w.waitForTimeout(500);
  await foto("02-scena.png");
  const mostrato = await w.evaluate(() => document.querySelector(".tela hyperframes-player:not(.in-arrivo)")?.currentTime ?? -1);
  controlla("dopo una modifica l'anteprima resta sul fotogramma della testina", Math.abs(mostrato - 5) < 0.02, `mostra ${mostrato.toFixed(2)} s, testina a 5 s`);
  // un contenuto nuovo si fa posto: se un oggetto di contorno gli starebbe davanti esce, quindi si contano le etichette, non gli elementi
  const etichette = () => conScene()[1].scena.elementi.filter((e) => e.tipo === "etichetta").length;
  const primaDellEtichetta = JSON.stringify(conScene()[1].scena.elementi);
  const etichettePrima = etichette();
  await w.click("button:has-text('Etichetta')");
  await w.waitForTimeout(600);
  const conEtichetta = etichette();
  await w.click("button:has-text('Annulla')");
  await w.waitForTimeout(600);
  controlla("aggiungo un'etichetta alla scena e un Annulla la toglie", conEtichetta === etichettePrima + 1 && JSON.stringify(conScene()[1].scena.elementi) === primaDellEtichetta, `${etichettePrima} → ${conEtichetta} → ${etichette()}`);
  await w.keyboard.press("Escape");
  await w.evaluate(() => document.activeElement?.blur?.());
  // l'anteprima con le scene 3D deve essere pronta in un tempo ragionevole dopo l'ultima modifica
  const t0 = Date.now();
  const anteprimaPronta = await w.waitForFunction(() => { const l = [...document.querySelectorAll(".tela hyperframes-player")]; return l.length === 1 && !l[0].classList.contains("in-arrivo") && l[0].assetsReady; }, null, { timeout: 30000 }).then(() => true, () => false);
  controlla("l'anteprima con le scene 3D e' pronta", anteprimaPronta, `${((Date.now() - t0) / 1000).toFixed(1)} s dopo l'ultima modifica`);

  // riproduzione
  await w.keyboard.press("Home");
  await w.waitForTimeout(1500);
  await w.keyboard.press("Space");
  if (process.env.DIAGNOSI) {
    const passi = [];
    for (let i = 0; i < 10; i++) { await w.waitForTimeout(200); passi.push(await w.evaluate(() => { const l = document.querySelector(".tela hyperframes-player:not(.in-arrivo)"); return l ? l.currentTime.toFixed(2) + (l.paused ? "f" : "") : "-"; })); }
    console.log("  tempo ogni 0,2 s:", passi.join(" "));
  } else await w.waitForTimeout(2000);
  await w.keyboard.press("Space");
  const dopo = await stato();
  const sec = Number(dopo.slice(3, 5)) + Number(dopo.slice(6, 8)) / 30;
  controlla("Spazio riproduce e ferma", sec > 0.8 && sec < 3.5, `fermo a ${dopo.slice(0, 8)}`);
  if (process.env.DIAGNOSI) console.log("  lettori:", await w.evaluate(() => [...document.querySelectorAll(".tela hyperframes-player")].map((e) => e.className + " t=" + e.currentTime.toFixed(2) + (e.paused ? " fermo" : " suona") + " pronto=" + e.ready).join(" ; ")));
  if (process.env.DIAGNOSI) { await w.waitForTimeout(9000); console.log("  dopo 9 s:", await w.evaluate(() => [...document.querySelectorAll(".tela hyperframes-player")].map((e) => e.className + " t=" + e.currentTime.toFixed(2) + (e.paused ? " fermo" : " suona") + " materiali=" + e.assetsReady).join(" ; "))); }
  if (process.env.DIAGNOSI) {
    // seconda e terza partenza: da zero dopo essere stati altrove, e da fermo senza spostarsi
    for (const giro of ["dopo Home", "senza spostarsi"]) {
      if (giro === "dopo Home") { await w.keyboard.press("Home"); await w.waitForTimeout(1500); }
      await w.keyboard.press("Space");
      const passi = [];
      for (let i = 0; i < 8; i++) { await w.waitForTimeout(200); passi.push(await w.evaluate(() => document.querySelector(".tela hyperframes-player:not(.in-arrivo)").currentTime.toFixed(2))); }
      await w.keyboard.press("Space");
      console.log(`  partenza ${giro}:`, passi.join(" "));
      await w.waitForTimeout(800);
    }
  }
  if (process.env.FINO_A === "riproduzione") { await app.close(); process.exit(esiti.some((e) => !e.ok) ? 1 : 0); }

  // confronto anteprima / esportazione sugli stessi fotogrammi
  const fotogrammi = [45, 100, 180, 240]; // 45 e 100 sul video, 180 e 240 dentro le due scene 3D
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
    // le scene 3D in anteprima sono a meta' risoluzione: stessa immagine, bordi un po' piu' morbidi
    controlla(`fotogramma ${f}: anteprima uguale all'esportazione`, ssim > (f >= 150 ? 0.9 : 0.93), `somiglianza ${ssim.toFixed(3)}`);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", ant, "-i", esp, "-filter_complex", "hstack", path.join(OUT, `confronto-${f}.png`)]);
  }
  await foto("03-esportato.png");
  {
    // nel fotogramma 180 dell'MP4 si vede davvero la scena: la parola nel suo colore, nella meta' alta
    const c = conScene()[0].scena.colori;
    const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const buf = execFileSync("ffmpeg", ["-v", "error", "-i", uscita, "-vf", "select=eq(n\\,180),scale=108:192:flags=area", "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 1 << 26 });
    const [r, g, b] = rgb(c.parola);
    let si = 0, tot = 0;
    for (let y = 26; y < 96; y++) for (let x = 6; x < 102; x++) { const i = (y * 108 + x) * 3; tot++; if (Math.abs(buf[i] - r) + Math.abs(buf[i + 1] - g) + Math.abs(buf[i + 2] - b) < 90) si++; }
    controlla("nell'MP4 la parola 3D della scena riempie il suo riquadro", si / tot > 0.08, `${Math.round((si / tot) * 100)}% del riquadro`);
  }

  // l'originale non e' stato toccato
  const poi = fs.statSync(video);
  controlla("il video originale e' intatto", poi.size === prima.size && poi.mtimeMs === prima.mtimeMs);

  // il motore si blocca? L'app lo riavvia da sola e il progetto resta aperto
  const pid = await app.evaluate(({ app }) => app.getAppMetrics().find((m) => m.type === "Utility" && (m.name ?? "").includes("motore"))?.pid ?? 0);
  if (pid) process.kill(pid, "SIGKILL");
  await w.waitForSelector("text=Motore riavviato", { timeout: 30000 }).catch(() => {});
  await w.click("button:has-text('Forma')");
  const ripartito = await w.waitForFunction(() => document.querySelectorAll(".clip").length === 6, null, { timeout: 15000 }).then(() => true, () => false);
  controlla("se il motore si ferma, riparte da solo con il progetto aperto", pid > 0 && ripartito, `motore ${pid}`);
  if (ripartito) { await w.click("button:has-text('Annulla')"); await w.waitForFunction(() => document.querySelectorAll(".clip").length === 5); }

  // chiudo e riapro: tutto come prima
  await w.click("button:has-text('Progetti')");
  await w.waitForSelector(".riga-progetto");
  await w.click(".riga-progetto");
  await w.waitForSelector(".editor");
  await w.waitForFunction(() => document.querySelectorAll(".clip").length === 5 && document.querySelectorAll(".clip.tipo-scena").length === 2);
  controlla("riapro il progetto e ritrovo tutto, scene comprese", true);

  controlla("nessun errore nella finestra", errori.length === 0, errori.slice(0, 3).join(" | "));
  await app.close();
  const falliti = esiti.filter((e) => !e.ok);
  console.log(`\n${esiti.length - falliti.length} su ${esiti.length} controlli passati. Immagini in ${OUT}`);
  process.exit(falliti.length ? 1 : 0);
})().catch((e) => { console.error("ERRORE", e); process.exit(1); });
