/**
 * Siti mostrati nel MacBook della home, nell’ordine in cui scorrono.
 *
 * `image` è uno screenshot a pagina intera da mettere in /public/showcase/ con lo stesso nome
 * (JPG, PNG o WebP, largo almeno 1600px).
 * Finché il file non c’è, viene usato lo screenshot del portfolio indicato in `fallback`
 * (lo slug del cliente in src/data/portfolio.ts).
 * `width` e `height` sono facoltativi: servono solo a riservare lo spazio giusto prima del caricamento.
 */
export type ShowcaseItem = {
  image: string;
  name: string;
  work: string;
  url: string;
  fallback?: string;
  width?: number;
  height?: number;
};

export const showcase: ShowcaseItem[] = [
  {
    image: "/showcase/sito-1.jpg",
    name: "Bagnarino Coworking",
    work: "Sito con prenotazione online delle scrivanie e card fedeltà digitale",
    url: "https://bagnarinocoworking.it",
    fallback: "bagnarino",
  },
  {
    image: "/showcase/sito-2.jpg",
    name: "Essenza d’Oriente",
    work: "Sito con listino e prenotazione online, campagne Google e Meta",
    url: "https://essenzadoriente.it",
    fallback: "essenza",
  },
  {
    image: "/showcase/sito-3.jpg",
    name: "Antica Fioreria del Centro",
    work: "E-commerce con spedizione in tutta Italia e gestione dei social",
    url: "https://anticafioreriadelcentro.it",
    fallback: "fioreria",
  },
  {
    image: "/showcase/sito-4.jpg",
    name: "Atto Unico",
    work: "Sito per il corso di recitazione con iscrizioni online",
    url: "https://attounicojovifed.it",
    fallback: "attounico",
  },
  {
    image: "/showcase/sito-6.jpg",
    name: "YBD Studio",
    work: "Sito con telefoni e laptop animati in 3D, calcolo del risparmio e richiesta del primo video online",
    url: "https://ybd-studio.vercel.app",
    fallback: "ybd",
  },
  {
    image: "/showcase/sito-5.jpg",
    name: "Star Clean",
    work: "Sito orientato ai preventivi, con richiesta in tre domande e confronto prima e dopo",
    url: "https://star-clean-gamma.vercel.app",
    fallback: "starclean",
  },
  {
    image: "/showcase/sito-7.jpg",
    name: "Farmacia San Rocco",
    work: "Progetto dimostrativo: e-commerce di farmacia con carrello, ritiro in 2 ore o consegna a casa",
    url: "https://farmacia-san-rocco.vercel.app",
    fallback: "farmacia",
  },
  {
    image: "/showcase/sito-8.jpg",
    name: "Forno Zingarelli",
    work: "Progetto dimostrativo: pizzeria con menu interattivo, prenotazione del tavolo e ordini da asporto",
    url: "https://forno-zingarelli.vercel.app",
    fallback: "forno",
  },
  {
    image: "/showcase/sito-9.jpg",
    name: "Vetro Bar & Club",
    work: "Progetto dimostrativo: bar di giorno, club il weekend, con lista serate e prenotazione tavoli",
    url: "https://vetro-bar-plum.vercel.app",
    fallback: "vetro",
  },
  {
    image: "/showcase/sito-10.jpg",
    name: "Barberia Trentasei",
    work: "Progetto dimostrativo: barberia in bianco e nero con tipografia animata e prenotazione a schermo intero",
    url: "https://barberia-trentasei.vercel.app",
    fallback: "barberia",
  },
  {
    image: "/showcase/sito-11.jpg",
    name: "Officina Bormida",
    work: "Progetto dimostrativo: preventivo in 1 minuto dalla targa, prenotazione e stato della riparazione dal telefono",
    url: "https://officina-bormida.vercel.app",
    fallback: "officina",
  },
  {
    image: "/showcase/sito-12.jpg",
    name: "Kinetica",
    work: "Progetto dimostrativo: sito, app clienti e gestionale collegati, dalla prova gratuita all'iscrizione",
    url: "https://kinetica-demo.vercel.app",
    fallback: "kinetica",
  },
  {
    image: "/showcase/sito-13.jpg",
    name: "Tondo",
    work: "Progetto dimostrativo: ordini online di una pizzeria, dal configuratore al tracking",
    url: "https://tondo-pizza.vercel.app",
    fallback: "tondo",
  },
  {
    image: "/showcase/sito-14.jpg",
    name: "Studio N°9",
    work: "Progetto dimostrativo: salone di parrucchieri con prenotazione a tempi di posa",
    url: "https://studio-nove.vercel.app",
    fallback: "studio-nove",
  },
  {
    image: "/showcase/sito-15.jpg",
    name: "Tanaro Case",
    work: "Progetto dimostrativo: CRM immobiliare con match automatico tra clienti e case",
    url: "https://tanaro-case.vercel.app",
    fallback: "tanaro-case",
  },
  {
    image: "/showcase/sito-16.jpg",
    name: "Banco · Bottega Galimberti",
    work: "Progetto dimostrativo: cassa, fatture e conti per una gastronomia",
    url: "https://banco-galimberti.vercel.app",
    fallback: "banco",
  },
  {
    image: "/showcase/sito-17.jpg",
    name: "Netto Barberia",
    work: "Progetto dimostrativo: barberia minimale con prenotazione in pagina e posti liberi in tempo reale",
    url: "https://netto-barberia.vercel.app",
    fallback: "netto",
  },
  {
    image: "/showcase/sito-18.jpg",
    name: "Credito Cittadella",
    work: "Progetto dimostrativo: filiale bancaria con prenotazioni, coda digitale, mutuo e area clienti",
    url: "https://credito-cittadella.vercel.app",
    fallback: "credito",
  },
  {
    image: "/showcase/sito-19.jpg",
    name: "Cascina Valbrina",
    work: "Progetto dimostrativo: cantina con shop dei vini, degustazioni prenotabili e mappa delle vigne",
    url: "https://cascina-valbrina.vercel.app",
    fallback: "cascina",
  },
  {
    image: "/showcase/sito-20.jpg",
    name: "Studio Dentistico Moro",
    work: "Progetto dimostrativo: studio dentistico con prezzi chiari, preventivo a rate e prenotazione online",
    url: "https://studio-moro.vercel.app",
    fallback: "moro",
  },
];
