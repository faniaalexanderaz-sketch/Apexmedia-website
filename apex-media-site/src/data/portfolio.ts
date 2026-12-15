export type Shot = { src: string; width: number; height: number };

export type PortfolioItem = {
  slug: string;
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
    name: "Bagnarino Coworking",
    sector: "Coworking nel centro di Alessandria",
    work: "Sito con prenotazione online delle scrivanie e card fedeltà digitale",
    url: "https://bagnarinocoworking.it",
    domain: "bagnarinocoworking.it",
    caption: "bagnarinocoworking.it — sito e prenotazioni online",
    shots: { ...shot("bagnarino"), full: { src: "/work/bagnarino-full.webp", width: 1200, height: 9668 } },
  },
  {
    slug: "essenza",
    name: "Essenza d’Oriente",
    sector: "Centro olistico e massaggi",
    work: "Sito con listino e prenotazione online, campagne Google e Meta",
    url: "https://essenzadoriente.it",
    domain: "essenzadoriente.it",
    caption: "essenzadoriente.it — sito, prenotazioni e campagne",
    shots: { ...shot("essenza"), full: { src: "/work/essenza-full.webp", width: 1200, height: 5869 } },
  },
  {
    slug: "fioreria",
    name: "Antica Fioreria del Centro",
    sector: "Composizioni floreali artificiali, bottega dal 1953",
    work: "E-commerce con spedizione in tutta Italia e gestione dei social",
    url: "https://anticafioreriadelcentro.it",
    domain: "anticafioreriadelcentro.it",
    caption: "anticafioreriadelcentro.it — e-commerce e social",
    shots: { ...shot("fioreria"), full: { src: "/work/fioreria-full.webp", width: 1200, height: 6712 } },
  },
  {
    slug: "attounico",
    name: "Atto Unico",
    sector: "Compagnia teatrale",
    work: "Sito per il corso di recitazione con iscrizioni online",
    url: "https://attounicojovifed.it",
    domain: "attounicojovifed.it",
    caption: "attounicojovifed.it — sito e iscrizioni al corso",
    shots: { ...shot("attounico"), full: { src: "/work/attounico-full.webp", width: 1200, height: 5579 } },
  },
  {
    slug: "ybd",
    name: "YBD Studio",
    sector: "Studio di produzione video in abbonamento",
    work: "Sito con telefoni e laptop animati in 3D, calcolo del risparmio e richiesta del primo video online",
    url: "https://ybd-studio.vercel.app",
    domain: "ybd-studio.vercel.app",
    caption: "YBD Studio — sito e richieste del primo video",
    shots: { ...shot("ybd"), full: { src: "/work/ybd-full.webp", width: 1200, height: 13083 } },
  },
  {
    slug: "starclean",
    name: "Star Clean",
    sector: "Impresa di pulizie civili e industriali",
    work: "Sito orientato ai preventivi, con richiesta in tre domande e confronto prima e dopo",
    url: "https://star-clean-gamma.vercel.app",
    domain: "star-clean-gamma.vercel.app",
    caption: "Star Clean — sito e richieste di preventivo",
    shots: { ...shot("starclean"), full: { src: "/work/starclean-full.webp", width: 1200, height: 6686 } },
  },
  {
    slug: "farmacia",
    name: "Farmacia San Rocco",
    sector: "Progetto dimostrativo: e-commerce di una farmacia di quartiere",
    work: "Negozio online con carrello, ritiro in farmacia in 2 ore o consegna a casa, cassa in tre passi e prenotazione dei servizi",
    url: "https://farmacia-san-rocco.vercel.app",
    domain: "farmacia-san-rocco.vercel.app",
    caption: "Farmacia San Rocco — e-commerce dimostrativo",
    shots: { ...shot("farmacia"), full: { src: "/work/farmacia-full.webp", width: 1200, height: 8078 } },
  },
  {
    slug: "forno",
    name: "Forno Zingarelli",
    sector: "Progetto dimostrativo: pizzeria napoletana ad Alessandria",
    work: "Sito con menu interattivo, prenotazione del tavolo in quattro passi e ordini da asporto",
    url: "https://forno-zingarelli.vercel.app",
    domain: "forno-zingarelli.vercel.app",
    caption: "Forno Zingarelli — pizzeria dimostrativa con prenotazioni e asporto",
    shots: { ...shot("forno"), full: { src: "/work/forno-full.webp", width: 1200, height: 5781 } },
  },
  {
    slug: "vetro",
    name: "Vetro Bar & Club",
    sector: "Progetto dimostrativo: bar caffetteria che il weekend diventa club",
    work: "Interruttore Giorno/Notte che cambia tutto il sito, lista per le serate con biglietto e QR, prenotazione tavoli e privé",
    url: "https://vetro-bar-plum.vercel.app",
    domain: "vetro-bar-plum.vercel.app",
    caption: "Vetro Bar & Club — sito dimostrativo giorno e notte",
    shots: { ...shot("vetro"), full: { src: "/work/vetro-full.webp", width: 1200, height: 10696 } },
  },
  {
    slug: "barberia",
    name: "Barberia Trentasei",
    sector: "Progetto dimostrativo: barberia su appuntamento ad Alessandria",
    work: "Sito con prenotazione online per barbiere, posti liberi in tempo reale, listino cliccabile e gift card scaricabile",
    url: "https://barberia-trentasei.vercel.app",
    domain: "barberia-trentasei.vercel.app",
    caption: "Barberia Trentasei — progetto dimostrativo con prenotazioni",
    shots: { ...shot("barberia"), full: { src: "/work/barberia-full.webp", width: 1200, height: 9279 } },
  },
  {
    slug: "officina",
    name: "Officina Bormida",
    sector: "Progetto dimostrativo: officina meccanica e gommista ad Alessandria",
    work: "Sito con preventivo in 1 minuto dalla targa e PDF scaricabile, prenotazione online e stato della riparazione con lavori da approvare voce per voce",
    url: "https://officina-bormida.vercel.app",
    domain: "officina-bormida.vercel.app",
    caption: "Officina Bormida — progetto dimostrativo con preventivi online",
    shots: { ...shot("officina"), full: { src: "/work/officina-full.webp", width: 1200, height: 7525 } },
  },
  {
    slug: "kinetica",
    name: "Kinetica",
    sector: "Progetto dimostrativo: palestra di functional training in piccoli gruppi ad Alessandria",
    work: "Sistema collegato: sito che genera contatti, app clienti per prenotare e fare check-in, gestionale con CRM, calendario e incassi",
    url: "https://kinetica-demo.vercel.app",
    domain: "kinetica-demo.vercel.app",
    caption: "Kinetica — progetto dimostrativo con app clienti e gestionale",
    shots: { ...shot("kinetica"), full: { src: "/work/kinetica-full.webp", width: 1200, height: 10326 } },
  },
];
