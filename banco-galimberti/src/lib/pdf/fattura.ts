"use client";

import { degrees } from "pdf-lib";
import { COLORI, aCapo, nuovoPdf, scarica } from "./base";
import { etichettaIva, NATURE } from "@/lib/fiscal/calcoli";
import { cifre, quantitaFattura } from "@/lib/fiscal/importi";
import { dataBreve } from "@/lib/date";
import { contoFattura, MODALITA, nomeDocumento, numeroLeggibile } from "@/lib/documenti/fattura";
import type { Cliente, Fattura, Negozio } from "@/lib/tipi";

/** Copia di cortesia A4 della fattura, con la dicitura DEMO in testa, al piede e in filigrana. */
export async function pdfFattura(f: Fattura, n: Negozio, c: Cliente, salva = true) {
  const { doc, font } = await nuovoPdf(`${nomeDocumento(f)} ${numeroLeggibile(f)}`);
  const conto = contoFattura(f);
  const W = 595.28, H = 841.89, M = 48;
  let page = doc.addPage([W, H]);
  const testo = (t: string, x: number, y: number, o: { size?: number; b?: boolean; mono?: boolean; col?: typeof COLORI.nero; destra?: boolean } = {}) => {
    const fo = o.mono ? (o.b ? font.monoB : font.mono) : o.b ? font.sansB : font.sans;
    const s = o.size ?? 9.5;
    page.drawText(t, { x: o.destra ? x - fo.widthOfTextAtSize(t, s) : x, y, size: s, font: fo, color: o.col ?? COLORI.nero });
  };
  const filigrana = () => {
    page.drawText("DEMO", { x: 130, y: 300, size: 150, font: font.sansB, color: COLORI.bordeaux, opacity: 0.05, rotate: degrees(30) });
    testo("DEMO – documento senza valore fiscale · non trasmesso allo SdI", W / 2 - font.monoB.widthOfTextAtSize("DEMO – documento senza valore fiscale · non trasmesso allo SdI", 8) / 2, 24, { size: 8, b: true, mono: true, col: COLORI.bordeaux });
  };
  filigrana();
  let y = H - M - 6;
  testo("Bottega Galimberti", M, y, { size: 17, b: true, col: COLORI.inchiostro });
  testo(nomeDocumento(f).toUpperCase(), W - M, y + 6, { size: 8, mono: true, col: COLORI.grafite, destra: true });
  testo(f.numero === null ? "Bozza" : numeroLeggibile(f), W - M, y - 14, { size: 18, b: true, mono: true, col: COLORI.inchiostro, destra: true });
  testo(`del ${dataBreve(f.data)} · ${f.tipo}`, W - M, y - 28, { size: 9, mono: true, destra: true });
  y -= 16;
  for (const r of [n.ragioneSociale, `${n.indirizzo} · ${n.cap} ${n.comune} (${n.provincia})`, `P.IVA ${n.piva} · PEC ${n.pec}`]) {
    testo(r, M, y, { size: 8.5, col: COLORI.grafite });
    y -= 11;
  }
  y -= 10;
  page.drawLine({ start: { x: M, y: y + 6 }, end: { x: W - M, y: y + 6 }, thickness: 0.6, color: COLORI.bordeaux, dashArray: [3, 2] });
  const demo = "DEMO – DOCUMENTO SENZA VALORE FISCALE";
  testo(demo, W / 2 - font.monoB.widthOfTextAtSize(demo, 8.5) / 2, y - 6, { size: 8.5, b: true, mono: true, col: COLORI.bordeaux });
  page.drawLine({ start: { x: M, y: y - 12 }, end: { x: W - M, y: y - 12 }, thickness: 0.6, color: COLORI.bordeaux, dashArray: [3, 2] });
  y -= 40;
  testo("CLIENTE", M, y, { size: 7.5, mono: true, col: COLORI.grafite });
  testo("RECAPITO ELETTRONICO", W / 2 + 10, y, { size: 7.5, mono: true, col: COLORI.grafite });
  y -= 14;
  testo(c.ragioneSociale, M, y, { size: 11, b: true });
  testo(c.codiceDestinatario !== "0000000" ? `Codice destinatario ${c.codiceDestinatario}` : `PEC ${c.pec ?? ""}`, W / 2 + 10, y, { size: 9, mono: true });
  y -= 13;
  testo(c.indirizzo, M, y);
  y -= 12;
  testo(`${c.cap} ${c.comune} (${c.provincia})`, M, y);
  y -= 12;
  testo(`P.IVA ${c.piva}`, M, y, { size: 8.5, mono: true });
  if (f.note) {
    let yn = y + 25;
    for (const l of aCapo(f.note, font.sans, 8.5, W / 2 - M - 10)) {
      testo(l, W / 2 + 10, yn, { size: 8.5, col: COLORI.grafite });
      yn -= 11;
    }
  }
  y -= 30;
  const col = { desc: M, q: 330, um: 338, prezzo: 425, sc: 455, iva: 490, imp: W - M };
  const intestazione = () => {
    testo("Descrizione", col.desc, y, { b: true, size: 9 });
    testo("Q.tà", col.q, y, { b: true, size: 9, destra: true });
    testo("U.m.", col.um, y, { b: true, size: 9 });
    testo("Prezzo", col.prezzo, y, { b: true, size: 9, destra: true });
    testo("Sc.", col.sc, y, { b: true, size: 9, destra: true });
    testo("IVA", col.iva, y, { b: true, size: 9, destra: true });
    testo("Importo", col.imp, y, { b: true, size: 9, destra: true });
    page.drawLine({ start: { x: M, y: y - 5 }, end: { x: W - M, y: y - 5 }, thickness: 1.1, color: COLORI.inchiostro });
    y -= 20;
  };
  intestazione();
  f.righe.forEach((r, i) => {
    const parti = aCapo(r.descrizione, font.sans, 9, 270);
    if (y - parti.length * 12 < 200) {
      page = doc.addPage([W, H]);
      filigrana();
      y = H - M - 10;
      intestazione();
    }
    parti.forEach((p, k) => testo(p, col.desc, y - k * 12, { size: 9 }));
    testo(quantitaFattura(r.quantita), col.q, y, { mono: true, size: 9, destra: true });
    testo(r.unitaMisura, col.um, y, { size: 9 });
    testo(cifre(r.prezzo), col.prezzo, y, { mono: true, size: 9, destra: true });
    testo(r.scontoPerc ? `${r.scontoPerc}%` : "", col.sc, y, { mono: true, size: 9, destra: true });
    testo(r.aliquota === 0 ? r.natura ?? "" : `${r.aliquota}%`, col.iva, y, { mono: true, size: 9, destra: true });
    testo(cifre(conto.righe[i].totale), col.imp, y, { mono: true, size: 9, destra: true });
    y -= parti.length * 12 + 6;
    page.drawLine({ start: { x: M, y: y + 3 }, end: { x: W - M, y: y + 3 }, thickness: 0.4, color: COLORI.riga });
    y -= 6;
  });

  // Riepilogo in basso
  let yb = 200;
  testo("RIEPILOGO IVA", M, yb, { size: 7.5, mono: true, col: COLORI.grafite });
  yb -= 14;
  for (const v of conto.riepilogo) {
    testo(etichettaIva(v.chiave), M, yb, { size: 9 });
    testo(cifre(v.imponibile), M + 190, yb, { size: 9, mono: true, destra: true });
    testo(cifre(v.imposta), M + 250, yb, { size: 9, mono: true, destra: true });
    yb -= 12;
    if (v.natura) {
      testo(NATURE[v.natura].lunga.slice(0, 70), M, yb, { size: 7, col: COLORI.grafite });
      yb -= 10;
    }
  }
  if (f.tipo === "TD01") {
    yb -= 8;
    testo("PAGAMENTO", M, yb, { size: 7.5, mono: true, col: COLORI.grafite });
    yb -= 13;
    testo(`${MODALITA[f.modalita]} · scadenza ${dataBreve(f.scadenza)}`, M, yb, { size: 9 });
    if (f.modalita === "MP05") testo(`IBAN ${n.iban.replace(/(.{4})/g, "$1 ")}`, M, yb - 12, { size: 8.5, mono: true });
  }
  let yt = 200;
  const riga = (a: string, b: string, big = false) => {
    testo(a, W - M - 170, yt, { size: big ? 12 : 9.5, b: big, col: big ? COLORI.inchiostro : COLORI.nero });
    testo(b, W - M, yt, { size: big ? 12 : 9.5, b: big, mono: true, col: big ? COLORI.inchiostro : COLORI.nero, destra: true });
    yt -= big ? 18 : 13;
  };
  riga("Imponibile", cifre(conto.imponibile));
  riga("IVA", cifre(conto.imposta));
  if (conto.bollo) riga("Bollo virtuale", cifre(conto.bollo));
  page.drawLine({ start: { x: W - M - 170, y: yt + 6 }, end: { x: W - M, y: yt + 6 }, thickness: 1.1, color: COLORI.inchiostro });
  yt -= 6;
  page.drawRectangle({ x: W - M - 80, y: yt - 3, width: 80, height: 10, color: COLORI.giallo });
  riga("Totale €", cifre(conto.totale), true);
  if (conto.bollo) testo("Imposta di bollo assolta in modo virtuale.", W - M - 170, yt, { size: 7.5, col: COLORI.grafite });
  testo("Copia di cortesia. L'originale elettronico non esiste: questa è una demo.", M, 44, { size: 7.5, col: COLORI.grafite });

  const bytes = await doc.save();
  if (salva) scarica(bytes, `${f.tipo === "TD04" ? "nota-credito" : "fattura"}-${numeroLeggibile(f).replace("/", "-")}-DEMO.pdf`);
  return bytes;
}
