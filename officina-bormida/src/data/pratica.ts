import type { Zona } from "./listino";

// Lo stato della riparazione. Nella demo è finto: lo legge da qui e lo fa avanzare in localStorage.

export const FASI = [
  { chiave: "accettata", nome: "Accettata" },
  { chiave: "diagnosi", nome: "In diagnosi" },
  { chiave: "approvazione", nome: "Preventivo da approvare" },
  { chiave: "lavorazione", nome: "In lavorazione" },
  { chiave: "controllo", nome: "Controllo finale" },
  { chiave: "pronta", nome: "Pronta al ritiro" },
] as const;

export const FASE_APPROVAZIONE = 2;

export type Riga = { codice: string; nome: string; prezzo: number; zone: Zona[] };

export type Aggiuntiva = Riga & {
  id: string;
  livello: "consigliata" | "da fare presto" | "facoltativa";
  perche: string;
  seRifiuti: string;
};

export type Passo = { ora: string; chi: string; nota: string };

export type Pratica = {
  numero: string;
  targa: string;
  auto: string;
  km: string;
  cliente: string;
  ritiro: string;
  righe: Riga[];
  aggiuntive: Aggiuntiva[];
  passi: Passo[]; // uno per fase
  faseIniziale: number;
};

export const PRATICA_ESEMPIO: Pratica = {
  numero: "OB-2412-0378",
  targa: "GE482KT",
  auto: "Fiat Panda 1.0 Hybrid · 2021",
  km: "48.210 km",
  cliente: "Marta R.",
  ritiro: "oggi dopo le 16:00",
  faseIniziale: 2,
  righe: [
    { codice: "SRV-011", nome: "Tagliando base", prezzo: 149, zone: ["motore", "clima"] },
    { codice: "DGN-01", nome: "Diagnosi rumore in frenata", prezzo: 35, zone: ["freniAnt", "freniPost"] },
  ],
  aggiuntive: [
    {
      id: "past-post",
      codice: "RIC-114",
      nome: "Pastiglie posteriori al 15%",
      prezzo: 95,
      zone: ["freniPost"],
      livello: "da fare presto",
      perche: "Sono loro a fischiare. Sotto il 10% l'avvisatore tocca il disco e lo riga.",
      seRifiuti: "Le rimontiamo come sono. Ti consigliamo di cambiarle entro 1.500 km: costa di più se si rovina il disco.",
    },
    {
      id: "liq-freni",
      codice: "RIC-120",
      nome: "Liquido freni con il 3% di acqua",
      prezzo: 45,
      zone: ["freniAnt", "freniPost"],
      livello: "consigliata",
      perche: "Il liquido assorbe umidità: oltre il 3% bolle prima e il pedale si allunga in discesa.",
      seRifiuti: "Lo segniamo sul foglio di lavoro. Va cambiato al massimo al prossimo tagliando.",
    },
    {
      id: "spazzole",
      codice: "RIC-131",
      nome: "Spazzole tergicristallo screpolate",
      prezzo: 28,
      zone: ["carrozzeria"],
      livello: "facoltativa",
      perche: "Lasciano strisce sul vetro. Non è un problema di sicurezza finché piove poco.",
      seRifiuti: "Nessun problema: le puoi cambiare anche da solo, ti diciamo la misura.",
    },
  ],
  passi: [
    { ora: "08:12", chi: "Giulia", nota: "Auto lasciata alle 8:10 con 48.210 km. Segnalato un fischio in frenata." },
    { ora: "08:41", chi: "Luca", nota: "Sul ponte 2. Il fischio arriva dalle ruote dietro: pastiglie quasi finite." },
    { ora: "09:26", chi: "Giulia", nota: "Abbiamo trovato 3 voci in più. Decidi tu, una per una: senza il tuo sì non le facciamo." },
    { ora: "10:05", chi: "Samir", nota: "Tagliando in corso con ricambi originali. Le voci approvate le facciamo adesso." },
    { ora: "14:20", chi: "Luca", nota: "Prova su strada di 6 km e banco freni: tutto nei valori. Scontrino del banco in macchina." },
    { ora: "15:50", chi: "Giulia", nota: "Puoi passare fino alle 18:30. Paghi al ritiro, con carta o contanti." },
  ],
};

/** Voci aggiuntive per le pratiche create dalla prenotazione della demo. */
export const AGGIUNTIVE_GENERICHE: Aggiuntiva[] = [PRATICA_ESEMPIO.aggiuntive[1], PRATICA_ESEMPIO.aggiuntive[2]];
