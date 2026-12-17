/** Motivi della visita prenotabili online. Prezzi in euro, IVA inclusa. */
export type Motivo = {
  id: string;
  nome: string;
  prezzo: string;
  minuti: number;
  nota: string;
  digiuno: boolean;
};

export const MOTIVI: Motivo[] = [
  { id: "prima", nome: "Prima visita", prezzo: "45 €", minuti: 45, nota: "Visita completa, peso e apertura della cartella clinica.", digiuno: false },
  { id: "controllo", nome: "Visita di controllo", prezzo: "35 €", minuti: 30, nota: "Per animali già visitati in clinica.", digiuno: false },
  { id: "vaccino", nome: "Vaccinazione", prezzo: "35–55 €", minuti: 30, nota: "Il prezzo dipende dal vaccino. La visita prima dell'iniezione è inclusa.", digiuno: false },
  { id: "ecografia", nome: "Ecografia", prezzo: "70 €", minuti: 45, nota: "Addominale o cardiaca. Digiuno di 8 ore per l'ecografia addominale.", digiuno: true },
  { id: "sangue", nome: "Analisi del sangue", prezzo: "60 €", minuti: 30, nota: "Emocromo e profilo biochimico. Referto in 20 minuti. Digiuno di 8 ore.", digiuno: true },
  { id: "chirurgia", nome: "Chirurgia", prezzo: "Su valutazione", minuti: 30, nota: "Si prenota la visita di valutazione. Il preventivo è scritto e viene consegnato prima dell'intervento.", digiuno: false },
];

export const motivoDa = (id: string) => MOTIVI.find((m) => m.id === id) ?? MOTIVI[0];

/** Cosa portare il giorno della visita. */
export function cosaPortare(motivo: Motivo, specie: "cane" | "gatto"): string[] {
  const lista = ["Libretto sanitario", "Esami e referti precedenti, se ci sono"];
  if (motivo.digiuno) lista.push("Animale a digiuno da 8 ore. L'acqua è consentita.");
  lista.push(specie === "gatto" ? "Gatto nel trasportino" : "Cane al guinzaglio");
  return lista;
}
