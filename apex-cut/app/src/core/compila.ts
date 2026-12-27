// Dal documento alla pagina HyperFrames.
// Anteprima ed esportazione usano QUESTA funzione: quello che si vede e' quello che esce.
// Funzione pura: stesso documento, stessa pagina. Nessun orologio, nessun numero casuale.
import { TRACCE_AUDIO, type Clip, type Media, type Progetto, type ProprietaAnimabile } from "./schema";
import { paginaSottotitoli } from "./sottotitoli";
import { CSS_ASPETTO, pezziAspetto } from "./aspetto";
import type { SceneDaDisegnare } from "../scena/motore3d";
import { abbassamenti } from "../audio/ritmo";

/** Quanto resta della musica mentre qualcuno parla (0,28 = circa 11 dB in meno). */
export const SOTTO_IL_PARLATO = 0.28;
/** Dissolvenza del volume ai bordi di un parlato tagliato (secondi): abbastanza per togliere lo scatto, troppo poco per sentirla. */
export const SFUMA_TAGLIO = 0.012;

/** In anteprima le scene 3D si disegnano a meta' risoluzione: stessi movimenti, meno lavoro per il Mac. */
export const SCALA_SCENE_ANTEPRIMA = 0.5;

export interface OpzioniCompila {
  /** "anteprima" usa le copie leggere, "esportazione" gli originali. */
  modo: "anteprima" | "esportazione";
  /** Indirizzo (relativo alla pagina) del file da usare per un media. */
  percorso: (media: Media, uso: "video" | "persona" | "audio" | "immagine") => string;
  /** Cartella (relativa alla pagina) con gsap.min.js e apex-scena.js. */
  vendor: string;
  /** Font disponibili: famiglia -> file per peso. */
  font: ReadonlyArray<{ famiglia: string; peso: number; url: string; formato: "woff2" | "truetype" | "opentype" }>;
}

const PROP_GSAP: Record<ProprietaAnimabile, string> = { x: "x", y: "y", scala: "scale", rotazione: "rotation", opacita: "opacity" };

/** Il testo dell'utente o di una trascrizione e' sempre contenuto, mai codice. */
export function sicuro(testo: string): string {
  return testo.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function num(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 100000) / 100000);
}

/** Clip nell'ordine di disegno: dalla traccia piu' in basso a quella piu' in alto. */
export function clipInOrdine(doc: Progetto): Clip[] {
  const posto = new Map(doc.tracce.map((t, i) => [t.id, i]));
  return Object.values(doc.clip).sort(
    (a, b) => (posto.get(b.traccia)! - posto.get(a.traccia)!) || a.inizio - b.inizio || a.id.localeCompare(b.id),
  );
}

export function compila(doc: Progetto, op: OpzioniCompila): string {
  const { larghezza: W, altezza: H, fps, durata, sfondo } = doc.impostazioni;
  const sec = (f: number) => num(f / fps);
  const tracce = new Map(doc.tracce.map((t, i) => [t.id, { ...t, z: doc.tracce.length - i, indice: i }]));
  const corpo: string[] = [];
  let ciSonoAspetti = false;
  const stato: string[] = []; // valori iniziali
  const moto: string[] = []; // fotogrammi chiave

  // Dove si parla (fotogrammi): le clip sulla traccia Voce che si sentono davvero.
  const parlato: Array<[number, number]> = Object.values(doc.clip)
    .filter((c) => c.tipo === "audio" && c.volume > 0 && tracce.get(c.traccia)!.tipo === "voce" && !tracce.get(c.traccia)!.muta && c.inizio < durata)
    .map((c) => [c.inizio, Math.min(c.inizio + c.durata, durata)]);

  // Scene collage: tutte in un solo strato 3D, all'altezza della traccia Scene.
  const sceneVisibili = Object.values(doc.clip)
    .filter((c) => c.tipo === "scena" && c.scena && !tracce.get(c.traccia)!.nascosta && c.inizio < durata)
    .sort((a, b) => a.inizio - b.inizio || a.id.localeCompare(b.id));
  const scene: SceneDaDisegnare = {
    larghezza: W, altezza: H, fps, scalaPixel: op.modo === "anteprima" ? SCALA_SCENE_ANTEPRIMA : 1,
    scene: sceneVisibili.map((c) => {
      const fine = Math.min(c.inizio + c.durata, durata);
      const dopo = sceneVisibili.find((x) => x.inizio === fine && x.id !== c.id);
      const immagini: SceneDaDisegnare["scene"][number]["immagini"] = {};
      for (const e of c.scena!.elementi) {
        const m = e.media ? doc.media[e.media] : undefined;
        if ((e.tipo === "ritaglio" || e.tipo === "telefono") && m) immagini[m.id] = { url: op.percorso(m, "immagine"), larghezza: m.larghezza, altezza: m.altezza, ...(m.logo ? { logo: true } : {}) };
      }
      return {
        id: c.id, inizio: c.inizio, durata: fine - c.inizio, scena: c.scena!, immagini,
        prima: sceneVisibili.some((x) => x.id !== c.id && Math.min(x.inizio + x.durata, durata) === c.inizio),
        dopo: dopo ? { entrata: dopo.scena!.entrata, durataEntrata: dopo.scena!.durataEntrata, seme: dopo.scena!.seme, durata: Math.min(dopo.inizio + dopo.durata, durata) - dopo.inizio, colori: dopo.scena!.colori } : null,
      };
    }),
  };
  const ciSonoScene = scene.scene.length > 0;
  if (ciSonoScene) {
    const z = tracce.get(sceneVisibili[0]!.traccia)!.z;
    corpo.push(`<canvas id="ac-scene" class="ac-strato" style="z-index:${z};width:100%;height:100%;visibility:hidden"></canvas>`);
  }

  for (const c of clipInOrdine(doc)) {
    if (c.tipo === "scena") continue; // gia' nello strato 3D
    const tr = tracce.get(c.traccia)!;
    const fine = Math.min(c.inizio + c.durata, durata);
    if (c.inizio >= durata || fine <= c.inizio) continue; // fuori dal video
    const dur = fine - c.inizio;
    const tempi = `data-start="${sec(c.inizio)}" data-duration="${sec(dur)}" data-track-index="${tr.indice}"`;

    if (c.tipo === "audio") {
      if (tr.muta) continue;
      const m = doc.media[c.sorgente!.media]!;
      // la musica si abbassa da sola dove c'e' il parlato: una curva di volume vera, non un taglio secco
      let curva = c.abbassa ? abbassamenti(parlato.map(([a, b]) => [(a - c.inizio) / fps, (b - c.inizio) / fps]), dur / fps, c.volume, c.volume * SOTTO_IL_PARLATO) : [];
      // dove un parlato e' stato tagliato (la clip non parte dall'inizio del file, o non arriva alla fine)
      // il volume sale e scende in pochi millisecondi: cosi' al taglio non si sente lo scatto
      if (!curva.length && tr.tipo === "voce" && dur / fps > SFUMA_TAGLIO * 4) {
        const s = dur / fps, entra = c.sorgente!.da > 0, esce = c.sorgente!.da + c.durata < m.durata && fine === c.inizio + c.durata;
        if (entra || esce) curva = [{ t: 0, v: entra ? 0 : c.volume }, ...(entra ? [{ t: SFUMA_TAGLIO, v: c.volume }] : []), ...(esce ? [{ t: Math.round((s - SFUMA_TAGLIO) * 1000) / 1000, v: c.volume }] : []), { t: Math.round(s * 1000) / 1000, v: esce ? 0 : c.volume }];
      }
      const automazione = curva.length ? ` data-automation='${JSON.stringify({ version: 1, lanes: [{ target: "volume", points: curva }] })}'` : "";
      corpo.push(`<audio id="a-${c.id}" src="${sicuro(op.percorso(m, "audio"))}" ${tempi} data-media-start="${sec(c.sorgente!.da)}" data-volume="${num(c.volume)}"${automazione}></audio>`);
      continue;
    }
    if (tr.nascosta) continue;

    const z = `z-index:${tr.z}`;
    const bersaglio = `#i-${c.id}`;
    // l'aspetto (colore, grana, bordo, zoom lento...): un contenitore in piu' attorno al contenuto e gli strati sopra
    const asp = c.aspetto && (c.tipo === "video" || c.tipo === "persona" || c.tipo === "immagine")
      ? pezziAspetto(c.aspetto, c.tipo, c.id, W, c.inizio / fps, dur / fps, fps) : null;
    if (asp) { stato.push(...asp.stato); moto.push(...asp.moto); ciSonoAspetti = true; }
    if (c.tipo === "video" || c.tipo === "persona") {
      const m = doc.media[c.sorgente!.media]!;
      const video = `<video id="v-${c.id}" src="${sicuro(op.percorso(m, c.tipo))}" ${tempi} data-media-start="${sec(c.sorgente!.da)}" muted playsinline></video>`;
      // Il contenitore non ha tempi: e' lui che si muove. Il video ha i tempi e non si tocca.
      // Cerchio e strati sopra non sono video: hanno i loro tempi, sulla stessa riga, e si vedono solo mentre c'e' la clip.
      const extra = (html: string, sigla: string): string => html ? `<div class="clip ac-sopra" id="${sigla}-${c.id}" ${tempi}>${html}</div>` : "";
      corpo.push(
        `<div class="ac-strato" style="${z}"><div class="ac-mossa" id="i-${c.id}">` +
          (asp ? `${extra(asp.dietro, "d")}<div class="ac-fx" id="x-${c.id}"${asp.filtro ? ` style="${asp.filtro}"` : ""}>${video}</div>${extra(asp.sopra, "s")}` : video) +
          `</div></div>`,
      );
    } else if (c.tipo === "immagine") {
      const m = doc.media[c.sorgente!.media]!;
      const img = `<img src="${sicuro(op.percorso(m, "immagine"))}" alt="">`;
      // con un aspetto: una cornice grande quanto l'immagine, cosi' bordi scuri, grana e due colori coprono la foto e non tutto lo schermo
      const conAspetto = asp && `<div class="ac-cornice"${asp.sopra ? ` style="overflow:hidden"` : ""}><div id="x-${c.id}"${asp.filtro ? ` style="${asp.filtro}"` : ""}>` +
        `<img src="${sicuro(op.percorso(m, "immagine"))}" alt="" style="max-width:${W}px;max-height:${H}px"></div>${asp.sopra}</div>`;
      corpo.push(`<div class="clip ac-strato" id="k-${c.id}" style="${z}" ${tempi}><div class="ac-mossa ac-centro" id="i-${c.id}">${conAspetto || img}</div></div>`);
    } else if (c.tipo === "testo") {
      const t = c.testo!;
      const stile = [
        `font-family:'${t.font.replace(/['\\]/g, "")}',sans-serif`, `font-weight:${t.peso}`, `font-size:${num(t.dimensione)}px`,
        `color:${t.colore}`, `line-height:${num(t.interlinea)}`, `letter-spacing:${num(t.spaziatura)}px`,
        `text-align:${t.allineamento === "sinistra" ? "left" : t.allineamento === "destra" ? "right" : "center"}`,
        t.maiuscole ? "text-transform:uppercase" : "",
      ].filter(Boolean).join(";");
      corpo.push(`<div class="clip ac-strato" id="k-${c.id}" style="${z}" ${tempi}><div class="ac-mossa ac-centro" id="i-${c.id}"><div class="ac-testo" style="${stile}">${sicuro(t.contenuto)}</div></div></div>`);
    } else if (c.tipo === "forma") {
      const f = c.forma!;
      const stile = `width:${num(f.larghezza)}px;height:${num(f.altezza)}px;background:${f.colore};${f.tipo === "cerchio" ? "border-radius:50%" : ""}`;
      corpo.push(`<div class="clip ac-strato" id="k-${c.id}" style="${z}" ${tempi}><div class="ac-mossa ac-centro" id="i-${c.id}"><div style="${stile}"></div></div></div>`);
    }

    // Valori iniziali: se una proprieta' ha fotogrammi chiave, parte dal primo.
    const tf = c.trasformazione;
    const iniz: Record<string, number> = { x: tf.x, y: tf.y, scale: tf.scala, rotation: tf.rotazione, opacity: tf.opacita };
    for (const prop of Object.keys(c.chiavi).sort() as ProprietaAnimabile[]) {
      const chiavi = c.chiavi[prop];
      if (!chiavi || chiavi.length === 0) continue;
      const g = PROP_GSAP[prop];
      iniz[g] = chiavi[0]!.valore;
      for (let i = 1; i < chiavi.length; i++) {
        const a = chiavi[i - 1]!, b = chiavi[i]!;
        moto.push(`tl.fromTo(${JSON.stringify(bersaglio)},{${g}:${num(a.valore)}},{${g}:${num(b.valore)},duration:${sec(b.t - a.t)},ease:${JSON.stringify(b.curva)},immediateRender:false},${sec(c.inizio + a.t)});`);
      }
    }
    // la persona scontornata si rimpicciolisce restando appoggiata in basso: cosi' non si vede il bordo dritto dell'inquadratura sotto di lei
    const perno = c.tipo === "persona" ? `,transformOrigin:"50% 100%"` : "";
    stato.push(`gsap.set(${JSON.stringify(bersaglio)},{x:${num(iniz.x!)},y:${num(iniz.y!)},scale:${num(iniz.scale!)},rotation:${num(iniz.rotation!)},opacity:${num(iniz.opacity!)}${perno}});`);
  }

  // sottotitoli: calcolati dalle parole trascritte, sopra a tutto, su una traccia loro (non si accavallano mai con le clip)
  const trSott = doc.tracce.find((t) => t.tipo === "sottotitoli");
  const sott = trSott?.nascosta ? { corpo: [], css: "", moto: [] } : paginaSottotitoli(doc, doc.tracce.length + 1, doc.tracce.length);
  corpo.push(...sott.corpo);
  moto.push(...sott.moto);

  const fontCss = op.font
    .map((f) => `@font-face{font-family:'${f.famiglia.replace(/['\\]/g, "")}';src:url("${sicuro(f.url)}") format("${f.formato}");font-weight:${f.peso};font-display:block}`)
    .join("\n");

  return `<!doctype html>
<html lang="it">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=${W}, height=${H}">
<title>${sicuro(doc.nome)}</title>
<script src="${sicuro(op.vendor)}/gsap.min.js"></script>${ciSonoScene ? `\n<script src="${sicuro(op.vendor)}/apex-scena.js"></script>` : ""}
<style>
${fontCss}
html,body{margin:0;background:${sfondo}}
#root{position:relative;width:100%;height:100%;overflow:hidden}
#ac-sfondo{position:absolute;inset:0;background:${sfondo};z-index:0}
.ac-strato{position:absolute;inset:0;pointer-events:none}
.ac-mossa{position:absolute;inset:0}
.ac-centro{display:flex;align-items:center;justify-content:center}
.ac-strato video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ac-strato img{max-width:100%;max-height:100%;display:block}
.ac-testo{display:block;max-width:${Math.round(W * 0.9)}px;white-space:pre-wrap;overflow-wrap:break-word;margin:0}
${ciSonoAspetti ? `${CSS_ASPETTO}\n` : ""}${sott.css}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-width="${W}" data-height="${H}" data-duration="${sec(durata)}" data-fps="${fps}" data-modo="${op.modo}">
<div id="ac-sfondo"></div>
${corpo.join("\n")}
</div>
${ciSonoScene ? `<script type="application/json" id="ac-scene-dati">${datiSicuri(scene)}</script>\n` : ""}<script>
${stato.join("\n")}
${ciSonoScene ? `const scene3d = ApexScena.avvia(document.getElementById("ac-scene"), JSON.parse(document.getElementById("ac-scene-dati").textContent));
const tl = gsap.timeline({ paused: true, onUpdate: function () { scene3d.disegna(tl.time()); } });
window.addEventListener("hf-seek", function (e) { scene3d.disegna(e.detail && typeof e.detail.time === "number" ? e.detail.time : tl.time()); });
scene3d.disegna(0);` : "const tl = gsap.timeline({ paused: true });"}
${moto.join("\n")}
tl.set({}, {}, ${sec(durata)});
window.__timelines["main"] = tl;
</script>${op.modo === "anteprima" ? guardiaAnteprima(fps) : ""}
</body>
</html>
`;
}

/** Dati dentro la pagina: mai codice. Il testo dell'utente non puo' chiudere il blocco ne' aprirne un altro. */
function datiSicuri(dati: unknown): string {
  return JSON.stringify(dati).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

/**
 * Solo nell'anteprima. Da fermo, dopo spostamenti molto rapidi, il browser puo' lasciare sullo schermo il
 * fotogramma di uno spostamento precedente anche se il video dichiara il tempo giusto. Questa guardia
 * confronta il fotogramma davvero mostrato con quello chiesto e, se serve, lo richiede di nuovo.
 * Non cambia il disegno: l'esportazione non ne ha bisogno perche' cattura un fotogramma alla volta.
 */
function guardiaAnteprima(fps: number): string {
  return `
<script>
(function () {
  if (!("requestVideoFrameCallback" in HTMLVideoElement.prototype)) return;
  var soglia = ${(0.6 / fps).toFixed(5)};
  document.querySelectorAll("video").forEach(function (v) {
    var mostrato = -1, prove = 0, obiettivo = -1, attesa = 0;
    (function giro() { v.requestVideoFrameCallback(function (_ora, dati) { mostrato = dati.mediaTime; giro(); }); })();
    function controlla() {
      clearTimeout(attesa);
      attesa = setTimeout(function () {
        if (!v.paused || v.seeking) return;
        if (Math.abs(v.currentTime - obiettivo) > 0.0001) { obiettivo = v.currentTime; prove = 0; }
        if (Math.abs(mostrato - v.currentTime) > soglia && prove < 3) { prove += 1; v.currentTime = v.currentTime; }
      }, 180);
    }
    v.addEventListener("seeked", controlla);
    v.addEventListener("pause", controlla);
  });
})();
</script>`;
}
