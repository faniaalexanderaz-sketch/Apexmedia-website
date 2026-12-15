// Dati finti ma realistici per la demo: 60 iscritti, 25 lead, lezioni di 7 settimane, 6 mesi di incassi.
// Il generatore è deterministico (stesso seme = stessi nomi e numeri) e si appoggia alla data di oggi,
// così la demo sembra sempre "viva": scadenze, lead da richiamare e corsi pieni cadono attorno a oggi.

import { CORSI, DURATA_ABBONAMENTO, PREZZO_ABBONAMENTO, SETTIMANA } from "@/data/catalogo";
import { giornoSettimana, mese, mesePrecedente, piuGiorni } from "@/lib/date";
import type { Attivita, Dati, Fase, Fonte, Iscritto, Lead, Lezione, MotivoPerso, Pagamento, TipoAbbonamento } from "@/lib/tipi";

export const VERSIONE_DATI = 4;
/** L'iscritto con cui si entra nell'area clienti dimostrativa. */
export const ID_CLIENTE_DEMO = "m01";

function rng(seme: number) {
  let a = seme;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NOMI_F = ["Chiara", "Elena", "Francesca", "Giorgia", "Martina", "Silvia", "Laura", "Valentina", "Federica", "Alessia", "Sofia", "Paola", "Beatrice", "Irene", "Marta", "Anna", "Serena", "Cristina", "Roberta", "Ilaria", "Noemi", "Camilla", "Debora", "Arianna", "Monica", "Giulia", "Simona", "Veronica"];
const NOMI_M = ["Luca", "Andrea", "Matteo", "Davide", "Stefano", "Paolo", "Riccardo", "Simone", "Fabio", "Alberto", "Lorenzo", "Nicolò", "Giacomo", "Emanuele", "Tommaso", "Pietro", "Daniele", "Federico", "Michele", "Claudio", "Filippo", "Gabriele"];
const COGNOMI = ["Ferraris", "Bovone", "Rossi", "Gatti", "Cavalli", "Bianchi", "Repetto", "Barberis", "Cuttica", "Grassi", "Pastorino", "Robotti", "Ferrari", "Bruno", "Lombardi", "Mazza", "Sacco", "Viotti", "Gallo", "Torre", "Rapetti", "Moro", "Daglio", "Canepa", "Bertolotti", "Fossati", "Morando", "Scotti", "Guala", "Ricci", "Novelli", "Marchese", "Zanoni", "Oddone", "Cerutti", "Bellingeri"];

const NOTE = [
  "",
  "",
  "",
  "Spalla destra operata nel 2022: niente press sopra la testa pesanti.",
  "Preferisce i corsi del mattino.",
  "Si sta preparando per la mezza maratona di primavera.",
  "Ha portato due amiche alla prova.",
  "Lombalgia ricorrente: parte con Mobility.",
  "Paga sempre in contanti.",
];

export function generaSeed(oggiIso: string): Dati {
  const r = rng(4217);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const tra = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const usati = new Set<string>();
  const nomeNuovo = (): [string, string] => {
    for (;;) {
      const n = r() < 0.62 ? pick(NOMI_F) : pick(NOMI_M);
      const c = pick(COGNOMI);
      if (!usati.has(n + c)) {
        usati.add(n + c);
        return [n, c];
      }
    }
  };
  const telefono = () => `3${tra(20, 49)} 555 ${String(tra(0, 9999)).padStart(4, "0")}`;
  const mail = (n: string, c: string) =>
    `${n}.${c}`.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "") + "@esempio.it";

  // ---------- Iscritti ----------
  const iscritti: Iscritto[] = [];
  for (let i = 1; i <= 60; i++) {
    const id = `m${String(i).padStart(2, "0")}`;
    const [nome, cognome] = i === 1 ? ["Elena", "Bovone"] : nomeNuovo();
    if (i === 1) usati.add("ElenaBovone");
    const x = r();
    const tipo: TipoAbbonamento = i === 1 ? "trimestrale" : x < 0.45 ? "mensile" : x < 0.77 ? "trimestrale" : "dieci";
    // Fine dell'abbonamento: circa 1 su 10 scaduto, 1 su 7 in scadenza nei prossimi 7 giorni.
    const y = r();
    const scadeTra = i === 1 ? 23 : y < 0.1 ? -tra(2, 25) : y < 0.25 ? tra(0, 7) : tra(8, DURATA_ABBONAMENTO[tipo] - 1);
    const scadenza = piuGiorni(oggiIso, scadeTra);
    const inizio = piuGiorni(scadenza, -DURATA_ABBONAMENTO[tipo]);
    const anzianita = i === 1 ? 210 : tra(20, 420);
    const iscrittoIl = piuGiorni(oggiIso, -Math.max(anzianita, -scadeTra + DURATA_ABBONAMENTO[tipo]));
    const abbonamento =
      tipo === "dieci"
        ? { tipo, inizio, scadenza, ingressiTotali: 10, ingressiUsati: scadeTra < 0 ? 10 : Math.min(10, tra(2, 10)) }
        : { tipo, inizio, scadenza };
    iscritti.push({
      id,
      nome,
      cognome,
      telefono: telefono(),
      email: mail(nome, cognome),
      iscrittoIl,
      abbonamento,
      note: i === 1 ? "Viene di solito la sera. Obiettivo: primo trazione alla sbarra entro marzo." : pick(NOTE),
    });
  }

  // ---------- Lezioni: 5 settimane indietro, 2 avanti ----------
  const attivi = iscritti.filter((m) => m.abbonamento.scadenza >= oggiIso).map((m) => m.id);
  const tutti = iscritti.map((m) => m.id);
  const lezioni: Lezione[] = [];
  const riempimentoBase = (ora: string, giorno: number) => {
    if (giorno === 6) return 0.82;
    if (ora === "18:30") return 0.92;
    if (ora === "19:45") return 0.8;
    if (ora === "17:30") return 0.72;
    if (ora === "07:00") return 0.62;
    if (ora === "12:30") return 0.58;
    return 0.42;
  };
  for (let d = -35; d <= 13; d++) {
    const data = piuGiorni(oggiIso, d);
    const g = giornoSettimana(data);
    for (const slot of SETTIMANA.filter((s) => s.giorno === g)) {
      const capienza = CORSI[slot.corso].capienza;
      const anticipo = d <= 1 ? 1 : Math.max(0.3, 1 - (d - 1) * 0.06);
      let quota = riempimentoBase(slot.ora, g) * anticipo + (r() - 0.5) * 0.28;
      if (slot.corso === "personal") quota = d < 0 ? 1 : r() < 0.5 ? 1 : 0;
      const quanti = Math.max(0, Math.min(capienza, Math.round(capienza * quota)));
      const fonte = d < 0 ? tutti : attivi;
      const iscrittiLez = new Set<string>();
      while (iscrittiLez.size < quanti) iscrittiLez.add(pick(fonte));
      iscrittiLez.delete(ID_CLIENTE_DEMO);
      const attesa: string[] = [];
      if (iscrittiLez.size >= capienza && capienza > 1 && d >= 0 && r() < 0.6) {
        for (let k = 0; k < tra(1, 3); k++) attesa.push(pick(attivi.filter((x) => !iscrittiLez.has(x) && x !== ID_CLIENTE_DEMO)));
      }
      lezioni.push({ id: `${data}_${slot.id}`, corso: slot.corso, trainer: slot.trainer, data, ora: slot.ora, capienza, iscritti: [...iscrittiLez], attesa: [...new Set(attesa)] });
    }
  }
  // La cliente demo: 2–3 lezioni a settimana la sera (passate) e due prenotazioni in arrivo.
  const serali = (l: Lezione) => ["18:30", "19:45", "17:30"].includes(l.ora) && l.corso !== "personal";
  for (const l of lezioni) {
    const passata = l.data < oggiIso;
    if (passata && serali(l) && r() < 0.32) {
      if (l.iscritti.length >= l.capienza) l.iscritti.pop();
      l.iscritti.push(ID_CLIENTE_DEMO);
    }
  }
  const future = lezioni.filter((l) => l.data > oggiIso && serali(l) && l.iscritti.length < l.capienza);
  for (const l of [future[1], future[4]].filter(Boolean)) l.iscritti.push(ID_CLIENTE_DEMO);

  // ---------- Lead ----------
  const piano: { fase: Fase; fonte: Fonte; giorni: number; inFase: number; motivo?: MotivoPerso }[] = [
    { fase: "nuovo", fonte: "Sito web", giorni: 0, inFase: 0 },
    { fase: "nuovo", fonte: "Instagram", giorni: 1, inFase: 1 },
    { fase: "nuovo", fonte: "Sito web", giorni: 1, inFase: 1 },
    { fase: "nuovo", fonte: "Volantino", giorni: 3, inFase: 3 },
    { fase: "contattato", fonte: "Instagram", giorni: 4, inFase: 2 },
    { fase: "contattato", fonte: "Sito web", giorni: 6, inFase: 3 },
    { fase: "contattato", fonte: "Passaparola", giorni: 8, inFase: 5 },
    { fase: "contattato", fonte: "Instagram", giorni: 9, inFase: 7 },
    { fase: "prova", fonte: "Sito web", giorni: 5, inFase: 2 },
    { fase: "prova", fonte: "Passaparola", giorni: 7, inFase: 3 },
    { fase: "prova", fonte: "Instagram", giorni: 10, inFase: 4 },
    { fase: "provaFatta", fonte: "Sito web", giorni: 12, inFase: 1 },
    { fase: "provaFatta", fonte: "Instagram", giorni: 14, inFase: 2 },
    { fase: "provaFatta", fonte: "Passaparola", giorni: 16, inFase: 4 },
    { fase: "iscritto", fonte: "Sito web", giorni: 18, inFase: 9 },
    { fase: "iscritto", fonte: "Passaparola", giorni: 22, inFase: 12 },
    { fase: "iscritto", fonte: "Instagram", giorni: 26, inFase: 15 },
    { fase: "iscritto", fonte: "Sito web", giorni: 34, inFase: 24 },
    { fase: "iscritto", fonte: "Volantino", giorni: 41, inFase: 30 },
    { fase: "iscritto", fonte: "Sito web", giorni: 48, inFase: 36 },
    { fase: "perso", fonte: "Instagram", giorni: 20, inFase: 8, motivo: "Orari" },
    { fase: "perso", fonte: "Volantino", giorni: 27, inFase: 14, motivo: "Prezzo" },
    { fase: "perso", fonte: "Sito web", giorni: 31, inFase: 19, motivo: "Non risponde" },
    { fase: "perso", fonte: "Passaparola", giorni: 38, inFase: 25, motivo: "Distanza" },
    { fase: "perso", fonte: "Instagram", giorni: 44, inFase: 30, motivo: "Prezzo" },
  ];
  const OBIETTIVI_LEAD = ["Ricominciare a muovermi", "Diventare più forte", "Meno rigidità e mal di schiena", "Perdere peso", "Allenarmi per uno sport"];
  const CORSI_LEAD = ["functional", "mobility", "boxe", "pilates", "kettlebell", "hiit"] as const;
  const GIORNI = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"];
  const ore = ["08:12", "09:40", "12:55", "13:20", "18:05", "21:30", "22:10", "07:45"];
  const iso = (giorno: string, ora: string) => new Date(`${giorno}T${ora}:00`).toISOString();
  // Gli iscritti più recenti vengono dai lead convertiti.
  const recenti = [...iscritti].filter((m) => m.id !== ID_CLIENTE_DEMO).sort((a, b) => (a.iscrittoIl < b.iscrittoIl ? 1 : -1));
  let ri = 0;
  let na = 0;
  const lead: Lead[] = piano.map((p, i) => {
    const id = `l${String(i + 1).padStart(2, "0")}`;
    const giornoCreato = piuGiorni(oggiIso, -p.giorni);
    const giornoFase = piuGiorni(oggiIso, -p.inFase);
    const creatoIl = iso(giornoCreato, p.giorni === 0 ? "08:12" : pick(ore));
    let nome: string;
    let telefonoL = telefono();
    let iscrittoId: string | undefined;
    if (p.fase === "iscritto") {
      const m = recenti[ri++];
      m.iscrittoIl = giornoFase;
      m.daLead = id;
      const tipoNuovo: TipoAbbonamento = i % 2 ? "trimestrale" : "mensile";
      m.abbonamento = { tipo: tipoNuovo, inizio: giornoFase, scadenza: piuGiorni(giornoFase, DURATA_ABBONAMENTO[tipoNuovo]) };
      nome = `${m.nome} ${m.cognome}`;
      telefonoL = m.telefono;
      iscrittoId = m.id;
    } else {
      const [n, c] = nomeNuovo();
      nome = `${n} ${c}`;
    }
    const corso = pick([...CORSI_LEAD]);
    const att: Attivita[] = [{ id: `a${++na}`, tipo: "creato", testo: `Arrivato da ${p.fonte}`, data: creatoIl }];
    const passi: Fase[] = ["contattato", "prova", "provaFatta"];
    const ordine: Fase[] = ["nuovo", "contattato", "prova", "provaFatta", "iscritto"];
    const arrivo = p.fase === "perso" ? 1 + (i % 3) : ordine.indexOf(p.fase);
    for (let k = 0; k < Math.min(arrivo, 3); k++) {
      const quandoGiorno = piuGiorni(giornoCreato, Math.round(((p.giorni - p.inFase) * (k + 1)) / (Math.min(arrivo, 3) + 1)));
      const testi: Record<string, [Attivita["tipo"], string]> = {
        contattato: ["chiamata", "Chiamata: interessata, chiede degli orari serali."],
        prova: ["messaggio", `Fissata la prova: ${CORSI[corso].nome} ${GIORNI[k % 6].toLowerCase()}.`],
        provaFatta: ["nota", "Prova fatta. Tecnica buona, un po' di fiato corto: proporre il trimestrale."],
      };
      const [tipo, testo] = testi[passi[k]];
      att.push({ id: `a${++na}`, tipo, testo, data: iso(quandoGiorno, pick(ore)) });
    }
    if (p.fase === "iscritto") att.push({ id: `a${++na}`, tipo: "fase", testo: "Iscritto: abbonamento attivato.", data: iso(giornoFase, "18:40") });
    if (p.fase === "perso") att.push({ id: `a${++na}`, tipo: "fase", testo: `Perso: ${p.motivo?.toLowerCase()}.`, data: iso(giornoFase, "19:10") });

    let prossimaAzione: Lead["prossimaAzione"];
    if (p.fase === "nuovo") prossimaAzione = { testo: "Prima chiamata", data: piuGiorni(giornoCreato, 1) > oggiIso ? oggiIso : piuGiorni(giornoCreato, 1) };
    if (p.fase === "contattato") prossimaAzione = { testo: i % 2 ? "Richiamare per fissare la prova" : "Mandare orari della settimana", data: piuGiorni(oggiIso, i % 3 === 0 ? 2 : i % 3 === 1 ? 0 : -1) };
    if (p.fase === "prova") prossimaAzione = { testo: `Prova ${CORSI[corso].nome}`, data: piuGiorni(oggiIso, i - 7) };
    if (p.fase === "provaFatta") prossimaAzione = { testo: "Proporre l'abbonamento", data: piuGiorni(oggiIso, i === 11 ? 0 : 1) };

    return {
      id,
      nome,
      telefono: telefonoL,
      fonte: p.fonte,
      obiettivo: pick(OBIETTIVI_LEAD),
      corsoInteresse: corso,
      giornoPreferito: pick(GIORNI),
      fase: p.fase,
      motivoPerso: p.motivo,
      creatoIl,
      faseDal: iso(giornoFase, "18:00"),
      attivita: att.sort((a, b) => (a.data < b.data ? 1 : -1)),
      prossimaAzione,
      iscritto: iscrittoId,
    };
  });

  // ---------- Pagamenti (6 mesi) ----------
  const pagamenti: Pagamento[] = [];
  const primoMese = mesePrecedente(mese(oggiIso), 5) + "-01";
  let np = 0;
  const metodo = (): Pagamento["metodo"] => (r() < 0.7 ? "Carta" : r() < 0.7 ? "Contanti" : "Bonifico");
  for (const m of iscritti) {
    const ab = m.abbonamento;
    let inizio = ab.inizio;
    // Periodi precedenti, all'indietro fino al giorno di iscrizione o all'inizio dei 6 mesi.
    while (inizio >= m.iscrittoIl && inizio >= primoMese) {
      if (inizio <= oggiIso)
        pagamenti.push({ id: `p${++np}`, iscritto: m.id, data: inizio, importo: PREZZO_ABBONAMENTO[ab.tipo], tipo: ab.tipo, metodo: metodo() });
      inizio = piuGiorni(inizio, -(ab.tipo === "dieci" ? tra(50, 80) : DURATA_ABBONAMENTO[ab.tipo]));
    }
  }
  // Sedute personal: 18–26 al mese, crescono negli ultimi mesi.
  for (let k = 0; k < 6; k++) {
    const m = mesePrecedente(mese(oggiIso), 5 - k);
    const quante = 16 + k * 2 + tra(0, 3);
    for (let j = 0; j < quante; j++) {
      const data = `${m}-${String(tra(1, 28)).padStart(2, "0")}`;
      if (data > oggiIso) continue;
      pagamenti.push({ id: `p${++np}`, iscritto: pick(iscritti).id, data, importo: 45, tipo: "personal", metodo: metodo() });
    }
  }
  pagamenti.sort((a, b) => (a.data < b.data ? 1 : -1));

  return { versione: VERSIONE_DATI, generatoIl: oggiIso, iscritti, lead, lezioni, pagamenti, firma: "Andrea" };
}
