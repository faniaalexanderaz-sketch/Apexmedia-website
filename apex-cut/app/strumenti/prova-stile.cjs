// Prova il motore dello stile nuovo da solo (risorse/film/stile.py), senza finestra: clip finte -> 6 scene -> video.
// Serve a sapere che gira e quanto ci mette: stesse misure delle clip vere (720x1280, 24 fotogrammi al secondo, 3 secondi).
//   node strumenti/prova-stile.cjs <python> <cartella> [processi]
const { execFileSync } = require("node:child_process");
const path = require("node:path"); const fs = require("node:fs"); const os = require("node:os");
const PY = process.argv[2] || "python3", OUT = path.resolve(process.argv[3] || path.join(os.tmpdir(), "prova-stile")), PROC = process.argv[4];
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, "clip"), { recursive: true });
const R = path.resolve(__dirname, "..", "risorse"), F = (...n) => path.join(OUT, ...n);
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a]);
// una "persona" su fondo verde che si muove, e un "luogo" a tutto schermo
const verde = (nome, largo, alto, x, y) => ff("-f", "lavfi", "-i", "color=c=0x00FF00:s=720x1280:r=24:d=3.05", "-f", "lavfi", "-i", `testsrc2=s=${largo}x${alto}:r=24:d=3.05`,
  "-filter_complex", `[0][1]overlay=x='${x}+30*sin(t*3)':y=${y}`, "-pix_fmt", "yuv420p", F("clip", nome + ".mp4"));
verde("persona", 560, 1100, 80, 180); verde("oggetto", 640, 800, 40, 440);
ff("-f", "lavfi", "-i", "testsrc2=s=720x1280:r=24:d=3.05", "-pix_fmt", "yuv420p", F("clip", "luogo.mp4"));
const scene = {
  accento: "#FF3A2D", carta: "#F1EEE8", inchiostro: "#0E0D10",
  scene: [
    { modello: "cerchio_testo_dietro", fondo: "carta", clip: "persona", sec: 2.0, grande: "clienti", testo: [["Vuoi più", 0], ["clienti?", 1]], durata: 1.1, entra: "zoom", esci: "frusta" },
    { modello: "primo_piano_testo_dietro", fondo: "accento", clip: "persona", sec: 0.8, grande: "guarda", testo: [["e intanto lui", 0], ["guarda altrove", 1]], durata: 1.0, entra: "frusta", esci: "frusta" },
    { modello: "luogo_testo_in_mezzo", fondo: "luogo", clip: "persona", sec: 0.7, grande: "vuoto", testo: [["il tuo locale è", 0], ["vuoto", 1]], durata: 1.0, entra: "frusta", esci: "zoom" },
    { modello: "parola_luminosa", fondo: "inchiostro", clip: "persona", sec: 1.5, grande: "tre secondi", testo: [["hai solo", 0], ["tre secondi", 1]], durata: 0.9, entra: "zoom", esci: "sale" },
    { modello: "oggetto_gigante", fondo: "inchiostro", clip: "oggetto", sec: 1.6, grande: "fame", testo: [["prima viene la", 0], ["fame", 1]], durata: 1.1, entra: "sale", esci: "zoom" },
    { modello: "clip_piena", fondo: "luogo", sec: 1.9, grande: "pieno", testo: [["e il sabato", 0], ["è pieno", 1]], durata: 0.9, entra: "zoom", esci: "zoom" },
  ],
};
fs.writeFileSync(F("scene.json"), JSON.stringify(scene));
const motore = (cosa, file, uscita) => {
  const inizio = Date.now();
  const righe = execFileSync(PY, ["-I", path.join(R, "film", "stile.py"), cosa, file, uscita, "--clip", F("clip"), "--caratteri", path.join(R, "font"), "--lavoro", F("lavoro"),
    ...(PROC ? ["--processi", PROC] : [])], { stdio: ["ignore", "pipe", "inherit"] }).toString();
  const fatto = righe.split("\n").find((r) => r.startsWith("@fatto "));
  return { fatto: fatto ? JSON.parse(fatto.slice(7)) : null, secondi: (Date.now() - inizio) / 1000 };
};
const video = (file) => {
  const p = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-count_frames", "-select_streams", "v", "-show_entries", "stream=width,height,nb_read_frames", "-of", "json", file]).toString());
  return p.streams[0];
};
const punto = (file, x, y) => [...execFileSync("ffmpeg", ["-v", "error", "-i", file, "-vf", `format=rgb24,crop=1:1:${x}:${y}`, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])];
const esiti = []; const prova = (nome, ok, nota = "") => { esiti.push(ok); console.log(`${ok ? "OK" : "NO"}  ${nome}${nota ? "  " + nota : ""}`); };

const fermi = motore("campioni", F("scene.json"), F("campioni.jpg"));
const rosso = punto(F("campioni.jpg"), 50, 665);   // dentro il cerchio della prima scena, di fianco alla persona: deve essere il colore acceso
prova("i 6 fotogrammi fermi", !!fermi.fatto && fermi.fatto.scene === 6, `in ${fermi.secondi.toFixed(1)} s`);
prova("il cerchio ha il colore acceso", Math.abs(rosso[0] - 255) < 25 && Math.abs(rosso[1] - 58) < 25 && Math.abs(rosso[2] - 45) < 25, `rgb ${rosso.join(",")}`);

const primo = motore("video", F("scene.json"), F("video.mp4")); const v = video(F("video.mp4"));
prova("video di 6 secondi da zero", !!primo.fatto && v.width === 1080 && v.height === 1920 && Number(v.nb_read_frames) === 180, `${v.width}x${v.height}, ${v.nb_read_frames} fotogrammi, in ${primo.secondi.toFixed(1)} s con ${primo.fatto?.processi} processi`);

scene.scene[2].testo = [["il tuo locale è", 0], ["deserto", 1]]; scene.scene[2].grande = "deserto"; fs.writeFileSync(F("scene-2.json"), JSON.stringify(scene));
const cambio = motore("video", F("scene-2.json"), F("video-2.mp4")); const v2 = video(F("video-2.mp4"));
prova("cambio una scena: si rifà solo quella", cambio.fatto?.scene_rifatte === 1 && Number(v2.nb_read_frames) === 180, `in ${cambio.secondi.toFixed(1)} s`);

const uguale = motore("video", F("scene-2.json"), F("video-3.mp4"));
prova("niente di cambiato: non si ridisegna niente", uguale.fatto?.scene_rifatte === 0, `in ${uguale.secondi.toFixed(1)} s`);

const cache = (d) => fs.readdirSync(d, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).reduce((s, f) => s + fs.statSync(path.join(f.parentPath ?? f.path, f.name)).size, 0);
console.log(`     ritagli su disco: ${(cache(F("lavoro", "ritagli")) / 1e6).toFixed(1)} MB · computer: ${os.cpus().length} processori ${os.cpus()[0]?.model ?? ""} · ${process.platform} ${os.arch()}`);
console.log(`TEMPI  fermi=${fermi.secondi.toFixed(1)}  video6s=${primo.secondi.toFixed(1)}  una_scena=${cambio.secondi.toFixed(1)}  niente=${uguale.secondi.toFixed(1)}`);
process.exit(esiti.every(Boolean) ? 0 : 1);
