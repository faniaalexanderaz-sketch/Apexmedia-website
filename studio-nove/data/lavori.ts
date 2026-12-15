export type Filtro = "Colore" | "Taglio" | "Uomo" | "Sposa";
export const FILTRI: Filtro[] = ["Colore", "Taglio", "Uomo", "Sposa"];

export type Lavoro = {
  foto: string;
  alt: string;
  filtro: Filtro;
  tecnica: string;
  stylist: string;
  tempo: string;
  /** forma nella griglia editoriale */
  forma: "alta" | "larga" | "quadra";
};

export const LAVORI: Lavoro[] = [
  { foto: "/img/l-fashion.webp", alt: "Capelli mossi in sfumature viola, blu e verde, visti da dietro", filtro: "Colore", tecnica: "Fashion multicolore su schiaritura", stylist: "Irene", tempo: "5 h, due sedute", forma: "alta" },
  { foto: "/img/l-pixie.webp", alt: "Ritratto in bianco e nero di una donna con un taglio pixie", filtro: "Taglio", tecnica: "Pixie scalato a forbice", stylist: "Marco", tempo: "45 min", forma: "larga" },
  { foto: "/img/l-sposa-forcine.webp", alt: "Mani della stylist che fissano un raccolto con le forcine", filtro: "Sposa", tecnica: "Raccolto morbido da cerimonia", stylist: "Irene", tempo: "1 h 15", forma: "larga" },
  { foto: "/img/l-lavanda.webp", alt: "Capelli lunghi lavanda, mossi, sguardo verso il basso", filtro: "Colore", tecnica: "Lavanda pastello su base platino", stylist: "Irene", tempo: "4 h", forma: "alta" },
  { foto: "/img/l-uomo-nuca.webp", alt: "Taglio uomo con sfumatura alta, visto da dietro, durante la rifinitura", filtro: "Uomo", tecnica: "Sfumatura alta, ciuffo testurizzato", stylist: "Marco", tempo: "40 min", forma: "larga" },
  { foto: "/img/l-bob.webp", alt: "Dettaglio di un caschetto liscio color rame, visto di lato", filtro: "Taglio", tecnica: "Bob pari e colore rame", stylist: "Giulia", tempo: "2 h", forma: "alta" },
  { foto: "/img/l-treccia.webp", alt: "Treccia viola di profilo, luce fredda", filtro: "Colore", tecnica: "Viola profondo con treccia a bolle", stylist: "Irene", tempo: "2 h 30", forma: "alta" },
  { foto: "/img/l-uomo-profilo.webp", alt: "Uomo di profilo con taglio pompadour e lati corti", filtro: "Uomo", tecnica: "Pompadour con lati a macchinetta", stylist: "Marco", tempo: "45 min", forma: "alta" },
  { foto: "/img/l-sposa-raccolto.webp", alt: "Raccolto intrecciato basso, visto da dietro", filtro: "Sposa", tecnica: "Chignon intrecciato basso", stylist: "Irene", tempo: "1 h 30", forma: "alta" },
];
