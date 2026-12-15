"use client";

import { COLORI, aCapo, nuovoPdf, scarica } from "./base";
import { calcolaScontrino, etichettaIva } from "@/lib/fiscal/calcoli";
import { cifre } from "@/lib/fiscal/importi";
import { ETICHETTE_METODO, numeroDocumento, righeStampa, testoSconto } from "@/lib/documenti/scontrino";
import type { Negozio, Scontrino } from "@/lib/tipi";

/** PDF dello scontrino su un rotolo da 80 mm, con la scritta DEMO in testa e in coda. */
export async function pdfScontrino(s: Scontrino, n: Negozio, salva = true) {
  const { doc, font } = await nuovoPdf(`Scontrino ${numeroDocumento(s)}`);
  const conto = calcolaScontrino(s.righe, s.scontoTotale);
  const W = 226.77; // 80 mm
  const M = 14;
  const size = 8.2;
  const lh = 11;
  // Prima si raccolgono le righe, poi si calcola l'altezza della pagina.
  type L = { t: string; dx?: string; b?: boolean; c?: boolean; col?: typeof COLORI.nero; sep?: boolean; size?: number };
  const L: L[] = [];
  const centro = (t: string, b = false, col = COLORI.nero) => L.push({ t, c: true, b, col });
  centro("BOTTEGA GALIMBERTI", true);
  centro("di Galimberti Carla & C. s.n.c.");
  centro(`${n.indirizzo} - ${n.cap} ${n.comune} (${n.provincia})`);
  centro(`P.IVA ${n.piva}`);
  L.push({ t: "" });
  centro("DOCUMENTO COMMERCIALE", true);
  centro("di vendita o prestazione");
  L.push({ t: "" });
  centro("DEMO – documento senza valore fiscale", true, COLORI.bordeaux);
  L.push({ t: "", sep: true });
  L.push({ t: "DESCRIZIONE", dx: "IVA   Prezzo(€)", b: true });
  for (const r of righeStampa(s.righe, conto)) {
    const parti = aCapo(r.descrizione, font.mono, size, W - 2 * M - 70);
    parti.forEach((p, i) => L.push({ t: p, dx: i === 0 ? `${r.iva.padStart(5)} ${r.importo.padStart(9)}` : undefined }));
    if (r.dettaglio) L.push({ t: `  ${r.dettaglio}`, col: COLORI.grafite });
    if (r.sconto) L.push({ t: `  ${r.sconto}`, col: COLORI.grafite });
  }
  L.push({ t: "", sep: true });
  if (conto.scontoTotale) {
    L.push({ t: "SUBTOTALE", dx: cifre(conto.subtotale) });
    L.push({ t: `SCONTO ${testoSconto(s.scontoTotale)}`, dx: `-${cifre(conto.scontoTotale)}` });
  }
  if (s.nota) L.push({ t: `NOTA: ${s.nota}`, col: COLORI.grafite });
  L.push({ t: "TOTALE COMPLESSIVO", dx: cifre(conto.totale), b: true, size: 10 });
  L.push({ t: "di cui IVA", dx: cifre(conto.riepilogo.reduce((a, v) => a + v.imposta, 0)) });
  L.push({ t: "", sep: true });
  for (const p of s.pagamenti) L.push({ t: ETICHETTE_METODO[p.metodo], dx: cifre(p.metodo === "contanti" && s.contantiRicevuti ? s.contantiRicevuti : p.importo) });
  if (s.resto) L.push({ t: "Resto", dx: cifre(s.resto) });
  L.push({ t: "Importo pagato", dx: cifre(s.totale) });
  L.push({ t: "", sep: true });
  L.push({ t: "ALIQUOTA", dx: "IMPONIB.   IMPOSTA", b: true });
  for (const v of conto.riepilogo) L.push({ t: etichettaIva(v.chiave).replace("IVA ", ""), dx: `${cifre(v.imponibile).padStart(8)} ${cifre(v.imposta).padStart(9)}` });
  L.push({ t: "", sep: true });
  const q = new Date(s.quando);
  L.push({ t: `${q.toLocaleDateString("it-IT")} ${q.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}`, dx: `DOC. N. ${numeroDocumento(s)}` });
  if (s.annullo) L.push({ t: `ANNULLATO – ${s.annullo.motivo}`, b: true, col: COLORI.rosso });
  L.push({ t: "" });
  centro("Grazie e a presto!");
  L.push({ t: "" });
  centro("DEMO – documento senza valore fiscale", true, COLORI.bordeaux);
  centro("Non è un documento commerciale valido.", false, COLORI.bordeaux);

  const H = L.length * lh + 2 * M + 10;
  const page = doc.addPage([W, H]);
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: COLORI.carta });
  let y = H - M - 8;
  for (const l of L) {
    const f = l.b ? font.monoB : font.mono;
    const sz = l.size ?? size;
    if (l.sep) {
      page.drawLine({ start: { x: M, y: y + 4 }, end: { x: W - M, y: y + 4 }, thickness: 0.5, color: COLORI.grafite, dashArray: [2, 2] });
    } else if (l.c) {
      const w = f.widthOfTextAtSize(l.t, sz);
      page.drawText(l.t, { x: (W - w) / 2, y, size: sz, font: f, color: l.col ?? COLORI.nero });
    } else {
      page.drawText(l.t, { x: M, y, size: sz, font: f, color: l.col ?? COLORI.nero });
      if (l.dx) page.drawText(l.dx, { x: W - M - f.widthOfTextAtSize(l.dx, sz), y, size: sz, font: f, color: l.col ?? COLORI.nero });
    }
    y -= lh;
  }
  const bytes = await doc.save();
  if (salva) scarica(bytes, `scontrino-${numeroDocumento(s)}-DEMO.pdf`);
  return bytes;
}
