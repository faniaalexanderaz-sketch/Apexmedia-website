import { gte } from "drizzle-orm";
import { db, schema } from "@/db";
import { PASSI_PRENOTAZIONE, eUnPasso } from "@/lib/passi-prenotazione";
import { tabelle } from "./dati";

/* =============================================================
   Numeri del sito Apex per la scheda "Numeri" dello Studio:
   visite, pagine viste, contatti e da dove arrivano, ultimi 30
   giorni contro i 30 prima. I soldi si calcolano nel browser
   dalle ricevute che lo Studio ha già.
   ============================================================= */

export type GiornoSito = { data: string; visite: number; contatti: number };
export type NumeriSito = {
  dal: string | null;
  giorni: GiornoSito[];
  visite: number; visitePrima: number;
  pagine: number;
  contatti: number; contattiPrima: number;
  perTipo: { tipo: string; n: number }[];
  sorgenti: { sorgente: string; visite: number; contatti: number }[];
  pagineTop: { pagina: string; viste: number }[];
  telefono: number;
  settimana: { visite: number; prima: number };
  /** Quante persone arrivano a ogni passo della prenotazione in home, ultimi 30 giorni */
  passi: { passo: string; n: number }[];
};

const giornoRoma = (d: Date) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" }).format(d);

export async function numeriSito(): Promise<NumeriSito> {
  await tabelle();
  const ora = Date.now();
  const da = new Date(ora - 60 * 86400_000);
  const righe = await (await db()).select().from(schema.sitoEventi).where(gte(schema.sitoEventi.creatoIl, da)).limit(200_000);
  const oggi = giornoRoma(new Date(ora));
  const giorni = Array.from({ length: 30 }, (_, i) => giornoRoma(new Date(ora - (29 - i) * 86400_000)));
  const primo = giorni[0];
  const mappa = new Map(giorni.map((g) => [g, { data: g, visite: 0, contatti: 0 }]));
  const out: NumeriSito = { dal: null, giorni: [], visite: 0, visitePrima: 0, pagine: 0, contatti: 0, contattiPrima: 0, perTipo: [], sorgenti: [], pagineTop: [], telefono: 0, settimana: { visite: 0, prima: 0 }, passi: [] };
  const tipi = new Map<string, number>(), sorg = new Map<string, { visite: number; contatti: number }>(), pag = new Map<string, number>();
  const passi = new Map<string, number>();
  let mobile = 0;
  const sette = giornoRoma(new Date(ora - 6 * 86400_000)), quattordici = giornoRoma(new Date(ora - 13 * 86400_000));
  for (const r of righe) {
    const g = giornoRoma(r.creatoIl);
    if (!out.dal || g < out.dal) out.dal = g;
    const recente = g >= primo && g <= oggi;
    if (eUnPasso(r.evento)) {
      if (recente) passi.set(r.evento, (passi.get(r.evento) ?? 0) + 1);
      continue;
    }
    const contatto = r.evento !== "pagina";
    if (r.evento === "pagina" && r.nuova) {
      if (recente) {
        out.visite++; mappa.get(g)!.visite++;
        const s = sorg.get(r.sorgente) ?? { visite: 0, contatti: 0 }; s.visite++; sorg.set(r.sorgente, s);
        if (r.dispositivo === "mobile") mobile++;
      } else out.visitePrima++;
      if (g >= sette) out.settimana.visite++; else if (g >= quattordici) out.settimana.prima++;
    }
    if (r.evento === "pagina" && recente) { out.pagine++; pag.set(r.pagina, (pag.get(r.pagina) ?? 0) + 1); }
    if (contatto) {
      if (recente) {
        out.contatti++; mappa.get(g)!.contatti++;
        tipi.set(r.evento, (tipi.get(r.evento) ?? 0) + 1);
        const s = sorg.get(r.sorgente) ?? { visite: 0, contatti: 0 }; s.contatti++; sorg.set(r.sorgente, s);
      } else out.contattiPrima++;
    }
  }
  out.giorni = giorni.map((g) => mappa.get(g)!);
  out.perTipo = [...tipi].map(([tipo, n]) => ({ tipo, n })).sort((a, b) => b.n - a.n);
  out.sorgenti = [...sorg].map(([sorgente, v]) => ({ sorgente, ...v })).sort((a, b) => b.visite - a.visite);
  out.pagineTop = [...pag].map(([pagina, viste]) => ({ pagina, viste })).sort((a, b) => b.viste - a.viste).slice(0, 5);
  out.passi = passi.size ? PASSI_PRENOTAZIONE.map((passo) => ({ passo, n: passi.get(passo) ?? 0 })) : [];
  out.telefono = out.visite ? Math.round((mobile / out.visite) * 100) : 0;
  return out;
}
