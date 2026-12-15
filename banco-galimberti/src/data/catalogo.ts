// Catalogo di Bottega Galimberti (attività inventata). Prezzi al pubblico IVA inclusa, in centesimi:
// al pezzo oppure AL KG per gli articoli a peso (al banco si mostra anche il prezzo all'etto).
// Aliquote: formaggi, pane, olio, pasta 4%; salumi, piatti pronti, dolci, conserve 10%; vini, caffè, cesti 22%.
// "margine" è la quota del prezzo netto che resta in bottega: serve per il costo d'acquisto e la classifica dei margini.

import type { Aliquota, IdReparto, Natura, Unita } from "@/lib/tipi";

export type Reparto = { id: IdReparto; nome: string; sigla: string; colore: string; inchiostro: string };

// Colori tenui, uno per reparto: fondo delle tessere in cassa. Il testo sopra resta sempre inchiostro.
export const REPARTI: Reparto[] = [
  { id: "salumeria", nome: "Salumeria", sigla: "SAL", colore: "#F4DCD6", inchiostro: "#7A1F2B" },
  { id: "formaggi", nome: "Formaggi", sigla: "FOR", colore: "#F6EBC4", inchiostro: "#6B5410" },
  { id: "gastronomia", nome: "Gastronomia", sigla: "GAS", colore: "#DCE8D6", inchiostro: "#2F5A3C" },
  { id: "panetteria", nome: "Panetteria", sigla: "PAN", colore: "#EFE1CC", inchiostro: "#6E4A1F" },
  { id: "vini", nome: "Vini", sigla: "VIN", colore: "#E6D8E4", inchiostro: "#5E2550" },
  { id: "dispensa", nome: "Dispensa", sigla: "DIS", colore: "#D9E1EE", inchiostro: "#1D2E6B" },
];

export type VoceCatalogo = [nome: string, unita: Unita, prezzo: number, aliquota: Aliquota, margine: number, scorta: number, scortaMin: number];

export const CATALOGO: Record<IdReparto, VoceCatalogo[]> = {
  salumeria: [
    ["Prosciutto crudo di Parma 24 mesi", "peso", 3200, 10, 0.36, 6200, 2000],
    ["Prosciutto cotto alta qualità", "peso", 2490, 10, 0.4, 5400, 2000],
    ["Salame della duja", "peso", 2650, 10, 0.42, 3100, 1500],
    ["Mortadella Bologna IGP", "peso", 1890, 10, 0.44, 4800, 1500],
    ["Bresaola della Valtellina IGP", "peso", 4200, 10, 0.33, 1200, 1000],
    ["Speck Alto Adige IGP", "peso", 2890, 10, 0.37, 2600, 1000],
    ["Lardo di Colonnata IGP", "peso", 3400, 10, 0.41, 900, 500],
    ["Coppa piacentina DOP", "peso", 2780, 10, 0.38, 2100, 1000],
    ["Pancetta arrotolata", "peso", 2290, 10, 0.43, 2800, 1000],
    ["Culatello", "peso", 6800, 10, 0.32, 700, 500],
    ["Filetto baciato", "peso", 3950, 10, 0.39, 1500, 800],
    ["Cacciatorino", "pezzo", 390, 10, 0.4, 38, 15],
    ["Salsiccia di Bra", "peso", 1690, 10, 0.4, 900, 1000],
  ],
  formaggi: [
    ["Robiola fresca 100 g", "pezzo", 280, 4, 0.38, 26, 10],
    ["Parmigiano Reggiano 30 mesi", "peso", 2890, 4, 0.31, 7800, 3000],
    ["Gorgonzola dolce DOP", "peso", 1590, 4, 0.36, 2900, 1000],
    ["Castelmagno DOP", "peso", 4200, 4, 0.34, 1300, 800],
    ["Toma piemontese DOP", "peso", 1790, 4, 0.37, 3300, 1200],
    ["Raschera DOP", "peso", 1990, 4, 0.35, 2600, 1000],
    ["Bra duro DOP", "peso", 2150, 4, 0.35, 2100, 1000],
    ["Mozzarella di bufala 250 g", "pezzo", 390, 4, 0.3, 22, 12],
    ["Burrata 200 g", "pezzo", 420, 4, 0.33, 9, 10],
    ["Taleggio DOP", "peso", 1690, 4, 0.36, 2400, 1000],
    ["Pecorino romano DOP", "peso", 2290, 4, 0.34, 2700, 1000],
    ["Montebore", "peso", 3800, 4, 0.4, 1100, 600],
    ["Fontina DOP", "peso", 2190, 4, 0.35, 2300, 1000],
  ],
  gastronomia: [
    ["Lasagna alla bolognese (porzione)", "pezzo", 750, 10, 0.58, 24, 8],
    ["Agnolotti del plin", "peso", 2800, 10, 0.55, 4200, 1500],
    ["Vitello tonnato", "peso", 3200, 10, 0.52, 2600, 1000],
    ["Insalata russa", "peso", 1690, 10, 0.6, 2300, 800],
    ["Peperoni con bagna cauda (porzione)", "pezzo", 650, 10, 0.57, 14, 6],
    ["Polpette al sugo", "peso", 1890, 10, 0.56, 2200, 800],
    ["Parmigiana di melanzane (porzione)", "pezzo", 690, 10, 0.55, 18, 6],
    ["Arrosto di vitello", "peso", 3400, 10, 0.48, 1900, 800],
    ["Tajarin al ragù (porzione)", "pezzo", 820, 10, 0.6, 16, 6],
    ["Torta salata di verdure (fetta)", "pezzo", 450, 10, 0.62, 20, 8],
    ["Carne cruda all'albese", "peso", 3900, 10, 0.47, 1100, 600],
    ["Flan di cardi (pezzo)", "pezzo", 380, 10, 0.63, 4, 6],
    ["Farinata (porzione)", "pezzo", 300, 10, 0.68, 30, 10],
    ["Brasato al Barolo (porzione)", "pezzo", 1250, 10, 0.5, 12, 5],
  ],
  panetteria: [
    ["Pagnotta di grani antichi", "peso", 580, 4, 0.5, 9000, 3000],
    ["Biova piemontese", "peso", 480, 4, 0.52, 8000, 3000],
    ["Filone di semola", "pezzo", 380, 4, 0.5, 30, 10],
    ["Rosette (6 pezzi)", "pezzo", 240, 4, 0.52, 25, 10],
    ["Grissini stirati a mano 250 g", "pezzo", 420, 4, 0.48, 34, 12],
    ["Focaccia all'olio", "peso", 1490, 4, 0.6, 3000, 1000],
    ["Baci di dama", "peso", 2990, 10, 0.5, 1800, 800],
    ["Amaretti morbidi 200 g", "pezzo", 650, 10, 0.42, 28, 10],
    ["Krumiri 250 g", "pezzo", 890, 10, 0.4, 21, 10],
    ["Torta di nocciole", "pezzo", 1600, 10, 0.55, 7, 4],
    ["Crostata di albicocche", "pezzo", 1800, 10, 0.56, 3, 4],
    ["Brioche sfogliata", "pezzo", 150, 10, 0.6, 40, 15],
  ],
  vini: [
    ["Barbera d'Asti DOCG", "pezzo", 1190, 22, 0.34, 48, 18],
    ["Dolcetto di Ovada DOCG", "pezzo", 1090, 22, 0.35, 36, 12],
    ["Gavi DOCG", "pezzo", 1450, 22, 0.33, 40, 12],
    ["Barolo DOCG", "pezzo", 4200, 22, 0.3, 16, 6],
    ["Barbaresco DOCG", "pezzo", 3600, 22, 0.31, 11, 6],
    ["Langhe Nebbiolo DOC", "pezzo", 1690, 22, 0.33, 24, 8],
    ["Grignolino del Monferrato Casalese DOC", "pezzo", 1150, 22, 0.36, 19, 8],
    ["Ruchè di Castagnole Monferrato DOCG", "pezzo", 1890, 22, 0.34, 14, 6],
    ["Moscato d'Asti DOCG", "pezzo", 990, 22, 0.37, 30, 10],
    ["Timorasso Colli Tortonesi DOC", "pezzo", 2450, 22, 0.32, 5, 6],
    ["Freisa d'Asti DOC", "pezzo", 1190, 22, 0.35, 17, 6],
    ["Alta Langa DOCG metodo classico", "pezzo", 2800, 22, 0.3, 21, 8],
    ["Roero Arneis DOCG", "pezzo", 1390, 22, 0.34, 22, 8],
  ],
  dispensa: [
    ["Olio extravergine di oliva 0,75 l", "pezzo", 1490, 4, 0.28, 32, 12],
    ["Passata di pomodoro 700 g", "pezzo", 380, 4, 0.35, 48, 15],
    ["Pasta di Gragnano IGP 500 g", "pezzo", 290, 4, 0.33, 70, 20],
    ["Sugo al cinghiale 180 g", "pezzo", 690, 10, 0.4, 18, 8],
    ["Acciughe al verde 200 g", "pezzo", 790, 10, 0.42, 15, 6],
    ["Bagna cauda pronta 180 g", "pezzo", 890, 10, 0.4, 13, 6],
    ["Miele di acacia 500 g", "pezzo", 1190, 10, 0.34, 20, 8],
    ["Crema di nocciole 300 g", "pezzo", 980, 10, 0.38, 26, 8],
    ["Cioccolato fondente 70% 100 g", "pezzo", 390, 10, 0.4, 40, 12],
    ["Caffè macinato 250 g", "pezzo", 590, 22, 0.32, 30, 10],
    ["Cesto regalo Piccolo assaggio", "pezzo", 2900, 22, 0.4, 14, 5],
    ["Cesto regalo Monferrato", "pezzo", 4500, 22, 0.4, 11, 5],
    ["Cesto regalo Grande Langa", "pezzo", 8900, 22, 0.38, 6, 3],
    ["Shopper in carta", "pezzo", 20, 22, 0.5, 300, 100],
    ["Confezione regalo", "pezzo", 300, 22, 0.7, 120, 40],
  ],
};

/** Voci di servizio per le fatture (catering e consegne): prezzi AL NETTO di IVA. */
export const SERVIZI: { descrizione: string; unitaMisura: string; prezzo: number; aliquota: Aliquota; natura?: Natura }[] = [
  { descrizione: "Servizio catering: buffet aziendale, a persona", unitaMisura: "persone", prezzo: 1650, aliquota: 22 },
  { descrizione: "Servizio catering: pranzo di lavoro, a persona", unitaMisura: "persone", prezzo: 2400, aliquota: 22 },
  { descrizione: "Allestimento e ritiro del buffet", unitaMisura: "servizio", prezzo: 6000, aliquota: 22 },
  { descrizione: "Personale di sala, all'ora", unitaMisura: "ore", prezzo: 2800, aliquota: 22 },
  { descrizione: "Consegna refrigerata in città", unitaMisura: "servizio", prezzo: 2500, aliquota: 22 },
  { descrizione: "Spese anticipate per conto del cliente (noleggio stoviglie)", unitaMisura: "servizio", prezzo: 9000, aliquota: 0, natura: "N1" },
];
