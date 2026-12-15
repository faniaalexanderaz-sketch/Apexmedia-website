// Impaginazione dello scontrino (documento commerciale) in righe di testo: la usano lo scontrino a schermo,
// il PDF e il riepilogo per WhatsApp, così i tre dicono sempre la stessa cosa.

import { calcolaScontrino, etichettaIva, type ConteggioScontrino } from "@/lib/fiscal/calcoli";
import { cifre, kg } from "@/lib/fiscal/importi";
import type { Negozio, RigaBanco, Scontrino, Sconto } from "@/lib/tipi";

export type RigaStampa = { id: string; descrizione: string; dettaglio?: string; iva: string; importo: string; sconto?: string };

export function dettaglioRiga(r: RigaBanco): string | undefined {
  if (r.unita === "peso") return `${kg(r.quantita)} x ${cifre(r.prezzo)} €/kg`;
  if (r.quantita > 1) return `${r.quantita} x ${cifre(r.prezzo)}`;
  return undefined;
}

export const sigleIva = (r: RigaBanco) => (r.aliquota === 0 ? r.natura ?? "N2.2" : `${r.aliquota}%`);

export function testoSconto(s?: Sconto) {
  if (!s) return "";
  return s.tipo === "perc" ? `-${s.valore}%` : `-${cifre(s.valore)} €`;
}

export function righeStampa(righe: RigaBanco[], conto: ConteggioScontrino): RigaStampa[] {
  return righe.map((r, i) => ({
    id: r.id,
    descrizione: r.descrizione.toUpperCase(),
    dettaglio: dettaglioRiga(r),
    iva: sigleIva(r),
    importo: cifre(conto.righe[i]?.lordo ?? 0),
    sconto: conto.righe[i]?.scontoRiga ? `SCONTO ${testoSconto(r.sconto)}   -${cifre(conto.righe[i].scontoRiga)}` : undefined,
  }));
}

export const ETICHETTE_METODO = { contanti: "Pagamento contante", carta: "Pagamento elettronico", buono: "Buoni pasto" } as const;

export function numeroDocumento(s: Pick<Scontrino, "numero" | "quando">) {
  // Formato "AAAA-NNNN": nel registratore vero il primo numero è quello della chiusura giornaliera.
  const d = new Date(s.quando);
  const giorno = Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 86400000);
  return `${String(giorno).padStart(4, "0")}-${String(s.numero).padStart(4, "0")}`;
}

export function testoWhatsApp(s: Scontrino, negozio: Negozio): string {
  const conto = calcolaScontrino(s.righe, s.scontoTotale);
  const quando = new Date(s.quando);
  const righe = s.righe.map((r, i) => `• ${r.descrizione}${dettaglioRiga(r) ? ` (${dettaglioRiga(r)})` : ""}: ${cifre(conto.righe[i].netto)} €`);
  return [
    `${negozio.insegna}: riepilogo del tuo acquisto`,
    `Scontrino n. ${numeroDocumento(s)} del ${quando.toLocaleDateString("it-IT")} alle ${quando.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}`,
    "",
    ...righe,
    conto.scontoTotale ? `Sconto: -${cifre(conto.scontoTotale)} €` : "",
    `Totale: ${cifre(conto.totale)} €`,
    ...conto.riepilogo.map((v) => `${etichettaIva(v.chiave)}: imposta ${cifre(v.imposta)} €`),
    "",
    "Grazie e a presto!",
    `${negozio.indirizzo}, ${negozio.comune}`,
    "",
    "DEMO – documento senza valore fiscale",
  ]
    .filter((x, i, a) => x !== "" || a[i - 1] !== "")
    .join("\n");
}

export function linkWhatsApp(testo: string) {
  // Senza numero: WhatsApp chiede a chi mandarlo (nessun messaggio parte da solo verso persone reali).
  return `https://wa.me/?text=${encodeURIComponent(testo)}`;
}
