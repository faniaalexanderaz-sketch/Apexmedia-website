// Sottotitoli: dalle parole trascritte ai cartelli, parola per parola, in 12 stili, e il file SRT.
import { describe, expect, it } from "vitest";
import { esegui, ErroreComando, type Comando } from "../src/core/comandi";
import { compila } from "../src/core/compila";
import { annulla, fai, nuovaStoria } from "../src/core/storia";
import { STILI_SOTTOTITOLI, progettoVuoto, problemiDelDocumento, type Parola, type Progetto } from "../src/core/schema";
import { ASPETTI, caratteriPerRiga, cartelli, paginaSottotitoli, paroleNelVideo, sottotitoliPredefiniti, srt } from "../src/core/sottotitoli";

/** Parole dette una dopo l'altra da `inizio` ms: ognuna dura 300 ms, con 60 ms di stacco (o la pausa indicata). */
function detto(frase: string, pause: Record<number, number> = {}, inizio = 1000): Parola[] {
  let t = inizio;
  return frase.split(" ").map((p, i) => { t += pause[i] ?? 60; const da = t; t += 300; return { t: p, da, a: t, p: 0.9 }; });
}

/** Un video parlato di 20 s (file di 30 s) messo nella timeline dall'inizio, con la sua voce, trascritto. */
function progetto(parole: Parola[], sottotitoli: Partial<ReturnType<typeof sottotitoliPredefiniti>> | null = {}): Progetto {
  let doc = progettoVuoto("p1", "Parlato");
  const fa = (c: Comando): void => { doc = esegui(doc, c).doc; };
  fa({ tipo: "aggiungi_media", media: { tipo: "video", nome: "grezzo.mp4", originale: "/v/grezzo.mp4", proxy: null, durata: 900, larghezza: 1080, altezza: 1920, haAudio: true, maschera: null, licenza: null, ritmo: null, logo: false } });
  const t = (tipo: string): string => doc.tracce.find((x) => x.tipo === tipo)!.id;
  fa({ tipo: "imposta_progetto", modifiche: { durata: 600 } });
  fa({ tipo: "aggiungi_clip", traccia: t("video"), clip: "video", inizio: 0, durata: 600, sorgente: { media: "m1", da: 0 } });
  fa({ tipo: "aggiungi_clip", traccia: t("voce"), clip: "audio", inizio: 0, durata: 600, sorgente: { media: "m1", da: 0 } });
  fa({ tipo: "imposta_trascrizione", media: "m1", trascrizione: { modello: "prova", lingua: "it", parole } });
  if (sottotitoli) fa({ tipo: "imposta_sottotitoli", sottotitoli: { ...sottotitoliPredefiniti("m1"), ...sottotitoli } });
  return doc;
}
const FRASE = "Ciao, sono Alex di Apex Media. Oggi ti spiego perché i like non pagano le fatture. Scrivimi e ti mostro come si fa.";
const testi = (doc: Progetto): string[] => cartelli(doc).map((c) => c.righe.map((r) => r.map((p) => p.t).join(" ")).join(" / "));
const pagina = (doc: Progetto): string => compila(doc, { modo: "esportazione", percorso: (m) => `originali/${m.id}.mp4`, vendor: "vendor", font: [] });

describe("dalle parole ai cartelli", () => {
  it("ogni parola ha il suo tempo sul video, in fotogrammi, mai accavallato", () => {
    const doc = progetto(detto(FRASE));
    const p = paroleNelVideo(doc, "m1");
    expect(p).toHaveLength(23);
    expect(p[0]).toMatchObject({ t: "Ciao,", da: 32, indice: 0 }); // 1060 ms a 30 fps
    for (let i = 1; i < p.length; i++) { expect(p[i]!.da).toBeGreaterThanOrEqual(p[i - 1]!.a); expect(p[i]!.a).toBeGreaterThan(p[i]!.da); }
    expect(paroleNelVideo(doc, "nessuno")).toEqual([]);
  });

  it("un cartello finisce a fine frase; le righe non superano la larghezza e sono al massimo due, il più possibile pari", () => {
    const doc = progetto(detto(FRASE));
    const massimo = caratteriPerRiga(doc, doc.sottotitoli!);
    expect(massimo).toBeGreaterThan(18);
    expect(massimo).toBeLessThan(30);
    expect(testi(doc)).toEqual([
      "Ciao, sono Alex / di Apex Media.",
      "Oggi ti spiego / perché i like", // la frase non sta in un cartello: due, lunghi uguali, senza articoli appesi
      "non pagano le fatture.",
      "Scrivimi e ti mostro / come si fa.",
    ]);
    for (const c of cartelli(doc)) { expect(c.righe.length).toBeLessThanOrEqual(2); for (const r of c.righe) expect(r.map((p) => p.t).join(" ").length).toBeLessThanOrEqual(massimo); }
  });

  it("una riga sola: cartelli più corti; più grande: meno parole per riga", () => {
    const una = progetto(detto(FRASE), { righe: 1 });
    expect(cartelli(una).every((c) => c.righe.length === 1)).toBe(true);
    expect(testi(una).length).toBeGreaterThan(4);
    expect(testi(una).join(" ")).toBe(FRASE);
    const grande = progetto(detto(FRASE), { grandezza: 1.6 });
    expect(caratteriPerRiga(grande, grande.sottotitoli!)).toBeLessThan(caratteriPerRiga(una, una.sottotitoli!));
    expect(testi(grande).join(" ").replace(/ \/ /g, " ")).toBe(FRASE); // non si perde nessuna parola
  });

  it("una pausa lunga chiude il cartello; il cartello resta un attimo e non copre mai il successivo", () => {
    const doc = progetto(detto("oggi ti spiego una cosa che nessuno dice", { 4: 900 }));
    expect(testi(doc)).toEqual(["oggi ti spiego una", "cosa che nessuno dice"]);
    const [a, b] = cartelli(doc);
    expect(a!.a).toBe(a!.righe.flat().at(-1)!.a + 8); // un quarto di secondo dopo l'ultima parola
    expect(b!.da).toBeGreaterThan(a!.a);
    // senza pausa i cartelli si toccano, senza buchi che fanno lampeggiare
    const fitto = cartelli(progetto(detto(FRASE)));
    for (let i = 1; i < fitto.length; i++) expect(fitto[i]!.da).toBe(fitto[i - 1]!.a);
  });

  it("stile «Una parola»: un cartello per parola", () => {
    const doc = progetto(detto("oggi ti spiego"), { stile: "una_parola" });
    expect(testi(doc)).toEqual(["oggi", "ti", "spiego"]);
  });

  it("i tagli e le correzioni arrivano da soli: parola tagliata via, parola corretta cambiata, tempi spostati", () => {
    let doc = progetto(detto(FRASE));
    const prima = cartelli(doc);
    // taglio «di Apex Media.» (parole 3-5): da 2,14 s a 3,22 s del file
    doc = esegui(doc, { tipo: "togli_tratto", da: 64, a: 97 }).doc;
    expect(testi(doc)[0]).toBe("Ciao, sono Alex");
    expect(cartelli(doc)[1]!.da).toBe(prima[1]!.da - 33); // il resto arriva 33 fotogrammi prima
    expect(testi(doc)[1]).toBe("Oggi ti spiego / perché i like"); // dove c'e' un taglio comincia sempre un cartello nuovo
    doc = esegui(doc, { tipo: "correggi_parola", media: "m1", indice: 2, testo: "Alessandro" }).doc;
    expect(testi(doc)[0]).toBe("Ciao, sono Alessandro");
    expect(problemiDelDocumento(doc)).toEqual([]);
  });
});

describe("file SRT", () => {
  it("numeri, tempi con i millesimi, righe come a schermo; mai maiuscole forzate", () => {
    const doc = progetto(detto(FRASE), { maiuscole: true, stile: "contorno" });
    const righe = srt(doc).split("\n");
    expect(righe.slice(0, 4)).toEqual(["1", "00:00:01,067 --> 00:00:03,233", "Ciao, sono Alex", "di Apex Media."]);
    expect(srt(doc).trim().split("\n\n")).toHaveLength(cartelli(doc).length);
    expect(srt(doc)).toMatch(/\n\n\d+\n\d\d:\d\d:\d\d,\d{3} --> \d\d:\d\d:\d\d,\d{3}\n/);
    expect(srt(doc).endsWith("\n")).toBe(true);
  });

  it("si può avere anche a sottotitoli spenti; senza trascrizione è vuoto; una freccia nel testo non rompe il file", () => {
    const spenti = progetto(detto("oggi ti spiego --> tutto"), null);
    expect(spenti.sottotitoli).toBeNull();
    expect(srt(spenti)).toBe("");
    expect(srt(spenti, "m1")).toBe("1\n00:00:01,067 --> 00:00:03,067\noggi ti spiego → tutto\n");
    const senza = esegui(spenti, { tipo: "imposta_trascrizione", media: "m1", trascrizione: null }).doc;
    expect(srt(senza, "m1")).toBe("");
  });
});

describe("nella pagina del video", () => {
  it("ogni cartello ha i suoi tempi, sta sopra a tutto su una traccia sua, e ogni parola si accende quando viene detta", () => {
    const doc = progetto(detto("oggi ti spiego"));
    const p = pagina(doc);
    expect(p).toContain(`<div class="clip ac-strato" id="st-0" style="z-index:${doc.tracce.length + 1}" data-start="1.06667" data-duration="1.26667" data-track-index="${doc.tracce.length}">`);
    expect(p).toContain(`<span class="st-p" id="st-0-0">oggi</span> <span class="st-p" id="st-0-1">ti</span> <span class="st-p" id="st-0-2">spiego</span>`);
    // «oggi» si accende a 1,067 s e si spegne quando comincia «ti» (1,433 s)
    expect(p).toContain(`tl.set("#st-0-0",{"color":"#FFD84D"},1.06667);`);
    expect(p).toContain(`tl.set("#st-0-0",{"color":"#FFFFFF"},1.43333);`);
    expect(p).toContain(`tl.set("#st-0-2",{"color":"#FFD84D"},1.76667);`);
    expect(p).not.toContain(`tl.set("#st-0-2",{"color":"#FFFFFF"}`); // l'ultima resta accesa fino alla fine del cartello
    expect(p).not.toMatch(/Date\.now|Math\.random/);
  });

  it("il testo resta testo: codice e virgolette dentro una parola non entrano nella pagina", () => {
    const doc = progetto([{ t: `<img src=x onerror="alert(1)">`, da: 1000, a: 1400 }, { t: "</script><script>alert('x')</script>", da: 1500, a: 1900 }]);
    const p = pagina(doc);
    expect(p).not.toContain("<img src=x");
    expect(p).not.toContain("</script><script>alert");
    expect(p).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
  });

  it("traccia Sottotitoli nascosta, sottotitoli spenti o file senza parole: nella pagina non c'è niente", () => {
    const doc = progetto(detto("oggi ti spiego"));
    const tr = doc.tracce.find((t) => t.tipo === "sottotitoli")!.id;
    expect(pagina(esegui(doc, { tipo: "imposta_traccia", traccia: tr, modifiche: { nascosta: true } }).doc)).not.toContain('id="st-0"');
    expect(pagina(esegui(doc, { tipo: "imposta_sottotitoli", sottotitoli: null }).doc)).not.toContain("st-0");
    expect(pagina(esegui(doc, { tipo: "imposta_trascrizione", media: "m1", trascrizione: null }).doc)).not.toContain("st-0");
  });

  it("ci sono almeno 10 stili, tutti diversi, tutti con i font dell'app, e tutti entrano nella pagina", () => {
    expect(STILI_SOTTOTITOLI.length).toBeGreaterThanOrEqual(10);
    const visti = new Set<string>();
    for (const stile of STILI_SOTTOTITOLI) {
      const doc = progetto(detto(FRASE), { stile, maiuscole: ASPETTI[stile].maiuscole });
      const { corpo, css, moto } = paginaSottotitoli(doc, 20, 12);
      expect(corpo.length, stile).toBeGreaterThan(0);
      expect(moto.length, stile).toBeGreaterThanOrEqual(23);
      expect(["Anton", "Plus Jakarta Sans"]).toContain(ASPETTI[stile].famiglia);
      expect(css).toContain(`font-family:'${ASPETTI[stile].famiglia}'`);
      visti.add(css.replace(/font-size:\d+px/, "") + JSON.stringify(ASPETTI[stile].accesa(doc.sottotitoli!)) + String(ASPETTI[stile].unaAllaVolta) + String(ASPETTI[stile].salto));
      expect(ASPETTI[stile].nome.length).toBeGreaterThan(3);
    }
    expect(visti.size).toBe(STILI_SOTTOTITOLI.length);
  });

  it("posizione, grandezza, maiuscole e colori finiscono nello stile", () => {
    const doc = progetto(detto("oggi ti spiego"), { posizione: 0.3, grandezza: 1.5, maiuscole: true, colore: "#F6F5F1", accento: "#5B2EFF" });
    const { css, moto } = paginaSottotitoli(doc, 20, 12);
    expect(css).toContain("top:30%");
    expect(css).toContain(`font-size:${Math.round(1080 * 0.058 * 1.5)}px`);
    expect(css).toContain("text-transform:uppercase");
    expect(css).toContain("color:#F6F5F1");
    expect(moto[0]).toContain("#5B2EFF");
  });
});

describe("comando dei sottotitoli", () => {
  it("si accendono solo su un file trascritto; Annulla li spegne; togliere il file li spegne", () => {
    const senza = progetto(detto("oggi"), null);
    const vuoto = esegui(senza, { tipo: "imposta_trascrizione", media: "m1", trascrizione: null }).doc;
    expect(() => esegui(vuoto, { tipo: "imposta_sottotitoli", sottotitoli: sottotitoliPredefiniti("m1") })).toThrow(ErroreComando);
    expect(() => esegui(senza, { tipo: "imposta_sottotitoli", sottotitoli: sottotitoliPredefiniti("m9") })).toThrow(ErroreComando);
    const acceso = esegui(senza, { tipo: "imposta_sottotitoli", sottotitoli: sottotitoliPredefiniti("m1", "salto") });
    expect(acceso.doc.sottotitoli).toMatchObject({ stile: "salto", maiuscole: true, righe: 2 });
    const storia = fai(nuovaStoria(senza), { tipo: "imposta_sottotitoli", sottotitoli: sottotitoliPredefiniti("m1", "salto") }).storia;
    expect(storia.doc.sottotitoli).not.toBeNull();
    expect(annulla(storia).doc.sottotitoli).toBeNull();
    // tolgo le clip e poi il file: i sottotitoli non restano appesi a un file che non c'e'
    let doc = acceso.doc;
    for (const id of Object.keys(doc.clip)) doc = esegui(doc, { tipo: "rimuovi_clip", clip: id }).doc;
    doc = esegui(doc, { tipo: "rimuovi_media", media: "m1" }).doc;
    expect(doc.sottotitoli).toBeNull();
    expect(problemiDelDocumento(doc)).toEqual([]);
  });
});
