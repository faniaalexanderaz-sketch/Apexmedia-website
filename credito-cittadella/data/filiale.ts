/** Dati della filiale inventata. Tutti i numeri sono dimostrativi: non chiamarli. */
export const BANCA = {
  nome: "Credito Cittadella",
  filiale: "Filiale di Alessandria Centro",
  indirizzo: "Via dei Mercanti di Lana 12",
  cap: "15121",
  citta: "Alessandria",
  provincia: "AL",
  palazzo: "Palazzo Merlani",
  telefono: "0131 000 451",
  telefonoConsulenza: "0131 000 452",
  bloccoCarte: "800 000 427",
  bloccoCarteEstero: "+39 0131 000 427",
  email: "alessandria.centro@esempio-credito-cittadella.it",
  geo: { lat: 44.9126, lng: 8.6155 },
} as const;

/** Minuti dalla mezzanotte. */
export type Fascia = { apre: number; chiude: number };
export const m = (h: number, min = 0) => h * 60 + min;

/** Sportello: lun–ven 8:30–13:30 e 14:45–16:00. */
export const SPORTELLO: Fascia[] = [
  { apre: m(8, 30), chiude: m(13, 30) },
  { apre: m(14, 45), chiude: m(16) },
];

/** Consulenza su appuntamento: lun–ven 8:30–13:30 e 14:30–18:00. */
export const CONSULENZA: Fascia[] = [
  { apre: m(8, 30), chiude: m(13, 30) },
  { apre: m(14, 30), chiude: m(18) },
];

/** Giorni lavorativi: 1 = lunedì … 5 = venerdì. */
export const GIORNI_APERTURA = [1, 2, 3, 4, 5];

export const ORARI_TESTO = [
  { cosa: "Sportello (cassa, assegni, bonifici)", quando: "Lun–ven 8:30–13:30 e 14:45–16:00" },
  { cosa: "Consulenza su appuntamento", quando: "Lun–ven 8:30–18:00" },
  { cosa: "Bancomat e versamenti", quando: "Tutti i giorni, 24 ore su 24" },
  { cosa: "Sala cassette di sicurezza", quando: "Lun–ven 9:00–13:00, su appuntamento" },
];
