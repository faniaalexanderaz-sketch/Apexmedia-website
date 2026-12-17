/** Persone inventate. Nomi e iscrizioni all'Ordine sono dimostrativi. */
export type Veterinario = {
  id: string;
  nome: string;
  breve: string;
  ruolo: string;
  ambiti: string[];
  fatti: string[];
  foto: string;
  /** Giorni di ambulatorio: 1 lunedì … 6 sabato. m = mattino, p = pomeriggio. */
  agenda: Record<number, ("m" | "p")[]>;
};

export const VETERINARI: Veterinario[] = [
  {
    id: "rossetti",
    nome: "Dott. Andrea Rossetti",
    breve: "Dott. Rossetti",
    ruolo: "Direttore sanitario",
    ambiti: ["Chirurgia dei tessuti molli", "Ortopedia"],
    fatti: [
      "Laureato a Torino nel 1989.",
      "Ha aperto la clinica nel 1994.",
      "Opera dal martedì al venerdì, al mattino.",
      "Ordine dei Medici Veterinari di Alessandria, n. 214.",
    ],
    foto: "vet-rossetti",
    agenda: { 1: ["m", "p"], 2: ["p"], 3: ["p"], 4: ["p"], 5: ["p"], 6: ["m"] },
  },
  {
    id: "vinci",
    nome: "Dott.ssa Chiara Vinci",
    breve: "Dott.ssa Vinci",
    ruolo: "Medicina interna",
    ambiti: ["Ecografia addominale e cardiaca", "Medicina del gatto"],
    fatti: [
      "Laureata a Milano nel 2008.",
      "In clinica dal 2011.",
      "Esegue le ecografie il martedì e il giovedì.",
      "Ordine dei Medici Veterinari di Alessandria, n. 397.",
    ],
    foto: "vet-vinci",
    agenda: { 1: ["p"], 2: ["m", "p"], 3: ["m"], 4: ["m", "p"], 5: ["m", "p"], 6: ["m"] },
  },
  {
    id: "gallo",
    nome: "Dott. Marco Gallo",
    breve: "Dott. Gallo",
    ruolo: "Diagnostica e piccoli animali",
    ambiti: ["Radiologia digitale", "Conigli, furetti e piccoli roditori"],
    fatti: [
      "Laureato a Torino nel 2015.",
      "In clinica dal 2017.",
      "Segue il laboratorio analisi.",
      "Ordine dei Medici Veterinari di Alessandria, n. 468.",
    ],
    foto: "vet-gallo",
    agenda: { 1: ["m", "p"], 2: ["m"], 3: ["m", "p"], 4: ["m"], 5: ["m", "p"], 6: ["m"] },
  },
];

export const ASSISTENTI = [
  { nome: "Sig.ra Elena Bruno", ruolo: "Accettazione e prenotazioni, in clinica dal 2006" },
  { nome: "Sig. Davide Ferrero", ruolo: "Tecnico veterinario, sala chirurgica e degenza" },
];

export const veterinarioDa = (id: string) => VETERINARI.find((v) => v.id === id);
