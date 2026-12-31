// Il negozio online della farmacia: categorie, prodotti, spedizione.
// Tutto inventato per il portfolio di Apex Media: prodotti della "Linea Bovone", nessun marchio reale.
// Online solo prodotti senza ricetta, come prevede la legge per le farmacie.

export type IdCategoria = "gola" | "integratori" | "viso" | "capelli" | "bimbo" | "igiene" | "sanitari";

export type Categoria = {
  id: IdCategoria;
  nome: string;
  breve: string;
  /** Fondo della testata di reparto e della scheda prodotto. */
  fondo: string;
  /** Colore principale delle confezioni. */
  colore: string;
};

export const CATEGORIE: Categoria[] = [
  { id: "gola", nome: "Raffreddore e gola", breve: "Spray, pastiglie, sciroppi", fondo: "#C9E8FF", colore: "#3D7EA6" },
  { id: "integratori", nome: "Integratori", breve: "Vitamine, fermenti, sonno", fondo: "#FFE566", colore: "#D98A1F" },
  { id: "viso", nome: "Viso e corpo", breve: "Creme, detergenti, labbra", fondo: "#FFC9D6", colore: "#D9604A" },
  { id: "capelli", nome: "Capelli", breve: "Shampoo, fiale, pidocchi", fondo: "#EEF5F1", colore: "#A8612A" },
  { id: "bimbo", nome: "Mamma e bimbo", breve: "Cambio, bagnetto, naso", fondo: "#FFF4B8", colore: "#3E9470" },
  { id: "igiene", nome: "Igiene", breve: "Bocca, mani, intima", fondo: "#C9E8FF", colore: "#22848F" },
  { id: "sanitari", nome: "Misurare e medicare", breve: "Termometri, pressione, cerotti", fondo: "#EEF5F1", colore: "#06402B" },
];

export type Forma = "scatola" | "flacone" | "tubo" | "barattolo" | "spray" | "termometro" | "misuratore";

export type Prodotto = {
  slug: string;
  nome: string;
  formato: string;
  cat: IdCategoria;
  prezzo: number;
  /** Prezzo prima dello sconto: se c'è, il prodotto è in offerta. */
  pieno?: number;
  forma: Forma;
  /** Colore della confezione, se diverso da quello della categoria. */
  colore?: string;
  /** Due righe corte stampate sulla confezione. */
  etichetta: [string, string];
  badge?: "novita" | "consigliato";
  descrizione: string;
  uso: string;
  /** Quante unità ne prendono di più al banco: serve per "I più scelti". Valore interno, non mostrato. */
  ordine: number;
};

export const PRODOTTI: Prodotto[] = [
  // Raffreddore e gola
  {
    slug: "spray-nasale-ipertonico",
    nome: "Spray nasale con acqua di mare ipertonica",
    formato: "100 ml",
    cat: "gola",
    prezzo: 7.9,
    pieno: 9.9,
    forma: "spray",
    etichetta: ["Spray naso", "ipertonico"],
    badge: "consigliato",
    descrizione: "Acqua di mare concentrata che aiuta a liberare il naso chiuso dal raffreddore. Senza conservanti.",
    uso: "Uno o due spruzzi per narice, fino a sei volte al giorno. Dai 6 anni in su.",
    ordine: 1,
  },
  {
    slug: "pastiglie-gola-miele-limone",
    nome: "Pastiglie per la gola miele e limone",
    formato: "24 pastiglie",
    cat: "gola",
    prezzo: 5.9,
    forma: "scatola",
    colore: "#E0A526",
    etichetta: ["Gola", "miele e limone"],
    descrizione: "Pastiglie morbide da sciogliere in bocca, con miele e oli essenziali. Danno sollievo alla gola irritata.",
    uso: "Una pastiglia ogni 2-3 ore, al massimo 8 al giorno.",
    ordine: 6,
  },
  {
    slug: "sciroppo-tosse-miele",
    nome: "Sciroppo per la tosse con miele e piantaggine",
    formato: "150 ml",
    cat: "gola",
    prezzo: 11.5,
    forma: "flacone",
    colore: "#8A5A2B",
    etichetta: ["Sciroppo", "tosse"],
    descrizione: "Dispositivo medico per la tosse secca e grassa: forma un film che protegge la gola. Adatto anche ai bambini.",
    uso: "Adulti 10 ml, bambini dai 2 anni 5 ml, tre volte al giorno.",
    ordine: 9,
  },
  {
    slug: "soluzione-fisiologica",
    nome: "Soluzione fisiologica in flaconcini",
    formato: "20 flaconcini da 5 ml",
    cat: "gola",
    prezzo: 5.5,
    forma: "scatola",
    etichetta: ["Fisiologica", "20 × 5 ml"],
    descrizione: "Per i lavaggi nasali e l’aerosol. Flaconcini monodose che si richiudono.",
    uso: "Un flaconcino per narice, o nell’ampolla dell’aerosol.",
    ordine: 4,
  },
  {
    slug: "caramelle-balsamiche",
    nome: "Caramelle balsamiche senza zucchero",
    formato: "50 g",
    cat: "gola",
    prezzo: 3.4,
    forma: "barattolo",
    colore: "#2E7E6B",
    etichetta: ["Balsamiche", "senza zucchero"],
    descrizione: "Eucalipto e menta, con dolcificanti al posto dello zucchero. Rinfrescano e aprono il naso.",
    uso: "Quando serve.",
    ordine: 14,
  },

  // Integratori
  {
    slug: "vitamina-c-1000",
    nome: "Vitamina C 1000 mg effervescente",
    formato: "30 compresse",
    cat: "integratori",
    prezzo: 6.9,
    pieno: 8.9,
    forma: "scatola",
    colore: "#EE8B1E",
    etichetta: ["Vitamina C", "1000 mg"],
    descrizione: "Una compressa al giorno sciolta in un bicchiere d’acqua. Gusto arancia, senza zucchero.",
    uso: "Una compressa al giorno, meglio al mattino.",
    ordine: 2,
  },
  {
    slug: "fermenti-lattici",
    nome: "Fermenti lattici vivi",
    formato: "10 flaconcini",
    cat: "integratori",
    prezzo: 13.9,
    forma: "scatola",
    colore: "#4C8FC9",
    etichetta: ["Fermenti", "10 flaconcini"],
    badge: "consigliato",
    descrizione: "Quattro ceppi di fermenti lattici, utili durante e dopo una cura di antibiotici o un viaggio.",
    uso: "Un flaconcino al giorno, lontano dai pasti caldi.",
    ordine: 3,
  },
  {
    slug: "magnesio-potassio",
    nome: "Magnesio e potassio",
    formato: "20 bustine",
    cat: "integratori",
    prezzo: 11.9,
    pieno: 13.9,
    forma: "scatola",
    colore: "#5B9E4C",
    etichetta: ["Magnesio", "e potassio"],
    descrizione: "Per stanchezza e crampi, quando fa caldo o fai sport. Gusto limone, senza zucchero.",
    uso: "Una bustina al giorno sciolta in mezzo bicchiere d’acqua.",
    ordine: 5,
  },
  {
    slug: "melatonina-1mg",
    nome: "Melatonina 1 mg",
    formato: "60 compresse",
    cat: "integratori",
    prezzo: 9.9,
    forma: "barattolo",
    colore: "#2B4C8C",
    etichetta: ["Melatonina", "1 mg"],
    descrizione: "Aiuta a ridurre il tempo per addormentarsi. Utile anche contro il jet lag.",
    uso: "Una compressa mezz’ora prima di dormire.",
    ordine: 7,
  },
  {
    slug: "vitamina-d3-gocce",
    nome: "Vitamina D3 in gocce",
    formato: "10 ml",
    cat: "integratori",
    prezzo: 8.5,
    forma: "flacone",
    colore: "#F0B429",
    etichetta: ["Vitamina D3", "gocce"],
    badge: "novita",
    descrizione: "In olio d’oliva, senza aromi. Per adulti e bambini, d’inverno quando il sole è poco.",
    uso: "Le gocce indicate dal medico o dal farmacista, su un cucchiaino.",
    ordine: 12,
  },

  // Viso e corpo
  {
    slug: "crema-mani-riparatrice",
    nome: "Crema mani riparatrice",
    formato: "75 ml",
    cat: "viso",
    prezzo: 6.9,
    pieno: 7.9,
    forma: "tubo",
    etichetta: ["Crema mani", "riparatrice"],
    descrizione: "Per mani screpolate dal freddo e dai lavaggi. Si assorbe subito e non unge.",
    uso: "Tutte le volte che serve, soprattutto la sera.",
    ordine: 8,
  },
  {
    slug: "acqua-micellare",
    nome: "Acqua micellare pelli sensibili",
    formato: "400 ml",
    cat: "viso",
    prezzo: 9.9,
    forma: "flacone",
    colore: "#E58FA0",
    etichetta: ["Micellare", "pelli sensibili"],
    descrizione: "Strucca e pulisce viso e occhi senza risciacquo. Senza profumo.",
    uso: "Su un dischetto di cotone, mattina e sera.",
    ordine: 10,
  },
  {
    slug: "siero-acido-ialuronico",
    nome: "Siero viso all’acido ialuronico",
    formato: "30 ml",
    cat: "viso",
    prezzo: 19.9,
    forma: "flacone",
    colore: "#B8506A",
    etichetta: ["Siero viso", "ialuronico"],
    badge: "novita",
    descrizione: "Idrata in profondità e rimpolpa. Leggero, va sotto la crema di tutti i giorni.",
    uso: "Tre gocce su viso e collo, prima della crema.",
    ordine: 15,
  },
  {
    slug: "balsamo-labbra",
    nome: "Balsamo labbra protettivo SPF 15",
    formato: "4,8 g",
    cat: "viso",
    prezzo: 4.5,
    forma: "tubo",
    colore: "#C9473C",
    etichetta: ["Labbra", "SPF 15"],
    descrizione: "Burro di karité e vitamina E per labbra secche e screpolate.",
    uso: "Più volte al giorno, anche prima di uscire al freddo.",
    ordine: 11,
  },
  {
    slug: "crema-corpo-urea",
    nome: "Crema corpo con urea 10%",
    formato: "200 ml",
    cat: "viso",
    prezzo: 12.9,
    forma: "barattolo",
    colore: "#E07A4F",
    etichetta: ["Corpo", "urea 10%"],
    descrizione: "Per pelle molto secca, gomiti, ginocchia e talloni. Senza profumo.",
    uso: "Una volta al giorno dopo la doccia.",
    ordine: 19,
  },

  // Capelli
  {
    slug: "shampoo-uso-frequente",
    nome: "Shampoo delicato uso frequente",
    formato: "200 ml",
    cat: "capelli",
    prezzo: 7.5,
    forma: "flacone",
    etichetta: ["Shampoo", "uso frequente"],
    descrizione: "Lava senza seccare, anche ogni giorno. Adatto a tutta la famiglia.",
    uso: "Su capelli bagnati, massaggia e risciacqua.",
    ordine: 13,
  },
  {
    slug: "fiale-rinforzanti",
    nome: "Fiale rinforzanti per capelli",
    formato: "10 fiale da 6 ml",
    cat: "capelli",
    prezzo: 22.9,
    pieno: 26.9,
    forma: "scatola",
    colore: "#7A4A1E",
    etichetta: ["Fiale", "rinforzanti"],
    descrizione: "Un ciclo di trattamento nei cambi di stagione, quando i capelli si indeboliscono.",
    uso: "Una fiala due volte a settimana sul cuoio capelluto, senza risciacquo.",
    ordine: 21,
  },
  {
    slug: "kit-pidocchi",
    nome: "Lozione contro i pidocchi con pettine",
    formato: "100 ml + pettine",
    cat: "capelli",
    prezzo: 14.9,
    forma: "scatola",
    colore: "#2F8F86",
    etichetta: ["Pidocchi", "lozione + pettine"],
    badge: "consigliato",
    descrizione: "Agisce in 15 minuti e si toglie con un normale shampoo. Il pettine a denti fitti è incluso.",
    uso: "Applica sui capelli asciutti, aspetta 15 minuti, poi passa il pettine e lava.",
    ordine: 16,
  },
  {
    slug: "balsamo-districante",
    nome: "Balsamo districante",
    formato: "150 ml",
    cat: "capelli",
    prezzo: 6.9,
    forma: "tubo",
    colore: "#D08A4E",
    etichetta: ["Balsamo", "districante"],
    descrizione: "Scioglie i nodi senza appesantire. Ottimo per i capelli lunghi dei bambini.",
    uso: "Dopo lo shampoo, lascia agire un minuto e risciacqua.",
    ordine: 24,
  },

  // Mamma e bimbo
  {
    slug: "pasta-cambio-pannolino",
    nome: "Pasta lenitiva per il cambio",
    formato: "100 ml",
    cat: "bimbo",
    prezzo: 8.9,
    forma: "tubo",
    etichetta: ["Pasta", "cambio"],
    badge: "consigliato",
    descrizione: "All’ossido di zinco: protegge il sederino dagli arrossamenti. Senza profumo.",
    uso: "A ogni cambio, uno strato sottile sulla pelle pulita e asciutta.",
    ordine: 17,
  },
  {
    slug: "detergente-bagnetto",
    nome: "Detergente bagnetto corpo e capelli",
    formato: "500 ml",
    cat: "bimbo",
    prezzo: 9.5,
    pieno: 11.5,
    forma: "flacone",
    colore: "#6BB8A0",
    etichetta: ["Bagnetto", "corpo e capelli"],
    descrizione: "Lava dalla testa ai piedi senza bruciare gli occhi. Dalla nascita.",
    uso: "Poche gocce nell’acqua del bagnetto o sulla spugna.",
    ordine: 18,
  },
  {
    slug: "aspiratore-nasale",
    nome: "Aspiratore nasale per neonati",
    formato: "con 10 filtri",
    cat: "bimbo",
    prezzo: 12.9,
    forma: "scatola",
    colore: "#F08A6B",
    etichetta: ["Aspiratore", "nasale"],
    descrizione: "Libera il naso del neonato in pochi secondi. Il filtro si cambia a ogni uso.",
    uso: "Dopo qualche goccia di fisiologica, una breve aspirazione per narice.",
    ordine: 20,
  },
  {
    slug: "salviette-delicate",
    nome: "Salviette detergenti delicate",
    formato: "72 salviette",
    cat: "bimbo",
    prezzo: 3.9,
    forma: "scatola",
    colore: "#8CC7B0",
    etichetta: ["Salviette", "72 pezzi"],
    descrizione: "Con acqua al 99%, senza alcol e senza profumo. Comode fuori casa.",
    uso: "Una salvietta a ogni cambio.",
    ordine: 22,
  },

  // Igiene
  {
    slug: "collutorio-senza-alcol",
    nome: "Collutorio senza alcol",
    formato: "500 ml",
    cat: "igiene",
    prezzo: 5.9,
    forma: "flacone",
    etichetta: ["Collutorio", "senza alcol"],
    descrizione: "Gusto menta delicata, non brucia. Protegge le gengive tutti i giorni.",
    uso: "20 ml per 30 secondi dopo aver lavato i denti, senza risciacquare.",
    ordine: 23,
  },
  {
    slug: "spazzolino-morbido",
    nome: "Spazzolino setole morbide",
    formato: "2 pezzi",
    cat: "igiene",
    prezzo: 4.9,
    forma: "scatola",
    colore: "#1F6F9E",
    etichetta: ["Spazzolino", "morbido × 2"],
    descrizione: "Setole morbide arrotondate, per gengive sensibili. Testina piccola.",
    uso: "Da cambiare ogni tre mesi.",
    ordine: 26,
  },
  {
    slug: "gel-mani-igienizzante",
    nome: "Gel mani igienizzante",
    formato: "100 ml",
    cat: "igiene",
    prezzo: 3.5,
    forma: "flacone",
    colore: "#3AA5B5",
    etichetta: ["Gel mani", "igienizzante"],
    descrizione: "Si asciuga in pochi secondi, con aloe per non seccare la pelle. Formato da borsa.",
    uso: "Una noce sulle mani asciutte, strofina finché non è assorbito.",
    ordine: 25,
  },
  {
    slug: "detergente-intimo",
    nome: "Detergente intimo delicato",
    formato: "250 ml",
    cat: "igiene",
    prezzo: 6.9,
    pieno: 7.9,
    forma: "flacone",
    colore: "#C46E9B",
    etichetta: ["Intimo", "delicato"],
    descrizione: "pH 5,5, con camomilla. Per tutti i giorni e per tutta la famiglia.",
    uso: "Poco prodotto, poi risciacqua bene.",
    ordine: 27,
  },

  // Misurare e medicare
  {
    slug: "misuratore-pressione",
    nome: "Misuratore di pressione da braccio",
    formato: "con bracciale 22-42 cm",
    cat: "sanitari",
    prezzo: 44.9,
    pieno: 54.9,
    forma: "misuratore",
    etichetta: ["Pressione", "da braccio"],
    badge: "consigliato",
    descrizione:
      "Automatico, display grande e memoria per due persone. Segnala il battito irregolare. Te lo spieghiamo noi al ritiro.",
    uso: "Seduto, dopo 5 minuti di riposo, braccio appoggiato all’altezza del cuore.",
    ordine: 28,
  },
  {
    slug: "termometro-digitale",
    nome: "Termometro digitale punta flessibile",
    formato: "1 pezzo",
    cat: "sanitari",
    prezzo: 9.9,
    forma: "termometro",
    etichetta: ["Termometro", "digitale"],
    descrizione: "Misura in 10 secondi e suona quando ha finito. Punta flessibile, impermeabile.",
    uso: "Sotto l’ascella o in bocca, fino al segnale acustico.",
    ordine: 29,
  },
  {
    slug: "cerotti-assortiti",
    nome: "Cerotti assortiti resistenti all’acqua",
    formato: "40 pezzi",
    cat: "sanitari",
    prezzo: 3.9,
    forma: "scatola",
    colore: "#D5613F",
    etichetta: ["Cerotti", "40 assortiti"],
    descrizione: "Quattro misure in una scatola. Restano attaccati anche sotto la doccia.",
    uso: "Su pelle pulita e asciutta.",
    ordine: 30,
  },
  {
    slug: "saturimetro",
    nome: "Saturimetro da dito",
    formato: "con laccetto e pile",
    cat: "sanitari",
    prezzo: 24.9,
    forma: "misuratore",
    colore: "#2F7A91",
    etichetta: ["Saturimetro", "da dito"],
    descrizione: "Misura ossigeno nel sangue e battito in pochi secondi. Display ruotabile.",
    uso: "Sul dito indice, a mano ferma, senza smalto.",
    ordine: 31,
  },
  {
    slug: "ghiaccio-istantaneo",
    nome: "Ghiaccio istantaneo",
    formato: "2 buste",
    cat: "sanitari",
    prezzo: 4.5,
    forma: "scatola",
    colore: "#4A9AD4",
    etichetta: ["Ghiaccio", "istantaneo"],
    descrizione: "Si attiva schiacciando la busta, senza freezer. Per botte e distorsioni.",
    uso: "Schiaccia, agita e appoggia sulla parte per 15 minuti.",
    ordine: 32,
  },
];

export const SPEDIZIONE = {
  costo: 4.9,
  gratisDa: 39,
  giorni: "1-2 giorni lavorativi",
};

export const RITIRO = {
  testo: "Pronto in 2 ore, nei nostri orari",
};

const EURO = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" });
const EURO_TONDO = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
/** 7,90 € resta 7,90 €; 39 € non diventa 39,00 €. */
export const euro = (n: number) => (Number.isInteger(n) ? EURO_TONDO : EURO).format(n);

export const categoria = (id: IdCategoria) => CATEGORIE.find((c) => c.id === id)!;
export const prodotto = (slug: string) => PRODOTTI.find((p) => p.slug === slug);
export const coloreDi = (p: Prodotto) => p.colore ?? categoria(p.cat).colore;
export const sconto = (p: Prodotto) => (p.pieno ? Math.round((1 - p.prezzo / p.pieno) * 100) : 0);

export const OFFERTE = PRODOTTI.filter((p) => p.pieno);
/** I classici del banco: i più chiesti tra quelli non in offerta, così le due file non si ripetono. */
export const PIU_SCELTI = PRODOTTI.filter((p) => !p.pieno)
  .sort((a, b) => a.ordine - b.ordine)
  .slice(0, 8);
export const perCategoria = (id: IdCategoria) => PRODOTTI.filter((p) => p.cat === id);
