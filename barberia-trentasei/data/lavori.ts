// I lavori: foto Unsplash ritoccate in tono caldo (vedi README).

export type Stile = "sfumature" | "classici" | "barba" | "lunghi";

export const STILI: { id: Stile | "tutti"; nome: string }[] = [
  { id: "tutti", nome: "Tutti" },
  { id: "sfumature", nome: "Sfumature" },
  { id: "classici", nome: "Classici" },
  { id: "barba", nome: "Barba" },
  { id: "lunghi", nome: "Lunghi" },
];

export type Lavoro = { foto: string; alt: string; titolo: string; stile: Stile; forma: "alto" | "largo" | "quadro" };

// Ordine e forme studiati per riempire la griglia senza buchi (4 colonne × 3 righe, 2 × 6 sul telefono).
export const LAVORI: Lavoro[] = [
  { foto: "/img/lavoro-sfumatura-disegno.webp", alt: "Nuca con sfumatura alta e una riga disegnata a rasoio", titolo: "Sfumatura con disegno", stile: "sfumature", forma: "alto" },
  { foto: "/img/lavoro-pompadour.webp", alt: "Cliente di profilo con un pompadour lucido, pettinato all'indietro", titolo: "Pompadour", stile: "classici", forma: "quadro" },
  { foto: "/img/lavoro-chignon.webp", alt: "Barbiere con i capelli raccolti mentre lavora su un cliente con lo chignon", titolo: "Lati a zero, chignon", stile: "lunghi", forma: "largo" },
  { foto: "/img/lavoro-barba-pettine.webp", alt: "Barba regolata con pettine e forbici, in bianco e nero", titolo: "Barba a pettine", stile: "barba", forma: "quadro" },
  { foto: "/img/lavoro-sfumatura-alta.webp", alt: "Cliente in poltrona con una sfumatura alta appena fatta", titolo: "Sfumatura alta", stile: "sfumature", forma: "quadro" },
  { foto: "/img/lavoro-barba-forbici.webp", alt: "Barba folta rifinita a forbice sotto il mento", titolo: "Barba a forbice", stile: "barba", forma: "alto" },
  { foto: "/img/lavoro-classico-riga.webp", alt: "Taglio corto ai lati con la riga, visto di lato", titolo: "Riga laterale", stile: "classici", forma: "largo" },
  { foto: "/img/lavoro-lunghi-mossi.webp", alt: "Ragazzo con i capelli lunghi e mossi, puliti sulle punte", titolo: "Lunghi, solo le punte", stile: "lunghi", forma: "quadro" },
];

// PRIMA / DOPO — SOSTITUIRE CON FOTO REALI DEL CLIENTE.
// Sono coppie scattate nella stessa seduta (in corso → finito) prese da Unsplash, non lo stesso cliente prima e dopo.
export const PRIMA_DOPO = [
  { id: "riga", titolo: "Riga laterale e nuca pulita", nota: "Macchinetta ai lati, forbice sopra.", prima: "/img/pd-1-prima.webp", dopo: "/img/pd-1-dopo.webp", alt: "taglio corto con riga laterale" },
  { id: "sfumatura", titolo: "Sfumatura bassa", nota: "Contorni a rasoio, pomata opaca.", prima: "/img/pd-2-prima.webp", dopo: "/img/pd-2-dopo.webp", alt: "sfumatura bassa con ciuffo" },
  { id: "bambino", titolo: "Primo taglio da grande", nota: "Under 12, venti minuti, nessuna lacrima.", prima: "/img/pd-3-prima.webp", dopo: "/img/pd-3-dopo.webp", alt: "taglio di un bambino" },
  { id: "volume", titolo: "Volume sopra, lati corti", nota: "Asciugatura a spazzola, cera all'acqua.", prima: "/img/pd-4-prima.webp", dopo: "/img/pd-4-dopo.webp", alt: "taglio con volume sopra" },
];
