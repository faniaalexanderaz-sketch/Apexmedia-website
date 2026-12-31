import type { EsigenzaId } from "@/data/videocall";

/**
 * "Il test": cinque domande, poi il pacchetto consigliato.
 * Tutto il calcolo sta qui (niente React), così si può provare e cambiare senza toccare la grafica.
 */

export type Domanda = {
  id: "obiettivo" | "contenuti" | "fatturato" | "pubblicita" | "sito";
  testo: string;
  risposte: { id: string; testo: string }[];
};

export const DOMANDE: Domanda[] = [
  {
    id: "obiettivo",
    testo: "Cosa ti serve di più?",
    risposte: [
      { id: "social", testo: "Farmi scegliere sui social" },
      { id: "sito", testo: "Un sito che porti contatti" },
      { id: "tutto", testo: "Social, pubblicità e sito insieme" },
    ],
  },
  {
    id: "contenuti",
    testo: "Quanti contenuti vorresti al mese?",
    risposte: [
      { id: "0", testo: "Nessuno, mi basta il sito" },
      { id: "8", testo: "Due a settimana" },
      { id: "14", testo: "Tre o quattro a settimana" },
      { id: "18", testo: "Quasi tutti i giorni" },
    ],
  },
  {
    id: "fatturato",
    testo: "Di quanto vuoi alzare il fatturato?",
    risposte: [
      { id: "10", testo: "Un po’, fino al 10%" },
      { id: "25", testo: "Bene, circa il 25%" },
      { id: "50", testo: "Tanto, il 50% e oltre" },
    ],
  },
  {
    id: "pubblicita",
    testo: "Vuoi fare pubblicità a pagamento?",
    risposte: [
      { id: "si", testo: "Sì, su Meta e Google" },
      { id: "forse", testo: "Forse, se conviene" },
      { id: "no", testo: "No, per ora no" },
    ],
  },
  {
    id: "sito",
    testo: "Hai già un sito?",
    risposte: [
      { id: "ok", testo: "Sì, e funziona" },
      { id: "male", testo: "Sì, ma non porta niente" },
      { id: "no", testo: "No, non ce l’ho" },
    ],
  },
];

export type Risposte = Partial<Record<Domanda["id"], string>>;

export type Consiglio = {
  id: "starter" | "growth" | "domination" | "sito";
  nome: string;
  prezzo: string;
  quando: string;
  punti: string[];
  /** Perché proprio questo: frasi costruite dalle risposte */
  perche: string[];
  /** Nota in più, per esempio il sito da sistemare */
  extra?: string;
};

const PACCHETTI: Record<Consiglio["id"], Omit<Consiglio, "perche" | "extra">> = {
  starter: {
    id: "starter",
    nome: "Starter",
    prezzo: "300 €",
    quando: "al mese",
    punti: ["8 contenuti al mese", "3 piattaforme gestite", "Report mensile"],
  },
  growth: {
    id: "growth",
    nome: "Growth",
    prezzo: "500 €",
    quando: "al mese",
    punti: ["14 contenuti al mese", "Strategia personalizzata", "Report ogni 15 giorni"],
  },
  domination: {
    id: "domination",
    nome: "Domination",
    prezzo: "700 €",
    quando: "al mese",
    punti: ["18 contenuti al mese", "Pubblicità Meta e TikTok complete", "Landing page inclusa"],
  },
  sito: {
    id: "sito",
    nome: "Solo sito web",
    prezzo: "300 €",
    quando: "a partire da",
    punti: ["Sito o landing page su misura", "Pensato per farti contattare", "Pronto per Google"],
  },
};

/** Punteggio: più contenuti, più crescita e più pubblicità spingono verso il pacchetto più grande. */
export function punteggio(r: Risposte) {
  let p = 0;
  p += { "8": 0, "14": 2, "18": 4 }[r.contenuti ?? ""] ?? 0;
  p += { "10": 0, "25": 1, "50": 2 }[r.fatturato ?? ""] ?? 0;
  p += { si: 2, forse: 1 }[r.pubblicita ?? ""] ?? 0;
  if (r.obiettivo === "tutto") p += 1;
  if (r.sito === "no" || r.sito === "male") p += 1;
  return p;
}

export function consiglia(r: Risposte): Consiglio {
  const soloSito =
    r.contenuti === "0" ||
    (r.obiettivo === "sito" && r.contenuti === "8" && r.pubblicita === "no");

  if (soloSito) {
    const perche = ["Ti serve un sito che lavori per te, non contenuti ogni settimana."];
    if (r.sito === "male") perche.push("Il sito che hai non porta contatti: va rifatto per farti chiamare.");
    if (r.sito === "ok") perche.push("Partiamo dal sito che hai e lo miglioriamo dove perde clienti.");
    return { ...PACCHETTI.sito, perche };
  }

  const p = punteggio(r);
  const id: Consiglio["id"] = p >= 6 ? "domination" : p >= 3 ? "growth" : "starter";

  const perche: string[] = [];
  if (r.contenuti === "18") perche.push("Vuoi pubblicare quasi tutti i giorni.");
  else if (r.contenuti === "14") perche.push("Vuoi pubblicare con costanza, più volte a settimana.");
  else perche.push("Vuoi partire con due contenuti a settimana, fatti bene.");
  if (r.fatturato === "50") perche.push("Punti a crescere molto: serve spingere anche con la pubblicità.");
  else if (r.fatturato === "25") perche.push("Vuoi una crescita concreta, misurata ogni mese.");
  if (r.pubblicita === "si" && id !== "domination")
    perche.push("La pubblicità la prepariamo a parte, in base al budget che scegli.");

  const extra =
    id !== "domination" && (r.sito === "no" || r.sito === "male")
      ? "In più: il sito. Da 300 €, ne parliamo in videochiamata."
      : undefined;

  return { ...PACCHETTI[id], perche, extra };
}

/** Testo che finisce nel messaggio del modulo: chi riceve la richiesta vede già le risposte. */
export function riassunto(r: Risposte, c: Consiglio) {
  const righe = DOMANDE.map((d) => {
    const scelta = d.risposte.find((x) => x.id === r[d.id]);
    return scelta ? `${d.testo} ${scelta.testo}` : null;
  }).filter(Boolean);
  return [`Ho fatto il test: mi consigliate ${c.nome} (${c.prezzo}${c.id === "sito" ? "" : " al mese"}).`, ...righe].join("\n");
}

/** Cosa segnare in "Di cosa hai bisogno?" quando dal risultato si passa alla prenotazione. */
export function esigenze(r: Risposte, c: Consiglio): EsigenzaId[] {
  if (c.id === "sito") return ["sito"];
  if (r.obiettivo === "tutto") return ["completo"];
  const v: EsigenzaId[] = ["social"];
  if (r.pubblicita === "si") v.push("performance");
  if (r.obiettivo !== "social" || r.sito === "no" || r.sito === "male") v.push("sito");
  return v;
}
