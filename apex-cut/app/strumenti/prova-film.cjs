// Prova il motore video da solo, senza finestra: materiale finto -> reel finito. Serve a sapere che Python e ffmpeg inclusi funzionano.
//   node strumenti/prova-film.cjs <python> <cartella>
const { execFileSync } = require("node:child_process");
const path = require("node:path"); const fs = require("node:fs");
const PY = process.argv[2] || "python3", OUT = path.resolve(process.argv[3] || "/tmp/prova-film");
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const R = path.resolve(__dirname, "..", "risorse"), F = (n) => path.join(OUT, n);
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a]);
ff("-f", "lavfi", "-i", "color=c=0x00FF00:s=720x1280:r=24:d=3", "-vf", "drawbox=x=180:y=260:w=360:h=900:color=red:t=fill", "-pix_fmt", "yuv420p", F("persona.mp4"));
ff("-f", "lavfi", "-i", "testsrc2=s=720x1280:r=24:d=3", "-pix_fmt", "yuv420p", F("ambiente.mp4"));
ff("-f", "lavfi", "-i", "sine=f=220:d=4.2", "-af", "volume='if(between(t,0.2,1.2)+between(t,1.7,2.6)+between(t,3.1,4.0),1,0)':eval=frame", F("voce.wav"));
ff("-f", "lavfi", "-i", "sine=f=110:d=8", F("musica.mp3"));
fs.writeFileSync(F("ricetta.json"), JSON.stringify({
  testo: ["Prima frase di *prova*.", "Seconda frase.", "Terza e *ultima*."], voce: F("voce.wav"), musica: F("musica.mp3"), logo: null, marchio: "", chiusura: "FINE",
  clip: [{ file: F("persona.mp4"), tipo: "persona" }, { file: F("ambiente.mp4"), tipo: "ambiente" }],
  caratteri: { grande: path.join(R, "font", "archivo-black.ttf"), piccolo: path.join(R, "font", "bricolage-grotesque-extrabold.ttf") },
}));
const inizio = Date.now();
const uscita = execFileSync(PY, ["-I", path.join(R, "film", "fai.py"), F("ricetta.json"), F("lavoro"), F("reel.mp4")], { stdio: ["ignore", "pipe", "inherit"] }).toString();
const p = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,width,height:format=duration", "-of", "json", F("reel.mp4")]).toString());
const v = p.streams.find((s) => s.codec_type === "video"), a = p.streams.some((s) => s.codec_type === "audio");
const ok = uscita.includes("@fatto") && v && v.width === 1080 && v.height === 1920 && a && Number(p.format.duration) > 3;
console.log(`${ok ? "OK" : "NO"}  reel ${v?.width}x${v?.height}, ${Number(p.format.duration).toFixed(1)} s, audio ${a ? "sì" : "no"}, in ${Math.round((Date.now() - inizio) / 1000)} s`);
process.exit(ok ? 0 : 1);
