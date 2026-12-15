import { LOCALE } from "@data/locale";

// La gift card è disegnata su canvas: la stessa funzione fa l'anteprima e il PNG da scaricare.

export const W = 1200;
export const H = 720;

const C = {
  verde: "#1E4D3A",
  mattone: "#B23A2B",
  senape: "#E0A526",
  piastrella: "#8FB8C9",
  carta: "#F3EADB",
  inchiostro: "#191714",
};

export type DatiGift = { importo: number; nome: string; messaggio: string; codice: string };

function font(variabile: string, ripiego: string) {
  if (typeof document === "undefined") return ripiego;
  const v = getComputedStyle(document.documentElement).getPropertyValue(variabile).trim();
  return v || ripiego;
}

export function fontGift() {
  return { rye: font("--f-rye", "serif"), serif: font("--f-dmserif", "serif"), sans: font("--f-instrument", "sans-serif") };
}

export async function caricaFont() {
  const f = fontGift();
  await Promise.all([document.fonts.load(`60px ${f.rye}`), document.fonts.load(`60px ${f.serif}`), document.fonts.load(`italic 60px ${f.serif}`), document.fonts.load(`20px ${f.sans}`), document.fonts.load(`600 20px ${f.sans}`)]).catch(() => {});
}

function righe(ctx: CanvasRenderingContext2D, testo: string, larghezza: number) {
  const parole = testo.split(/\s+/).filter(Boolean);
  const out: string[] = [];
  let r = "";
  for (const p of parole) {
    const prova = r ? `${r} ${p}` : p;
    if (ctx.measureText(prova).width > larghezza && r) {
      out.push(r);
      r = p;
    } else r = prova;
  }
  if (r) out.push(r);
  return out;
}

function piastrella(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = C.carta;
  ctx.fillRect(0, 0, s, s);
  const m = s / 2;
  ctx.fillStyle = C.piastrella;
  ctx.beginPath();
  ctx.moveTo(m, s * 0.14);
  ctx.quadraticCurveTo(s * 0.62, s * 0.38, s * 0.86, m);
  ctx.quadraticCurveTo(s * 0.62, s * 0.62, m, s * 0.86);
  ctx.quadraticCurveTo(s * 0.38, s * 0.62, s * 0.14, m);
  ctx.quadraticCurveTo(s * 0.38, s * 0.38, m, s * 0.14);
  ctx.fill();
  ctx.fillStyle = C.verde;
  ctx.beginPath();
  ctx.arc(m, m, s * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.mattone;
  for (const [cx, cy] of [[0, 0], [s, 0], [s, s], [0, s]]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function disegnaGift(ctx: CanvasRenderingContext2D, d: DatiGift) {
  const f = fontGift();
  ctx.clearRect(0, 0, W, H);

  // fondo carta e bordo a piastrelle sulla sinistra
  ctx.fillStyle = C.carta;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 150, H);
  ctx.clip();
  for (let y = 0; y < H; y += 75) for (let x = 0; x < 150; x += 75) piastrella(ctx, x, y, 75);
  ctx.restore();
  ctx.fillStyle = C.inchiostro;
  ctx.fillRect(150, 0, 5, H);

  // strisce del palo in basso
  ctx.save();
  ctx.beginPath();
  ctx.rect(155, H - 44, W - 155, 44);
  ctx.clip();
  const colori = [C.mattone, C.carta, C.piastrella, C.carta];
  for (let i = -4, k = 0; i < 60; i++, k++) {
    ctx.fillStyle = colori[k % 4];
    ctx.beginPath();
    const x = 155 + i * 24;
    ctx.moveTo(x, H);
    ctx.lineTo(x + 24, H);
    ctx.lineTo(x + 68, H - 44);
    ctx.lineTo(x + 44, H - 44);
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = C.inchiostro;
  ctx.fillRect(155, H - 48, W - 155, 4);

  const sx = 210;
  // intestazione
  ctx.fillStyle = C.verde;
  ctx.font = `600 22px ${f.sans}`;
  ctx.letterSpacing = "6px";
  ctx.fillText("BARBERIA", sx, 92);
  ctx.letterSpacing = "0px";
  ctx.font = `64px ${f.rye}`;
  ctx.fillText("Trentasei", sx, 160);
  ctx.fillStyle = C.inchiostro;
  ctx.font = `500 24px ${f.sans}`;
  ctx.fillText("Buono regalo · un taglio come si deve", sx, 204);

  // cartellino con l'importo
  const cx = 860, cy = 70, cw = 270, ch = 170;
  ctx.save();
  ctx.translate(cx + cw / 2, cy + ch / 2);
  ctx.rotate(-0.05);
  ctx.fillStyle = C.mattone;
  ctx.beginPath();
  ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 18);
  ctx.fill();
  ctx.strokeStyle = C.senape;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-cw / 2 + 12, -ch / 2 + 12, cw - 24, ch - 24, 10);
  ctx.stroke();
  ctx.fillStyle = C.carta;
  ctx.textAlign = "center";
  ctx.font = `112px ${f.serif}`;
  ctx.fillText(`${d.importo} €`, 0, 38);
  ctx.restore();
  ctx.textAlign = "left";

  // destinatario e messaggio
  ctx.fillStyle = C.inchiostro;
  ctx.font = `600 22px ${f.sans}`;
  ctx.letterSpacing = "4px";
  ctx.fillText("PER", sx, 312);
  ctx.letterSpacing = "0px";
  ctx.font = `italic 76px ${f.serif}`;
  const nome = d.nome.trim() || "qualcuno che se lo merita";
  ctx.fillStyle = C.verde;
  let n = nome;
  while (ctx.measureText(n).width > W - sx - 60 && n.length > 3) n = n.slice(0, -2);
  ctx.fillText(n === nome ? n : `${n}…`, sx, 388);
  ctx.strokeStyle = C.inchiostro;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx, 410);
  ctx.lineTo(W - 60, 410);
  ctx.stroke();

  ctx.fillStyle = C.inchiostro;
  ctx.font = `30px ${f.sans}`;
  const msg = d.messaggio.trim() || "Seduto, ci pensiamo noi.";
  righe(ctx, msg, W - sx - 80)
    .slice(0, 3)
    .forEach((r, i) => ctx.fillText(r, sx, 466 + i * 42));

  // piede
  ctx.font = `500 20px ${f.sans}`;
  ctx.fillStyle = C.inchiostro;
  ctx.fillText(`Valido 12 mesi · ${LOCALE.via}, ${LOCALE.citta} · ${LOCALE.telefono}`, sx, H - 78);
  ctx.textAlign = "right";
  ctx.font = `600 20px ${f.sans}`;
  ctx.fillText(`Codice ${d.codice}`, W - 60, H - 78);
  ctx.textAlign = "left";

  // timbro "demo", onesto
  ctx.save();
  ctx.translate(1000, 286);
  ctx.rotate(-0.1);
  ctx.strokeStyle = C.mattone;
  ctx.fillStyle = C.mattone;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.75;
  ctx.beginPath();
  ctx.roundRect(-110, -30, 220, 60, 8);
  ctx.stroke();
  ctx.font = `600 18px ${f.sans}`;
  ctx.textAlign = "center";
  ctx.fillText("DEMO · NON VALIDO", 0, 7);
  ctx.restore();
}
