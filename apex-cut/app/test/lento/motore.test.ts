// Percorso completo nel motore, con file veri: importa, monta, anteprima, esporta, riapri.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { Motore } from "../../src/motore/motore";
import type { Evento, Lavoro, StatoProgetto } from "../../src/core/protocollo";
import { serializza } from "../../src/core/schema";

const require = createRequire(import.meta.url);
const radice = path.resolve(__dirname, "../..");
let base = "", video = "";
let motore: Motore;
const eventi: Evento[] = [];
const ultimoStato = () => [...eventi].reverse().find((e) => e.tipo === "stato")?.stato as StatoProgetto;
const lavori = () => ([...eventi].reverse().find((e) => e.tipo === "lavori") as { lavori: Lavoro[] } | undefined)?.lavori ?? [];
const ok = async (r: unknown) => { const x = await motore.gestisci(r); if (!x.ok) throw new Error(x.errore.messaggio); return x.dati; };

function nuovoMotore() {
  return new Motore({
    cartellaProgetti: path.join(base, "Progetti è qui"), dati: path.join(base, "dati"), risorse: path.join(radice, "risorse"), gsap: require.resolve("gsap/dist/gsap.min.js"),
    hyperframes: { programma: process.execPath, argomenti: [path.join(radice, "node_modules/hyperframes/bin/hyperframes.mjs")] },
    invia: (e) => eventi.push(e),
  });
}

beforeAll(async () => {
  base = fs.mkdtempSync(path.join(os.tmpdir(), "apex-motore-"));
  video = path.join(base, "grezzo è pronto.mp4");
  // 4 secondi, verticale, 25 fps (diverso dal progetto), con audio
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "testsrc2=size=720x1280:rate=25:duration=4", "-f", "lavfi", "-i", "sine=frequency=440:duration=4", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", video]);
  motore = nuovoMotore();
  await motore.avvia();
});
afterAll(async () => { await motore.ferma(); fs.rmSync(base, { recursive: true, force: true }); });

describe("motore: importo, taglio, sposto, chiudo, riapro", () => {
  it("richieste non valide vengono rifiutate", async () => {
    expect((await motore.gestisci({ tipo: "cancella_tutto" })).ok).toBe(false);
    expect((await motore.gestisci({ tipo: "comando", comando: { tipo: "sposta_clip" } })).ok).toBe(false); // nessun progetto aperto
  });

  it("crea il progetto e importa il video con la copia leggera", async () => {
    const stato = (await ok({ tipo: "progetti.nuovo", nome: "Reel: Caffè/Angolo?" })) as StatoProgetto;
    expect(path.basename(stato.cartella)).toBe("Reel Caffè Angolo");
    await ok({ tipo: "media.importa", percorsi: [video, path.join(base, "non-esiste.mp4")] });
    await motore.codaVuota();
    const ls = lavori();
    expect(ls.map((l) => l.stato)).toEqual(["finito", "errore"]);
    expect(ls[1]!.messaggio).toMatch(/Non trovo il file/);
    const m = ultimoStato().doc.media.m1!;
    expect(m).toMatchObject({ tipo: "video", durata: 120, larghezza: 720, altezza: 1280, haAudio: true, originale: video });
    const proxy = path.join(stato.cartella, m.proxy!);
    const sonda = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,r_frame_rate", "-of", "csv=p=0", proxy]).toString().trim();
    expect(sonda).toBe("540,30/1"); // larga 540, frequenza costante del progetto
    expect(fs.statSync(video).size).toBeGreaterThan(1000); // l'originale e' ancora li'
  }, 120000);

  it("monta: clip video, voce, testo; taglio, sposto, annullo, ripeto", async () => {
    await ok({ tipo: "comando", comando: { tipo: "imposta_progetto", modifiche: { durata: 60 } } });
    await ok({ tipo: "comando", gruppo: "g-importa", comando: { tipo: "aggiungi_clip", traccia: "t8", clip: "video", inizio: 0, durata: 60, sorgente: { media: "m1", da: 15 } } });
    await ok({ tipo: "comando", gruppo: "g-importa", comando: { tipo: "aggiungi_clip", traccia: "t11", clip: "audio", inizio: 0, durata: 60, sorgente: { media: "m1", da: 15 } } });
    await ok({ tipo: "comando", comando: { tipo: "aggiungi_clip", traccia: "t2", clip: "testo", inizio: 10, durata: 50, testo: { contenuto: "È così", font: "Anton", peso: 400, dimensione: 260, colore: "#FFD84D", allineamento: "centro", maiuscole: true, interlinea: 1, spaziatura: 0 } } });
    const prima = serializza(ultimoStato().doc);
    await ok({ tipo: "comando", comando: { tipo: "taglia_clip", clip: "c2", fotogramma: 30 } });
    await ok({ tipo: "comando", comando: { tipo: "sposta_clip", clip: "c4", inizio: 5 } });
    const dopo = serializza(ultimoStato().doc);
    await ok({ tipo: "annulla" }); await ok({ tipo: "annulla" });
    expect(serializza(ultimoStato().doc)).toBe(prima);
    await ok({ tipo: "ripeti" }); await ok({ tipo: "ripeti" });
    expect(serializza(ultimoStato().doc)).toBe(dopo);
    expect(ultimoStato().puoRipetere).toBe(false);
    // il file su disco e' gia' aggiornato dopo ogni comando
    expect(JSON.parse(fs.readFileSync(path.join(ultimoStato().cartella, "progetto.json"), "utf8")).clip.c4.inizio).toBe(5);
  });

  it("l'anteprima si apre solo con il codice segreto e serve video a pezzi", async () => {
    const url = ultimoStato().anteprima;
    expect(url).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/[0-9a-f]{48}\/anteprima\/index\.html/);
    const pagina = await (await fetch(url)).text();
    expect(pagina).toContain("È COSÌ".toLowerCase() === "è così" ? "È così" : "È così");
    expect(pagina).toContain("__timelines");
    const baseUrl = url.split("index.html")[0]!;
    const proxy = ultimoStato().doc.media.m1!.proxy!;
    const pezzo = await fetch(`${baseUrl}media/${proxy}`, { headers: { Range: "bytes=0-99" } });
    expect(pezzo.status).toBe(206);
    expect((await pezzo.arrayBuffer()).byteLength).toBe(100);
    expect((await fetch(`${baseUrl}vendor/gsap.min.js`)).status).toBe(200);
    expect((await fetch(`${baseUrl}media/../../../../etc/passwd`)).status).not.toBe(200);
    expect((await fetch(url.replace(/\/[0-9a-f]{48}\//, `/${"0".repeat(48)}/`))).status).toBe(403);
  });

  it("esporta un MP4 con durata, dimensioni e audio giusti", async () => {
    await ok({ tipo: "esporta" });
    await motore.codaVuota();
    const l = lavori().find((x) => x.tipo === "esportazione")!;
    expect(l.messaggio).toBeNull();
    expect(l.stato).toBe("finito");
    const sonda = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-print_format", "json", "-show_streams", "-show_format", l.risultato!]).toString());
    const v = sonda.streams.find((s: { codec_type: string }) => s.codec_type === "video");
    expect([v.width, v.height, v.r_frame_rate, Number(v.nb_frames)]).toEqual([1080, 1920, "30/1", 60]);
    expect(sonda.streams.some((s: { codec_type: string }) => s.codec_type === "audio")).toBe(true);
    expect(Math.abs(Number(sonda.format.duration) - 2)).toBeLessThan(0.1);
    // un fotogramma a meta' non deve essere vuoto: il testo giallo c'e'
    const png = path.join(base, "f.png");
    execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", "1.5", "-i", l.risultato!, "-frames:v", "1", png]);
    expect(fs.statSync(png).size).toBeGreaterThan(20000);
    // e il video sotto si vede davvero (la carta vuota avrebbe saturazione quasi zero)
    const stat = spawnSync("ffmpeg", ["-v", "error", "-ss", "1.5", "-i", l.risultato!, "-frames:v", "1", "-vf", "signalstats,metadata=print:file=-", "-f", "null", "-"]).stdout.toString();
    expect(Number(/SATAVG=([\d.]+)/.exec(stat)?.[1])).toBeGreaterThan(20);
    // la cartella di lavoro e' stata tolta e l'originale e' intatto
    expect(fs.existsSync(path.join(ultimoStato().cartella, "cache", "esporta"))).toBe(false);
    fs.copyFileSync(png, path.join(os.tmpdir(), "apex-export-prova.png"));
  }, 300000);

  it("chiudo e riapro con un motore nuovo: è tutto lì", async () => {
    const cartella = ultimoStato().cartella;
    const prima = serializza(ultimoStato().doc);
    await motore.ferma();
    motore = nuovoMotore();
    await motore.avvia();
    const elenco = (await ok({ tipo: "progetti.elenco" })) as { cartella: string }[];
    expect(elenco.map((e) => e.cartella)).toEqual([cartella]);
    const stato = (await ok({ tipo: "progetti.apri", cartella })) as StatoProgetto;
    expect(serializza(stato.doc)).toBe(prima);
    expect(stato.avviso).toBeNull();
  });
});
