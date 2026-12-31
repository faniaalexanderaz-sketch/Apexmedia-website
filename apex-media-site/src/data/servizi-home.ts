import type { EsigenzaId } from "./videocall";

export type Servizio = {
  id: string;
  nome: string;
  testo: string;
  /** "a partire da": solo dove il prezzo c'è già sul sito */
  prezzo?: string;
  esigenza: EsigenzaId;
  /** Un esempio vero: slug di portfolio.ts e cosa abbiamo fatto. Senza esempio si passa alla prenotazione. */
  esempio?: { slug: string; cosa: string; telefono?: boolean };
};

export const SERVIZI: Servizio[] = [
  {
    id: "campagne",
    nome: "Campagne pubblicitarie",
    testo: "Annunci su Google, Meta e TikTok per farti chiamare, scrivere e prenotare.",
    prezzo: "300 €",
    esigenza: "pubblicita",
    esempio: { slug: "essenza", cosa: "Campagne Google e Meta che portano al listino e alla prenotazione online." },
  },
  {
    id: "siti",
    nome: "Siti web",
    testo: "Siti, e-commerce e landing page fatti per trasformare le visite in contatti.",
    prezzo: "300 €",
    esigenza: "sito",
    esempio: { slug: "fioreria", cosa: "Negozio online con spedizione in tutta Italia." },
  },
  {
    id: "app",
    nome: "App su misura",
    testo: "Clienti, prenotazioni e vendite gestiti da un solo posto.",
    esigenza: "gestionale",
    esempio: { slug: "bagnarino", cosa: "Prenotazione online delle scrivanie e card fedeltà sul telefono.", telefono: true },
  },
  {
    id: "funnel",
    nome: "Funnel di acquisizione",
    testo: "Il percorso che porta chi non ti conosce a lasciarti i suoi contatti.",
    esigenza: "clienti",
    esempio: { slug: "starclean", cosa: "Preventivo chiesto online con tre domande." },
  },
  {
    id: "social",
    nome: "Social e video",
    testo: "Idee, riprese, montaggio e pubblicazione. Tu approvi dal telefono.",
    esigenza: "social",
    esempio: { slug: "fioreria", cosa: "Oltre al negozio online curiamo i social della bottega.", telefono: true },
  },
  {
    id: "analisi",
    nome: "Analisi gratuita",
    testo: "Guardiamo con te sito, social e annunci e ti diciamo dove perdi clienti.",
    esigenza: "consiglio",
  },
];
