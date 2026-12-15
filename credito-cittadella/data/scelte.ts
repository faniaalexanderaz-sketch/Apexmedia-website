export type IdScelta = "consulente" | "sportello" | "mutuo" | "servizi";

/** Le quattro risposte a "Cosa devi fare oggi?": il cuore della navigazione. */
export const SCELTE: { id: IdScelta; href: string; titolo: string; azione: string; dopo: string; testata: string }[] = [
  {
    id: "consulente",
    href: "/prenota",
    titolo: "Parlare con un consulente",
    azione: "Prenota",
    dopo: "Scegli motivo, giorno e ora. Alla fine ti diciamo quali documenti portare.",
    testata: "Prenota un appuntamento",
  },
  {
    id: "sportello",
    href: "/ticket",
    titolo: "Andare allo sportello",
    azione: "Prendi il numero",
    dopo: "Prendi il numero dal telefono: ti avvisiamo quando mancano due persone.",
    testata: "Prendi il numero per lo sportello",
  },
  {
    id: "mutuo",
    href: "/mutuo",
    titolo: "Capire quanto pago di mutuo",
    azione: "Calcola",
    dopo: "Inserisci importo e anni: vedi subito la rata e quanto paghi di interessi.",
    testata: "Quanto pago di mutuo?",
  },
  {
    id: "servizi",
    href: "/servizi",
    titolo: "Cassette di sicurezza, bancomat, documenti",
    azione: "Vedi i servizi",
    dopo: "Se il bancomat funziona, le misure delle cassette, come consegnare un documento.",
    testata: "Servizi della filiale",
  },
];
