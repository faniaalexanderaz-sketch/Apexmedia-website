import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFFont, type PDFImage, type PDFPage, pushGraphicsState, popGraphicsState, concatTransformationMatrix } from "pdf-lib";
import { CUORE, FOGLIA, GAMBO, PETALI_PRONTI } from "./fiore";
import { qrModuli } from "./qr";

const MM = 72 / 25.4;
const NERO = rgb(0, 0, 0), BIANCO = rgb(1, 1, 1), ROSSO = rgb(219 / 255, 0, 27 / 255), GRIGIO = rgb(0.62, 0.62, 0.62);
type Attrezzi = { nero: PDFFont; medio: PDFFont; logo: PDFImage };

function qr(p: PDFPage, link: string, x: number, y: number, lato: number) {
  p.drawRectangle({ x, y, width: lato, height: lato, color: BIANCO });
  const m = qrModuli(link);
  const bordo = 3, u = lato / (m.lato + bordo * 2);
  // un tracciato solo, così in stampa non restano righe bianche tra i quadretti
  let d = "";
  for (let r = 0; r < m.lato; r++)
    for (let c = 0; c < m.lato; c++) {
      if (!m.pieno(r, c)) continue;
      let n = 1;
      while (c + n < m.lato && m.pieno(r, c + n)) n++;
      d += `M${c} ${r}h${n}v1h${-n}z`;
      c += n - 1;
    }
  p.drawSvgPath(d, { x: x + bordo * u, y: y + lato - bordo * u, scale: u, color: NERO });
}
function fiore(p: PDFPage, x: number, y: number, alto: number, colorati: number) {
  const scale = alto / 236;
  const o = { x, y: y + alto, scale };
  p.drawSvgPath(GAMBO, { ...o, borderColor: BIANCO, borderWidth: 6 });
  p.drawSvgPath(FOGLIA, { ...o, color: BIANCO, borderColor: BIANCO, borderWidth: 4 });
  PETALI_PRONTI.forEach((d, i) => p.drawSvgPath(d, { ...o, color: i < colorati ? ROSSO : NERO, borderColor: BIANCO, borderWidth: 6 }));
  p.drawSvgPath(CUORE, { ...o, color: NERO, borderColor: BIANCO, borderWidth: 6 });
}
function righe(f: PDFFont, t: string, corpo: number, largo: number): string[] {
  const v: string[] = [];
  let r = "";
  for (const w of t.split(" ")) {
    const n = r ? r + " " + w : w;
    if (f.widthOfTextAtSize(n, corpo) > largo && r) { v.push(r); r = w; } else r = n;
  }
  return [...v, r];
}
function testo(p: PDFPage, f: PDFFont, t: string, x: number, y: number, corpo: number, largo: number, interlinea: number, color = BIANCO): number {
  for (const r of righe(f, t, corpo, largo)) { p.drawText(r, { x, y: y - corpo * 0.74, size: corpo, font: f, color }); y -= corpo * interlinea; }
  return y;
}

/** Un pannello largo × alto con l'angolo in basso a sinistra in (0, 0) */
function pannello(p: PDFPage, a: Attrezzi, w: number, h: number, nome: string, link: string, invito: string) {
  p.drawRectangle({ x: 0, y: 0, width: w, height: h, color: NERO });
  const m = 9 * MM, lato = 66 * MM;
  const lw = 44 * MM;
  p.drawImage(a.logo, { x: m, y: h - m - (lw * a.logo.height) / a.logo.width, width: lw, height: (lw * a.logo.height) / a.logo.width });
  let y = testo(p, a.nero, "SEGUI LA MARGHERITA", m, h - m - 21 * MM, 33, w - lato - m * 3, 1);
  y = testo(p, a.medio, invito, m, y - 3 * MM, 11.5, w - lato - m * 3 - 30 * MM, 1.36);
  qr(p, link, w - m - lato, h - m - lato, lato);
  p.drawText("Inquadra con la fotocamera", { x: w - m - lato, y: h - m - lato - 6.5 * MM, size: 11.5, font: a.medio, color: BIANCO });
  p.drawText(`PizzaClub ${nome}`, { x: w - m - lato, y: h - m - lato - 12 * MM, size: 11.5, font: a.medio, color: BIANCO });
  fiore(p, w - lato - m * 2 - 27 * MM, 6 * MM, 32 * MM, 1);
  p.drawText("Dimostrazione preparata da Apex Media", { x: m, y: 6 * MM, size: 7.5, font: a.medio, color: GRIGIO });
}

const INVITO = "Il primo petalo è già tuo. A ogni visita ne colori uno. All'ottavo ti aspetta un premio.";

export async function segnapostoPdf(punto: string, nome: string, link: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const f = (n: string) => readFile(path.join(process.cwd(), "src/fonts", n));
  const [b8, b5, bl] = await Promise.all([f("Poppins-ExtraBold.ttf"), f("Poppins-Medium.ttf"), readFile(path.join(process.cwd(), "public/materiali/logo-bianco.png"))]);
  const a: Attrezzi = { nero: await doc.embedFont(b8), medio: await doc.embedFont(b5), logo: await doc.embedPng(bl) };
  doc.setTitle(`Segnaposto PizzaClub ${nome} (demo)`);
  doc.setAuthor("Apex Media");
  const W = 210 * MM, H = 297 * MM;
  const p = doc.addPage([W, H]);
  const inMatrice = (m: [number, number, number, number, number, number], fn: () => void) => {
    p.pushOperators(pushGraphicsState(), concatTransformationMatrix(...m));
    fn();
    p.pushOperators(popGraphicsState());
  };
  const piega = (y: number, scritta: string) => {
    p.drawLine({ start: { x: 0, y }, end: { x: W, y }, thickness: 0.7, color: GRIGIO, dashArray: [4, 4] });
    p.drawText(scritta, { x: 9 * MM, y: y - 5 * MM, size: 8, font: a.medio, color: rgb(0.35, 0.35, 0.35) });
  };

  if (punto === "asporto") {
    /* Foglio di 8 adesivi per il cartone */
    const w = 99 * MM, h = 67.7 * MM, sx = (W - w * 2) / 2, sy = (H - h * 4) / 2;
    for (let i = 0; i < 8; i++)
      inMatrice([1, 0, 0, 1, sx + (i % 2) * w, sy + Math.floor(i / 2) * h], () => {
        p.drawRectangle({ x: 1.5 * MM, y: 1.5 * MM, width: w - 3 * MM, height: h - 3 * MM, color: NERO });
        const lato = 40 * MM;
        qr(p, link, w - 6 * MM - lato, h - 6 * MM - lato, lato);
        const y = testo(p, a.nero, "IL PRIMO PETALO È GIÀ TUO", 6 * MM, h - 7 * MM, 15.5, 40 * MM, 1.04);
        testo(p, a.medio, "Inquadra e tieni il conto delle pizze: all'ottavo petalo c'è un premio.", 6 * MM, y - 1.5 * MM, 8.2, 39 * MM, 1.32);
        p.drawText(`PizzaClub ${nome}`, { x: w - 6 * MM - lato, y: 13 * MM, size: 8.2, font: a.medio, color: BIANCO });
        p.drawText("Dimostrazione preparata da Apex Media", { x: w - 6 * MM - lato, y: 8.5 * MM, size: 5.6, font: a.medio, color: GRIGIO });
      });
  } else if (punto === "tavolo") {
    /* Cavaliere da tavolo: due facce uguali, la seconda capovolta, e la base da incollare */
    const h = 118 * MM;
    inMatrice([-1, 0, 0, -1, W, H], () => pannello(p, a, W, h, nome, link, INVITO));
    inMatrice([1, 0, 0, 1, 0, H - h * 2], () => pannello(p, a, W, h, nome, link, INVITO));
    p.drawLine({ start: { x: 0, y: H - h }, end: { x: W, y: H - h }, thickness: 0.7, color: GRIGIO, dashArray: [4, 4] });
    piega(H - h * 2, "Piega sulle linee tratteggiate. Questa striscia fa da base: ripiegala sotto e incollala al bordo in alto.");
  } else {
    /* Cartello da cassa o locandina per la lista d'attesa */
    p.drawRectangle({ x: 0, y: 0, width: W, height: H, color: NERO });
    const m = 18 * MM, lw = 78 * MM;
    p.drawImage(a.logo, { x: m, y: H - m - (lw * a.logo.height) / a.logo.width, width: lw, height: (lw * a.logo.height) / a.logo.width });
    const lista = punto === "lista";
    const y = testo(p, a.nero, lista ? "STIAMO PER APRIRE" : "SEGUI LA MARGHERITA", m, H - m - 34 * MM, 56, W - m * 2, 1);
    testo(p, a.medio, lista ? "Lascia nome e telefono: ti scriviamo appena si può prenotare." : INVITO, m, y - 4 * MM, 18, W - m * 2, 1.35);
    qr(p, link, m, 32 * MM, 104 * MM);
    p.drawText("Inquadra con la fotocamera", { x: m, y: 22 * MM, size: 14, font: a.medio, color: BIANCO });
    fiore(p, W - m - 50 * MM, 32 * MM, 60 * MM, 1);
    p.drawText(lista ? "Locale di esempio" : `PizzaClub ${nome}`, { x: m, y: 14.5 * MM, size: 11, font: a.medio, color: BIANCO });
    const s = "Dimostrazione preparata da Apex Media";
    p.drawText(s, { x: W - m - a.medio.widthOfTextAtSize(s, 8), y: 14.5 * MM, size: 8, font: a.medio, color: GRIGIO });
  }
  return doc.save();
}
