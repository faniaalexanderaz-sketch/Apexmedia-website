// L'aspetto di un video girato, di una persona scontornata o di un'immagine, tradotto in pagina:
// un filtro sul contenuto, gli strati sopra (bordi scuri, grana, due colori), il cerchio dietro la persona
// e i movimenti (zoom lento, tremolio). Tutto dipende solo dal tempo del video e da un seme: mai dall'orologio.
import { ASPETTO_NEUTRO, type AspettoClip } from "./schema";
import { caso } from "../scena/matematica";

const n = (v: number): string => String(Math.round(v * 1000) / 1000);

export interface PezziAspetto {
  /** Stile del contenitore del contenuto (filtro). */
  filtro: string;
  /** HTML da mettere DIETRO il contenuto, dentro la parte che si muove. */
  dietro: string;
  /** HTML degli strati SOPRA il contenuto: stanno fermi mentre il contenuto fa zoom o trema. */
  sopra: string;
  /** Righe GSAP: stato iniziale. */
  stato: string[];
  /** Righe GSAP: movimento nel tempo. */
  moto: string[];
}

/** Ogni quanti fotogrammi cambia la grana, e ogni quanti il tremolio prende una posizione nuova. */
export const PASSO_GRANA = 2;
export const PASSO_TREMOLIO = 4;

/** La grana: rumore disegnato dal browser con un seme fisso, sempre uguale. */
function tasselloGrana(seme: number): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' seed='${seme % 997}' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='256' height='256' filter='url(#g)'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** Seme stabile per una clip: dal suo identificativo. */
export function semeDi(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return (h >>> 0) % 1000000;
}

/**
 * I pezzi di pagina per l'aspetto di una clip. `W` e' la larghezza del video (le misure in pixel sono pensate su 1080),
 * `inizio` e `durata` in secondi, `fps` i fotogrammi al secondo.
 */
export function pezziAspetto(a: AspettoClip, tipo: "video" | "persona" | "immagine", id: string, W: number, inizio: number, durata: number, fps: number): PezziAspetto {
  const k = W / 1080, seme = semeDi(id);
  const f: string[] = [];
  const due = tipo !== "persona" ? a.dueColori : null; // sulla persona scontornata colorerebbe anche il vuoto attorno
  if (a.biancoNero > 0 || due) f.push(`grayscale(${n(due ? 1 : a.biancoNero)})`);
  if (a.contrasto !== 1) f.push(`contrast(${n(a.contrasto)})`);
  if (a.luminosita !== 1) f.push(`brightness(${n(a.luminosita)})`);
  if (a.saturazione !== 1 && !due) f.push(`saturate(${n(a.saturazione)})`);
  if (a.sfocatura > 0) f.push(`blur(${n(a.sfocatura * k)}px)`);
  // bordo da adesivo: otto ombre nette attorno alla sagoma; poi l'ombra morbida sotto
  if (a.contorno && tipo !== "video") {
    const s = a.contorno.spessore * k, d = s * 0.7071;
    for (const [x, y] of [[s, 0], [-s, 0], [0, s], [0, -s], [d, d], [-d, d], [d, -d], [-d, -d]] as const) f.push(`drop-shadow(${n(x)}px ${n(y)}px 0 ${a.contorno.colore})`);
  }
  if (a.ombra && tipo !== "video") f.push(`drop-shadow(0 ${n(22 * k)}px ${n(26 * k)}px rgba(0,0,0,.45))`);

  const sopra: string[] = [];
  if (due) {
    // le ombre salgono fino al colore scuro, le luci scendono fino al colore chiaro
    sopra.push(`<div class="ac-sopra" style="background:${due.scuro};mix-blend-mode:lighten"></div>`);
    sopra.push(`<div class="ac-sopra" style="background:${due.chiaro};mix-blend-mode:multiply"></div>`);
  }
  if (tipo !== "persona" && a.vignettatura > 0) sopra.push(`<div class="ac-sopra" style="background:radial-gradient(ellipse at center,rgba(0,0,0,0) 42%,rgba(0,0,0,${n(a.vignettatura * 0.85)}) 100%)"></div>`);
  const stato: string[] = [], moto: string[] = [];
  if (tipo !== "persona" && a.grana > 0) {
    sopra.push(`<div class="ac-sopra ac-grana" id="g-${id}" style="background-image:${tasselloGrana(seme)};background-size:${n(256 * k)}px;opacity:${n(a.grana * 0.55)};mix-blend-mode:overlay"></div>`);
    // la grana si sposta a scatti, legata al tempo del video: stessi fotogrammi in anteprima e in esportazione
    const passi = Math.max(1, Math.floor((durata * fps) / PASSO_GRANA)), r = caso(seme + 7);
    const posti = Array.from({ length: Math.min(passi, 24) }, () => `${Math.round(r() * 256 * k)}px ${Math.round(r() * 256 * k)}px`);
    for (let i = 0; i < passi; i++) moto.push(`tl.set("#g-${id}",{backgroundPosition:${JSON.stringify(posti[i % posti.length])}},${n(inizio + (i * PASSO_GRANA) / fps)});`);
  }

  const bersaglio = JSON.stringify(`#x-${id}`);
  // il tremolio scopre i bordi: si entra di quel tanto che basta a non vederli
  const margine = a.tremolio > 0 && tipo === "video" ? 1 + 0.035 * a.tremolio : 1;
  const da = (a.zoomLento < 0 ? 1 - a.zoomLento : 1) * margine, fino = (a.zoomLento > 0 ? 1 + a.zoomLento : 1) * margine;
  if (da !== 1 || fino !== 1) stato.push(`gsap.set(${bersaglio},{scale:${n(da)}});`);
  if (a.zoomLento !== 0) moto.push(`tl.fromTo(${bersaglio},{scale:${n(da)}},{scale:${n(fino)},duration:${n(durata)},ease:"none",immediateRender:false},${n(inizio)});`);
  if (a.tremolio > 0) {
    const r = caso(seme + 31), ampiezza = 14 * k * a.tremolio, passo = PASSO_TREMOLIO / fps;
    const passi = Math.max(1, Math.floor(durata / passo));
    let px = 0, py = 0, pr = 0;
    for (let i = 0; i < passi; i++) {
      const x = (r() - 0.5) * 2 * ampiezza, y = (r() - 0.5) * 2 * ampiezza, rot = (r() - 0.5) * 0.9 * a.tremolio;
      moto.push(`tl.fromTo(${bersaglio},{x:${n(px)},y:${n(py)},rotation:${n(pr)}},{x:${n(x)},y:${n(y)},rotation:${n(rot)},duration:${n(passo)},ease:"sine.inOut",immediateRender:false},${n(inizio + i * passo)});`);
      px = x; py = y; pr = rot;
    }
  }

  const cerchio = tipo === "persona" && a.cerchio
    ? `<div class="ac-cerchio" style="width:${n(a.cerchio.grandezza * 100)}%;background:${a.cerchio.colore}"></div>`
    : "";
  return { filtro: f.length ? `filter:${f.join(" ")}` : "", dietro: cerchio, sopra: sopra.join(""), stato, moto };
}

/** Stili della pagina che servono agli aspetti. */
export const CSS_ASPETTO = [
  ".ac-fx{position:absolute;inset:0}",
  ".ac-cornice{position:relative;flex:none}",
  ".ac-sopra{position:absolute;inset:0;pointer-events:none}",
  ".ac-grana{background-repeat:repeat}",
  ".ac-cerchio{position:absolute;left:50%;top:44%;aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%)}",
].join("\n");

/** Aspetti pronti, da applicare con un clic e poi ritoccare. Valgono per video e immagini; quelli con `persona` per la persona scontornata. */
export const ASPETTI_PRONTI: ReadonlyArray<{ id: string; nome: string; per: "girato" | "persona"; aspetto: AspettoClip }> = [
  { id: "naturale", nome: "Com'è", per: "girato", aspetto: ASPETTO_NEUTRO },
  { id: "vivo", nome: "Vivo", per: "girato", aspetto: { ...ASPETTO_NEUTRO, contrasto: 1.1, saturazione: 1.2 } },
  { id: "pellicola", nome: "Pellicola", per: "girato", aspetto: { ...ASPETTO_NEUTRO, contrasto: 1.08, saturazione: 0.92, grana: 0.35, vignettatura: 0.3 } },
  { id: "bianco_nero", nome: "Bianco e nero", per: "girato", aspetto: { ...ASPETTO_NEUTRO, biancoNero: 1, contrasto: 1.2, grana: 0.2 } },
  { id: "due_colori", nome: "Due colori", per: "girato", aspetto: { ...ASPETTO_NEUTRO, contrasto: 1.15, dueColori: { scuro: "#1B1464", chiaro: "#FFD84D" } } },
  { id: "sogno", nome: "Sfocato", per: "girato", aspetto: { ...ASPETTO_NEUTRO, sfocatura: 14, luminosita: 0.9 } },
  { id: "a_mano", nome: "Camera a mano", per: "girato", aspetto: { ...ASPETTO_NEUTRO, tremolio: 0.45, zoomLento: 0.05 } },
  { id: "persona_naturale", nome: "Com'è", per: "persona", aspetto: ASPETTO_NEUTRO },
  { id: "adesivo", nome: "Adesivo", per: "persona", aspetto: { ...ASPETTO_NEUTRO, contorno: { colore: "#FFFFFF", spessore: 10 }, ombra: true } },
  { id: "cerchio", nome: "Cerchio dietro", per: "persona", aspetto: { ...ASPETTO_NEUTRO, cerchio: { colore: "#5B2EFF", grandezza: 0.92 }, contorno: { colore: "#FFFFFF", spessore: 8 }, ombra: true } },
  { id: "ombra", nome: "Solo ombra", per: "persona", aspetto: { ...ASPETTO_NEUTRO, ombra: true } },
];
