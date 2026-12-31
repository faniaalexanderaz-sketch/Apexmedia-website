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

export const PIANI: { id: IdPiano; nome: string }[] = [
  { id: "T", nome: "Piano terra" },
  { id: "1", nome: "Primo piano" },
  { id: "2", nome: "Secondo piano" },
  { id: "3", nome: "Terzo piano" },
  { id: "M", nome: "Mansarda" },
];

/** Testi della home, dall'alto in basso come la facciata. */
export const HOME = {
  titolo: "Dodici camere in un palazzo del 1871",
  testo: "Boutique hotel nel centro di Alessandria, a 8 minuti a piedi dalla stazione. Tocca un piano e guarda le camere.",
  suite: {
    titolo: "Terzo piano: tre suite sui tetti",
    testo: "Stanno sotto le travi. Una ha la terrazza dei limoni, una due finestre sui coppi, una il camino di marmo.",
  },
  affrescate: {
    titolo: "Secondo piano: quattro soffitti dipinti",
    testo: "Sono ancora quelli del 1871: un cielo, le rondini, un pergolato, ghirlande di fiori. Restaurati senza coprire le crepe.",
  },
  classiche: {
    titolo: "Primo piano: cinque classiche",
    testo: "Parquet a spina di pesce, graniglia originale e persiane verdi. Da 14 a 20 metri quadri, sul cortile o sulla via.",
  },
  colazione: {
    titolo: "La colazione è in cortile",
    testo: "Inclusa per tutti, dalle 7:30 alle 10:30. Da aprile a ottobre ai tavolini di marmo sotto il fico, d'inverno nella sala delle stufe.",
  },
  biblioteca: {
    titolo: "In mansarda, 1.400 libri",
    testo: "Romanzi, atlanti e guide del Monferrato della famiglia che ha costruito il palazzo. Si prende un libro, si lascia un libro. Fino a mezzanotte, per tutti gli ospiti.",
  },
  cancellazione: "Cancelli gratis fino a 48 ore prima con la tariffa Flessibile.",
} as const;
