export type Motivo = {
  id: string;
  nome: string;
  nota: string;
  /** Durata in minuti. */
  durata: number;
  prezzo: string;
};

export const MOTIVI: Motivo[] = [
  { id: "prima", nome: "Prima visita", nota: "Visita, radiografie se servono, piano di cura scritto", durata: 45, prezzo: "60 €, scalati se inizi le cure" },
  { id: "igiene", nome: "Igiene", nota: "Pulizia professionale con l'igienista", durata: 50, prezzo: "da 80 €" },
  { id: "urgenza", nome: "Urgenza o dolore", nota: "Ti vediamo oggi stesso, se possibile", durata: 30, prezzo: "da 50 €" },
  { id: "controllo", nome: "Controllo", nota: "Per chi è già paziente dello studio", durata: 30, prezzo: "gratuito entro 12 mesi da una cura" },
  { id: "ortodonzia", nome: "Ortodonzia", nota: "Prima valutazione per allineatori o apparecchio", durata: 45, prezzo: "60 €, scalati se inizi" },
  { id: "bambino", nome: "Bambino", nota: "Visita per bambini dai 3 anni", durata: 30, prezzo: "gratuita fino a 6 anni" },
];

export const motivo = (id: string) => MOTIVI.find((m) => m.id === id) ?? MOTIVI[0];
