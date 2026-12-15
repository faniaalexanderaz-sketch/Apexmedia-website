// Testi delle sezioni che non sono listino, barbieri o lavori.

/** I cinquanta minuti di un taglio + barba, divisi in quattro tempi (da, a in minuti). */
export const TEMPI = [
  { nome: "Lavaggio", da: 0, a: 5, testo: "Acqua calda e shampoo. I capelli puliti si tagliano meglio, e tu intanto stacchi.", foto: "/img/t-lavaggio.webp", alt: "Acqua che scorre sulla testa di un cliente, con un asciugamano sulla fronte" },
  { nome: "Taglio", da: 5, a: 30, testo: "Forbice o macchinetta: lo decidiamo insieme, guardando lo specchio.", foto: "/img/t-taglio.webp", alt: "Mani tatuate che tagliano a forbice sopra un pettine" },
  { nome: "Panno caldo", da: 30, a: 45, testo: "Due minuti di panno caldo, poi il rasoio scorre senza tirare.", foto: "/img/t-panno.webp", alt: "Mani che premono un panno caldo sul viso di un cliente" },
  { nome: "Rifinitura", da: 45, a: 50, testo: "Contorni a rasoio, un velo di pomata opaca, specchio dietro la nuca. Fatto.", foto: "/img/t-rifinitura.webp", alt: "Rasoio che rifinisce il contorno sopra l'orecchio" },
];

export const FAQ = [
  { d: "Devo prenotare?", r: "Conviene: lavoriamo su appuntamento, così nessuno aspetta. Se passi senza, ti sediamo appena si libera una poltrona. Il sabato succede di rado." },
  { d: "Posso pagare con la carta?", r: "Sì: carta, bancomat e telefono. Anche i contanti, naturalmente." },
  { d: "Quanto dura un taglio?", r: "Mezz'ora il taglio, 50 minuti con la barba. Le durate di tutti i servizi sono nel listino, accanto al prezzo." },
  { d: "Tagliate i capelli ai bambini?", r: "Sì. Sotto i 12 anni il taglio costa 15 € e dura 20 minuti. Il seggiolino ce l'abbiamo noi, l'adulto lo portate voi." },
  { d: "E se arrivo in ritardo?", r: "Fino a 10 minuti nessun problema. Oltre, accorciamo il servizio per non far aspettare chi viene dopo. Se non ce la fai, spostalo dal link nel messaggio di conferma." },
];
