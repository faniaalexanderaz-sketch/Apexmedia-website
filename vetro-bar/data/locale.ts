// Dati del locale. Per un cliente vero si cambiano qui (e negli altri file di /data).

export const LOCALE = {
  nome: "Vetro",
  sottotitolo: "Bar & Club",
  via: "Via Vochieri 58",
  cap: "15121",
  citta: "Alessandria",
  telefono: "0131 000 724",
  telefonoLink: "+390131000724",
  email: "ciao@vetro.demo",
  coordinate: { lat: 44.9137, lng: 8.6146 },
  apex: "https://infoapex.eu",
  instagram: "@vetro.al",
};

/** Fasce orarie: 0 = domenica. "a" oltre le 24 vuol dire notte del giorno dopo (27:00 = 3:00). */
export const ORARI: Record<number, { da: string; a: string }> = {
  0: { da: "08:00", a: "20:00" },
  1: { da: "07:00", a: "21:00" },
  2: { da: "07:00", a: "21:00" },
  3: { da: "07:00", a: "21:00" },
  4: { da: "07:00", a: "21:00" },
  5: { da: "07:00", a: "27:00" },
  6: { da: "07:00", a: "27:00" },
};

/** Giorni di chiusura fissi (MM-DD). */
export const CHIUSURE = ["12-25", "01-01"];

export const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
export const GIORNI_BREVI = ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"];
export const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
export const MESI_LUNGHI = [
  "gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno",
  "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre",
];

export const ORARI_TESTO = [
  { giorni: "Lunedì – giovedì", ore: "7:00 – 21:00", nota: "Colazione, pranzo veloce, aperitivo" },
  { giorni: "Venerdì – sabato", ore: "7:00 – 3:00", nota: "Dalle 23:30 DJ set, la sala diventa pista" },
  { giorni: "Domenica", ore: "8:00 – 20:00", nota: "Colazione lunga fino alle 12" },
];

export const REGOLE = [
  { titolo: "Lista entro le 23:30", testo: "Chi è in lista entra a 10 € con un drink. Dopo le 23:30 la lista si chiude e alla porta si paga 15 €." },
  { titolo: "Solo maggiorenni la sera", testo: "Venerdì e sabato dalle 21 entra solo chi ha 18 anni. Il documento lo chiediamo davvero, anche se ne dimostri 40." },
  { titolo: "Dress code", testo: "Niente canottiere da palestra e niente infradito. Il resto è affar tuo." },
  { titolo: "Si esce, non si rientra", testo: "Dopo l'1:30 chi esce non rientra. Per fumare c'è il cortile, con la stufa." },
];

export const COME_ARRIVARE = [
  { come: "A piedi", testo: "6 minuti da Piazza della Libertà, 12 dalla stazione." },
  { come: "In auto", testo: "Parcheggio di Piazza Garibaldi a 300 metri. Dopo le 20 è gratis." },
  { come: "La sera tardi", testo: "Radio taxi: 0131 000 100. Lo chiamiamo noi al bancone, se serve." },
];
