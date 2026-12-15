// Équipe inventata. Le foto sono di Unsplash (licenza Unsplash) e non ritraggono i professionisti descritti.

export type Ruolo = "dentista" | "igienista";

export type Persona = {
  id: string;
  nome: string;
  titolo: string;
  ruolo: Ruolo;
  ambito: string;
  anni: number;
  frase: string;
  foto: string;
  /** Motivi di prenotazione che segue. */
  segue: string[];
  /** Turni per giorno della settimana (0 = domenica), in minuti. */
  turni: Record<number, [number, number][]>;
};

const pieno: [number, number][] = [[510, 780], [840, 1170]];
const mattina: [number, number][] = [[510, 780]];
const pomeriggio: [number, number][] = [[840, 1170]];
const sabato: [number, number][] = [[540, 780]];

export const EQUIPE: Persona[] = [
  {
    id: "moro",
    nome: "Lorenzo Moro",
    titolo: "Dott.",
    ruolo: "dentista",
    ambito: "Implantologia e chirurgia orale",
    anni: 24,
    frase: "Direttore sanitario. Prima di ogni intervento ti mostra la TAC e ti spiega dove andrà l'impianto e perché.",
    foto: "/foto/moro.webp",
    segue: ["prima", "urgenza", "controllo"],
    turni: { 1: pieno, 2: pieno, 3: mattina, 4: pieno, 5: mattina },
  },
  {
    id: "arnaldi",
    nome: "Giulia Arnaldi",
    titolo: "Dott.ssa",
    ruolo: "dentista",
    ambito: "Ortodonzia invisibile e tradizionale",
    anni: 15,
    frase: "Segue adulti e ragazzi. Il piano con gli allineatori lo vedi in simulazione prima di decidere.",
    foto: "/foto/arnaldi.webp",
    segue: ["prima", "ortodonzia", "controllo"],
    turni: { 1: pomeriggio, 2: pieno, 4: pieno, 5: pomeriggio, 6: sabato },
  },
  {
    id: "ferrero",
    nome: "Matteo Ferrero",
    titolo: "Dott.",
    ruolo: "dentista",
    ambito: "Conservativa, endodonzia, estetica",
    anni: 11,
    frase: "Otturazioni, devitalizzazioni al microscopio, faccette. È lui che vedi più spesso per le urgenze.",
    foto: "/foto/ferrero.webp",
    segue: ["prima", "urgenza", "controllo"],
    turni: { 1: pieno, 2: mattina, 3: pieno, 4: pomeriggio, 5: pieno, 6: sabato },
  },
  {
    id: "bellini",
    nome: "Sara Bellini",
    titolo: "Dott.ssa",
    ruolo: "dentista",
    ambito: "Pedodonzia e prevenzione",
    anni: 9,
    frase: "Visita i bambini dai 3 anni. La prima volta si guarda, si tocca e si conta: niente strumenti se non serve.",
    foto: "/foto/bellini.webp",
    segue: ["bambino", "prima", "controllo"],
    turni: { 2: pomeriggio, 3: pieno, 5: pieno, 6: sabato },
  },
  {
    id: "robotti",
    nome: "Chiara Robotti",
    titolo: "",
    ruolo: "igienista",
    ambito: "Igiene, sbiancamento, paradontologia non chirurgica",
    anni: 12,
    frase: "Igiene con ultrasuoni e polveri a bassa abrasività. Ti dice quanto è stato fatto e cosa resta da fare a casa.",
    foto: "/foto/robotti.webp",
    segue: ["igiene"],
    turni: { 1: pieno, 2: pieno, 3: pomeriggio, 4: pieno, 6: sabato },
  },
  {
    id: "caprile",
    nome: "Elena Caprile",
    titolo: "",
    ruolo: "igienista",
    ambito: "Igiene, prevenzione per bambini e ragazzi in ortodonzia",
    anni: 7,
    frase: "Segue chi porta apparecchi o allineatori: spazzolini giusti, filo, e i controlli che servono davvero.",
    foto: "/foto/caprile.webp",
    segue: ["igiene"],
    turni: { 2: pomeriggio, 3: pieno, 4: mattina, 5: pieno },
  },
];

export const persona = (id: string) => EQUIPE.find((p) => p.id === id);
export const nomeCompleto = (p: Persona) => (p.titolo ? `${p.titolo} ${p.nome}` : p.nome);
export const qualifica = (p: Persona) => (p.ruolo === "igienista" ? "Igienista dentale" : "Odontoiatra");
