// Targhe della demo: il "riconoscimento" cerca qui. Auto e targhe inventate.

export type Alimentazione = "Benzina" | "Diesel" | "GPL" | "Metano" | "Ibrida" | "Elettrica";
export type Classe = "city" | "media" | "grande";

export type Auto = {
  marca: string;
  modello: string;
  anno: number;
  alimentazione: Alimentazione;
  classe: Classe;
};

export const COEFFICIENTE: Record<Classe, number> = { city: 1, media: 1.18, grande: 1.4 };

export const TARGHE: Record<string, Auto> = {
  GE482KT: { marca: "Fiat", modello: "Panda 1.0 Hybrid", anno: 2021, alimentazione: "Ibrida", classe: "city" },
  FX118RD: { marca: "Volkswagen", modello: "Golf 2.0 TDI", anno: 2019, alimentazione: "Diesel", classe: "media" },
  GA907LM: { marca: "Toyota", modello: "Yaris 1.5 Hybrid", anno: 2020, alimentazione: "Ibrida", classe: "city" },
  EZ334PB: { marca: "Opel", modello: "Corsa 1.2 GPL", anno: 2015, alimentazione: "GPL", classe: "city" },
  GH215CS: { marca: "Peugeot", modello: "3008 1.5 BlueHDi", anno: 2022, alimentazione: "Diesel", classe: "grande" },
  FS561NV: { marca: "Dacia", modello: "Duster 1.0 TCe GPL", anno: 2018, alimentazione: "GPL", classe: "media" },
  DY703AF: { marca: "Fiat", modello: "Punto 1.4 Natural Power", anno: 2010, alimentazione: "Metano", classe: "city" },
  GL840TE: { marca: "Renault", modello: "Clio 1.0 TCe", anno: 2023, alimentazione: "Benzina", classe: "city" },
};

/** Per la scelta manuale: marca → modelli con la classe. */
export const MARCHE: Record<string, { modello: string; classe: Classe }[]> = {
  Fiat: [
    { modello: "Panda", classe: "city" },
    { modello: "500", classe: "city" },
    { modello: "Tipo", classe: "media" },
    { modello: "500X", classe: "media" },
  ],
  Volkswagen: [
    { modello: "Polo", classe: "city" },
    { modello: "Golf", classe: "media" },
    { modello: "T-Roc", classe: "media" },
    { modello: "Tiguan", classe: "grande" },
  ],
  Toyota: [
    { modello: "Aygo X", classe: "city" },
    { modello: "Yaris", classe: "city" },
    { modello: "Yaris Cross", classe: "media" },
    { modello: "RAV4", classe: "grande" },
  ],
  Renault: [
    { modello: "Clio", classe: "city" },
    { modello: "Captur", classe: "media" },
    { modello: "Austral", classe: "grande" },
  ],
  Peugeot: [
    { modello: "208", classe: "city" },
    { modello: "2008", classe: "media" },
    { modello: "3008", classe: "grande" },
  ],
  Dacia: [
    { modello: "Sandero", classe: "city" },
    { modello: "Duster", classe: "media" },
  ],
  Ford: [
    { modello: "Fiesta", classe: "city" },
    { modello: "Puma", classe: "media" },
    { modello: "Kuga", classe: "grande" },
  ],
  Opel: [
    { modello: "Corsa", classe: "city" },
    { modello: "Mokka", classe: "media" },
  ],
  Altra: [
    { modello: "Utilitaria", classe: "city" },
    { modello: "Berlina o crossover", classe: "media" },
    { modello: "SUV o station wagon", classe: "grande" },
  ],
};

export const ALIMENTAZIONI: Alimentazione[] = ["Benzina", "Diesel", "GPL", "Metano", "Ibrida", "Elettrica"];

/** Formato targhe italiane dal 1994: due lettere, tre cifre, due lettere (niente I, O, Q, U). */
export const FORMATO_TARGA = /^[A-HJ-NPR-TV-Z]{2}[0-9]{3}[A-HJ-NPR-TV-Z]{2}$/;

export function pulisciTarga(s: string) {
  return s.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);
}

export function targaLeggibile(t: string) {
  return t.length === 7 ? `${t.slice(0, 2)} ${t.slice(2, 5)} ${t.slice(5)}` : t;
}
