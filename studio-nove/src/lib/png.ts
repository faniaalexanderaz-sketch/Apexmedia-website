import type { Lunghezza } from "@data/servizi";
import type { Scheda } from "./colore";

// "Salva il mio colore": la silhouette così com'è sullo schermo + la scheda, in un PNG 1080×1350.

const famiglia = (v: string, riserva: string) => {
  const f = getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  return f || riserva;
};

function righe(ctx: CanvasRenderingContext2D, testo: string, x: number, y: number, larg: number, alt: number) {
  const parole = testo.split(" ");
  let riga = "";
  for (const p of parole) {
    const prova = riga ? `${riga} ${p}` : p;
    if (ctx.measureText(prova).width > larg && riga) {
      ctx.fillText(riga, x, y);
      riga = p;
      y += alt;
    } else riga = prova;
  }
  ctx.fillText(riga, x, y);
  return y + alt;
}

export async function pngColore(svg: SVGSVGElement, d: { titolo: string; tecnica: string; scheda: Scheda; lunghezza: Lunghezza }) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const bodoni = famiglia("--f-bodoni", "serif");
  const karla = famiglia("--f-karla", "sans-serif");
  await document.fonts?.ready;

  ctx.fillStyle = "#FAF7F2";
  ctx.fillRect(0, 0, W, H);

  // silhouette
  const copia = svg.cloneNode(true) as SVGSVGElement;
  copia.setAttribute("width", "540");
  copia.setAttribute("height", "705");
  const xml = new XMLSerializer().serializeToString(copia);
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
  await img.decode();
  ctx.drawImage(img, 8, 170, 540, 705);

  // testata
  ctx.fillStyle = "#141110";
  ctx.font = `500 22px ${karla}`;
  ctx.fillText("STUDIO N°9 · IL MIO COLORE", 64, 84);
  ctx.textAlign = "right";
  ctx.fillText("ALESSANDRIA", W - 64, 84);
  ctx.textAlign = "left";
  ctx.fillRect(64, 104, W - 128, 1.5);

  // scheda a destra
  const x = 560;
  const larg = W - x - 64;
  let y = 200;
  ctx.fillStyle = "#B5562B";
  ctx.font = `italic 400 58px ${bodoni}`;
  y = righe(ctx, d.titolo, x, y, larg, 64);
  ctx.fillStyle = "#141110";
  ctx.font = `500 26px ${karla}`;
  y += 10;
  ctx.fillText(d.tecnica.toUpperCase(), x, y);
  y += 56;
  const s = d.scheda;
  const prezzo = s.prezzi.find((p) => p.lunghezza === d.lunghezza)!;
  const voci: [string, string][] = [
    ["Sedute", s.sedute === 1 ? "una" : `${s.sedute}, a 3–4 settimane`],
    ["Difficoltà", s.difficolta],
    ["Prima seduta", `${Math.floor(s.durata / 60)} h ${String(s.durata % 60).padStart(2, "0")}`],
    [`Prezzo, capelli ${prezzo.nome.toLowerCase()}`, prezzo.da === prezzo.a ? `da ${prezzo.da} €` : `${prezzo.da}–${prezzo.a} €`],
  ];
  for (const [k, v] of voci) {
    ctx.font = `500 20px ${karla}`;
    ctx.fillStyle = "#6B625B";
    ctx.fillText(k.toUpperCase(), x, y);
    ctx.font = `400 34px ${bodoni}`;
    ctx.fillStyle = "#141110";
    ctx.fillText(v, x, y + 40);
    y += 96;
  }
  ctx.font = `400 22px ${karla}`;
  for (const m of s.mantenimento.slice(0, 3)) y = righe(ctx, `— ${m}`, x, y, larg, 30) + 6;

  // piede
  ctx.fillRect(64, H - 150, W - 128, 1.5);
  ctx.font = `400 22px ${karla}`;
  ctx.fillStyle = "#141110";
  righe(ctx, "È un'anteprima indicativa. Il risultato reale dipende dai tuoi capelli: lo vediamo insieme in consulenza.", 64, H - 108, W - 128, 30);
  ctx.fillStyle = "#6B625B";
  ctx.font = `500 18px ${karla}`;
  ctx.fillText("DEMO REALIZZATA DA APEX MEDIA · ATTIVITÀ NON REALE", 64, H - 40);

  const blob: Blob = await new Promise((ok, ko) => canvas.toBlob((b) => (b ? ok(b) : ko(new Error("png"))), "image/png"));
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "studio-n9-il-mio-colore.png";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
