// Guide editoriali per la ricerca organica. Ogni guida porta a una categoria e a pochi prodotti.
import type { Blocco } from "@/components/pagina/Pagina";

export interface Guida {
  slug: string;
  titoloSeo: string;
  titolo: string;
  etichetta: string;
  descrizione: string;
  atmo: string;
  aggiornata: string;
  lettura: number;
  blocchi: Blocco[];
  faq: { d: string; r: string }[];
  prodotti: string[];
  cta: { testo: string; href: string };
}

export const GUIDE: Guida[] = [
  {
    slug: "come-servire-il-caviale",
    titoloSeo: "Come servire il caviale: temperatura, cucchiaino, dosi e abbinamenti",
    titolo: "Come servire il caviale",
    etichetta: "Guida · Caviale",
    descrizione: "Temperatura, quanto prima aprire la latta, quale cucchiaino usare, quanti grammi a persona e cosa servire accanto. Tutto quello che serve per non sprecare un grammo.",
    atmo: "#0B1724",
    aggiornata: "2026-11-20",
    lettura: 5,
    blocchi: [
      {
        titolo: "Prima di aprire: freddo, ma non ghiacciato",
        testo: [
          "Il caviale si conserva tra 0 e 4 °C, nella parte più fredda del frigorifero (il ripiano in basso, sopra il cassetto delle verdure). Mai in freezer: il congelamento rompe le uova e le rende acquose.",
          "Togli la latta dal frigorifero 10 minuti prima di servirla, ancora chiusa. Bastano a far emergere i profumi senza perdere la consistenza.",
        ],
      },
      {
        titolo: "Sul ghiaccio, nella sua latta",
        testo: [
          "Servilo nella latta originale, appoggiata su ghiaccio tritato: così resta a temperatura per tutto il servizio. Una coppa a doppia parete fa lo stesso lavoro con più eleganza.",
          "Non trasferirlo in un'altra ciotola e non mescolarlo: ogni passaggio schiaccia qualche uovo.",
        ],
      },
      {
        titolo: "Il cucchiaino: madreperla, corno o oro",
        testo: [
          "L'argento e l'acciaio reagiscono con il caviale e lasciano una nota metallica. Usa madreperla, corno, legno o oro. Preleva dal bordo verso il centro, senza premere.",
        ],
      },
      {
        titolo: "Quanto caviale a persona",
        elenco: [
          "Assaggio o aperitivo: 10–15 g a persona",
          "Antipasto con accompagnamenti: 20–30 g a persona",
          "Degustazione protagonista: 50 g a persona",
        ],
        testo: ["Per quattro persone, una latta da 100 g è la scelta più comune."],
      },
      {
        titolo: "Cosa servire accanto",
        testo: [
          "Il caviale di qualità non ha bisogno di niente. Se vuoi accompagnarlo, scegli sapori neutri che non coprono: blinis tiepidi, patate novelle bollite, pane bianco tostato senza burro salato, un velo di crème fraîche.",
          "Evita limone, cipolla e uovo sodo: nascono per mascherare caviali di scarsa qualità.",
        ],
      },
      {
        titolo: "L'assaggio puro",
        testo: [
          "Il modo migliore per giudicarlo: una piccola quantità sul dorso della mano, tra pollice e indice. La pelle lo porta alla temperatura giusta. Lascia che le uova si rompano contro il palato, senza masticare.",
        ],
      },
      {
        titolo: "Dopo l'apertura",
        testo: [
          "Una latta aperta va consumata entro 48 ore. Se avanza, livella la superficie, coprila a contatto con pellicola, richiudi e riporta subito a 0–4 °C.",
        ],
      },
    ],
    faq: [
      { d: "Posso usare un cucchiaino d'argento?", r: "Meglio di no: l'argento ossida a contatto con il caviale e ne altera il gusto. Madreperla, corno o oro sono neutri." },
      { d: "Quanto tempo prima va tolto dal frigorifero?", r: "Circa 10 minuti, a latta chiusa. Poi va servito su ghiaccio." },
      { d: "Si può congelare il caviale?", r: "No. Il congelamento rompe la membrana delle uova e cambia la consistenza in modo irreversibile." },
      { d: "Quanto dura una latta chiusa?", r: "Fino alla data indicata in etichetta, se conservata sempre tra 0 e 4 °C. Ogni nostra latta riporta il lotto e il codice CITES." },
    ],
    prodotti: ["oscietra-royal", "beluga", "cucchiaini-madreperla", "coppa-ghiaccio"],
    cta: { testo: "Scegli il tuo caviale", href: "/boutique/caviale" },
  },
  {
    slug: "differenza-beluga-oscietra",
    titoloSeo: "Differenza tra caviale Beluga e Oscietra: gusto, grani, prezzo",
    titolo: "Beluga o Oscietra?",
    etichetta: "Guida · Caviale",
    descrizione: "Due storioni diversi, due caviali diversi. Come cambiano grani, colore, gusto e prezzo, e quale scegliere per l'occasione.",
    atmo: "#0B1724",
    aggiornata: "2026-11-20",
    lettura: 6,
    blocchi: [
      {
        titolo: "In breve",
        elenco: [
          "Beluga (Huso huso): grani grandi, burroso e delicato, finale lunghissimo. Lo storione matura in 18–20 anni.",
          "Oscietra (Acipenser gueldenstaedtii): grani medi, nota di nocciola, più deciso. Lo storione matura in 8–12 anni.",
          "Il prezzo segue gli anni di attesa: per questo il Beluga costa circa il doppio.",
        ],
      },
      {
        titolo: "I grani",
        testo: [
          "Il Beluga ha le uova più grandi tra i caviali d'allevamento: oltre 3 mm, morbide, con una membrana sottile che si scioglie quasi da sola. L'Oscietra sta tra 2,5 e 3 mm, con una membrana più consistente che fa \"scoppiare\" il grano contro il palato.",
        ],
      },
      {
        titolo: "Il colore",
        testo: [
          "Il Beluga va dal grigio perla al grigio antracite. L'Oscietra ha una gamma più calda: dal bruno all'ambra, fino all'oro nelle selezioni più chiare. Il colore non indica la qualità: indica l'età e la genetica dello storione.",
        ],
      },
      {
        titolo: "Il gusto",
        testo: [
          "Beluga: cremoso, quasi lattico, sapidità leggera e un finale che dura. È il caviale da assaggiare puro.",
          "Oscietra: nocciola, frutta secca, una sapidità più presente. Regge meglio un accompagnamento, come blinis o patate.",
        ],
      },
      {
        titolo: "Quale scegliere",
        elenco: [
          "Per una degustazione pura o un regalo memorabile: Beluga",
          "Per un antipasto per più persone: Oscietra",
          "Per capire cosa preferisci: un trio di assaggio con tre caviali a confronto",
        ],
      },
      {
        titolo: "Come leggere l'etichetta CITES",
        testo: [
          "Ogni latta di caviale venduta legalmente porta un codice CITES. Il formato è: specie / origine / paese / anno / stabilimento / lotto.",
          "La specie è un codice di tre lettere: HUS per Beluga, GUE per Oscietra, BAE per Siberian, STE per Sevruga, DAU per Kaluga. La lettera C indica l'origine da allevamento. Se il codice manca, il caviale non è tracciabile.",
        ],
      },
    ],
    faq: [
      { d: "Il Beluga è sempre migliore dell'Oscietra?", r: "No, è diverso. Il Beluga è più delicato e cremoso, l'Oscietra più deciso e con note di nocciola. Molti intenditori preferiscono il secondo." },
      { d: "Perché il Beluga costa di più?", r: "Lo storione Beluga impiega 18–20 anni a produrre le uova, contro gli 8–12 dell'Oscietra. Anni di allevamento in più, prezzo più alto." },
      { d: "Esiste ancora il Beluga selvaggio?", r: "Il commercio di caviale Beluga selvaggio è di fatto bloccato dalle quote CITES. Il Beluga in commercio legale è d'allevamento, con codice di origine C." },
    ],
    prodotti: ["beluga", "oscietra-royal", "degustazione-tre-caviali", "kaluga-imperial"],
    cta: { testo: "Confronta i caviali", href: "/boutique/caviale" },
  },
  {
    slug: "come-tagliare-il-jamon",
    titoloSeo: "Come tagliare il jamón ibérico: attrezzi, posizione e fette perfette",
    titolo: "Come tagliare il jamón",
    etichetta: "Guida · Ibérico",
    descrizione: "Da che lato iniziare, come tenere il coltello, quanto spesse le fette e come conservare la coscia tra un taglio e l'altro.",
    atmo: "#4E1712",
    aggiornata: "2026-11-20",
    lettura: 7,
    blocchi: [
      {
        titolo: "Cosa ti serve",
        elenco: [
          "Un jamonero: il supporto che tiene ferma la coscia",
          "Un coltello da jamón: lama lunga, stretta e flessibile",
          "Un coltello corto e rigido per lavorare vicino all'osso",
          "Un acciaino per mantenere il filo",
        ],
      },
      {
        titolo: "Da che lato iniziare",
        testo: [
          "Se la coscia verrà finita in poche settimane, parti dalla maza, la parte più larga e succosa: la zampa va verso l'alto.",
          "Se la consumerai più lentamente, parti dalla babilla (zampa verso il basso), più magra: così la maza resta protetta e non si asciuga.",
        ],
      },
      {
        titolo: "Prepara la superficie",
        testo: [
          "Togli cotenna e grasso esterno giallo solo nella zona che taglierai nei prossimi giorni, fino a vedere il grasso bianco e la carne. Tieni da parte qualche pezzo di grasso: servirà per coprire il taglio.",
        ],
      },
      {
        titolo: "La fetta giusta",
        testo: [
          "Fette sottili, quasi trasparenti, lunghe 5–6 cm, con un filo di grasso: è lì che sta il profumo della ghianda. Taglia con movimenti lunghi e paralleli, tenendo la superficie piana, sempre con la mano libera lontana dalla traiettoria della lama.",
          "Vicino all'osso usa il coltello corto per ricavare piccoli pezzi: sono perfetti a cubetti o in cucina.",
        ],
      },
      {
        titolo: "Servire",
        testo: [
          "Il jamón si serve a temperatura ambiente, tra 22 e 25 °C, appena tagliato. Il grasso deve diventare lucido e quasi trasparente. Disponi le fette in un solo strato, su un piatto a temperatura ambiente.",
        ],
      },
      {
        titolo: "Conservare tra un taglio e l'altro",
        testo: [
          "Copri la superficie tagliata con i pezzi di grasso tenuti da parte e un panno di cotone pulito. Tieni la coscia in un luogo fresco e asciutto, lontano da luce e fonti di calore, non in frigorifero. Una volta aperta, si consuma al meglio entro 3–4 settimane.",
          "Non hai tempo o mani esperte? Puoi scegliere il jamón già affettato a coltello, sottovuoto, oppure prenotare un maestro cortador per il tuo evento.",
        ],
      },
    ],
    faq: [
      { d: "Il jamón va in frigorifero?", r: "La coscia intera no: luogo fresco e asciutto. Le buste di jamón affettato sì, ma vanno aperte 30 minuti prima di servirle." },
      { d: "Quanto dura una coscia aperta?", r: "Al meglio 3–4 settimane, coprendo sempre il taglio con il suo grasso e un panno." },
      { d: "Quanti chili di jamón netto si ottengono da una coscia?", r: "Circa la metà del peso: da una coscia di 8 kg si ricavano in media 4 kg di prodotto affettato." },
      { d: "La muffa sulla cotenna è normale?", r: "Sì, una muffa bianca o verdastra sulla parte esterna è tipica della stagionatura naturale. Si rimuove con un panno leggermente unto d'olio." },
    ],
    prodotti: ["jamon-cinco-jotas", "jamonero", "coltello-jamon", "jamon-affettato-coltello"],
    cta: { testo: "Scegli il tuo jamón", href: "/boutique/iberico" },
  },
];

export function getGuida(slug: string) {
  return GUIDE.find((g) => g.slug === slug);
}
