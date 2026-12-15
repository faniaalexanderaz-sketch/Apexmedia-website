export type Servizio = {
  id: string;
  nome: string;
  prezzo: number;
  durata: number; // minuti
  testo: string;
  foto: string;
  alt: string;
};

export const SERVIZI: Servizio[] = [
  {
    id: "taglio",
    nome: "Taglio",
    prezzo: 25,
    durata: 40,
    testo: "Lavaggio, taglio a forbice o macchinetta, asciugatura e una piega che regge fino a sera.",
    foto: "/img/forbici.webp",
    alt: "Pettine e forbici che rifiniscono la nuca",
  },
  {
    id: "taglio-barba",
    nome: "Taglio e barba",
    prezzo: 38,
    durata: 60,
    testo: "Il taglio completo, poi la barba: forma, contorni a lama, olio. Il servizio che prenotano di più.",
    foto: "/img/barba-forbici.webp",
    alt: "Barba rifinita con le forbici, cliente di profilo",
  },
  {
    id: "sfumatura",
    nome: "Sfumatura",
    prezzo: 27,
    durata: 45,
    testo: "Bassa, media o alta, a macchinetta e rifinita a mano. Sopra lasciamo la lunghezza che vuoi tu.",
    foto: "/img/sfumatura.webp",
    alt: "Sfumatura laterale fatta con la macchinetta",
  },
  {
    id: "barba",
    nome: "Barba",
    prezzo: 18,
    durata: 25,
    testo: "Forma, spessore, contorni puliti. Per chi tiene la barba e vuole che sembri voluta.",
    foto: "/img/barba.webp",
    alt: "Barba folta e squadrata, vista di profilo",
  },
  {
    id: "rasatura",
    nome: "Rasatura a lama con panno caldo",
    prezzo: 22,
    durata: 35,
    testo: "Due panni caldi, schiuma, lama a mano libera in due passate. Niente fretta, niente bruciore.",
    foto: "/img/panno.webp",
    alt: "Cliente disteso con il panno caldo sul viso",
  },
  {
    id: "bambino",
    nome: "Taglio under 12",
    prezzo: 16,
    durata: 25,
    testo: "Seduta alta, mani pazienti, un adulto vicino. Il primo taglio lo raccontiamo ai genitori.",
    foto: "/img/bambino.webp",
    alt: "Bambino con la mantella seduto sulla poltrona",
  },
  {
    id: "ritocco",
    nome: "Ritocco nuca e contorni",
    prezzo: 10,
    durata: 15,
    testo: "Tra un taglio e l'altro: nuca, basette, orecchie. Un quarto d'ora e torni come il primo giorno.",
    foto: "/img/nuca.webp",
    alt: "Nuca pulita dopo il ritocco, vista da dietro",
  },
];

export const servizio = (id: string) => SERVIZI.find((s) => s.id === id);
