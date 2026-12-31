export type Shot = { src: string; width: number; height: number };

export type CategoryId = "clienti" | "cibo" | "persona" | "salute" | "servizi";

/** Categorie del portfolio, nell’ordine in cui compaiono nella pagina */
export const categories: { id: CategoryId; label: string; intro: string }[] = [
  {
    id: "clienti",
    label: "Clienti",
    intro: "Siti online per attività vere, che li usano ogni giorno.",
  },
  {
    id: "cibo",
    label: "Ristoranti, bar e cibo",
    intro:
      "Pizzerie, bar, gelaterie, gastronomie e cantine: ordini, prenotazioni e shop.",
  },
  {
    id: "persona",
    label: "Bellezza, sport e tempo libero",
    intro:
      "Barberie, parrucchieri, profumerie, palestre, tatuaggi, hotel, dischi ed esperienze: agenda, prenotazioni e shop.",
  },
  {
    id: "salute",
    label: "Salute",
    intro:
      "Farmacie, dentisti e ottici: servizi chiari e prenotazioni senza telefonate.",
  },
  {
    id: "servizi",
    label: "Servizi e professioni",
    intro:
      "Officine, autoscuole, botteghe artigiane, agenzie e banche: preventivi, riparazioni, iscrizioni e gestionali.",
  },
];

export type PortfolioItem = {
  slug: string;
  category: CategoryId;
  name: string;
  sector: string;
  work: string;
  url: string;
  domain: string;
  /** Riga sotto la cornice nell’hero */
  caption: string;
  shots: { desktop: Shot; mobile: Shot; full: Shot };
};

const shot = (slug: string): PortfolioItem["shots"] => ({
  desktop: { src: `/work/${slug}-desktop.webp`, width: 1600, height: 1000 },
  mobile: { src: `/work/${slug}-mobile.webp`, width: 640, height: 1385 },
  full: { src: `/work/${slug}-full.webp`, width: 1200, height: 0 },
});

export const portfolio: PortfolioItem[] = [
  {
    slug: "bagnarino",
    category: "clienti",
    name: "Bagnarino Coworking",
    sector: "Coworking nel centro di Alessandria",
    work: "Sito con prenotazione online delle scrivanie e card fedeltà digitale",
    url: "https://bagnarinocoworking.it",
    domain: "bagnarinocoworking.it",
    caption: "bagnarinocoworking.it — sito e prenotazioni online",
    shots: {
      ...shot("bagnarino"),
      full: { src: "/work/bagnarino-full.webp", width: 1200, height: 10338 },
    },
  },
  {
    slug: "essenza",
    category: "clienti",
    name: "Essenza d’Oriente",
    sector: "Centro olistico e massaggi",
    work: "Sito con listino e prenotazione online, campagne Google e Meta",
    url: "https://essenzadoriente.it",
    domain: "essenzadoriente.it",
    caption: "essenzadoriente.it — sito, prenotazioni e campagne",
    shots: {
      ...shot("essenza"),
      full: { src: "/work/essenza-full.webp", width: 1200, height: 6690 },
    },
  },
  {
    slug: "fioreria",
    category: "clienti",
    name: "Antica Fioreria del Centro",
    sector: "Composizioni floreali artificiali, bottega dal 1953",
    work: "E-commerce con spedizione in tutta Italia e gestione dei social",
    url: "https://anticafioreriadelcentro.it",
    domain: "anticafioreriadelcentro.it",
    caption: "anticafioreriadelcentro.it — e-commerce e social",
    shots: {
      ...shot("fioreria"),
      full: { src: "/work/fioreria-full.webp", width: 1200, height: 5813 },
    },
  },
  {
    slug: "attounico",
    category: "clienti",
    name: "Atto Unico",
    sector: "Compagnia teatrale",
    work: "Sito per il corso di recitazione con iscrizioni online",
    url: "https://attounicojovifed.it",
    domain: "attounicojovifed.it",
    caption: "attounicojovifed.it — sito e iscrizioni al corso",
    shots: {
      ...shot("attounico"),
      full: { src: "/work/attounico-full.webp", width: 1200, height: 5579 },
    },
  },
  {
    slug: "ybd",
    category: "clienti",
    name: "YBD Studio",
    sector: "Studio di produzione video in abbonamento",
    work: "Sito con telefoni e laptop animati in 3D, calcolo del risparmio e richiesta del primo video online",
    url: "https://ybd-studio.vercel.app",
    domain: "ybd-studio.vercel.app",
    caption: "YBD Studio — sito e richieste del primo video",
    shots: {
      ...shot("ybd"),
      full: { src: "/work/ybd-full.webp", width: 1200, height: 13083 },
    },
  },
  {
    slug: "starclean",
    category: "clienti",
    name: "Star Clean",
    sector: "Impresa di pulizie civili e industriali",
    work: "Sito orientato ai preventivi, con richiesta in tre domande e confronto prima e dopo",
    url: "https://star-clean-gamma.vercel.app",
    domain: "star-clean-gamma.vercel.app",
    caption: "Star Clean — sito e richieste di preventivo",
    shots: {
      ...shot("starclean"),
      full: { src: "/work/starclean-full.webp", width: 1200, height: 6686 },
    },
  },
  {
    slug: "farmacia",
    category: "salute",
    name: "Farmacia Bovone",
    sector: "Progetto dimostrativo: e-commerce di una farmacia di quartiere",
    work: "Negozio online con ricerca in apertura, reparti a scaffale, carrello, ritiro in farmacia in 2 ore o consegna a casa, cassa in tre passi e prenotazione dei servizi",
    url: "https://farmacia-bovone.vercel.app",
    domain: "farmacia-bovone.vercel.app",
    caption: "Farmacia Bovone — e-commerce dimostrativo",
    shots: {
      ...shot("farmacia"),
      full: { src: "/work/farmacia-full.webp", width: 1200, height: 9286 },
    },
  },
  {
    slug: "forno",
    category: "cibo",
    name: "Forno Zingarelli",
    sector: "Progetto dimostrativo: pizzeria napoletana ad Alessandria",
    work: "Sito con menu interattivo, prenotazione del tavolo in quattro passi e ordini da asporto",
    url: "https://forno-zingarelli.vercel.app",
    domain: "forno-zingarelli.vercel.app",
    caption:
      "Forno Zingarelli — pizzeria dimostrativa con prenotazioni e asporto",
    shots: {
      ...shot("forno"),
      full: { src: "/work/forno-full.webp", width: 1200, height: 6792 },
    },
  },
  {
    slug: "vetro",
    category: "cibo",
    name: "Vetro Bar & Club",
    sector:
      "Progetto dimostrativo: bar caffetteria che il weekend diventa club",
    work: "Interruttore Giorno/Notte che cambia tutto il sito, lista per le serate con biglietto e QR, prenotazione tavoli e privé",
    url: "https://vetro-bar-plum.vercel.app",
    domain: "vetro-bar-plum.vercel.app",
    caption: "Vetro Bar & Club — sito dimostrativo giorno e notte",
    shots: {
      ...shot("vetro"),
      full: { src: "/work/vetro-full.webp", width: 1200, height: 5987 },
    },
  },
  {
    slug: "barberia",
    category: "persona",
    name: "Barberia Trentasei",
    sector: "Progetto dimostrativo: barberia su appuntamento ad Alessandria",
    work: "Sito in stile manifesto da boxe: prezzi e primo posto libero nella prima schermata, listino che si tocca per prenotare e scelta del barbiere",
    url: "https://barberia-trentasei.vercel.app",
    domain: "barberia-trentasei.vercel.app",
    caption: "Barberia Trentasei — progetto dimostrativo con prenotazioni",
    shots: {
      ...shot("barberia"),
      full: { src: "/work/barberia-full.webp", width: 1200, height: 5947 },
    },
  },
  {
    slug: "officina",
    category: "servizi",
    name: "Officina Morandini",
    sector:
      "Progetto dimostrativo: officina meccanica e gommista ad Alessandria",
    work: "Sito con preventivo in 1 minuto dalla targa e PDF scaricabile, prenotazione online e stato della riparazione con lavori da approvare voce per voce",
    url: "https://officina-morandini.vercel.app",
    domain: "officina-morandini.vercel.app",
    caption: "Officina Morandini — progetto dimostrativo con preventivi online",
    shots: {
      ...shot("officina"),
      full: { src: "/work/officina-full.webp", width: 1200, height: 8725 },
    },
  },
  {
    slug: "kinetica",
    category: "persona",
    name: "Kinetica",
    sector:
      "Progetto dimostrativo: palestra di functional training in piccoli gruppi ad Alessandria",
    work: "Sistema collegato: sito che genera contatti, app clienti per prenotare e fare check-in, gestionale con CRM, calendario e incassi",
    url: "https://kinetica-demo.vercel.app",
    domain: "kinetica-demo.vercel.app",
    caption: "Kinetica — progetto dimostrativo con app clienti e gestionale",
    shots: {
      ...shot("kinetica"),
      full: { src: "/work/kinetica-full.webp", width: 1200, height: 6472 },
    },
  },
  {
    slug: "tondo",
    category: "cibo",
    name: "Tondo",
    sector:
      "Progetto dimostrativo: pizzeria contemporanea d'asporto e consegna ad Alessandria",
    work: "Ordini online senza app di delivery: configuratore della pizza con prezzo dal vivo, cassa con fasce orarie del forno, tracking dell'ordine e tessera fedeltà",
    url: "https://tondo-pizza.vercel.app",
    domain: "tondo-pizza.vercel.app",
    caption:
      "Tondo — progetto dimostrativo con ordini online e tessera fedeltà",
    shots: {
      ...shot("tondo"),
      full: { src: "/work/tondo-full.webp", width: 1200, height: 5864 },
    },
  },
  {
    slug: "studio-nove",
    category: "persona",
    name: "Studio N°9",
    sector:
      "Progetto dimostrativo: salone di parrucchieri specializzato in colore ad Alessandria",
    work: "Sito a rivista con ritratti ritagliati, prenotazione in 5 passi che calcola i tempi di posa, prova del colore e preventivo con foto",
    url: "https://studio-nove.vercel.app",
    domain: "studio-nove.vercel.app",
    caption: "Studio N°9 — progetto dimostrativo con prenotazione online",
    shots: {
      ...shot("studio-nove"),
      full: { src: "/work/studio-nove-full.webp", width: 1200, height: 7996 },
    },
  },
  {
    slug: "tanaro-case",
    category: "servizi",
    name: "Immobiliare Bellingeri",
    sector:
      "Progetto dimostrativo: CRM per un'agenzia immobiliare con quattro agenti",
    work: "Gestionale su misura: contatti, immobili, match automatico tra acquirenti e case, trattative a colonne, agenda e provvigioni",
    url: "https://immobiliare-bellingeri.vercel.app",
    domain: "immobiliare-bellingeri.vercel.app",
    caption: "Immobiliare Bellingeri — progetto dimostrativo di CRM immobiliare",
    shots: {
      ...shot("tanaro-case"),
      full: { src: "/work/tanaro-case-full.webp", width: 1200, height: 900 },
    },
  },
  {
    slug: "banco",
    category: "cibo",
    name: "Banco · Bottega Galimberti",
    sector: "Progetto dimostrativo: cassa e fatture per una gastronomia",
    work: "Gestionale su misura: cassa per tablet con articoli a peso, fatture elettroniche, clienti, conti e chiusura della giornata",
    url: "https://banco-galimberti.vercel.app",
    domain: "banco-galimberti.vercel.app",
    caption: "Banco — progetto dimostrativo di cassa e fatturazione",
    shots: {
      ...shot("banco"),
      full: { src: "/work/banco-full.webp", width: 1200, height: 750 },
    },
  },
  {
    slug: "netto",
    category: "persona",
    name: "Netto Barberia",
    sector: "Progetto dimostrativo: barberia su appuntamento, stile minimale",
    work: "Sito essenziale con un solo oggetto per schermata, listino subito leggibile e prenotazione in quattro passi che mostra solo gli orari liberi",
    url: "https://netto-barberia.vercel.app",
    domain: "netto-barberia.vercel.app",
    caption: "Netto Barberia — progetto dimostrativo con prenotazioni",
    shots: {
      ...shot("netto"),
      full: { src: "/work/netto-full.webp", width: 1200, height: 4496 },
    },
  },
  {
    slug: "credito",
    category: "servizi",
    name: "Credito Cittadella",
    sector:
      "Progetto dimostrativo: filiale di una banca nel centro di Alessandria",
    work: "Sito chiaro anche per chi ha 75 anni: prenotazione dal consulente con checklist dei documenti, numero per lo sportello dal telefono, calcolo della rata del mutuo e area clienti dimostrativa",
    url: "https://credito-cittadella.vercel.app",
    domain: "credito-cittadella.vercel.app",
    caption:
      "Credito Cittadella — progetto dimostrativo con prenotazioni e area clienti",
    shots: {
      ...shot("credito"),
      full: { src: "/work/credito-full.webp", width: 1200, height: 3547 },
    },
  },
  {
    slug: "cascina",
    category: "cibo",
    name: "Cascina Valbrina",
    sector:
      "Progetto dimostrativo: cantina nel Monferrato, 14 ettari in 8 vigne",
    work: "E-commerce dei vini con cassa da 6 scontata, prenotazione delle degustazioni con posti veri per turno e mappa incisa delle vigne che si apre parcella per parcella",
    url: "https://cascina-valbrina.vercel.app",
    domain: "cascina-valbrina.vercel.app",
    caption: "Cascina Valbrina — progetto dimostrativo con shop e prenotazioni",
    shots: {
      ...shot("cascina"),
      full: { src: "/work/cascina-full.webp", width: 1200, height: 7610 },
    },
  },
  {
    slug: "moro",
    category: "salute",
    name: "Studio Dentistico Maffei",
    sector:
      "Progetto dimostrativo: studio dentistico con 4 dentisti e 2 igieniste ad Alessandria",
    work: "Sito che toglie i dubbi prima della visita: i primi tre posti liberi da toccare già in apertura, prezzi indicativi con il calcolo delle rate, prenotazione in 5 passi e numero per le urgenze",
    url: "https://studio-dentistico-maffei.vercel.app",
    domain: "studio-dentistico-maffei.vercel.app",
    caption:
      "Studio Dentistico Maffei, progetto dimostrativo con prenotazioni e preventivo a rate",
    shots: {
      ...shot("moro"),
      full: { src: "/work/moro-full.webp", width: 1200, height: 8328 },
    },
  },
  {
    slug: "ago",
    category: "persona",
    name: "Ago & Carta",
    sector: "Progetto dimostrativo: studio di tatuaggi ad Alessandria",
    work: "Il sito è la parete verde dello studio: flash con prezzo, lavori e artisti da trascinare e aprire in primo piano, prova del tatuaggio sulla pelle e prenotazione in 6 passi",
    url: "https://ago-e-carta.vercel.app",
    domain: "ago-e-carta.vercel.app",
    caption:
      "Ago & Carta — progetto dimostrativo con muro interattivo e prenotazioni",
    shots: {
      ...shot("ago"),
      full: { src: "/work/ago-full.webp", width: 1200, height: 3750 },
    },
  },
  {
    slug: "colata",
    category: "cibo",
    name: "Colata",
    sector: "Progetto dimostrativo: gelateria artigianale ad Alessandria",
    work: "Vetrina del bancone con 18 gusti da scorrere, coppetta da comporre e ordine delle vaschette da asporto in 4 passi con promemoria in calendario",
    url: "https://colata-gelato.vercel.app",
    domain: "colata-gelato.vercel.app",
    caption:
      "Colata — progetto dimostrativo con vetrina dei gusti e ordini da asporto",
    shots: {
      ...shot("colata"),
      full: { src: "/work/colata-full.webp", width: 1200, height: 5952 },
    },
  },
  {
    slug: "alba",
    category: "cibo",
    name: "Forno Alba",
    sector: "Progetto dimostrativo: panificio a legna ad Alessandria",
    work: "Preordine del pane con cestino che si riempie, codice di ritiro e promemoria; la pagina segue la giornata del forno e il colore è il cielo di quell'ora",
    url: "https://forno-alba-panificio.vercel.app",
    domain: "forno-alba-panificio.vercel.app",
    caption: "Forno Alba — progetto dimostrativo con preordine del pane",
    shots: {
      ...shot("alba"),
      full: { src: "/work/alba-full.webp", width: 1200, height: 6916 },
    },
  },
  {
    slug: "stanza17",
    category: "persona",
    name: "Stanza 17",
    sector: "Progetto dimostrativo: escape room ad Alessandria",
    work: "Il sito è la stanza: si esplora al buio con una torcia, gli oggetti aprono i contenuti e dietro la porta (3 enigmi o “salta”) c’è la prenotazione in 5 passi",
    url: "https://stanza-17.vercel.app",
    domain: "stanza-17.vercel.app",
    caption: "Stanza 17 — progetto dimostrativo con enigmi e prenotazioni",
    shots: {
      ...shot("stanza17"),
      full: { src: "/work/stanza17-full.webp", width: 1200, height: 4540 },
    },
  },
  {
    slug: "diottria",
    category: "salute",
    name: "Diottria",
    sector: "Progetto dimostrativo: ottica ad Alessandria",
    work: "Volti e montature ritagliati su campi di colore, una lente che mette a fuoco il volto, prova delle montature, collezioni con i prezzi, gioco della vista e prenotazione dell’esame con promemoria",
    url: "https://diottria.vercel.app",
    domain: "diottria.vercel.app",
    caption:
      "Diottria — progetto dimostrativo con prova montature e prenotazioni",
    shots: {
      ...shot("diottria"),
      full: { src: "/work/diottria-full.webp", width: 1200, height: 9000 },
    },
  },
  {
    slug: "marengo",
    category: "servizi",
    name: "Autoscuola Ravera",
    sector: "Progetto dimostrativo: autoscuola ad Alessandria",
    work: "Si apre con il nome e il prezzo della patente B scritto enorme, con l’auto e i coni davanti. Poi patenti e prezzi in una tabella sola, le sette tappe, il quiz vero o falso e il foglio d’iscrizione in cinque passi",
    url: "https://autoscuola-ravera.vercel.app",
    domain: "autoscuola-ravera.vercel.app",
    caption: "Autoscuola Ravera — progetto dimostrativo con quiz e iscrizione",
    shots: {
      ...shot("marengo"),
      full: { src: "/work/marengo-full.webp", width: 1200, height: 8761 },
    },
  },
  {
    slug: "gaia",
    category: "persona",
    name: "Palazzo Gaia",
    sector: "Progetto dimostrativo: boutique hotel con 12 camere ad Alessandria",
    work: "La facciata del palazzo è il menu: si tocca un piano e si arriva alle sue camere, con foto, prezzo e tasto per prenotare; la prenotazione diretta mostra il prezzo notte per notte, le tariffe e la tassa di soggiorno",
    url: "https://palazzo-gaia.vercel.app",
    domain: "palazzo-gaia.vercel.app",
    caption: "Palazzo Gaia — progetto dimostrativo con prenotazione diretta delle camere",
    shots: {
      ...shot("gaia"),
      full: { src: "/work/gaia-full.webp", width: 1200, height: 8248 },
    },
  },
  {
    slug: "cinema",
    category: "persona",
    name: "Cinema Moderno",
    sector: "Progetto dimostrativo: cinema d’essai ad Alessandria",
    work: "Sei seduto in sala: le luci si spengono e il sito parte sullo schermo, il programma è una pellicola da trascinare e i biglietti si scelgono dalla pianta dei posti, con la vista dello schermo dal proprio posto",
    url: "https://cinema-moderno.vercel.app",
    domain: "cinema-moderno.vercel.app",
    caption: "Cinema Moderno — progetto dimostrativo con scelta del posto e biglietti",
    shots: {
      ...shot("cinema"),
      full: { src: "/work/cinema-full.webp", width: 1200, height: 5250 },
    },
  },
  {
    slug: "tempo",
    category: "servizi",
    name: "Tempo Perso",
    sector: "Progetto dimostrativo: orologeria di famiglia ad Alessandria",
    work: "Si entra dentro il movimento: lo scroll carica l’orologio e la camera passa di ruota in ruota; negozio con vista 360°, cinturino e incisione dal vivo, e revisione con preventivo e stato della riparazione",
    url: "https://apex-demo-tempo-perso.vercel.app",
    domain: "apex-demo-tempo-perso.vercel.app",
    caption: "Tempo Perso — progetto dimostrativo con negozio e revisione",
    shots: {
      ...shot("tempo"),
      full: { src: "/work/tempo-full.webp", width: 1200, height: 5250 },
    },
  },
  {
    slug: "solco",
    category: "persona",
    name: "Solco",
    sector: "Progetto dimostrativo: negozio di dischi usati e ristampe ad Alessandria",
    work: "E-commerce senza griglia: si fruga nella cassetta sfogliando i dischi, il disco esce dalla busta e suona sul giradischi; condizioni Goldmine, lista desideri, avvisami e carrello con spedizione gratis sopra 70 €",
    url: "https://solco-vinili.vercel.app",
    domain: "solco-vinili.vercel.app",
    caption: "Solco — progetto dimostrativo di e-commerce di vinili",
    shots: {
      ...shot("solco"),
      full: { src: "/work/solco-full.webp", width: 1200, height: 2250 },
    },
  },
  {
    slug: "nebbia",
    category: "persona",
    name: "Nebbia Profumi",
    sector: "Progetto dimostrativo: casa di profumi ad Alessandria",
    work: "La home è l’organo del profumiere: 48 materie prime da toccare per imparare cosa sono, sei profumi che accendono le loro note, un accordo da comporre e lo shop con campioni, regalo e prova in bottega",
    url: "https://nebbia-profumi.vercel.app",
    domain: "nebbia-profumi.vercel.app",
    caption: "Nebbia — progetto dimostrativo con organo delle essenze e shop",
    shots: {
      ...shot("nebbia"),
      full: { src: "/work/nebbia-full.webp", width: 1200, height: 3000 },
    },
  },
  {
    slug: "gruccia",
    category: "persona",
    name: "GRUCCIA – Maison",
    sector: "Progetto dimostrativo: maison di lusso in Corso Roma ad Alessandria",
    work: "E-commerce di moda in versione Natale: campagna a tutto schermo, idee regalo per lei, per lui e sotto i 1.500 €, collezione con filtri, scheda con guida alla taglia e prova in boutique, cassa in 3 passi con la scatola che si apre e shopping privato su appuntamento",
    url: "https://apex-demo-gruccia.vercel.app",
    domain: "apex-demo-gruccia.vercel.app",
    caption: "GRUCCIA — progetto dimostrativo di e-commerce di moda e appuntamenti privati",
    shots: {
      ...shot("gruccia"),
      full: { src: "/work/gruccia-full.webp", width: 1200, height: 3000 },
    },
  },
];
