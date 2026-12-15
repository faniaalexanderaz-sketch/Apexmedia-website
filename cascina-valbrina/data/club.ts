// Wine club: abbonamento finto. Importi in centesimi.

export const FORMULE = [
  {
    id: "tre",
    nome: "Cassetta da 3",
    bottiglie: 3,
    prezzo: 4500,
    testo: "Tre bottiglie scelte da Lucia ogni trimestre, una sempre in anteprima.",
  },
  {
    id: "sei",
    nome: "Cassa da 6",
    bottiglie: 6,
    prezzo: 8400,
    testo: "Sei bottiglie: le tre della cassetta più una Barbera Superiore e due a sorpresa dalla cantina.",
  },
] as const;

export const VANTAGGI = [
  { titolo: "Le annate prima dello shop", testo: "Ricevi ogni vino nuovo un mese prima che lo mettiamo in vendita." },
  { titolo: "Spedizione compresa", testo: "Nel prezzo, sempre. A marzo, giugno, settembre e dicembre." },
  { titolo: "10% su tutto lo shop", testo: "Anche sulle casse da 6, oltre allo sconto della cassa." },
  { titolo: "Una degustazione per due all'anno", testo: "Quando vuoi, su qualsiasi turno libero." },
  { titolo: "Ti fermi quando vuoi", testo: "Salti un trimestre o smetti con un'email, senza penali." },
] as const;

export const PREFERENZE = [
  { id: "misto", nome: "Misto, come viene" },
  { id: "rossi", nome: "Solo rossi" },
  { id: "freschi", nome: "Più bianchi e bolle" },
] as const;
