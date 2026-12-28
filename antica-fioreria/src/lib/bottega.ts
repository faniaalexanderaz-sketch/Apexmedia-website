/* I dati della bottega: scritti una volta sola. Dove un dato manca c'è null e nel sito compare [DA CONFERMARE]. */
export const BOTTEGA = {
  nome: "Antica Fioreria del Centro",
  luogo: "Alessandria, dal 1953",
  via: "Via Emilio Faà di Bruno 6",
  citta: "Alessandria",
  cap: null as string | null,           // [DA CONFERMARE]
  orari: "Da martedì a domenica, 8:30–19:30",
  chiusura: "Lunedì chiuso",
  telefono: "327 337 0547",
  telefonoLink: "+393273370547",
  whatsapp: "393273370547",
  email: "info@anticafioreriadelcentro.it",
  partitaIva: "IT01689910063",
  ragioneSociale: null as string | null, // [DA CONFERMARE]
  rea: null as string | null,            // [DA CONFERMARE]
  pec: null as string | null,            // [DA CONFERMARE]
  dominio: "https://anticafioreriadelcentro.it",
  mappa: "https://www.google.com/maps/search/?api=1&query=Antica+Fioreria+del+Centro+Via+Emilio+Fa%C3%A0+di+Bruno+6+Alessandria",
};

export function whatsapp(testo: string): string {
  return `https://wa.me/${BOTTEGA.whatsapp}?text=${encodeURIComponent(testo)}`;
}

/** Il sito è indicizzabile solo sul dominio vero. Anteprime e prove restano fuori dai motori di ricerca. */
export function indicizzabile(): boolean {
  const host = (process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "").toLowerCase();
  return process.env.VERCEL_ENV === "production" && /(^|\.)anticafioreriadelcentro\.it$/.test(host);
}
