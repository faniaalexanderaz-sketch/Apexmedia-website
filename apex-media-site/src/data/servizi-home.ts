import type { LOGHI } from "@content/pacchetto-2027";
import type { EsigenzaId } from "./videocall";

export type Servizio = {
  id: "campagne" | "siti" | "app" | "funnel" | "social" | "analisi";
  /** Il nome, già diviso in righe */
  righe: string[];
  testo: string;
  /** "a partire da": solo dove il prezzo c'è già sul sito */
  prezzo?: string;
  /** Loghi ufficiali accanto al disegno: mai ridisegnati né ricolorati */
  loghi?: (keyof typeof LOGHI)[];
  /** Cosa si trova già scelto nella prenotazione chi tocca il riquadro */
  esigenza: EsigenzaId;
};

export const SERVIZI: Servizio[] = [
  { id: "campagne", righe: ["Campagne", "pubblicitarie"], testo: "Annunci che ti fanno chiamare e prenotare.", prezzo: "300 €", loghi: ["google", "meta", "tiktok"], esigenza: "performance" },
  { id: "siti", righe: ["Siti web", "e-commerce"], testo: "Fatti per trasformare le visite in contatti.", prezzo: "300 €", esigenza: "sito" },
  { id: "app", righe: ["App e", "gestionali"], testo: "Clienti, prenotazioni e vendite in un solo posto.", esigenza: "app" },
  { id: "funnel", righe: ["Funnel di", "acquisizione"], testo: "Da chi non ti conosce a chi ti lascia i contatti.", esigenza: "performance" },
  { id: "social", righe: ["Social", "e video"], testo: "Idee, riprese, montaggio e pubblicazione.", loghi: ["instagram", "facebook", "tiktok"], esigenza: "social" },
  { id: "analisi", righe: ["Analisi", "gratuita"], testo: "Ti diciamo dove stai perdendo clienti.", esigenza: "consiglio" },
];
