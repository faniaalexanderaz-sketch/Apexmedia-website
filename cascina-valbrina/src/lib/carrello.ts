import { CASSA, SPEDIZIONE } from "@data/spedizioni";
import { vinoDa } from "@data/vini";

export type RigaBottiglia = { tipo: "bottiglia"; slug: string; qta: number };
export type RigaCassa = { tipo: "cassa"; id: string; bottiglie: string[] };
export type Riga = RigaBottiglia | RigaCassa;
export type Consegna = "spedizione" | "ritiro";

const prezzo = (slug: string) => vinoDa(slug)?.prezzo ?? 0;

/** Prezzo pieno delle bottiglie della cassa e sconto (solo se è completa). */
export function contoCassa(bottiglie: string[]) {
  const pieno = bottiglie.reduce((s, b) => s + prezzo(b), 0);
  const completa = bottiglie.length === CASSA.posti;
  const sconto = completa ? Math.round((pieno * CASSA.sconto) / 100) : 0;
  return { pieno, sconto, totale: pieno - sconto, completa, mancano: Math.max(0, CASSA.posti - bottiglie.length) };
}

export function bottiglieTotali(righe: Riga[]) {
  return righe.reduce((n, r) => n + (r.tipo === "bottiglia" ? r.qta : r.bottiglie.length), 0);
}

export function costoSpedizione(merce: number, consegna: Consegna) {
  if (consegna === "ritiro" || merce === 0) return 0;
  return merce >= SPEDIZIONE.gratisDa ? 0 : SPEDIZIONE.costo;
}

/** Tutti i conti del carrello. La soglia della spedizione gratis si calcola sulla merce già scontata. */
export function riepilogo(righe: Riga[], consegna: Consegna) {
  let pieno = 0;
  let sconto = 0;
  for (const r of righe) {
    if (r.tipo === "bottiglia") pieno += prezzo(r.slug) * r.qta;
    else {
      const c = contoCassa(r.bottiglie);
      pieno += c.pieno;
      sconto += c.sconto;
    }
  }
  const merce = pieno - sconto;
  const spedizione = costoSpedizione(merce, consegna);
  return {
    bottiglie: bottiglieTotali(righe),
    pieno,
    sconto,
    merce,
    spedizione,
    totale: merce + spedizione,
    mancaPerGratis: consegna === "spedizione" && merce > 0 ? Math.max(0, SPEDIZIONE.gratisDa - merce) : 0,
  };
}

/** Date di consegna proponibili: dal 3° giorno lavorativo, dal lunedì al venerdì. */
export function dateConsegna(oggi: string, aggiungi: (d: string, n: number) => string, settimana: (d: string) => number) {
  const out: string[] = [];
  let d = oggi;
  let lavorativi = 0;
  while (lavorativi < SPEDIZIONE.preavviso) {
    d = aggiungi(d, 1);
    const g = settimana(d);
    if (g !== 0 && g !== 6) lavorativi++;
  }
  while (out.length < SPEDIZIONE.date) {
    const g = settimana(d);
    if (g !== 0 && g !== 6) out.push(d);
    d = aggiungi(d, 1);
  }
  return out;
}
