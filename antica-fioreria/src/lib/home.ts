/* Scelte editoriali della pagina iniziale. Ogni composizione compare in un solo blocco. */
import { PRODOTTI, prodottiDi, type Prodotto } from "./catalogo";
import type { Stagione } from "./stagioni";

const SCAFFALE: Record<string, string[]> = {
  natale: ["agrumi-oro", "fiamma-tropicale", "cristallo-autunno", "bosco-di-rose", "zaffiro-lavanda", "sonno-angelo", "scrigno-rose-sapone", "pinguino-panda"],
  base: ["malva-lavanda", "anfora-girasoli", "girasoli-cannella", "dame-fiorite", "brocca-maggio", "nodo-girasoli", "agrumi-oro", "cuore-rose"],
};
/** La composizione usata per il dettaglio ravvicinato di «Sembrano veri?» */
export const DETTAGLIO = "nuvola-di-petali";
export const TETTO_PENSIERO = 50;

export function scaffale(stagione: Stagione): Prodotto[] {
  const scelti = SCAFFALE[stagione.id] ?? SCAFFALE.base;
  return scelti.filter((id) => id !== stagione.vetrina.prodotto).map((id) => PRODOTTI.find((p) => p.id === id)!).filter(Boolean);
}

export function pensieri(): Prodotto[] {
  return PRODOTTI.filter((p) => p.prezzoDa <= TETTO_PENSIERO).sort((a, b) => a.prezzoDa - b.prezzoDa);
}

export interface Bisogno { frase: string; href: string; quante: string }
export function bisogni(stagione: Stagione): Bisogno[] {
  const n = (c: string) => `${prodottiDi(c).length} composizioni`;
  return [
    stagione.categoria === "natale"
      ? { frase: "Un regalo di Natale", href: "/collezioni/natale", quante: n("natale") }
      : { frase: "L’ultima uscita dalla bottega", href: "/collezioni/novita", quante: n("novita") },
    { frase: "Un regalo per un anniversario", href: "/collezioni/anniversario", quante: n("anniversario") },
    { frase: "Qualcosa per la casa", href: "/collezioni/decorazioni", quante: n("decorazioni") },
    { frase: `Un pensiero fino a ${TETTO_PENSIERO}\u00a0€`, href: "/collezioni/fino-a-50", quante: `${pensieri().length} composizioni` },
    { frase: "Una composizione su misura", href: "/su-misura", quante: "La prepariamo sui tuoi colori" },
  ];
}

export const DOMANDE: { domanda: string; risposta: string }[] = [
  { domanda: "Quanto ci mette ad arrivare?", risposta: "Spediamo in tutta Italia con corriere assicurato: 48/72 ore lavorative dall’ordine. Per le isole e le zone remote può servire un giorno in più." },
  { domanda: "Quanto costa la spedizione?", risposta: "12,00\u00a0€ per le taglie S e M, 15,00\u00a0€ per le taglie L e XL. Sopra 99\u00a0€ di spesa la spedizione è gratuita. Le composizioni con base in ceramica o vetro viaggiano con imballo rinforzato." },
  { domanda: "Posso ritirare in bottega?", risposta: "Sì, il ritiro è gratuito: Via Emilio Faà di Bruno 6, Alessandria, da martedì a domenica dalle 8:30 alle 19:30. Scegli «Ritiro in bottega» al momento del pagamento." },
  { domanda: "Come si tengono?", risposta: "Non chiedono acqua né luce. Basta una spolverata ogni tanto." },
  { domanda: "Posso aggiungere un biglietto?", risposta: "Sì. Lo scrivi nel carrello, fino a 200 caratteri, e noi lo ricopiamo a penna. Biglietto e confezione regalo sono in omaggio." },
  { domanda: "Come posso pagare?", risposta: "Con carta di credito o di debito, Apple Pay o Google Pay, su una pagina di pagamento protetta. Non conserviamo i dati della tua carta. Se preferisci puoi pagare al corriere, in contrassegno." },
  { domanda: "Posso restituirla?", risposta: "Sì: hai 14 giorni dalla consegna per restituirla, e il reso è gratuito. Se arriva danneggiata dal trasporto scrivici entro 24 ore con una foto: la sostituiamo o ti rimborsiamo." },
];
