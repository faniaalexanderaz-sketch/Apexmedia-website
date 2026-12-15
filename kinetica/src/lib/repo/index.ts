"use client";

// Layer di accesso ai dati. Tutta l'interfaccia legge e scrive SOLO da qui.
// Oggi lavora sullo store locale (Zustand + localStorage); per un cliente vero ogni funzione
// di scrittura diventa una Server Action che fa la stessa cosa su Postgres (vedi README).

import { CORSI, DURATA_ABBONAMENTO, PREZZO_ABBONAMENTO } from "@/data/catalogo";
import { dataOra, oggi, piuGiorni } from "@/lib/date";
import { useKinetica } from "@/lib/store";
import type { Attivita, Dati, Fase, Fonte, IdCorso, Iscritto, Lead, Lezione, MotivoPerso, TipoAbbonamento } from "@/lib/tipi";

const scrivi = (fn: (d: Dati) => Dati) => useKinetica.getState().aggiorna(fn);
const leggi = () => useKinetica.getState().dati;
const nuovoId = (p: string) => `${p}${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
const adesso = () => new Date().toISOString();

// ---------------- Letture ----------------

export const getMembers = (d: Dati) => d.iscritti;
export const getMember = (d: Dati, id: string) => d.iscritti.find((m) => m.id === id);
export const getLeads = (d: Dati) => d.lead;
export const getLead = (d: Dati, id: string) => d.lead.find((l) => l.id === id);
export const getPayments = (d: Dati) => d.pagamenti;
export const getLessons = (d: Dati, dal: string, al: string) =>
  d.lezioni.filter((l) => l.data >= dal && l.data <= al).sort((a, b) => (a.data + a.ora < b.data + b.ora ? -1 : 1));
export const getLesson = (d: Dati, id: string) => d.lezioni.find((l) => l.id === id);

export type StatoAbbonamento = "attivo" | "inScadenza" | "scaduto";

export function statoAbbonamento(m: Iscritto, oggiIso = oggi()): StatoAbbonamento {
  const a = m.abbonamento;
  if (a.scadenza < oggiIso) return "scaduto";
  if (a.tipo === "dieci" && (a.ingressiTotali ?? 0) - (a.ingressiUsati ?? 0) <= 0) return "scaduto";
  if (a.scadenza <= piuGiorni(oggiIso, 7)) return "inScadenza";
  if (a.tipo === "dieci" && (a.ingressiTotali ?? 0) - (a.ingressiUsati ?? 0) <= 2) return "inScadenza";
  return "attivo";
}

export const ingressiRimasti = (m: Iscritto) =>
  m.abbonamento.tipo === "dieci" ? (m.abbonamento.ingressiTotali ?? 0) - (m.abbonamento.ingressiUsati ?? 0) : null;

/** Lezione di gruppo successiva a "ora" con almeno un posto libero (per il badge del sito). */
export function prossimaLezione(d: Dati, ora = new Date()): Lezione | undefined {
  return d.lezioni
    .filter((l) => l.corso !== "personal" && dataOra(l.data, l.ora) > ora && l.iscritti.length < l.capienza)
    .sort((a, b) => (a.data + a.ora < b.data + b.ora ? -1 : 1))[0];
}

/** Regola di disdetta: fino a 2 ore prima dell'inizio. */
export const puoiDisdire = (l: Lezione, ora = new Date()) => dataOra(l.data, l.ora).getTime() - ora.getTime() >= 2 * 3600 * 1000;

// ---------------- Lead / CRM ----------------

export type NuovoLead = { nome: string; telefono: string; obiettivo: string; corso?: IdCorso; giorno?: string; fonte?: Fonte };

export function createLead(input: NuovoLead): string {
  const id = nuovoId("l");
  const ora = adesso();
  scrivi((d) => {
    const lead: Lead = {
      id,
      nome: input.nome.trim(),
      telefono: input.telefono.trim(),
      telefonoVero: true,
      fonte: input.fonte ?? "Sito web",
      obiettivo: input.obiettivo,
      corsoInteresse: input.corso,
      giornoPreferito: input.giorno,
      fase: "nuovo",
      creatoIl: ora,
      faseDal: ora,
      attivita: [
        {
          id: nuovoId("a"),
          tipo: "creato",
          testo: `${input.fonte && input.fonte !== "Sito web" ? `Inserito a mano, fonte ${input.fonte}` : "Prova gratuita richiesta dal sito"}${input.corso ? `: ${CORSI[input.corso].nome}` : ""}${input.giorno ? `, ${input.giorno.toLowerCase()}` : ""}.`,
          data: ora,
        },
      ],
      prossimaAzione: { testo: "Chiamare entro oggi per fissare la prova", data: oggi() },
      nuovo: !input.fonte || input.fonte === "Sito web",
    };
    d.lead.unshift(lead);
    return d;
  });
  return id;
}

const NOMI_FASE: Record<Fase, string> = {
  nuovo: "Nuovi",
  contattato: "Contattati",
  prova: "Prova fissata",
  provaFatta: "Prova fatta",
  iscritto: "Iscritti",
  perso: "Persi",
};
export const nomeFase = (f: Fase) => NOMI_FASE[f];

export function moveLead(id: string, fase: Fase, motivo?: MotivoPerso) {
  scrivi((d) => {
    const l = d.lead.find((x) => x.id === id);
    if (!l || l.fase === fase) return d;
    l.fase = fase;
    l.faseDal = adesso();
    l.nuovo = false;
    l.motivoPerso = fase === "perso" ? motivo : undefined;
    l.attivita.unshift({
      id: nuovoId("a"),
      tipo: "fase",
      testo: fase === "perso" ? `Spostato in Persi: ${motivo?.toLowerCase()}.` : `Spostato in ${NOMI_FASE[fase]}.`,
      data: adesso(),
    });
    if (fase === "perso" || fase === "iscritto") l.prossimaAzione = undefined;
    return d;
  });
}

export function addActivity(id: string, tipo: Attivita["tipo"], testo: string) {
  scrivi((d) => {
    const l = d.lead.find((x) => x.id === id);
    if (l) {
      l.attivita.unshift({ id: nuovoId("a"), tipo, testo: testo.trim(), data: adesso() });
      l.nuovo = false;
    }
    return d;
  });
}

export function setNextAction(id: string, azione: { testo: string; data: string } | null) {
  scrivi((d) => {
    const l = d.lead.find((x) => x.id === id);
    if (l) l.prossimaAzione = azione ?? undefined;
    return d;
  });
}

export function markLeadSeen(id: string) {
  scrivi((d) => {
    const l = d.lead.find((x) => x.id === id);
    if (l) l.nuovo = false;
    return d;
  });
}

/** Segna il lead come iscritto: crea l'iscritto, l'abbonamento e il pagamento di oggi. */
export function convertLead(id: string, tipo: TipoAbbonamento): string | null {
  const d0 = leggi();
  const lead = d0?.lead.find((l) => l.id === id);
  if (!lead) return null;
  if (lead.iscritto) return lead.iscritto;
  const idIscritto = nuovoId("m");
  const g = oggi();
  scrivi((d) => {
    const l = d.lead.find((x) => x.id === id)!;
    const [nome, ...resto] = l.nome.split(" ");
    d.iscritti.unshift({
      id: idIscritto,
      nome,
      cognome: resto.join(" "),
      telefono: l.telefono,
      telefonoVero: l.telefonoVero,
      email: "",
      iscrittoIl: g,
      abbonamento:
        tipo === "dieci"
          ? { tipo, inizio: g, scadenza: piuGiorni(g, DURATA_ABBONAMENTO[tipo]), ingressiTotali: 10, ingressiUsati: 0 }
          : { tipo, inizio: g, scadenza: piuGiorni(g, DURATA_ABBONAMENTO[tipo]) },
      note: `Obiettivo: ${l.obiettivo.toLowerCase()}.`,
      daLead: l.id,
    });
    d.pagamenti.unshift({ id: nuovoId("p"), iscritto: idIscritto, data: g, importo: PREZZO_ABBONAMENTO[tipo], tipo, metodo: "Carta" });
    l.fase = "iscritto";
    l.faseDal = adesso();
    l.iscritto = idIscritto;
    l.nuovo = false;
    l.prossimaAzione = undefined;
    l.attivita.unshift({ id: nuovoId("a"), tipo: "fase", testo: `Iscritto: abbonamento ${tipo === "dieci" ? "10 ingressi" : tipo} attivato.`, data: adesso() });
    return d;
  });
  return idIscritto;
}

// ---------------- Prenotazioni ----------------

export type Esito = { ok: true; messaggio: string } | { ok: false; messaggio: string };

export function bookLesson(idLezione: string, idIscritto: string): Esito {
  const d = leggi();
  const l = d && getLesson(d, idLezione);
  const m = d && getMember(d, idIscritto);
  if (!l || !m) return { ok: false, messaggio: "Lezione non trovata. Ricarica la pagina." };
  if (statoAbbonamento(m) === "scaduto") return { ok: false, messaggio: "Il tuo abbonamento è scaduto: rinnovalo dal profilo per prenotare." };
  if (dataOra(l.data, l.ora) < new Date()) return { ok: false, messaggio: "Questa lezione è già iniziata." };
  if (l.iscritti.includes(idIscritto)) return { ok: false, messaggio: "Hai già un posto in questa lezione." };
  if (l.iscritti.length >= l.capienza) return { ok: false, messaggio: "Il corso è pieno. Puoi metterti in lista d'attesa." };
  scrivi((dd) => {
    const x = getLesson(dd, idLezione)!;
    x.iscritti.push(idIscritto);
    x.attesa = x.attesa.filter((a) => a !== idIscritto);
    const mm = getMember(dd, idIscritto)!;
    if (mm.abbonamento.tipo === "dieci") mm.abbonamento.ingressiUsati = (mm.abbonamento.ingressiUsati ?? 0) + 1;
    return dd;
  });
  return { ok: true, messaggio: `Prenotata: ${CORSI[l.corso].nome} alle ${l.ora}.` };
}

export function cancelBooking(idLezione: string, idIscritto: string): Esito {
  const d = leggi();
  const l = d && getLesson(d, idLezione);
  if (!l) return { ok: false, messaggio: "Lezione non trovata. Ricarica la pagina." };
  if (!puoiDisdire(l))
    return { ok: false, messaggio: `Troppo tardi per disdire: la lezione inizia alle ${l.ora}. Si può fino a 2 ore prima.` };
  let subentra = "";
  scrivi((dd) => {
    const x = getLesson(dd, idLezione)!;
    x.iscritti = x.iscritti.filter((i) => i !== idIscritto);
    const primo = x.attesa.shift();
    if (primo) {
      x.iscritti.push(primo);
      subentra = primo;
    }
    const mm = getMember(dd, idIscritto);
    if (mm?.abbonamento.tipo === "dieci") mm.abbonamento.ingressiUsati = Math.max(0, (mm.abbonamento.ingressiUsati ?? 0) - 1);
    return dd;
  });
  return { ok: true, messaggio: subentra ? "Disdetta. Il tuo posto va al primo in lista d'attesa." : "Disdetta. Il posto è di nuovo libero." };
}

export function joinWaitlist(idLezione: string, idIscritto: string): Esito {
  let pos = 0;
  scrivi((d) => {
    const x = getLesson(d, idLezione);
    if (x && !x.attesa.includes(idIscritto)) x.attesa.push(idIscritto);
    pos = x ? x.attesa.indexOf(idIscritto) + 1 : 0;
    return d;
  });
  return { ok: true, messaggio: `Sei in lista d'attesa, posizione ${pos}. Se si libera un posto entri in automatico.` };
}

export function leaveWaitlist(idLezione: string, idIscritto: string): Esito {
  scrivi((d) => {
    const x = getLesson(d, idLezione);
    if (x) x.attesa = x.attesa.filter((a) => a !== idIscritto);
    return d;
  });
  return { ok: true, messaggio: "Hai lasciato la lista d'attesa." };
}

/** Sposta una lezione (calendario del gestionale). Rifiuta se la fascia è già occupata da un corso di gruppo. */
export function moveLesson(idLezione: string, data: string, ora: string): Esito {
  const d = leggi();
  const l = d && getLesson(d, idLezione);
  if (!d || !l) return { ok: false, messaggio: "Lezione non trovata." };
  if (l.data === data && l.ora === ora) return { ok: false, messaggio: "" };
  const occupata = d.lezioni.find((x) => x.id !== l.id && x.data === data && x.ora === ora && (x.corso === "personal") === (l.corso === "personal"));
  if (occupata) return { ok: false, messaggio: `C'è già ${CORSI[occupata.corso].nome} in quella fascia. Scegli un'altra ora.` };
  scrivi((dd) => {
    const x = getLesson(dd, idLezione)!;
    x.data = data;
    x.ora = ora;
    return dd;
  });
  return { ok: true, messaggio: `${CORSI[l.corso].nome} spostato alle ${ora}. Gli iscritti ricevono un avviso.` };
}

// ---------------- Iscritti ----------------

export function renewSubscription(idIscritto: string, tipo: TipoAbbonamento) {
  const g = oggi();
  scrivi((d) => {
    const m = getMember(d, idIscritto);
    if (!m) return d;
    const parte = m.abbonamento.scadenza >= g && m.abbonamento.tipo !== "dieci" ? piuGiorni(m.abbonamento.scadenza, 1) : g;
    m.abbonamento =
      tipo === "dieci"
        ? { tipo, inizio: g, scadenza: piuGiorni(g, DURATA_ABBONAMENTO[tipo]), ingressiTotali: 10, ingressiUsati: 0 }
        : { tipo, inizio: parte, scadenza: piuGiorni(parte, DURATA_ABBONAMENTO[tipo]) };
    d.pagamenti.unshift({ id: nuovoId("p"), iscritto: idIscritto, data: g, importo: PREZZO_ABBONAMENTO[tipo], tipo, metodo: "Carta" });
    return d;
  });
}

export function updateMemberNote(idIscritto: string, note: string) {
  scrivi((d) => {
    const m = getMember(d, idIscritto);
    if (m) m.note = note;
    return d;
  });
}

export function setSignature(firma: string) {
  scrivi((d) => {
    d.firma = firma.trim() || "Andrea";
    return d;
  });
}

export function resetDemo() {
  useKinetica.getState().reset();
}
