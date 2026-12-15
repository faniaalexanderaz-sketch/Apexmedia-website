// I lavori: foto Unsplash in bianco e nero con grana (vedi README).

export type Lavoro = { foto: string; alt: string; titolo: string; chi: string; forma: "alto" | "largo" };

export const LAVORI: Lavoro[] = [
  { foto: "/img/l-disegno.webp", alt: "Nuca con sfumatura alta e due righe disegnate a rasoio", titolo: "Sfumatura con disegno", chi: "Samir", forma: "alto" },
  { foto: "/img/l-barba.webp", alt: "Cliente in poltrona con la testa indietro mentre gli rifiniscono la barba", titolo: "Barba regolata", chi: "Davide", forma: "largo" },
  { foto: "/img/l-sfumatura-alta.webp", alt: "Macchinetta sulla nuca di un cliente con il collo tatuato", titolo: "Sfumatura alta", chi: "Samir", forma: "alto" },
  { foto: "/img/l-forbice.webp", alt: "Barba folta rifinita a forbice sotto il mento", titolo: "Barba a forbice", chi: "Davide", forma: "alto" },
  { foto: "/img/l-nuca.webp", alt: "Macchinetta che pulisce la nuca, vista da dietro", titolo: "Nuca pulita", chi: "Davide", forma: "largo" },
  { foto: "/img/l-macchinetta.webp", alt: "Macchinetta a filo stretta in mano, illuminata dall'alto", titolo: "Lati a zero", chi: "Samir", forma: "alto" },
  { foto: "/img/l-panno.webp", alt: "Asciugamano sugli occhi e rasoio sulla tempia", titolo: "Contorni a rasoio", chi: "Davide", forma: "alto" },
  { foto: "/img/l-spray.webp", alt: "Spray che fissa la piega, nel buio della bottega", titolo: "Fissaggio", chi: "Samir", forma: "alto" },
];

// PRIMA / DOPO — SOSTITUIRE CON FOTO REALI DEL CLIENTE.
// Sono coppie scattate nella stessa seduta (in corso → finito) prese da Unsplash, non lo stesso cliente prima e dopo.
export const PRIMA_DOPO = [
  { id: "bambino", titolo: "Primo taglio da grande", nota: "Under 12, venti minuti, nessuna lacrima.", prima: "/img/pd-1-prima.webp", dopo: "/img/pd-1-dopo.webp", alt: "taglio di un bambino" },
  { id: "volume", titolo: "Volume sopra, lati corti", nota: "Asciugatura a spazzola, cera all'acqua.", prima: "/img/pd-2-prima.webp", dopo: "/img/pd-2-dopo.webp", alt: "taglio con volume sopra" },
];
