export type Servizio = {
  id: string;
  nome: string;
  prezzo: number;
  durata: number; // minuti
  testo: string;
};

export const SERVIZI: Servizio[] = [
  {
    id: "taglio",
    nome: "Taglio",
    prezzo: 25,
    durata: 40,
    testo: "Lavaggio, taglio a forbice o macchinetta, asciugatura e fissaggio opaco.",
  },
  {
    id: "taglio-barba",
    nome: "Taglio e barba",
    prezzo: 38,
    durata: 60,
    testo: "Il taglio completo, poi la barba: forma, contorni a lama, olio. Un'ora sola, un solo appuntamento.",
  },
  {
    id: "sfumatura",
    nome: "Sfumatura",
    prezzo: 27,
    durata: 45,
    testo: "Bassa, media o alta, a macchinetta e rifinita a mano. Sopra lasciamo la lunghezza che vuoi tu.",
  },
  {
    id: "barba",
    nome: "Barba",
    prezzo: 18,
    durata: 25,
    testo: "Forma, spessore, contorni puliti. Si fa a forbice o a macchinetta, i bordi a lama.",
  },
  {
    id: "rasatura",
    nome: "Rasatura a lama con panno caldo",
    prezzo: 22,
    durata: 35,
    testo: "Due panni caldi, schiuma, lama a mano libera in due passate. Alla fine crema lenitiva, senza alcol.",
  },
  {
    id: "bambino",
    nome: "Taglio under 12",
    prezzo: 16,
    durata: 25,
    testo: "Rialzo sulla poltrona e un adulto seduto accanto. Se è il primo taglio, scrivilo nelle note.",
  },
  {
    id: "ritocco",
    nome: "Ritocco nuca e contorni",
    prezzo: 10,
    durata: 15,
    testo: "Tra un taglio e l'altro: nuca, basette, orecchie. Senza lavaggio, un quarto d'ora.",
  },
];

export const servizio = (id: string) => SERVIZI.find((s) => s.id === id);
