// Testi del racconto: origini (3 annate) e stagioni.

export const ANNATE = [
  {
    anno: 1931,
    titolo: "Tre ettari e una stalla",
    testo:
      "Giovanni Cerrato compra la cascina con i risparmi di dieci anni da muratore a Torino. Tre ettari di Barbera e Grignolino, una stalla con due buoi. L'uva va venduta sfusa, il vino in damigiana alle osterie di Casale.",
    foto: "/foto/viti-vecchie.jpg",
    didascalia: "Ceppi del 1958 al Bricco del Pozzo: li ha piantati Giovanni.",
  },
  {
    anno: 1978,
    titolo: "La prima etichetta",
    testo:
      "Pietro e Ines riaprono l'infernot, la cantina scavata a mano nella pietra da cantoni sotto la casa, e imbottigliano la prima Barbera: 2.400 bottiglie, etichetta scritta a mano. Comprano i Ronchi di San Lorenzo e arrivano a nove ettari.",
    foto: "/foto/cantina.jpg",
    didascalia: "L'infernot: 13 °C tutto l'anno, senza impianti.",
  },
  {
    anno: 2011,
    titolo: "Lucia torna a casa",
    testo:
      "Lucia, la nipote, torna dalla scuola enologica di Alba. Smette con il diserbo, lascia l'erba tra i filari e pianta Pinot nero e Chardonnay sul Bric Cerreto, il punto più fresco. La prima bottiglia di metodo classico esce nel 2016.",
    foto: "/foto/vendemmia.jpg",
    didascalia: "Vendemmia a mano, in cassette da 18 kg.",
  },
] as const;

export const STAGIONI = [
  {
    id: "inverno",
    nome: "Inverno",
    mesi: "dicembre – febbraio",
    lavoro: "Potatura",
    testo:
      "Si pota a Guyot: su ogni ceppo resta un solo tralcio, legato al filo con il salice. Due persone, un mese e mezzo. In cantina la Barbera Superiore riposa nelle botti grandi.",
    foto: "/foto/stagione-inverno.jpg",
  },
  {
    id: "primavera",
    nome: "Primavera",
    mesi: "marzo – maggio",
    lavoro: "Germogli",
    testo:
      "A inizio aprile la vite germoglia. A maggio si toglie a mano un germoglio su tre, quelli doppi o troppo bassi. L'erba tra i filari si taglia a file alterne, così i fiori restano per le api.",
    foto: "/foto/stagione-primavera.jpg",
  },
  {
    id: "estate",
    nome: "Estate",
    mesi: "giugno – agosto",
    lavoro: "Foglie e grappoli",
    testo:
      "Si sfoglia il lato a est, per dare aria ai grappoli senza bruciarli. A luglio al Bricco del Pozzo si taglia un grappolo su due. Ad agosto l'uva cambia colore: è l'invaiatura.",
    foto: "/foto/stagione-estate.jpg",
  },
  {
    id: "autunno",
    nome: "Autunno",
    mesi: "settembre – novembre",
    lavoro: "Vendemmia",
    testo:
      "Pinot nero e Chardonnay a fine agosto, Dolcetto e Grignolino a metà settembre, la Barbera Superiore per ultima, a metà ottobre. Tutto a mano. Poi le foglie della Barbera diventano rosse.",
    foto: "/foto/stagione-autunno.jpg",
  },
] as const;
