// Cattura i fotogrammi dell'ANTEPRIMA dentro Electron (player HyperFrames),
// per confrontarli con l'MP4 esportato.
// uso: electron anteprima.cjs <cartella progetto> <cartella uscita> <larghezza> <altezza> <n1,n2,...>
const { app, BrowserWindow } = require("electron");
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const [projectDir, outDir, Ws, Hs, framesArg] = process.argv.slice(process.argv.findIndex(a => a.endsWith("anteprima.cjs")) + 1);
const W = Number(Ws), H = Number(Hs);
const frames = framesArg.split(",").map(Number);
const FPS = 30;
const segreto = crypto.randomBytes(16).toString("hex");
const playerDist = path.join(__dirname, "node_modules/@hyperframes/player/dist");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".mp4": "video/mp4", ".webm": "video/webm", ".m4a": "audio/mp4", ".woff2": "font/woff2", ".ttf": "font/ttf", ".png": "image/png", ".jpg": "image/jpeg" };

const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split("?")[0]);
  if (!u.startsWith("/" + segreto + "/")) { res.statusCode = 403; return res.end(); }
  const rel = u.slice(segreto.length + 2);
  let file;
  if (rel === "ospite.html") {
    res.setHeader("content-type", "text/html");
    return res.end(`<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:#000;overflow:hidden}hyperframes-player{display:block;width:${W}px;height:${H}px}</style>
<script type="module" src="player/hyperframes-player.js"></script>
<hyperframes-player id="p" src="progetto/index.html" width="1080" height="1920" muted assets-loading-ui="none" disable-click-to-play></hyperframes-player>`);
  }
  if (rel === "progetto/index.html") { res.setHeader("content-type", "text/html"); return res.end(bundled); }
  if (rel.startsWith("player/")) file = path.join(playerDist, rel.slice(7));
  else if (rel.startsWith("progetto/")) file = path.join(projectDir, rel.slice(9));
  else { res.statusCode = 404; return res.end(); }
  const base = rel.startsWith("player/") ? playerDist : path.resolve(projectDir);
  if (!path.resolve(file).startsWith(base)) { res.statusCode = 403; return res.end(); }
  fs.stat(file, (e, st) => {
    if (e || !st.isFile()) { res.statusCode = 404; return res.end(); }
    res.setHeader("content-type", MIME[path.extname(file)] || "application/octet-stream");
    res.setHeader("accept-ranges", "bytes");
    const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || "");
    if (range) {
      const start = range[1] ? Number(range[1]) : 0;
      const end = range[2] ? Math.min(Number(range[2]), st.size - 1) : st.size - 1;
      res.statusCode = 206;
      res.setHeader("content-range", `bytes ${start}-${end}/${st.size}`);
      res.setHeader("content-length", end - start + 1);
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.setHeader("content-length", st.size);
    fs.createReadStream(file).pipe(res);
  });
});

app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");
if (process.platform === "linux") { // solo nel contenitore di prova, senza scheda video
  app.commandLine.appendSwitch("use-gl", "angle"); app.commandLine.appendSwitch("use-angle", "swiftshader");
  app.commandLine.appendSwitch("enable-unsafe-swiftshader"); app.commandLine.appendSwitch("ignore-gpu-blocklist");
}
let bundled = "";
app.whenReady().then(async () => {
  const { bundleToSingleHtml } = await import("@hyperframes/core/compiler");
  bundled = await bundleToSingleHtml(path.resolve(projectDir), { runtime: "inline", inlineAssets: false });
  server.listen(0, "127.0.0.1", async () => {
    const port = server.address().port;
    const win = new BrowserWindow({ width: W, height: H, show: false, useContentSize: true,
      webPreferences: { offscreen: true, contextIsolation: true, nodeIntegration: false, sandbox: true } });
    win.webContents.setFrameRate(30);
    win.webContents.on("console-message", (e) => { const m = String(e.message || ""); if (/error|not found|fail/i.test(m)) console.error("[finestra]", m.slice(0, 300)); });
    await win.loadURL(`http://127.0.0.1:${port}/${segreto}/ospite.html`);
    const js = (code) => win.webContents.executeJavaScript(code, true);
    const t0 = Date.now();
    await js(`new Promise((ok, no) => { const p = document.getElementById("p"); const t = setTimeout(() => no(new Error("player non pronto")), 60000);
      const fatto = () => { clearTimeout(t); ok(true); }; if (p.ready) fatto(); else p.addEventListener("ready", fatto, { once: true }); })`);
    const tPronto = (Date.now() - t0) / 1000;
    fs.mkdirSync(outDir, { recursive: true });
    const tempi = [];
    for (const n of frames) {
      const s0 = Date.now();
      await js(`(async () => { const p = document.getElementById("p"); p.seek(${n} / ${FPS});
        const doc = p.iframeElement.contentDocument; const vids = [...doc.querySelectorAll("video")];
        const fine = Date.now() + 8000;
        while (Date.now() < fine) { await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          if (vids.every(v => !v.seeking && v.readyState >= 2)) break; }
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        return vids.map(v => v.currentTime); })()`);
      await new Promise(r => setTimeout(r, 120));
      const img = await win.webContents.capturePage();
      fs.writeFileSync(path.join(outDir, `ant-${String(n).padStart(4, "0")}.png`), img.toPNG());
      tempi.push(Date.now() - s0);
    }
    console.log(JSON.stringify({ pronto_s: tPronto, ms_per_ricerca: Math.round(tempi.reduce((a, b) => a + b, 0) / tempi.length), dimensione: img_size(win) }));
    server.close(); app.quit();
  });
});
function img_size(win) { const [w, h] = win.getContentSize(); return w + "x" + h; }
