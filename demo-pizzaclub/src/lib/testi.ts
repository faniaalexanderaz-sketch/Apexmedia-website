import type { Gruppo } from "./gruppi";

export const STOP = "Per non ricevere altri messaggi rispondi STOP.";
export type Modello = { id: string; nome: string; gruppo: Gruppo | "attesa"; testo: string };
export const MODELLI: Modello[] = [
  { id: "torna", nome: "Torna a trovarci", gruppo: "mancano", testo: `Ciao {nome}, è da un po' che non ti vediamo da PizzaClub {locale}. Ci sono gusti nuovi nel giropizza: ti aspettiamo una di queste sere. ${STOP}` },
  { id: "compleanno", nome: "Compleanno", gruppo: "compleanno", testo: `Ciao {nome}, tra poco è il tuo compleanno. Se lo festeggi da PizzaClub {locale}, prenota il tavolo e pensiamo noi al resto. ${STOP}` },
  { id: "serata", nome: "Serata tranquilla", gruppo: "abituali", testo: `Ciao {nome}, stasera da PizzaClub {locale} c'è posto. Se ti va di venire, prenota il tuo tavolo. ${STOP}` },
  { id: "apertura", nome: "Nuova apertura", gruppo: "attesa", testo: `Ciao {nome}, PizzaClub {locale} sta per aprire. Sei nella lista: ti scriviamo appena si può prenotare. ${STOP}` },
];
export const COSTO_MESSAGGIO = 7; // centesimi
export const componi = (testo: string, nome: string, locale: string) => testo.replaceAll("{nome}", nome).replaceAll("{locale}", locale);
