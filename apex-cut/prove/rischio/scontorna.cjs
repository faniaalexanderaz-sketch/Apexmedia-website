// Scontorno della persona con MediaPipe dentro una finestra nascosta di Electron
// (lo stesso posto dove girera' nell'app). Produce un WebM con canale alfa.
// uso: electron scontorna.cjs <video.mp4> <uscita.webm> [multiclass|segmenter]
const { app, BrowserWindow } = require("electron");
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execFileSync } = require("child_process");

const args = process.argv.slice(process.argv.findIndex((a) => a.endsWith("scontorna.cjs")) + 1);
const [input, output, modelName = "multiclass"] = args;
const W = 540, H = 960; // lo scontorno lavora sulla copia leggera
const segreto = crypto.randomBytes(16).toString("hex");
const tmp = fs.mkdtempSync(path.join(path.dirname(path.resolve(output)), "matte-"));
const framesDir = path.join(tmp, "f");
const maskDir = path.join(tmp, "m");
fs.mkdirSync(framesDir);
fs.mkdirSync(maskDir);

const t0 = Date.now();
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", input, "-vf", `scale=${W}:${H}`, "-q:v", "3", path.join(framesDir, "%05d.jpg")]);
const n = fs.readdirSync(framesDir).length;
const tEstrazione = (Date.now() - t0) / 1000;
const delegate = process.platform === "linux" ? "CPU" : "GPU";

const PAGE = `<!doctype html><meta charset="utf-8"><canvas id="out" width="${W}" height="${H}"></canvas>
<script type="module">
import { FilesetResolver, ImageSegmenter } from "./mp/vision_bundle.mjs";
const W=${W}, H=${H}, N=${n};
const fileset = await FilesetResolver.forVisionTasks("./mp/wasm");
const seg = await ImageSegmenter.createFromOptions(fileset, {
  baseOptions: { modelAssetPath: "./modelli/selfie_${modelName}.tflite", delegate: "${delegate}" },
  runningMode: "IMAGE", outputConfidenceMasks: true, outputCategoryMask: false,
});
const out = document.getElementById("out").getContext("2d");
const small = new OffscreenCanvas(256, 256); let sctx = null;
let prev = null; // maschera del fotogramma precedente: serve a togliere il tremolio
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
window.run = async () => {
  const t0 = performance.now(); let tSeg = 0;
  for (let i = 1; i <= N; i++) {
    const name = String(i).padStart(5, "0");
    const bmp = await createImageBitmap(await (await fetch("./f/" + name + ".jpg")).blob());
    const s0 = performance.now();
    const res = seg.segment(bmp);
    const m = res.confidenceMasks[0]; const mw = m.width, mh = m.height;
    const raw = m.getAsFloat32Array();
    tSeg += performance.now() - s0;
    const cur = new Float32Array(raw.length);
    // multiclass: indice 0 = sfondo. segmenter: indice 0 = persona.
    const persona = ${modelName === "multiclass" ? "false" : "true"};
    for (let k = 0; k < raw.length; k++) cur[k] = persona ? raw[k] : 1 - raw[k];
    if (prev && prev.length === cur.length) {
      for (let k = 0; k < cur.length; k++) {
        const d = Math.abs(cur[k] - prev[k]);
        const a = 0.35 + 0.65 * smooth(0.08, 0.35, d); // cambi piccoli filtrati, cambi grandi seguiti subito
        cur[k] = prev[k] + a * (cur[k] - prev[k]);
      }
    }
    prev = cur;
    if (small.width !== mw || small.height !== mh) { small.width = mw; small.height = mh; sctx = null; }
    sctx = sctx || small.getContext("2d");
    const img = sctx.createImageData(mw, mh);
    for (let k = 0; k < cur.length; k++) {
      const v = Math.round(255 * smooth(0.30, 0.70, cur[k]));
      img.data[4*k] = img.data[4*k+1] = img.data[4*k+2] = v; img.data[4*k+3] = 255;
    }
    sctx.putImageData(img, 0, 0);
    out.imageSmoothingEnabled = true; out.imageSmoothingQuality = "high";
    out.drawImage(small, 0, 0, W, H);
    const blob = await new Promise(r => document.getElementById("out").toBlob(r, "image/png"));
    await fetch("./m/" + name + ".png", { method: "POST", body: blob });
    res.close(); bmp.close();
  }
  return { totale: (performance.now() - t0) / 1000, soloModello: tSeg / 1000 };
};
window.ready = true;
</script>`;

const mpDir = path.join(__dirname, "node_modules/@mediapipe/tasks-vision");
const modelDir = path.join(__dirname, "modelli");
const MIME = { ".mjs": "text/javascript", ".js": "text/javascript", ".wasm": "application/wasm", ".jpg": "image/jpeg" };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split("?")[0]);
  if (!u.startsWith("/" + segreto + "/")) { res.statusCode = 403; return res.end(); }
  const rel = u.slice(segreto.length + 2);
  if (req.method === "POST" && rel.startsWith("m/")) {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => { fs.writeFileSync(path.join(maskDir, path.basename(rel)), Buffer.concat(chunks)); res.end("ok"); });
    return;
  }
  if (rel === "pagina.html") { res.setHeader("content-type", "text/html"); return res.end(PAGE); }
  let file = null;
  if (rel.startsWith("f/")) file = path.join(framesDir, path.basename(rel));
  else if (rel.startsWith("modelli/")) file = path.join(modelDir, path.basename(rel));
  else if (rel.startsWith("mp/wasm/")) file = path.join(mpDir, "wasm", path.basename(rel));
  else if (rel.startsWith("mp/")) file = path.join(mpDir, path.basename(rel));
  if (!file) { res.statusCode = 404; return res.end(); }
  fs.readFile(file, (e, buf) => {
    if (e) { res.statusCode = 404; return res.end(); }
    res.setHeader("content-type", MIME[path.extname(file)] || "application/octet-stream");
    res.end(buf);
  });
});

if (process.platform === "linux") { // contenitore di prova senza scheda video: WebGL emulato (MediaPipe lo richiede comunque)
  app.commandLine.appendSwitch("use-gl", "angle"); app.commandLine.appendSwitch("use-angle", "swiftshader");
  app.commandLine.appendSwitch("enable-unsafe-swiftshader");
}
app.whenReady().then(() => {
  server.listen(0, "127.0.0.1", async () => {
    try {
      const port = server.address().port;
      const win = new BrowserWindow({ width: W, height: H, show: false,
        webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false } });
      win.webContents.on("console-message", (e) => { const m = String(e.message || ""); if (/error|fail/i.test(m)) console.error("[finestra]", m.slice(0, 300)); });
      await win.loadURL(`http://127.0.0.1:${port}/${segreto}/pagina.html`);
      const js = (code) => win.webContents.executeJavaScript(code, true);
      await js(`new Promise((ok, no) => { const fine = Date.now() + 120000; const t = setInterval(() => { if (window.ready) { clearInterval(t); ok(true); } else if (Date.now() > fine) { clearInterval(t); no(new Error("modello non caricato")); } }, 100); })`);
      const tempi = await js("window.run()");
      const t1 = Date.now();
      // maschera a piena risoluzione con bordo morbido, poi video con canale alfa
      execFileSync("ffmpeg", ["-v", "error", "-y", "-i", input, "-framerate", "30", "-i", path.join(maskDir, "%05d.png"),
        "-filter_complex", "[1:v]scale=1080:1920:flags=bicubic,gblur=sigma=2.2,format=gray[m];[0:v][m]alphamerge,format=yuva420p[v]",
        "-map", "[v]", "-c:v", "libvpx-vp9", "-crf", "18", "-b:v", "0", "-row-mt", "1", "-cpu-used", "4", "-an", output]);
      const tCodifica = (Date.now() - t1) / 1000;
      console.log(JSON.stringify({ modello: modelName, calcolo: delegate, fotogrammi: n, estrazione_s: +tEstrazione.toFixed(1), scontorno_s: +tempi.totale.toFixed(1),
        fps_scontorno: +(n / tempi.totale).toFixed(1), codifica_webm_s: +tCodifica.toFixed(1) }));
    } catch (e) {
      console.error("ERRORE scontorno:", e.message);
      process.exitCode = 1;
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
      server.close();
      app.quit();
    }
  });
});
