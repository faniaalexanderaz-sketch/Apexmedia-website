// Palazzo Gaia: attività inventata per una demo di Apex Media. Tutti i dati sono di fantasia.

export const PALAZZO = {
  nome: "Palazzo Gaia",
  sottotitolo: "12 camere in centro",
  indirizzo: "Via Plana 21",
  cap: "15121",
  citta: "Alessandria",
  provincia: "AL",
  telefono: "+39 0131 000 021",
  telefonoLink: "tel:+390131000021",
  email: "ricevimento@palazzogaia.example",
  url: "https://palazzo-gaia.vercel.app",
  costruito: 1871,
  aperto: 2019,
  checkIn: "dalle 15:00 alle 23:00",
  checkOut: "entro le 11:00",
  ricevimento: "dalle 7:00 alle 23:00, poi il portiere di notte",
  colazione: "dalle 7:30 alle 10:30, in cortile da aprile a ottobre, nella sala delle stufe d'inverno",
  biblioteca: "aperta a tutti gli ospiti fino a mezzanotte",
  stazione: "8 minuti a piedi dalla stazione di Alessandria",
  coordinate: { lat: 44.9128, lng: 8.6146 },
} as const;

export type IdPiano = "T" | "1" | "2" | "3" | "M";

export type Piano = {
  id: IdPiano;
  /** Come compare sul quadrante e sul bottone. */
  sigla: string;
  nome: string;
  /** Riga corta sopra il titolo. */
  occhiello: string;
  /** Titolo grande: gli a capo sono voluti (\n). */
  titolo: string;
  testo: string;
  /** Foto che si vedono dalla cabina quando le porte si aprono (in ordine). */
  vedute: string[];
  /** Fatti brevi del piano (orari, numeri). */
  note?: { etichetta: string; valore: string }[];
};

export const PIANI: Piano[] = [
  {
    id: "T",
    sigla: "T",
    nome: "Piano terra",
    occhiello: "Piano terra · Androne, cortile, colazione",
    titolo: "Si entra dal portone.\nSi fa colazione\nin cortile.",
    testo:
      "Il portone di Via Plana dà sull'androne con lo scalone in pietra di Luserna e, in fondo, sul cortile. Lì ci sono quattro tavolini di marmo, un fico e il gelsomino sul muro a sud: la colazione si serve all'aperto da aprile a ottobre.",
    vedute: ["androne", "cortile", "colazione"],
    note: [
      { etichetta: "Colazione", valore: "7:30 – 10:30" },
      { etichetta: "Ricevimento", valore: "7:00 – 23:00" },
      { etichetta: "Check-in", valore: "15:00 – 23:00" },
    ],
  },
  {
    id: "1",
    sigla: "1",
    nome: "Primo piano",
    occhiello: "1° piano · Le Classiche",
    titolo: "Cinque camere,\ncinque letti\ndiversi.",
    testo:
      "Parquet a spina di pesce, graniglia originale, un balconcino sulla via. Sono le camere più raccolte del palazzo: da 14 a 20 metri quadri, tutte con le persiane verdi che si aprono sul cortile o sulla strada.",
    vedute: ["camera-101-a", "camera-103-a", "camera-104-a"],
  },
  {
    id: "2",
    sigla: "2",
    nome: "Secondo piano",
    occhiello: "2° piano · Le Affrescate",
    titolo: "Il soffitto\nè la prima cosa\nche vedi.",
    testo:
      "Al piano nobile i soffitti sono ancora quelli dipinti nel 1871: un cielo con le nuvole, le rondini, un pergolato di vite, ghirlande di fiori. Li abbiamo restaurati senza coprire le crepe.",
    vedute: ["camera-201-a", "camera-202-a", "camera-203-a"],
  },
  {
    id: "3",
    sigla: "3",
    nome: "Terzo piano",
    occhiello: "3° piano · Suite e terrazza",
    titolo: "In alto,\ni tetti\ndi Alessandria.",
    testo:
      "Tre suite sotto le travi, una con la terrazza dei limoni e una con il camino di marmo. Da qui si vedono i coppi, i comignoli e il campanile in fondo: al tramonto la terrazza comune è aperta a tutti gli ospiti.",
    vedute: ["camera-301-a", "terrazza", "camera-303-a"],
  },
  {
    id: "M",
    sigla: "M",
    nome: "Mansarda",
    occhiello: "Mansarda · La biblioteca",
    titolo: "Sotto le travi,\n1.400 libri\ne due poltrone.",
    testo:
      "L'ultima fermata è la biblioteca della famiglia che ha costruito il palazzo: romanzi, atlanti, guide del Monferrato. Si prende un libro, si lascia un libro. È aperta fino a mezzanotte e non c'è niente da prenotare.",
    vedute: ["biblioteca"],
    note: [
      { etichetta: "Libri", valore: "circa 1.400" },
      { etichetta: "Aperta", valore: "fino alle 24:00" },
    ],
  },
];
