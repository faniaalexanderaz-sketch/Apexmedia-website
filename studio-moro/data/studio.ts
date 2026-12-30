// Studio inventato per il portfolio di Apex Media: nomi, numeri e indirizzo non sono reali.

export const STUDIO = {
  nome: "Studio Dentistico Maffei",
  breve: "Studio Maffei",
  via: "Corso Roma 41",
  piano: "primo piano, ascensore",
  cap: "15121",
  citta: "Alessandria",
  provincia: "AL",
  lat: 44.9128,
  lng: 8.6153,
  telefono: "0131 000 418",
  telefonoLink: "+390131000418",
  urgenze: "0131 000 419",
  urgenzeLink: "+390131000419",
  email: "segreteria@studiomaffei.example",
  sito: "https://studio-dentistico-maffei.vercel.app",
  direttore: "Dott. Lorenzo Maffei",
  albo: "Iscrizione Albo Odontoiatri di Alessandria n. 0000 (numero finto, demo)",
  piva: "P.IVA 00000000000 (demo)",
} as const;

export const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
export const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

/** Orari dello studio (minuti dalla mezzanotte), indice = giorno della settimana. */
export const ORARI_STUDIO: (readonly [number, number] | null)[] = [
  null,
  [510, 1170],
  [510, 1170],
  [510, 1170],
  [510, 1170],
  [510, 1170],
  [540, 780],
];

export const ORARI_TESTO = [
  { giorni: "Lunedì – venerdì", ore: "8:30 – 19:30" },
  { giorni: "Sabato", ore: "9:00 – 13:00" },
  { giorni: "Domenica", ore: "chiuso" },
];

/** Chiusure dello studio (YYYY-MM-DD). */
export const CHIUSURE = ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06"];

export const ARRIVO = [
  { titolo: "In auto", testo: "Parcheggio convenzionato Piazza Garibaldi, 3 minuti a piedi: la prima ora la paga lo studio, chiedi il talloncino in segreteria." },
  { titolo: "In autobus", testo: "Fermata Corso Roma / Piazzetta della Lega, linee 1 e 3, a 80 metri." },
  { titolo: "Dalla stazione", testo: "12 minuti a piedi da Alessandria Centrale, lungo Corso Roma." },
  { titolo: "Accessibilità", testo: "Ingresso senza gradini, ascensore fino allo studio, bagno attrezzato. Una delle sale ha la poltrona che si abbassa per il trasferimento dalla carrozzina." },
];
