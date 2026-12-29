/**
 * Risultati veri dei clienti, per la sezione "Numeri che salgono" della landing /pacchetto-2027.
 *
 * REGOLA: un risultato compare in pagina solo se OGNI campo è compilato, `attivo` è true
 * e `permessoCliente` è true. Mai aziende, percentuali o importi inventati.
 * Finché qui non c'è un risultato vero, la pagina mostra il grafico interattivo dell'area riservata
 * con la scritta "Dati di esempio" (vedi ESEMPIO più sotto).
 */
export type Punto = { mese: string; valore: number };

export type Risultato = {
  /** true solo con dati veri e permesso del cliente */
  attivo: boolean;
  /** nome, oppure "Attività di Alessandria" */
  cliente: string;
  /** "Fatturato", "Recensioni Google", "Prenotazioni" */
  misura: string;
  /** "€" oppure vuoto */
  unita: string;
  /** "Settembre - dicembre 2026" */
  periodo: string;
  /** [{ mese: "Set", valore: 0 }, ...] */
  punti: Punto[];
  /** "Dati forniti dal cliente", "Google Business Profile" */
  fonte: string;
  permessoCliente: boolean;
};

export const risultati: Risultato[] = [
  {
    attivo: false, // true solo con dati veri e permesso del cliente
    cliente: "", // nome, oppure "Attività di Alessandria"
    misura: "", // "Fatturato", "Recensioni Google", "Prenotazioni"
    unita: "", // "€" oppure vuoto
    periodo: "", // "Settembre - dicembre 2026"
    punti: [], // [{ mese: "Set", valore: 0 }, ...]
    fonte: "", // "Dati forniti dal cliente", "Google Business Profile"
    permessoCliente: false,
  },
];

/** Solo i risultati che si possono mostrare: attivi, con il permesso e con ogni campo compilato. */
export function risultatiVeri(): Risultato[] {
  return risultati.filter(
    (r) =>
      r.attivo &&
      r.permessoCliente &&
      r.cliente.trim() !== "" &&
      r.misura.trim() !== "" &&
      r.periodo.trim() !== "" &&
      r.fonte.trim() !== "" &&
      r.punti.length >= 2 &&
      r.punti.every((p) => p.mese.trim() !== "" && Number.isFinite(p.valore) && p.valore >= 0),
  );
}

export const TESTI_RISULTATI = {
  titolo: "Numeri che salgono",
  titoloEsempio: "Così vedi crescere la tua attività",
  avvisoEsempio: "Dati di esempio",
  testoEsempio: "È il grafico che trovi nella tua area riservata: fatturato, clienti e prenotazioni mese per mese. Tocca i tre tasti.",
  avviso: "I risultati cambiano da un\u2019attività all\u2019altra.",
};

/**
 * Il grafico dell'area riservata, con dati di esempio (non sono di nessun cliente):
 * serve solo a far vedere com'è fatto lo strumento. In pagina porta sempre la scritta "Dati di esempio".
 */
const MESI = ["Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"];
const serie = (valori: number[]): Punto[] => valori.map((valore, i) => ({ mese: MESI[i], valore }));

export const ESEMPIO: { id: string; nome: string; unita: string; punti: Punto[] }[] = [
  { id: "fatturato", nome: "Fatturato", unita: "€", punti: serie([4200, 4600, 4500, 5300, 5900, 6800, 7600, 8900]) },
  { id: "clienti", nome: "Clienti", unita: "", punti: serie([31, 36, 35, 42, 48, 55, 63, 74]) },
  { id: "prenotazioni", nome: "Prenotazioni", unita: "", punti: serie([58, 66, 61, 77, 88, 97, 112, 131]) },
];
