// Calcoli del carrello in centesimi interi.
import { BOTTEGA } from "@data/bottega";
import { FORMATI, SET_CAMPIONI, trovaProfumo, type Formato } from "@data/profumi";

export type Riga = { id: string; slug: string; formato: Formato | "set"; qta: number };

export const CODICE_SET = "NEBBIA24";

export function prezzoRiga(r: Pick<Riga, "formato">): number {
  if (r.formato === "set") return SET_CAMPIONI.prezzo;
  return FORMATI.find((f) => f.id === r.formato)?.prezzo ?? 0;
}

export function nomeRiga(r: Pick<Riga, "slug" | "formato">): string {
  if (r.formato === "set") return SET_CAMPIONI.nome;
  const p = trovaProfumo(r.slug);
  const f = FORMATI.find((x) => x.id === r.formato);
  return `${p?.nome ?? r.slug} · ${f?.nome ?? ""}`;
}

export function riepilogo(righe: Riga[], codice: string | null) {
  const subtotale = righe.reduce((s, r) => s + prezzoRiga(r) * r.qta, 0);
  // Lo sconto del set vale solo se nel carrello c'è almeno un flacone (50 o 100 ml).
  const flaconi = righe.some((r) => r.formato === "50" || r.formato === "100");
  const codiceValido = codice?.trim().toUpperCase() === CODICE_SET;
  const sconto = codiceValido && flaconi ? Math.min(SET_CAMPIONI.prezzo, subtotale) : 0;
  const dopoSconto = subtotale - sconto;
  const gratis = dopoSconto >= BOTTEGA.spedizioneGratisDa;
  const spedizione = righe.length === 0 || gratis ? 0 : BOTTEGA.costoSpedizione;
  const mancano = Math.max(0, BOTTEGA.spedizioneGratisDa - dopoSconto);
  return {
    subtotale,
    sconto,
    codiceValido,
    codiceInattesa: codiceValido && !flaconi,
    spedizione,
    totale: dopoSconto + spedizione,
    mancano,
    gratis,
    pezzi: righe.reduce((s, r) => s + r.qta, 0),
  };
}

export function euro(cent: number): string {
  const v = cent / 100;
  return (Number.isInteger(v) ? v.toString() : v.toFixed(2).replace(".", ",")) + " €";
}
