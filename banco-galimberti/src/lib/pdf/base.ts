"use client";

// Base comune dei PDF (generati nel browser con pdf-lib). Font: solo Spline Sans e Spline Sans Mono,
// incorporati dai file in /public/font-pdf.

import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFFont } from "pdf-lib";

export type Font = { sans: PDFFont; sansB: PDFFont; mono: PDFFont; monoB: PDFFont };

const cache = new Map<string, ArrayBuffer>();
async function file(nome: string) {
  if (!cache.has(nome)) cache.set(nome, await (await fetch(`/font-pdf/${nome}`)).arrayBuffer());
  return cache.get(nome)!;
}

export async function nuovoPdf(titolo: string) {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const [a, b, c, d] = await Promise.all(["SplineSans-400.ttf", "SplineSans-600.ttf", "SplineSansMono-400.ttf", "SplineSansMono-600.ttf"].map(file));
  const font: Font = {
    sans: await doc.embedFont(a, { subset: true }),
    sansB: await doc.embedFont(b, { subset: true }),
    mono: await doc.embedFont(c, { subset: true }),
    monoB: await doc.embedFont(d, { subset: true }),
  };
  doc.setTitle(`${titolo} – DEMO senza valore fiscale`);
  doc.setAuthor("Bottega Galimberti (demo Apex Media)");
  doc.setSubject("DEMO – documento senza valore fiscale");
  doc.setCreator("Banco · demo Apex Media");
  return { doc, font };
}

export const COLORI = {
  inchiostro: rgb(0x1d / 255, 0x2e / 255, 0x6b / 255),
  nero: rgb(0x19 / 255, 0x1d / 255, 0x2b / 255),
  grafite: rgb(0x55 / 255, 0x54 / 255, 0x4e / 255),
  riga: rgb(0xe2 / 255, 0xda / 255, 0xc6 / 255),
  bordeaux: rgb(0x7a / 255, 0x1f / 255, 0x2b / 255),
  verde: rgb(0x2f / 255, 0x7a / 255, 0x55 / 255),
  rosso: rgb(0xd2 / 255, 0x40 / 255, 0x2f / 255),
  giallo: rgb(0xf7 / 255, 0xe3 / 255, 0x7a / 255),
  carta: rgb(0xfb / 255, 0xf8 / 255, 0xf1 / 255),
};

export function scarica(bytes: Uint8Array | string, nome: string, tipo = "application/pdf") {
  const blob = new Blob([bytes as BlobPart], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Spezza un testo su più righe entro una larghezza. */
export function aCapo(testo: string, font: PDFFont, size: number, larghezza: number): string[] {
  const parole = testo.split(" ");
  const out: string[] = [];
  let riga = "";
  for (const p of parole) {
    const prova = riga ? `${riga} ${p}` : p;
    if (font.widthOfTextAtSize(prova, size) > larghezza && riga) {
      out.push(riga);
      riga = p;
    } else riga = prova;
  }
  if (riga) out.push(riga);
  return out;
}
