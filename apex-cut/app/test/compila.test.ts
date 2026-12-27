import { describe, expect, it } from "vitest";
import { lintHyperframeHtml } from "@hyperframes/lint";
import { compila, type OpzioniCompila } from "../src/core/compila";
import { esegui, type Comando } from "../src/core/comandi";
import { progettoVuoto, type Progetto } from "../src/core/schema";

const TESTO = { contenuto: "CLIENTI", font: "Anton", peso: 400, dimensione: 320, colore: "#111111", allineamento: "centro" as const, maiuscole: true, interlinea: 1, spaziatura: 0 };
const OP: OpzioniCompila = {
  modo: "anteprima",
  percorso: (m, uso) => (uso === "persona" ? `media/${m.id}-persona.webm` : `media/${m.id}.mp4`),
  vendor: "vendor",
  font: [{ famiglia: "Anton", peso: 400, url: "font/anton.woff2", formato: "woff2" }],
};

function progetto(): Progetto {
  let doc = progettoVuoto("p1", "Prova <b>");
  const fa = (c: Comando) => { doc = esegui(doc, c).doc; };
  fa({ tipo: "aggiungi_media", media: { tipo: "video", nome: "a.mp4", originale: "/v/a.mp4", proxy: "proxy/m1.mp4", durata: 900, larghezza: 1080, altezza: 1920, haAudio: true, maschera: "maschere/m1.webm", licenza: null, ritmo: null, logo: false } });
  fa({ tipo: "imposta_progetto", modifiche: { durata: 150 } });
  fa({ tipo: "aggiungi_clip", traccia: "t8", clip: "video", inizio: 0, durata: 42, sorgente: { media: "m1", da: 30 } });
  fa({ tipo: "aggiungi_clip", traccia: "t6", clip: "persona", inizio: 42, durata: 108, sorgente: { media: "m1", da: 72 } });
  fa({ tipo: "aggiungi_clip", traccia: "t2", clip: "testo", inizio: 44, durata: 106, testo: TESTO });
  fa({ tipo: "aggiungi_clip", traccia: "t4", clip: "forma", inizio: 42, durata: 108, forma: { tipo: "cerchio", larghezza: 940, altezza: 940, colore: "#5B2EFF" } });
  fa({ tipo: "aggiungi_clip", traccia: "t11", clip: "audio", inizio: 0, durata: 150, sorgente: { media: "m1", da: 30 } });
  fa({ tipo: "imposta_chiavi", clip: "c5", proprieta: "scala", chiavi: [{ t: 0, valore: 0, curva: "none" }, { t: 15, valore: 1, curva: "back.out(1.6)" }] });
  return doc;
}

describe("compila: dal documento alla pagina HyperFrames", () => {
  it("la pagina supera il controllo di HyperFrames senza errori", async () => {
    const html = compila(progetto(), OP);
    const esito = await lintHyperframeHtml(html, { filePath: "index.html" });
    expect(esito.findings.filter((f) => f.severity === "error").map((f) => `${f.code}: ${f.message}`)).toEqual([]);
  });

  it("stesso documento, stessa pagina; niente orologi ne' numeri casuali", () => {
    const a = compila(progetto(), OP), b = compila(progetto(), OP);
    expect(a).toBe(b);
    expect(a).not.toMatch(/Date\.now|Math\.random|performance\.now|requestAnimationFrame/);
  });

  it("i tempi sono in secondi esatti e l'ordine dei livelli segue le tracce", () => {
    const html = compila(progetto(), OP);
    expect(html).toContain('data-duration="5"');
    expect(html).toContain('id="v-c3" src="media/m1-persona.webm" data-start="1.4" data-duration="3.6" data-track-index="5" data-media-start="2.4"');
    expect(html).toContain('id="a-c6" src="media/m1.mp4" data-start="0" data-duration="5"');
    // dal fondo verso l'alto: video, persona, forma (grafica), parola
    const ordine = ["v-c2", "v-c3", "k-c5", "k-c4"].map((id) => html.indexOf(`id="${id}"`));
    expect([...ordine].sort((x, y) => x - y)).toEqual([ordine[0], ordine[1], ordine[2], ordine[3]]);
    expect(html).toContain('tl.fromTo("#i-c5",{scale:0},{scale:1,duration:0.5,ease:"back.out(1.6)",immediateRender:false},1.4);');
  });

  it("il testo dell'utente non diventa mai codice", async () => {
    let doc = progetto();
    doc = esegui(doc, { tipo: "imposta_testo", clip: "c4", testo: { contenuto: `</div><script>alert("x")</script> perché è così`, font: `A'"; } body{display:none} x` } }).doc;
    const html = compila(doc, OP);
    expect(html).not.toContain("<script>alert");
    expect(html).toContain("&lt;/div&gt;&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; perché è così");
    expect(html).toContain("<title>Prova &lt;b&gt;</title>");
    expect((await lintHyperframeHtml(html, { filePath: "index.html" })).errorCount).toBe(0);
  });

  it("tracce nascoste e mute spariscono, le clip oltre la fine vengono accorciate", () => {
    let doc = progetto();
    doc = esegui(doc, { tipo: "imposta_traccia", traccia: "t2", modifiche: { nascosta: true } }).doc;
    doc = esegui(doc, { tipo: "imposta_traccia", traccia: "t11", modifiche: { muta: true } }).doc;
    doc = esegui(doc, { tipo: "imposta_progetto", modifiche: { durata: 100 } }).doc;
    const html = compila(doc, OP);
    expect(html).not.toContain('id="k-c4"');
    expect(html).not.toContain("<audio");
    expect(html).toContain('id="v-c3" src="media/m1-persona.webm" data-start="1.4" data-duration="1.93333"');
  });
});
