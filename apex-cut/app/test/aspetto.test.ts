// L'aspetto di video, persona scontornata e immagini: comando, pagina compilata, stili. Solo conti: niente scheda grafica.
import { describe, expect, it } from "vitest";
import { ASPETTO_NEUTRO, AspettoClip, Progetto, problemiDelDocumento, progettoVuoto, type Media } from "../src/core/schema";
import { esegui, ErroreComando } from "../src/core/comandi";
import { compila } from "../src/core/compila";
import { ASPETTI_PRONTI, PASSO_GRANA, PASSO_TREMOLIO, pezziAspetto, semeDi } from "../src/core/aspetto";
import { STILI, aspettoPerStile, comandiStile } from "../src/scena/stili";

const media = (id: string, tipo: Media["tipo"]): Media => ({
  id, tipo, nome: `${id}.${tipo === "immagine" ? "png" : "mp4"}`, originale: `/tmp/${id}`, proxy: null, durata: tipo === "immagine" ? 0 : 300, larghezza: 1080, altezza: 1920,
  haAudio: tipo === "video", maschera: tipo === "video" ? `maschere/${id}.webm` : null, licenza: null, ritmo: null, logo: false, trascrizione: null,
});

const TESTO = { contenuto: "CLIENTI", font: "Anton", peso: 400, dimensione: 320, colore: "#111111", allineamento: "centro" as const, maiuscole: true, interlinea: 1, spaziatura: 0 };

function progetto() {
  let doc = progettoVuoto("p1", "Prova");
  doc = { ...doc, media: { v1: media("v1", "video"), i1: media("i1", "immagine") } };
  const tr = (tipo: string) => doc.tracce.find((t) => t.tipo === tipo)!.id;
  const fai = (c: Parameters<typeof esegui>[1]) => { const r = esegui(doc, c, "utente"); doc = r.doc; return r.creati[0]!; };
  const video = fai({ tipo: "aggiungi_clip", traccia: tr("video"), clip: "video", inizio: 0, durata: 90, sorgente: { media: "v1", da: 0 } });
  const persona = fai({ tipo: "aggiungi_clip", traccia: tr("persona"), clip: "persona", inizio: 0, durata: 90, sorgente: { media: "v1", da: 0 } });
  const immagine = fai({ tipo: "aggiungi_clip", traccia: tr("sfondo"), clip: "immagine", inizio: 90, durata: 60, sorgente: { media: "i1", da: 0 } });
  const testo = fai({ tipo: "aggiungi_clip", traccia: tr("parola"), clip: "testo", inizio: 0, durata: 30, testo: TESTO });
  return { doc: () => doc, fai, video, persona, immagine, testo };
}
const pagina = (doc: Progetto) => compila(doc, { modo: "anteprima", vendor: "vendor", font: [], percorso: (m, uso) => `media/${m.id}-${uso}` });

describe("aspetto: il comando", () => {
  it("cambia solo i campi dati, parte dal neutro, e tutto neutro vuol dire nessun aspetto", () => {
    const p = progetto();
    expect(p.doc().clip[p.video]!.aspetto).toBeNull();
    p.fai({ tipo: "imposta_aspetto", clip: p.video, aspetto: { grana: 0.3 } });
    expect(p.doc().clip[p.video]!.aspetto).toEqual({ ...ASPETTO_NEUTRO, grana: 0.3 });
    p.fai({ tipo: "imposta_aspetto", clip: p.video, aspetto: { contrasto: 1.2 } });
    expect(p.doc().clip[p.video]!.aspetto).toEqual({ ...ASPETTO_NEUTRO, grana: 0.3, contrasto: 1.2 });
    p.fai({ tipo: "imposta_aspetto", clip: p.video, aspetto: { grana: 0, contrasto: 1 } });
    expect(p.doc().clip[p.video]!.aspetto).toBeNull();
    p.fai({ tipo: "imposta_aspetto", clip: p.video, aspetto: { biancoNero: 1 } });
    p.fai({ tipo: "imposta_aspetto", clip: p.video, aspetto: null });
    expect(p.doc().clip[p.video]!.aspetto).toBeNull();
    expect(problemiDelDocumento(p.doc())).toEqual([]);
  });
  it("solo video, persona e immagini; il cerchio solo dietro la persona; valori fuori misura rifiutati; clip bloccata intoccabile per l'agente", () => {
    const p = progetto();
    expect(() => p.fai({ tipo: "imposta_aspetto", clip: p.testo, aspetto: { grana: 0.3 } })).toThrow(ErroreComando);
    expect(() => p.fai({ tipo: "imposta_aspetto", clip: p.video, aspetto: { cerchio: { colore: "#5B2EFF", grandezza: 0.9 } } })).toThrow(/persona/);
    p.fai({ tipo: "imposta_aspetto", clip: p.persona, aspetto: { cerchio: { colore: "#5B2EFF", grandezza: 0.9 } } });
    expect(() => p.fai({ tipo: "imposta_aspetto", clip: p.video, aspetto: { grana: 3 } as never })).toThrow();
    expect(() => p.fai({ tipo: "imposta_aspetto", clip: p.video, aspetto: { nonEsiste: 1 } as never })).toThrow();
    p.fai({ tipo: "blocca_clip", clip: p.video, bloccata: true });
    expect(() => esegui(p.doc(), { tipo: "imposta_aspetto", clip: p.video, aspetto: { grana: 0.3 } }, "agente")).toThrow(/bloccata/);
  });
  it("un progetto salvato prima degli aspetti si apre: le clip non ne hanno", () => {
    const p = progetto();
    const vecchio = JSON.parse(JSON.stringify(p.doc())) as { clip: Record<string, Record<string, unknown>> };
    for (const c of Object.values(vecchio.clip)) delete c.aspetto;
    const letto = Progetto.parse(vecchio);
    expect(Object.values(letto.clip).every((c) => c.aspetto === null)).toBe(true);
  });
  it("gli aspetti pronti sono tutti validi e quelli per la persona non usano grana, bordi scuri o due colori", () => {
    for (const a of ASPETTI_PRONTI) {
      expect(() => AspettoClip.parse(a.aspetto), a.id).not.toThrow();
      if (a.per === "persona") expect([a.aspetto.grana, a.aspetto.vignettatura, a.aspetto.dueColori]).toEqual([0, 0, null]);
      else expect([a.aspetto.cerchio, a.aspetto.contorno]).toEqual([null, null]);
    }
    expect(new Set(ASPETTI_PRONTI.map((a) => a.id)).size).toBe(ASPETTI_PRONTI.length);
  });
});

describe("aspetto: la pagina", () => {
  it("senza aspetto la pagina e' quella di sempre: nessun contenitore in piu'", () => {
    const p = progetto();
    const html = pagina(p.doc());
    expect(html).not.toContain("ac-fx");
    expect(html).not.toContain("ac-sopra");
    expect(html).toContain(`<div class="ac-mossa" id="i-${p.video}"><video id="v-${p.video}"`);
  });
  it("bianco e nero, contrasto e sfocatura diventano un filtro attorno al video; il video e i suoi tempi non cambiano", () => {
    const p = progetto();
    const prima = pagina(p.doc());
    p.fai({ tipo: "imposta_aspetto", clip: p.video, aspetto: { biancoNero: 1, contrasto: 1.2, sfocatura: 10 } });
    const html = pagina(p.doc());
    expect(html).toContain(`<div class="ac-fx" id="x-${p.video}" style="filter:grayscale(1) contrast(1.2) blur(10px)">`);
    const tag = (h: string) => /<video id="v-[^>]*>/.exec(h)![0];
    expect(tag(html)).toBe(tag(prima));
  });
  it("bordi scuri, grana e due colori sono strati sopra, visibili solo mentre c'e' la clip", () => {
    const p = progetto();
    p.fai({ tipo: "imposta_aspetto", clip: p.video, aspetto: { vignettatura: 0.5, grana: 0.4, dueColori: { scuro: "#1B1464", chiaro: "#FFD84D" } } });
    const html = pagina(p.doc());
    const sopra = new RegExp(`<div class="clip ac-sopra" id="s-${p.video}" data-start="0" data-duration="3"[^>]*>(.*?)</div></div></div>`).exec(html);
    expect(sopra).not.toBeNull();
    expect(sopra![1]).toContain("radial-gradient");
    expect(sopra![1]).toContain("mix-blend-mode:lighten");
    expect(sopra![1]).toContain("mix-blend-mode:multiply");
    expect(sopra![1]).toContain(`id="g-${p.video}"`);
    // con due colori il video sotto e' in bianco e nero pieno, senza saturazione
    expect(html).toContain(`id="x-${p.video}" style="filter:grayscale(1)"`);
    // la grana cambia ogni due fotogrammi, legata al tempo del video
    const scatti = html.split(`tl.set("#g-${p.video}"`).length - 1;
    expect(scatti).toBe(Math.floor(90 / PASSO_GRANA));
  });
  it("zoom lento e tremolio muovono il contenitore del video, a tempo; il tremolio entra quel tanto che nasconde i bordi", () => {
    const p = progetto();
    p.fai({ tipo: "imposta_aspetto", clip: p.video, aspetto: { zoomLento: 0.08 } });
    let html = pagina(p.doc());
    expect(html).toContain(`tl.fromTo("#x-${p.video}",{scale:1},{scale:1.08,duration:3,ease:"none",immediateRender:false},0);`);
    p.fai({ tipo: "imposta_aspetto", clip: p.video, aspetto: { zoomLento: -0.08 } });
    expect(pagina(p.doc())).toContain(`tl.fromTo("#x-${p.video}",{scale:1.08},{scale:1,duration:3`);
    p.fai({ tipo: "imposta_aspetto", clip: p.video, aspetto: { zoomLento: 0, tremolio: 1 } });
    html = pagina(p.doc());
    expect(html).toContain(`gsap.set("#x-${p.video}",{scale:1.035});`);
    const mosse = html.split(`tl.fromTo("#x-${p.video}",{x:`).length - 1;
    expect(mosse).toBe(Math.floor(90 / PASSO_TREMOLIO));
    // stesso progetto, stessa pagina: niente caso senza seme, niente orologio
    expect(pagina(p.doc())).toBe(html);
    expect(html).not.toMatch(/Math\.random|Date\.now/);
  });
  it("persona scontornata: bordo da adesivo, ombra e cerchio dietro; niente strati a tutto schermo; resta appoggiata in basso", () => {
    const p = progetto();
    p.fai({ tipo: "imposta_aspetto", clip: p.persona, aspetto: { contorno: { colore: "#FFFFFF", spessore: 10 }, ombra: true, cerchio: { colore: "#5B2EFF", grandezza: 0.9 }, grana: 0.5, vignettatura: 0.5, dueColori: { scuro: "#000000", chiaro: "#FFFFFF" } } });
    const html = pagina(p.doc());
    const filtro = new RegExp(`id="x-${p.persona}" style="filter:([^"]*)"`).exec(html)![1]!;
    expect(filtro.split("drop-shadow(").length - 1).toBe(9); // otto per il bordo, una per l'ombra
    expect(filtro).not.toContain("grayscale");
    expect(html).toContain(`<div class="clip ac-sopra" id="d-${p.persona}"`);
    expect(html).toContain(`class="ac-cerchio" style="width:90%;background:#5B2EFF"`);
    expect(html).not.toContain(`id="s-${p.persona}"`);
    expect(html).not.toContain(`id="g-${p.persona}"`);
    // il cerchio sta prima del video (dietro), dentro la parte che si muove con la persona
    expect(html.indexOf(`id="d-${p.persona}"`)).toBeLessThan(html.indexOf(`id="v-${p.persona}"`));
    expect(html).toContain(`gsap.set("#i-${p.persona}",{x:0,y:0,scale:1,rotation:0,opacity:1,transformOrigin:"50% 100%"});`);
    expect(html).toContain(`gsap.set("#i-${p.video}",{x:0,y:0,scale:1,rotation:0,opacity:1});`);
  });
  it("immagine: resta centrata; il filtro sta attorno all'immagine e gli strati coprono solo lei, non tutto lo schermo", () => {
    const p = progetto();
    p.fai({ tipo: "imposta_aspetto", clip: p.immagine, aspetto: { biancoNero: 1, ombra: true } });
    let html = pagina(p.doc());
    expect(html).toMatch(new RegExp(`<div class="ac-mossa ac-centro" id="i-${p.immagine}"><div class="ac-cornice"><div id="x-${p.immagine}" style="filter:grayscale\\(1\\) drop-shadow\\([^"]*"><img [^>]*style="max-width:1080px;max-height:1920px"></div></div></div></div>`));
    p.fai({ tipo: "imposta_aspetto", clip: p.immagine, aspetto: { vignettatura: 0.4 } });
    html = pagina(p.doc());
    // gli strati stanno nella cornice, fuori dal filtro (un bianco e nero non spegne i due colori), e la cornice taglia lo zoom
    expect(html).toMatch(new RegExp(`<div class="ac-cornice" style="overflow:hidden"><div id="x-${p.immagine}"[^>]*><img [^>]*></div><div class="ac-sopra" style="background:radial-gradient`));
  });
  it("misure in pixel pensate su 1080: in un video largo 1920 crescono in proporzione; il seme viene dalla clip", () => {
    const a = { ...ASPETTO_NEUTRO, sfocatura: 10 };
    expect(pezziAspetto(a, "video", "c1", 1080, 0, 1, 30).filtro).toBe("filter:blur(10px)");
    expect(pezziAspetto(a, "video", "c1", 1920, 0, 1, 30).filtro).toBe("filter:blur(17.778px)");
    expect(semeDi("c1")).toBe(semeDi("c1"));
    expect(semeDi("c1")).not.toBe(semeDi("c2"));
    const trema = { ...ASPETTO_NEUTRO, tremolio: 0.5 };
    expect(pezziAspetto(trema, "video", "c1", 1080, 0, 2, 30).moto).not.toEqual(pezziAspetto(trema, "video", "c2", 1080, 0, 2, 30).moto);
  });
});

describe("aspetto: gli stili", () => {
  it("ogni stile ha un trattamento valido per il girato e per la persona (o nessuno)", () => {
    for (const s of STILI) for (const tipo of ["video", "persona", "immagine"] as const) {
      const a = aspettoPerStile(s, tipo);
      if (a) expect(() => AspettoClip.parse(a), `${s.id} ${tipo}`).not.toThrow();
      if (a && tipo !== "persona") expect([a.cerchio, a.contorno], s.id).toEqual([null, null]);
      // il bianco e nero solo se lo chiede Alex: nessuno stile lo impone
      if (a) expect(a.biancoNero, s.id).toBe(0);
    }
    expect(aspettoPerStile(STILI.find((s) => s.id === "manifesto")!, "persona")!.cerchio).not.toBeNull();
  });
  it("applicare uno stile veste anche video e persona; uno stile senza trattamento li rimette com'erano; le clip bloccate restano", () => {
    const p = progetto();
    const applica = (id: string) => { for (const c of comandiStile(p.doc(), id)) p.fai(c); };
    applica("manifesto");
    expect(p.doc().clip[p.video]!.aspetto).toMatchObject({ contrasto: 1.12, grana: 0.18 });
    expect(p.doc().clip[p.persona]!.aspetto).toMatchObject({ ombra: true, cerchio: { colore: "#5B2EFF" } });
    expect(p.doc().clip[p.immagine]!.aspetto).toMatchObject({ grana: 0.18 });
    expect(p.doc().clip[p.testo]!.aspetto).toBeNull();
    applica("prova");
    expect([p.doc().clip[p.video]!.aspetto, p.doc().clip[p.persona]!.aspetto]).toEqual([null, null]);
    // stesso stile due volte: la seconda non ha niente da cambiare sulle clip
    applica("notte");
    expect(comandiStile(p.doc(), "notte").filter((c) => c.tipo === "imposta_aspetto")).toEqual([]);
    p.fai({ tipo: "blocca_clip", clip: p.video, bloccata: true });
    const bloccato = p.doc().clip[p.video]!.aspetto;
    applica("artigiano");
    expect(p.doc().clip[p.video]!.aspetto).toEqual(bloccato);
    expect(p.doc().clip[p.persona]!.aspetto).toMatchObject({ ombra: true });
    expect(problemiDelDocumento(p.doc())).toEqual([]);
  });
});
