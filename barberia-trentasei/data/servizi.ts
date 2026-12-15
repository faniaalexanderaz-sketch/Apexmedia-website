// Il listino. Prezzi in euro, durate in minuti.
// gruppi: un servizio "capelli" e uno "barba" si possono sommare; due dello stesso gruppo no.

export type Servizio = {
  id: string;
  nome: string;
  prezzo: number;
  durata: number;
  dettaglio: string;
  /** Foto che compare passando sulla voce del listino. */
  foto: string;
  gruppi: ("capelli" | "barba")[];
};

export const SERVIZI: Servizio[] = [
  { id: "taglio", nome: "Taglio", prezzo: 20, durata: 30, dettaglio: "Lavaggio, taglio a forbice o macchinetta, piega con pomata opaca.", foto: "/img/s-taglio.webp", gruppi: ["capelli"] },
  { id: "taglio-barba", nome: "Taglio + barba", prezzo: 30, durata: 50, dettaglio: "Il taglio, più la barba regolata e chiusa con olio da barba.", foto: "/img/s-taglio-barba.webp", gruppi: ["capelli", "barba"] },
  { id: "barba", nome: "Barba con panno caldo", prezzo: 15, durata: 25, dettaglio: "Panno caldo, forbice, contorni a rasoio, olio da barba.", foto: "/img/s-barba.webp", gruppi: ["barba"] },
  { id: "sfumatura", nome: "Sfumatura", prezzo: 22, durata: 35, dettaglio: "Bassa, media o alta. Sopra lasciamo la lunghezza che vuoi.", foto: "/img/s-sfumatura.webp", gruppi: ["capelli"] },
  { id: "bambino", nome: "Taglio bambino under 12", prezzo: 15, durata: 20, dettaglio: "Seggiolino alzato e un po' di pazienza in più.", foto: "/img/s-bambino.webp", gruppi: ["capelli"] },
  { id: "rasatura", nome: "Rasatura completa al rasoio", prezzo: 18, durata: 30, dettaglio: "Rasoio a mano libera, schiuma calda, dopobarba senza alcol.", foto: "/img/s-rasatura.webp", gruppi: ["barba"] },
];

export const servizio = (id: string) => SERVIZI.find((s) => s.id === id);

/** Durata e prezzo di riferimento per "il prossimo posto libero" (un taglio). */
export const DURATA_BASE = 30;
