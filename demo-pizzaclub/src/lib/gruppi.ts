import { oggi, piuGiorni } from "./tempo";

export const GRUPPI = [
  { id: "tutti", nome: "Tutti", spiega: "" },
  { id: "nuovi", nome: "Nuovi", spiega: "Iscritti da massimo 30 giorni, al massimo una visita" },
  { id: "abituali", nome: "Abituali", spiega: "Almeno 4 visite negli ultimi 6 mesi" },
  { id: "mancano", nome: "Mancano da un po'", spiega: "Ultima visita oltre 60 giorni fa" },
  { id: "compleanno", nome: "Compleanno in arrivo", spiega: "Compiono gli anni entro 14 giorni" },
  { id: "premio", nome: "Vicini al premio", spiega: "Hanno 6 o 7 petali colorati" },
] as const;
export type Gruppo = (typeof GRUPPI)[number]["id"];
export const eGruppo = (x: unknown): x is Gruppo => GRUPPI.some((g) => g.id === x);

export const PROVENIENZE: Record<string, string> = {
  tavolo: "QR sul tavolo", cassa: "QR alla cassa", asporto: "QR sul cartone", prenotazione: "Prenotazione online", instagram: "Instagram", attesa: "Lista d'attesa", presenta: "QR in videochiamata",
};

/** Giorni del compleanno da oggi a +14, come mese*100+giorno. Chi è nato il 29/2 festeggia il 28 negli anni normali. */
export function giorniCompleanno(og = oggi()): number[] {
  const v: number[] = [];
  for (let i = 0; i <= 14; i++) {
    const g = piuGiorni(og, i);
    v.push(Number(g.slice(5, 7)) * 100 + Number(g.slice(8)));
    if (g.endsWith("-02-28") && !piuGiorni(g, 1).endsWith("-02-29")) v.push(229);
  }
  return v;
}

/** La regola del premio: 8 petali, quelli in più valgono per il giro dopo. */
export const PETALI = 8;
export const petaliDi = (visite: number, premi: number) => Math.max(0, Math.min(PETALI, visite - PETALI * premi));
