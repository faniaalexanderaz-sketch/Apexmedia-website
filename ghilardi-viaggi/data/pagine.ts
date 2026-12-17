/* Le 18 pagine del passaporto, nell'ordine in cui si sfogliano, e le 8 linguette dell'indice. */

export const PAGINE = [
  { id: "indice", titolo: "Indice", sezione: "dati" },
  { id: "dati", titolo: "Pagina dati", sezione: "dati" },
  { id: "consulenti", titolo: "Consulenti", sezione: "agenzia" },
  { id: "servizi", titolo: "Servizi", sezione: "agenzia" },
  { id: "visti-1", titolo: "Visti, prima pagina", sezione: "visti" },
  { id: "viaggio-1", titolo: "Scheda del viaggio", sezione: "visti" },
  { id: "visti-2", titolo: "Visti, seconda pagina", sezione: "visti" },
  { id: "viaggio-2", titolo: "Scheda del viaggio", sezione: "visti" },
  { id: "nozze", titolo: "Viaggi di nozze", sezione: "nozze" },
  { id: "lista", titolo: "Lista nozze", sezione: "nozze" },
  { id: "gruppi", titolo: "Tour di gruppo", sezione: "gruppi" },
  { id: "partenze", titolo: "Partenze 2027", sezione: "gruppi" },
  { id: "su-misura", titolo: "Viaggi su misura", sezione: "misura" },
  { id: "preventivo", titolo: "Richiesta di preventivo", sezione: "misura" },
  { id: "sede", titolo: "Sede e orari", sezione: "appuntamento" },
  { id: "appuntamento", titolo: "Appuntamento", sezione: "appuntamento" },
  { id: "note", titolo: "Note", sezione: "note" },
  { id: "richieste", titolo: "Le vostre richieste", sezione: "note" },
] as const;

export type IdPagina = (typeof PAGINE)[number]["id"];
export type IdSezione = (typeof PAGINE)[number]["sezione"];

export const N_PAGINE = PAGINE.length;
export const indiceDi = (id: IdPagina) => PAGINE.findIndex((p) => p.id === id);

/* tinta: una delle quattro tinte di palette (carta, oro, blu, bordeaux) */
export const SEZIONI: { id: IdSezione; etichetta: string; breve: string; pagina: IdPagina; tinta: "carta" | "oro" | "blu" | "bordeaux" }[] = [
  { id: "dati", etichetta: "Dati", breve: "Dati", pagina: "indice", tinta: "carta" },
  { id: "agenzia", etichetta: "Consulenti", breve: "Consulenti", pagina: "consulenti", tinta: "oro" },
  { id: "visti", etichetta: "Viaggi", breve: "Viaggi", pagina: "visti-1", tinta: "blu" },
  { id: "nozze", etichetta: "Nozze", breve: "Nozze", pagina: "nozze", tinta: "bordeaux" },
  { id: "gruppi", etichetta: "Gruppi", breve: "Gruppi", pagina: "gruppi", tinta: "oro" },
  { id: "misura", etichetta: "Preventivo", breve: "Preventivo", pagina: "su-misura", tinta: "blu" },
  { id: "appuntamento", etichetta: "Appuntamento", breve: "Appuntamento", pagina: "sede", tinta: "bordeaux" },
  { id: "note", etichetta: "Note", breve: "Note", pagina: "note", tinta: "carta" },
];
