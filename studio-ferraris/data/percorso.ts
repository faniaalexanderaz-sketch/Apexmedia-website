// "Di cosa hai bisogno?": le tre domande e i documenti da portare per materia.
import type { IdMateria } from "./materie";

export type Ambito = IdMateria | "altro";
export type Urgenza = "scadenza" | "mese" | "capire";
export type Soggetto = "persona" | "impresa";

export const DOMANDE = {
  ambito: {
    titolo: "Di cosa si tratta?",
    aiuto: "Scegli la voce più vicina. Se non la trovi, scegli l'ultima.",
    opzioni: [
      { v: "famiglia", t: "Famiglia, separazione, figli" },
      { v: "lavoro", t: "Lavoro, licenziamento, stipendio" },
      { v: "casa", t: "Casa: affitto, sfratto, condominio" },
      { v: "eredita", t: "Eredità, testamento, successione" },
      { v: "crediti", t: "Fatture o somme non pagate" },
      { v: "altro", t: "Altro, o non lo so" },
    ] as { v: Ambito; t: string }[],
  },
  urgenza: {
    titolo: "Quanto è urgente?",
    aiuto: "Se hai ricevuto un atto con una data, conta quella.",
    opzioni: [
      { v: "scadenza", t: "Ho una scadenza entro 15 giorni", s: "Un atto ricevuto, un'udienza, un termine" },
      { v: "mese", t: "Entro un mese", s: "Nessuna scadenza imminente" },
      { v: "capire", t: "Voglio solo capire", s: "Prima di decidere qualcosa" },
    ] as { v: Urgenza; t: string; s: string }[],
  },
  soggetto: {
    titolo: "Chi chiede la consulenza?",
    aiuto: "Serve per la ricevuta e per i documenti da portare.",
    opzioni: [
      { v: "persona", t: "Una persona", s: "Per te o per la tua famiglia" },
      { v: "impresa", t: "Un'impresa o un professionista", s: "Con partita IVA" },
    ] as { v: Soggetto; t: string; s: string }[],
  },
} as const;

export const DOCUMENTI: Record<Ambito, { persona: string[]; impresa: string[] }> = {
  famiglia: {
    persona: [
      "Documento d'identità e codice fiscale",
      "Estratto dell'atto di matrimonio o certificato di stato di famiglia",
      "Eventuali accordi o provvedimenti già esistenti",
      "Ultime due dichiarazioni dei redditi",
      "Le spese fisse dei figli: scuola, sport, salute",
    ],
    impresa: [
      "Documento d'identità e codice fiscale",
      "Eventuali accordi o provvedimenti già esistenti",
      "Ultime due dichiarazioni dei redditi, personali e dell'impresa",
      "Le spese fisse dei figli: scuola, sport, salute",
    ],
  },
  lavoro: {
    persona: [
      "Contratto o lettera di assunzione",
      "Le ultime sei buste paga e la Certificazione Unica",
      "La lettera ricevuta, con la busta o la ricevuta che ne prova la data",
      "Messaggi ed email utili a ricostruire i fatti",
    ],
    impresa: [
      "Contratto di lavoro e contratto collettivo applicato",
      "Libro unico del lavoro del dipendente interessato",
      "Contestazioni, lettere o richieste ricevute o inviate",
      "Messaggi ed email utili a ricostruire i fatti",
    ],
  },
  casa: {
    persona: [
      "Contratto di locazione con gli estremi della registrazione",
      "L'atto ricevuto, con la data di notifica",
      "Ricevute dei pagamenti o estratto conto",
      "Verbali d'assemblea e regolamento di condominio, se riguarda il condominio",
      "Foto dei danni, se ce ne sono",
    ],
    impresa: [
      "Contratto di locazione commerciale e registrazione",
      "L'atto ricevuto, con la data di notifica",
      "Fatture e prove dei pagamenti",
      "Corrispondenza con l'altra parte o con l'amministratore",
    ],
  },
  eredita: {
    persona: [
      "Certificato di morte e stato di famiglia del defunto",
      "Copia del testamento, se c'è",
      "Elenco dei beni che conosci: case, conti, veicoli",
      "Elenco dei debiti che conosci",
      "Nomi e recapiti degli altri eredi",
    ],
    impresa: [
      "Certificato di morte e copia del testamento, se c'è",
      "Visura dell'impresa o delle quote del defunto",
      "Elenco dei beni e dei debiti che conosci",
      "Nomi e recapiti degli altri eredi",
    ],
  },
  crediti: {
    persona: [
      "Il documento che prova il credito: contratto, scrittura privata, ricevuta",
      "Bonifici, messaggi o email in cui il debitore riconosce il debito",
      "Nome, indirizzo e codice fiscale del debitore",
    ],
    impresa: [
      "Fatture non pagate ed estratto delle scritture contabili",
      "Ordine, contratto o preventivo firmato",
      "Documenti di trasporto o prova della consegna",
      "Solleciti già inviati",
      "Ragione sociale, partita IVA e sede del debitore",
    ],
  },
  altro: {
    persona: ["Documento d'identità", "Atti, lettere o contratti che riguardano la questione"],
    impresa: ["Visura dell'impresa", "Atti, lettere o contratti che riguardano la questione"],
  },
};
