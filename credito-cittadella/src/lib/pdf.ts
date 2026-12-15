"use client";

import fontkit from "@pdf-lib/fontkit";
import { degrees, PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { esagono, monogramma, stella } from "./pianta";

/** PDF generati nel browser con i font del sito (Public Sans e Source Serif 4) e la filigrana DEMO. */
export const NOTTE = rgb(18 / 255, 38 / 255, 63 / 255);
export const OTTONE = rgb(176 / 255, 141 / 255, 87 / 255);
export const GRAFITE = rgb(42 / 255, 42 / 255, 42 / 255);
export const MUTO = rgb(94 / 255, 90 / 255, 82 / 255);
export const MATTONE = rgb(168 / 255, 67 / 255, 47 / 255);
export const PIETRA = rgb(230 / 255, 223 / 255, 208 / 255);

export type Font = { testo: PDFFont; forte: PDFFont; titolo: PDFFont };

export async function nuovoDocumento() {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const carica = (f: string) => fetch(`/fonti/${f}`).then((r) => r.arrayBuffer());
  const [a, b, c] = await Promise.all([carica("public-sans-latin-400-normal.ttf"), carica("public-sans-latin-600-normal.ttf"), carica("source-serif-4-latin-600-normal.ttf")]);
  const font: Font = { testo: await doc.embedFont(a), forte: await doc.embedFont(b), titolo: await doc.embedFont(c) };
  doc.setCreator("Credito Cittadella (demo) · Apex Media");
  doc.setProducer("Credito Cittadella (demo)");
  return { doc, font };
}

/** Logo, intestazione e filigrana su una pagina A4 (595 × 842). */
export function intestazione(p: PDFPage, font: Font, sottotitolo: string) {
  const { width, height } = p.getSize();
  // filigrana
  p.drawText("DEMO", { x: 120, y: 260, size: 150, font: font.forte, color: OTTONE, opacity: 0.09, rotate: degrees(35) });
  // monogramma
  const sx = 40, sy = height - 70;
  p.drawSvgPath(stella(15), { x: sx + 15, y: sy, borderColor: NOTTE, borderWidth: 0.9 });
  p.drawSvgPath(esagono(6.8), { x: sx + 15, y: sy, borderColor: OTTONE, borderWidth: 0.6 });
  const [c1, c2] = monogramma(4.5);
  p.drawSvgPath(c1, { x: sx + 15, y: sy, borderColor: NOTTE, borderWidth: 1.2 });
  p.drawSvgPath(c2, { x: sx + 15, y: sy, borderColor: OTTONE, borderWidth: 1.2 });
  p.drawText("Credito Cittadella", { x: 80, y: height - 66, size: 15, font: font.titolo, color: NOTTE });
  p.drawText("Filiale di Alessandria Centro · Via dei Mercanti di Lana 12, 15121 Alessandria", { x: 80, y: height - 80, size: 8, font: font.testo, color: MUTO });
  p.drawText(sottotitolo, { x: width - 40 - font.forte.widthOfTextAtSize(sottotitolo, 9), y: height - 66, size: 9, font: font.forte, color: OTTONE });
  p.drawLine({ start: { x: 40, y: height - 96 }, end: { x: width - 40, y: height - 96 }, thickness: 0.6, color: OTTONE });
  // piè di pagina demo
  const nota = "DOCUMENTO DIMOSTRATIVO · Credito Cittadella è una banca inventata da Apex Media. Nessun dato è stato inviato.";
  p.drawLine({ start: { x: 40, y: 48 }, end: { x: width - 40, y: 48 }, thickness: 0.4, color: PIETRA });
  p.drawText(nota, { x: 40, y: 34, size: 7.5, font: font.forte, color: MATTONE });
}

/** Testo a capo entro una larghezza. Ritorna la y finale. */
export function paragrafo(p: PDFPage, testo: string, o: { x: number; y: number; larghezza: number; font: PDFFont; size: number; colore?: ReturnType<typeof rgb>; interlinea?: number }) {
  const parole = testo.split(" ");
  let riga = "";
  let y = o.y;
  const il = o.interlinea ?? o.size * 1.45;
  for (const w of parole) {
    const prova = riga ? `${riga} ${w}` : w;
    if (o.font.widthOfTextAtSize(prova, o.size) > o.larghezza && riga) {
      p.drawText(riga, { x: o.x, y, size: o.size, font: o.font, color: o.colore ?? GRAFITE });
      y -= il;
      riga = w;
    } else riga = prova;
  }
  if (riga) p.drawText(riga, { x: o.x, y, size: o.size, font: o.font, color: o.colore ?? GRAFITE });
  return y - il;
}

export async function pdfChecklist(o: { codice: string; motivo: string; quando: string; modalita: string; consulente: string; documenti: string[]; spuntati: number[] }) {
  const { doc, font } = await nuovoDocumento();
  const p = doc.addPage([595.28, 841.89]);
  intestazione(p, font, "PROMEMORIA APPUNTAMENTO");
  let y = 700;
  p.drawText("Documenti da portare", { x: 40, y, size: 24, font: font.titolo, color: NOTTE });
  y -= 30;
  const righe: [string, string][] = [
    ["Codice", o.codice],
    ["Motivo", o.motivo],
    ["Quando", o.quando],
    ["Come", o.modalita],
    ["Con", o.consulente],
  ];
  for (const [k, v] of righe) {
    p.drawText(k, { x: 40, y, size: 10, font: font.testo, color: MUTO });
    p.drawText(v, { x: 130, y, size: 11, font: font.forte, color: GRAFITE });
    y -= 18;
  }
  y -= 16;
  p.drawLine({ start: { x: 40, y: y + 8 }, end: { x: 555, y: y + 8 }, thickness: 0.4, color: PIETRA });
  y -= 14;
  o.documenti.forEach((d, i) => {
    const fatto = o.spuntati.includes(i);
    p.drawRectangle({ x: 40, y: y - 3, width: 13, height: 13, borderColor: NOTTE, borderWidth: 0.9, color: fatto ? NOTTE : undefined });
    if (fatto) p.drawSvgPath("M2 7 L5.5 10.5 L11 3", { x: 40, y: y + 10, borderColor: rgb(1, 1, 1), borderWidth: 1.4 });
    y = paragrafo(p, d, { x: 64, y, larghezza: 470, font: font.testo, size: 12 }) - 6;
  });
  y -= 10;
  paragrafo(p, "Porta i documenti in originale. Se ti manca qualcosa, vieni lo stesso: il consulente ti dirà come completare.", {
    x: 40, y, larghezza: 515, font: font.testo, size: 10, colore: MUTO,
  });
  return doc.save();
}

type RigaEstratto = { data: string; valuta: string; descrizione: string; importo: number };

const dataIt = (iso: string) => `${iso.slice(8)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
const eur = (c: number) => (Math.abs(c) / 100).toLocaleString("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" });

/** Estratto conto impaginato come un documento bancario, con filigrana DEMO su ogni pagina. */
export async function pdfEstratto(o: { intestatario: string; conto: string; iban: string; dal: string; al: string; saldoIniziale: number; saldoFinale: number; righe: RigaEstratto[] }) {
  const { doc, font } = await nuovoDocumento();
  const W = 595.28, H = 841.89;
  const col = { data: 40, valuta: 102, descr: 164, dare: 455, avere: 555 };
  let p = doc.addPage([W, H]);
  let y = 0;
  let pagina = 1;

  const testataTabella = () => {
    p.drawRectangle({ x: 40, y: y - 6, width: W - 80, height: 20, color: NOTTE });
    const t = (s: string, x: number, destra = false) =>
      p.drawText(s, { x: destra ? x - font.forte.widthOfTextAtSize(s, 8) : x + 4, y, size: 8, font: font.forte, color: rgb(0.97, 0.95, 0.92) });
    t("DATA", col.data);
    t("VALUTA", col.valuta);
    t("DESCRIZIONE", col.descr);
    t("USCITE", col.dare - 4, true);
    t("ENTRATE", col.avere - 4, true);
    y -= 22;
  };
  const nuovaPagina = (prima: boolean) => {
    if (!prima) {
      p = doc.addPage([W, H]);
      pagina++;
    }
    intestazione(p, font, "ESTRATTO CONTO");
    p.drawText(`Pagina ${pagina}`, { x: W - 40 - font.testo.widthOfTextAtSize(`Pagina ${pagina}`, 8), y: 60, size: 8, font: font.testo, color: MUTO });
    y = H - 130;
    if (prima) {
      p.drawText("Estratto conto", { x: 40, y, size: 22, font: font.titolo, color: NOTTE });
      y -= 28;
      const info: [string, string][] = [
        ["Intestatario", o.intestatario],
        ["Rapporto", `${o.conto} · ${o.iban}`],
        ["Periodo", `dal ${dataIt(o.dal)} al ${dataIt(o.al)}`],
      ];
      for (const [k, v] of info) {
        p.drawText(k, { x: 40, y, size: 9, font: font.testo, color: MUTO });
        p.drawText(v, { x: 130, y, size: 10, font: font.forte, color: GRAFITE });
        y -= 15;
      }
      y -= 8;
      p.drawRectangle({ x: 40, y: y - 30, width: W - 80, height: 40, borderColor: PIETRA, borderWidth: 0.8 });
      p.drawText("Saldo iniziale", { x: 52, y: y - 6, size: 8.5, font: font.testo, color: MUTO });
      p.drawText(`${o.saldoIniziale < 0 ? "-" : ""}${eur(o.saldoIniziale)} €`, { x: 52, y: y - 22, size: 12, font: font.forte, color: NOTTE });
      p.drawText("Saldo finale", { x: 330, y: y - 6, size: 8.5, font: font.testo, color: MUTO });
      p.drawText(`${o.saldoFinale < 0 ? "-" : ""}${eur(o.saldoFinale)} €`, { x: 330, y: y - 22, size: 12, font: font.forte, color: NOTTE });
      y -= 56;
    }
    testataTabella();
  };

  nuovaPagina(true);
  let alterna = false;
  for (const r of [...o.righe].sort((a, b) => a.data.localeCompare(b.data))) {
    if (y < 80) nuovaPagina(false);
    if (alterna) p.drawRectangle({ x: 40, y: y - 5, width: W - 80, height: 16, color: rgb(0.985, 0.975, 0.955) });
    alterna = !alterna;
    p.drawText(dataIt(r.data), { x: col.data + 4, y, size: 8.5, font: font.testo, color: GRAFITE });
    p.drawText(dataIt(r.valuta), { x: col.valuta + 4, y, size: 8.5, font: font.testo, color: MUTO });
    let d = r.descrizione;
    while (font.testo.widthOfTextAtSize(d, 8.5) > 220 && d.length > 4) d = `${d.slice(0, -2)}…`.replace(/……$/, "…");
    p.drawText(d, { x: col.descr + 4, y, size: 8.5, font: font.testo, color: GRAFITE });
    const v = eur(r.importo);
    const x = r.importo < 0 ? col.dare - 4 : col.avere - 4;
    p.drawText(v, { x: x - font.testo.widthOfTextAtSize(v, 8.5), y, size: 8.5, font: r.importo < 0 ? font.testo : font.forte, color: r.importo < 0 ? GRAFITE : rgb(74 / 255, 102 / 255, 84 / 255) });
    y -= 16;
  }
  return doc.save();
}
