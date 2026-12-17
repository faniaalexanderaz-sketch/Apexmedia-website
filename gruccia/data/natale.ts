// I testi della home di Natale (attività NON reale: demo Apex Media). Foto in public/img/foto/natale-*.

export type FiltroId = "tutto" | "lei" | "lui" | "maglia" | "pelle" | "sotto1500";

export const FILTRI: { id: FiltroId; nome: string }[] = [
  { id: "tutto", nome: "Tutto" },
  { id: "lei", nome: "Per lei" },
  { id: "lui", nome: "Per lui" },
  { id: "maglia", nome: "Cashmere e maglia" },
  { id: "pelle", nome: "Pelletteria" },
  { id: "sotto1500", nome: "Sotto i 1.500 €" },
];

export const NATALE = {
  hero: {
    occhiello: "Boutique di lusso · Alessandria · dal 1987",
    titolo: "GRUCCIA",
    sottotitolo: "Maison · Alta sartoria · Pelletteria",
    stagione: "Collezione di Natale 2026",
    cta: "Scoprite le idee regalo",
    alt: "Una donna in cappotto rosso cammina sotto i portici illuminati per Natale, con la neve che scende",
  },
  regali: {
    titolo: "Un regalo che dura vent'anni",
    testo: "Cappotti, cashmere e pelletteria cuciti da sette laboratori italiani. Ogni regalo parte nella scatola avorio con il nastro rosso.",
    tessere: [
      { filtro: "lei", nome: "Per lei", nota: "Cappotti, sartoriale, camicie", img: "foto/natale-donna", alt: "Una donna in dolcevita di cashmere avorio seduta vicino al camino acceso" },
      { filtro: "lui", nome: "Per lui", nota: "Cappotti, giacche, camicie", img: "foto/natale-uomo", alt: "Un uomo in cappotto blu e sciarpa rossa in piazza, con l'albero di Natale illuminato dietro" },
      { filtro: "pelle", nome: "Pelletteria", nota: "Borse in vitello cucite a sella", img: "foto/natale-borsa", alt: "Una borsa rossa in vitello appoggiata sulla neve accanto a una lanterna" },
      { filtro: "sotto1500", nome: "Sotto i 1.500 €", nota: "Camicie, pantaloni, gonne", img: "foto/natale-regali", alt: "Scatole regalo avorio con nastri rossi, una sciarpa di cashmere e guanti di pelle" },
    ] as { filtro: FiltroId; nome: string; nota: string; img: string; alt: string }[],
  },
  coppia: [
    { filtro: "lei", titolo: "Il cappotto rosso", img: "foto/natale-uscita", alt: "Una donna esce dalla boutique con le scatole regalo e una stola rossa sulle spalle" },
    { filtro: "maglia", titolo: "Cashmere davanti al camino", img: "foto/natale-donna", alt: "Dolcevita di cashmere avorio e pantaloni neri in un salotto con l'albero di Natale" },
  ] as { filtro: FiltroId; titolo: string; img: string; alt: string }[],
  confezione: {
    titolo: "Scatola avorio, nastro rosso, biglietto scritto a mano",
    alt: "Mani che annodano un nastro di seta rossa su una scatola avorio sul bancone della boutique",
    servizi: [
      { titolo: "Confezione regalo inclusa", testo: "In ogni ordine, con il biglietto scritto a mano da noi." },
      { titolo: "Spedizione assicurata gratuita", testo: "In 2–3 giorni lavorativi, in tutta Italia." },
      { titolo: "Cambio taglia senza pensieri", testo: "Resi e cambi entro 30 giorni, anche in boutique." },
    ],
  },
  vetrina: {
    titolo: "La vetrina di dicembre",
    testo: "Passate a vederla di sera, quando si accendono le luci del Corso. Dentro trovate Elena e i capi già pronti nella vostra taglia.",
    alt: "La vetrina della boutique di sera, con tende di velluto rosso, un cappotto rosso e ghirlande di abete",
  },
  privato: {
    titolo: "Un'ora tutta per voi, prima di Natale",
    testo: "Su appuntamento la boutique chiude al pubblico: scegliete i capi online, ve li prepariamo nella vostra taglia e la sartoria fa le modifiche in pochi giorni.",
    alt: "Il salottino di prova con la tenda di velluto rosso, l'albero decorato e i cappotti appesi",
  },
};
