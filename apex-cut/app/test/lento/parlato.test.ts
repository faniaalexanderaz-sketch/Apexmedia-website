// Trascrizione vera con whisper.cpp. Serve il programma e un modello gia' scaricato:
//   APEX_CUT_WHISPER=/percorso/whisper-cli APEX_CUT_MODELLI=/cartella/con/ggml-small-q5_1.bin LENTO=1 npx vitest run test/lento/parlato.test.ts
// Il parlato della prova e' una voce sintetica (espeak-ng), non una persona.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { Motore } from "../../src/motore/motore";
import { MODELLI, scaricaModello } from "../../src/motore/trascrivi";
import { nuda, pezziDi, presente, proposte, trattiSulVideo, unisci } from "../../src/core/parlato";
import type { Evento, Lavoro, StatoParlato, StatoProgetto } from "../../src/core/protocollo";

const whisper = process.env["APEX_CUT_WHISPER"] ?? "", modelli = process.env["APEX_CUT_MODELLI"] ?? "";
const haVoce = spawnSync("espeak-ng", ["--version"]).status === 0;
const PRONTO = process.env["LENTO"] === "1" && fs.existsSync(whisper) && fs.existsSync(path.join(modelli, MODELLI.veloce.file)) && haVoce;
const require = createRequire(import.meta.url);
const radice = path.resolve(__dirname, "../..");
let base = "", video = "";
let motore: Motore;
const eventi: Evento[] = [];
const stato = () => [...eventi].reverse().find((e) => e.tipo === "stato")?.stato as StatoProgetto;
const doc = () => stato().doc;
const lavori = () => ([...eventi].reverse().find((e) => e.tipo === "lavori") as { lavori: Lavoro[] } | undefined)?.lavori ?? [];
const ok = async <T = unknown>(r: unknown): Promise<T> => { const x = await motore.gestisci(r); if (!x.ok) throw new Error(x.errore.messaggio); return x.dati as T; };

describe.skipIf(!PRONTO)("parlato con whisper vero", () => {
  beforeAll(async () => {
    base = fs.mkdtempSync(path.join(os.tmpdir(), "apex-parlato-"));
    // un grezzo: due secondi di silenzio, una frase con «ehm», una pausa lunga, la frase ripetuta, la chiusura
    const pezzi = ["Ciao, sono Alex di Apex Media.", "Ehm, oggi ti spiego perché i like non pagano le fatture.", "Oggi ti spiego perché i like non pagano le fatture.", "Scrivimi e ti mostro come si fa."];
    const file = pezzi.map((t, i) => { const f = path.join(base, `p${i}.wav`); execFileSync("espeak-ng", ["-v", "it", "-s", "145", "-w", f, t]); return f; });
    video = path.join(base, "grezzo.mp4");
    const ingressi = file.flatMap((f) => ["-i", f]);
    // silenzi: 2 s in testa, 0,3 s, 1,8 s, 0,4 s tra le frasi, 1,5 s in coda
    const filtro = `[0]adelay=2000[a];[1]adelay=300[b];[2]adelay=1800[c];[3]adelay=400[d];[a][b][c][d]concat=n=4:v=0:a=1,apad=pad_dur=1.5,aresample=48000[voce]`;
    execFileSync("ffmpeg", ["-v", "error", "-y", ...ingressi, "-f", "lavfi", "-i", "color=c=0x224466:s=540x960:r=30", "-filter_complex", filtro, "-map", "4:v", "-map", "[voce]", "-shortest", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", video]);
    motore = new Motore({
      cartellaProgetti: path.join(base, "Progetti"), dati: path.join(base, "dati"), risorse: path.join(radice, "risorse"), gsap: require.resolve("gsap/dist/gsap.min.js"),
      hyperframes: { programma: process.execPath, argomenti: [path.join(radice, "node_modules/hyperframes/bin/hyperframes.mjs")] },
      whisper, modelli, invia: (e) => eventi.push(e),
    });
    await motore.avvia();
  }, 180000);
  afterAll(async () => { await motore.ferma(); fs.rmSync(base, { recursive: true, force: true }); });

  it("trascrive in italiano con i tempi di ogni parola, usa il dizionario, misura il tempo e si annulla", async () => {
    const s0 = await ok<StatoParlato>({ tipo: "parlato.stato" });
    expect(s0).toMatchObject({ whisper: true, modello: "veloce", dizionario: ["Apex Media"] });
    expect(s0.modelli.veloce).toMatchObject({ pronto: true, megabyte: 190, secondiPerMinuto: null });
    expect(s0.modelli.preciso.pronto).toBe(false);
    await ok({ tipo: "parlato.imposta", dizionario: ["Apex Media", "Alex", "like", "funnel"] });

    await ok({ tipo: "progetti.nuovo", nome: "Parlato vero", larghezza: 540, altezza: 960, secondi: 10 });
    await ok({ tipo: "media.importa", percorsi: [video] });
    await motore.codaVuota();
    const m = Object.values(doc().media)[0]!;
    expect(m.haAudio).toBe(true);
    // richieste sbagliate: file che non esiste, modello non scaricato
    expect((await motore.gestisci({ tipo: "parlato.trascrivi", media: "m99" })).ok).toBe(false);
    expect((await motore.gestisci({ tipo: "parlato.trascrivi", media: "../x" })).ok).toBe(false);
    const senza = await motore.gestisci({ tipo: "parlato.trascrivi", media: m.id, modello: "preciso" });
    expect(senza.ok).toBe(false);
    if (!senza.ok) expect(senza.errore.messaggio).toContain("non è ancora sul computer");

    await ok({ tipo: "parlato.trascrivi", media: m.id });
    await motore.codaVuota();
    const l = lavori().filter((x) => x.tipo === "trascrizione").at(-1)!;
    expect(l.messaggio).toBeNull();
    expect(l.stato).toBe("finito");
    const t = doc().media[m.id]!.trascrizione!;
    const testo = t.parole.map((p) => nuda(p.t)).join(" ");
    console.log(`TRASCRIZIONE: ${t.parole.map((p) => p.t).join(" ")}`);
    // la voce della prova e' robotica: qualche parola puo' uscire storpiata, ma il senso e i nomi del dizionario ci sono
    for (const attesa of ["apex media", "like non pagano le", "mostro come si fa"]) expect(testo, attesa).toContain(attesa);
    expect(testo.split("like non pagano le").length - 1, "la frase detta due volte deve esserci due volte").toBe(2);
    // tempi: in ordine, mai accavallati, dentro il file, e la prima parola dopo i 2 s di silenzio
    const fine = (m.durata / doc().impostazioni.fps) * 1000;
    for (let i = 0; i < t.parole.length; i++) {
      const p = t.parole[i]!;
      expect(p.a).toBeGreaterThan(p.da);
      if (i) expect(p.da).toBeGreaterThanOrEqual(t.parole[i - 1]!.a);
      expect(p.a).toBeLessThanOrEqual(fine + 500);
    }
    expect(t.parole[0]!.da).toBeGreaterThan(1500);
    expect(t.parole[0]!.da).toBeLessThan(2600);
    // il tempo misurato qui resta scritto, senza testi
    const s1 = await ok<StatoParlato>({ tipo: "parlato.stato" });
    expect(s1.modelli.veloce.secondiPerMinuto).toBeGreaterThan(0);
    const scritto = fs.readFileSync(path.join(base, "dati", "parlato.json"), "utf8");
    expect(scritto).not.toContain("fatture");

    // le proposte sul parlato vero: il silenzio in testa, la pausa lunga, «ehm» e la frase detta due volte
    const pr = proposte(t.parole, "serrato", fine);
    console.log(`PROPOSTE: ${pr.map((x) => `${x.motivo}: ${x.testo}`).join(" | ")}`);
    expect(pr[0]).toMatchObject({ motivo: "pausa", da: 0 });
    expect(pr.some((x) => x.motivo === "esitazione" && nuda(x.testo) === "ehm") || pr.some((x) => x.motivo === "ripetizione" && nuda(x.testo).startsWith("ehm"))).toBe(true);
    expect(pr.filter((x) => x.motivo === "ripetizione")).toHaveLength(1);

    // metto il grezzo nella timeline, come fa il «+» della libreria: video e la sua voce
    const tr = (tipo: string): string => doc().tracce.find((x) => x.tipo === tipo)!.id;
    await ok({ tipo: "comando", comando: { tipo: "aggiungi_clip", traccia: tr("video"), clip: "video", inizio: 0, durata: m.durata, sorgente: { media: m.id, da: 0 } }, gruppo: "metti" });
    await ok({ tipo: "comando", comando: { tipo: "aggiungi_clip", traccia: tr("voce"), clip: "audio", inizio: 0, durata: m.durata, sorgente: { media: m.id, da: 0 } }, gruppo: "metti" });
    await ok({ tipo: "comando", comando: { tipo: "imposta_progetto", modifiche: { durata: m.durata } }, gruppo: "metti" });
    // applico tutto dal fondo: il video si accorcia, nessuna parola rimasta viene spezzata
    const durataPrima = doc().impostazioni.durata;
    const tratti = unisci(pr.map((x) => [x.da, x.a] as const)).flatMap(([da, a]) => trattiSulVideo(pezziDi(doc(), m.id), da, a, 30)).sort((x, y) => y[0] - x[0]);
    for (const [da, a] of tratti) await ok({ tipo: "comando", comando: { tipo: "togli_tratto", da, a }, gruppo: "pulizia" });
    expect(doc().impostazioni.durata).toBeLessThan(durataPrima - 90); // almeno 3 secondi in meno
    const pezzi = pezziDi(doc(), m.id);
    const tolte = new Set(pr.flatMap((x) => (x.parole ? Array.from({ length: x.parole[1] - x.parole[0] + 1 }, (_, k) => x.parole![0] + k) : [])));
    t.parole.forEach((p, i) => expect(presente(pezzi, p, 30), `«${p.t}» ${tolte.has(i) ? "doveva sparire" : "doveva restare"}`).toBe(!tolte.has(i)));
    // un Annulla (stesso gruppo) rimette il grezzo intero; un altro toglie la trascrizione
    await ok({ tipo: "annulla" });
    expect(doc().impostazioni.durata).toBe(durataPrima);
    expect(t.parole.every((p) => presente(pezziDi(doc(), m.id), p, 30))).toBe(true);
    await ok({ tipo: "annulla" }); // via le clip
    await ok({ tipo: "annulla" }); // via la trascrizione
    expect(doc().media[m.id]!.trascrizione).toBeNull();
  }, 600000);

  it("il modello si scarica solo se è proprio quello atteso: impronta sbagliata o file troncato vengono buttati", async () => {
    const buono = Buffer.from("modello finto ".repeat(5000)), cattivo = Buffer.from("altro file ".repeat(5000));
    let servi = buono;
    const server = http.createServer((_q, r) => { r.writeHead(200, { "content-length": servi.length }); r.end(servi); });
    await new Promise<void>((fatto) => server.listen(0, "127.0.0.1", fatto));
    const origine = `http://127.0.0.1:${(server.address() as { port: number }).port}/`;
    const elenco = { veloce: { file: "finto.bin", byte: buono.length, sha256: crypto.createHash("sha256").update(buono).digest("hex"), nome: "Veloce" }, preciso: MODELLI.preciso };
    const cartella = path.join(base, "modelli-prova");
    const passi: number[] = [];
    const f = await scaricaModello(cartella, "veloce", { origine, modelli: elenco, segnale: new AbortController().signal, suAvanzamento: (v) => passi.push(v) });
    expect(fs.readFileSync(f).equals(buono)).toBe(true);
    expect(passi.length).toBeGreaterThan(0);
    fs.rmSync(f);
    servi = cattivo.subarray(0, buono.length); // stessa lunghezza, contenuto diverso
    await expect(scaricaModello(cartella, "veloce", { origine, modelli: elenco, segnale: new AbortController().signal, suAvanzamento: () => {} })).rejects.toThrow(/non è quello atteso/);
    servi = Buffer.concat([buono, buono]); // piu' grande del previsto
    await expect(scaricaModello(cartella, "veloce", { origine, modelli: elenco, segnale: new AbortController().signal, suAvanzamento: () => {} })).rejects.toThrow();
    expect(fs.readdirSync(cartella)).toEqual([]); // niente file a meta'
    await new Promise((fatto) => server.close(fatto));
  }, 60000);
});

describe.skipIf(process.env["LENTO"] !== "1")("tagli senza scatti nell'MP4 esportato", () => {
  let cartella = "";
  let m2: Motore;
  const ev: Evento[] = [];
  const doc2 = () => ([...ev].reverse().find((e) => e.tipo === "stato")?.stato as StatoProgetto).doc;
  const lav = () => ([...ev].reverse().find((e) => e.tipo === "lavori") as { lavori: Lavoro[] } | undefined)?.lavori ?? [];
  const si = async (r: unknown): Promise<void> => { const x = await m2.gestisci(r); if (!x.ok) throw new Error(x.errore.messaggio); };
  afterAll(async () => { await m2?.ferma(); if (cartella) fs.rmSync(cartella, { recursive: true, force: true }); });

  it("un suono continuo tagliato a metà: nel punto del taglio il volume scende a zero e risale, per pochi millesimi", async () => {
    cartella = fs.mkdtempSync(path.join(os.tmpdir(), "apex-taglio-"));
    const grezzo = path.join(cartella, "nota.mp4");
    // il caso peggiore per uno scatto: una nota fissa, tagliata in un punto qualsiasi dell'onda
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "color=c=0x224466:s=540x960:r=30:d=6", "-f", "lavfi", "-i", "sine=frequency=220:duration=6", "-af", "volume=0.5", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", grezzo]);
    m2 = new Motore({
      cartellaProgetti: path.join(cartella, "Progetti"), dati: path.join(cartella, "dati"), risorse: path.join(radice, "risorse"), gsap: require.resolve("gsap/dist/gsap.min.js"),
      hyperframes: { programma: process.execPath, argomenti: [path.join(radice, "node_modules/hyperframes/bin/hyperframes.mjs")] }, invia: (e) => ev.push(e),
    });
    await m2.avvia();
    await si({ tipo: "progetti.nuovo", nome: "Taglio", larghezza: 540, altezza: 960, secondi: 6 });
    await si({ tipo: "media.importa", percorsi: [grezzo] });
    await m2.codaVuota();
    const m = Object.values(doc2().media)[0]!;
    const tr = (tipo: string): string => doc2().tracce.find((x) => x.tipo === tipo)!.id;
    await si({ tipo: "comando", comando: { tipo: "aggiungi_clip", traccia: tr("video"), clip: "video", inizio: 0, durata: 180, sorgente: { media: m.id, da: 0 } } });
    await si({ tipo: "comando", comando: { tipo: "aggiungi_clip", traccia: tr("voce"), clip: "audio", inizio: 0, durata: 180, sorgente: { media: m.id, da: 0 } } });
    await si({ tipo: "comando", comando: { tipo: "togli_tratto", da: 60, a: 97 } }); // via da 2,000 a 3,233 s: il taglio cade a 2 s
    expect(doc2().impostazioni.durata).toBe(143);
    await si({ tipo: "esporta" });
    await m2.codaVuota();
    const l = lav().filter((x) => x.tipo === "esportazione").at(-1)!;
    expect(l.messaggio).toBeNull();
    const pcm = execFileSync("ffmpeg", ["-v", "error", "-i", l.risultato!, "-vn", "-ac", "1", "-ar", "48000", "-f", "s16le", "-"], { maxBuffer: 64e6 });
    const campioni = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.byteLength >> 1);
    /** Volume medio (0..1) in una finestra di 4 ms centrata su t secondi. */
    const forza = (t: number): number => { const c = Math.round(t * 48000); let s = 0; for (let i = c - 96; i < c + 96; i++) s += (campioni[i]! / 32768) ** 2; return Math.sqrt(s / 192); };
    const lontano = forza(1.5), dopo = forza(2.5);
    let minimo = 1, dove = 0;
    for (let t = 1.95; t <= 2.05; t += 0.001) { const f = forza(t); if (f < minimo) { minimo = f; dove = t; } }
    console.log(`TAGLIO: lontano ${lontano.toFixed(3)}, dopo ${dopo.toFixed(3)}, minimo ${minimo.toFixed(4)} a ${dove.toFixed(3)} s; a 1,97 ${forza(1.97).toFixed(3)}, a 2,03 ${forza(2.03).toFixed(3)}`);
    expect(lontano).toBeGreaterThan(0.05);
    expect(Math.abs(dopo / lontano - 1)).toBeLessThan(0.15);
    expect(minimo).toBeLessThan(lontano * 0.2); // al taglio si scende quasi a zero
    expect(Math.abs(dove - 2)).toBeLessThan(0.02);
    // e dura poco: a 30 ms dal taglio il volume e' di nuovo pieno
    expect(forza(1.97)).toBeGreaterThan(lontano * 0.85);
    expect(forza(2.03)).toBeGreaterThan(lontano * 0.85);
  }, 600000);
});
