"use client";

// Layer di accesso ai dati: l'interfaccia legge e scrive SOLO da qui.
// Oggi lavora sullo store locale; per un cliente vero ogni funzione di scrittura diventa
// una Server Action con la stessa firma che fa la query su Postgres (vedi README).

import { adessoIso, giorniTra, oggi, piuMinuti } from "@/lib/date";
import { calcolaMatch, SOGLIA_COMPATIBILE, SOGLIA_FORTE, type RisultatoMatch } from "@/lib/match";
import { provvigione } from "@/lib/provvigioni";
import { useStore } from "@/lib/store";
import type {
  Attivita, BozzaImmobile, Contatto, Criteri, Dati, Fase, FiltroSalvato, IdAgente, Immobile, Impostazioni, Interesse,
  MotivoPersa, StatoContatto, TipoAttivita, Trattativa, Visita,
} from "@/lib/tipi";

const scrivi = (fn: (d: Dati) => void) => useStore.getState().aggiorna(fn);
export const nuovoId = (p: string) => `${p}${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;

// ======================= Letture =======================

export const getAgents = (d: Dati) => d.agenti;
/** I quattro agenti come sono nei dati di partenza: servono alla bacheca prima che l'archivio sia caricato. */
export { AGENTI as agentiDiPartenza } from "@/data/seed";
export const getAgent = (d: Dati, id: IdAgente) => d.agenti.find((a) => a.id === id)!;
export const getProperties = (d: Dati) => d.immobili;
export const getProperty = (d: Dati, id: string) => d.immobili.find((i) => i.id === id);
export const getContacts = (d: Dati) => d.contatti;
export const getContact = (d: Dati, id: string) => d.contatti.find((c) => c.id === id);
export const getDeals = (d: Dati) => d.trattative;
export const getDeal = (d: Dati, id: string) => d.trattative.find((t) => t.id === id);
export const getVisits = (d: Dati) => d.visite;
export const getActivities = (d: Dati, contattoId: string) =>
  d.attivita.filter((a) => a.contattoId === contattoId).sort((a, b) => (a.data < b.data ? 1 : -1));
export const getVisitsOfProperty = (d: Dati, immobileId: string) =>
  d.visite.filter((v) => v.immobileId === immobileId).sort((a, b) => (a.inizio < b.inizio ? 1 : -1));

export const giorniSulMercato = (i: Immobile, rif = oggi()) => giorniTra(i.pubblicatoIl, rif);
export const isBuyer = (c: Contatto) => (c.tipo === "acquirente" || c.tipo === "inquilino") && !!c.criteri;
export const nomeCompleto = (c: Pick<Contatto, "nome" | "cognome">) => `${c.nome} ${c.cognome}`;

export type MatchContatto = { contatto: Contatto; match: RisultatoMatch };
export type MatchImmobile = { immobile: Immobile; match: RisultatoMatch };

/** Acquirenti compatibili con un immobile, dal punteggio più alto. */
export function matchForProperty(d: Dati, immobileId: string, soglia = SOGLIA_COMPATIBILE): MatchContatto[] {
  const i = getProperty(d, immobileId);
  if (!i) return [];
  return d.contatti
    .filter((c) => isBuyer(c) && c.stato !== "chiuso")
    .map((c) => ({ contatto: c, match: calcolaMatch(c.criteri!, i) }))
    .filter((x): x is MatchContatto => !!x.match && x.match.punteggio >= soglia)
    .sort((a, b) => b.match.punteggio - a.match.punteggio);
}

/** Immobili adatti a un acquirente (solo quelli ancora in vendita/affitto). */
export function matchForContact(d: Dati, contattoId: string, criteri?: Criteri, soglia = SOGLIA_COMPATIBILE): MatchImmobile[] {
  const c = getContact(d, contattoId);
  const cr = criteri ?? c?.criteri;
  if (!cr) return [];
  return d.immobili
    .filter((i) => i.stato === "disponibile" || i.stato === "inTrattativa")
    .map((i) => ({ immobile: i, match: calcolaMatch(cr, i) }))
    .filter((x): x is MatchImmobile => !!x.match && x.match.punteggio >= soglia)
    .sort((a, b) => b.match.punteggio - a.match.punteggio);
}

export const esitoMatch = (d: Dati, immobileId: string, contattoId: string) =>
  d.esitiMatch.find((e) => e.immobileId === immobileId && e.contattoId === contattoId);

/** Match sopra il 75% non ancora proposti né scartati, raggruppati per immobile. */
export function pendingMatches(d: Dati, agente?: IdAgente) {
  const gruppi: { immobile: Immobile; match: MatchContatto[] }[] = [];
  for (const i of d.immobili) {
    if (i.stato !== "disponibile") continue;
    if (agente && i.agenteId !== agente) continue;
    const lista = matchForProperty(d, i.id, SOGLIA_FORTE).filter((m) => !esitoMatch(d, i.id, m.contatto.id));
    if (lista.length) gruppi.push({ immobile: i, match: lista });
  }
  return gruppi.sort((a, b) => b.match[0].match.punteggio - a.match[0].match.punteggio || b.match.length - a.match.length);
}

export function dealCommission(d: Dati, t: Trattativa) {
  const i = getProperty(d, t.immobileId);
  return provvigione(t.valore, i?.contratto ?? "vendita", d.impostazioni);
}

/** Conflitti di una visita: stesso agente o stesso immobile, orari sovrapposti. */
export function visitConflicts(d: Dati, v: Pick<Visita, "id" | "agenteId" | "immobileId" | "inizio" | "durata">) {
  const fine = piuMinuti(v.inizio, v.durata);
  return d.visite.filter(
    (x) =>
      x.id !== v.id &&
      x.stato !== "annullata" &&
      (x.agenteId === v.agenteId || x.immobileId === v.immobileId) &&
      x.inizio < fine &&
      piuMinuti(x.inizio, x.durata) > v.inizio,
  );
}

// ======================= Contatti =======================

export type NuovoContatto = Pick<Contatto, "nome" | "cognome" | "telefono" | "email" | "tipo" | "agenteId" | "fonte"> & { note?: string; criteri?: Criteri | null };

export function createContact(input: NuovoContatto): string {
  const id = nuovoId("c");
  scrivi((d) => {
    d.contatti.unshift({
      id, nome: input.nome.trim(), cognome: input.cognome.trim(), telefono: input.telefono.trim(), email: input.email.trim(),
      tipo: input.tipo, agenteId: input.agenteId, fonte: input.fonte, stato: "nuovo", criteri: input.criteri ?? null,
      prossimaAzione: { testo: "Prima telefonata", data: oggi() }, documenti: [], note: input.note ?? "", creatoIl: adessoIso(),
    });
    d.attivita.push({ id: nuovoId("a"), contattoId: id, tipo: "nota", data: adessoIso(), agenteId: input.agenteId, testo: `Contatto inserito a mano (fonte: ${input.fonte}).` });
  });
  return id;
}

export function updateContact(id: string, patch: Partial<Contatto>) {
  scrivi((d) => {
    const c = d.contatti.find((x) => x.id === id);
    if (c) Object.assign(c, patch);
  });
}

export function updateCriteria(id: string, criteri: Criteri) {
  updateContact(id, { criteri });
}

export function setContactsStatus(ids: string[], stato: StatoContatto) {
  scrivi((d) => d.contatti.forEach((c) => ids.includes(c.id) && (c.stato = stato)));
}

export function assignContacts(ids: string[], agenteId: IdAgente) {
  scrivi((d) => d.contatti.forEach((c) => ids.includes(c.id) && (c.agenteId = agenteId)));
}

export function deleteContacts(ids: string[]) {
  scrivi((d) => {
    d.contatti = d.contatti.filter((c) => !ids.includes(c.id));
    d.attivita = d.attivita.filter((a) => !ids.includes(a.contattoId));
    d.visite = d.visite.filter((v) => !ids.includes(v.contattoId));
    d.trattative = d.trattative.filter((t) => !ids.includes(t.contattoId));
  });
}

export function addActivity(a: Omit<Attivita, "id" | "data"> & { data?: string }) {
  scrivi((d) => {
    d.attivita.push({ ...a, id: nuovoId("a"), data: a.data ?? adessoIso() });
  });
}

export function setNextAction(id: string, testo: string, data: string) {
  updateContact(id, { prossimaAzione: testo ? { testo, data } : null });
}

export function completeNextAction(id: string, agenteId: IdAgente) {
  scrivi((d) => {
    const c = d.contatti.find((x) => x.id === id);
    if (!c?.prossimaAzione) return;
    d.attivita.push({ id: nuovoId("a"), contattoId: id, tipo: "chiamata", data: adessoIso(), agenteId, testo: `Fatto: ${c.prossimaAzione.testo}.` });
    c.prossimaAzione = null;
  });
}

export function saveFilter(f: Omit<FiltroSalvato, "id">) {
  const id = nuovoId("f");
  scrivi((d) => void d.filtri.push({ ...f, id }));
  return id;
}
export const deleteFilter = (id: string) => scrivi((d) => void (d.filtri = d.filtri.filter((f) => f.id !== id)));

// ======================= Immobili =======================

export function saveDraft(b: BozzaImmobile | null) {
  scrivi((d) => void (d.bozza = b));
}

export function createProperty(b: Omit<Immobile, "id" | "rif" | "storicoPrezzi" | "stato" | "pubblicatoIl">): string {
  const id = nuovoId("i");
  scrivi((d) => {
    const ultimo = Math.max(...d.immobili.map((i) => Number(i.rif.slice(3)) || 0));
    d.immobili.unshift({
      ...b, id, rif: `TC-${String(ultimo + 7).padStart(4, "0")}`, storicoPrezzi: [{ data: oggi(), prezzo: b.prezzo }],
      stato: "disponibile", pubblicatoIl: oggi(),
    });
    d.bozza = null;
  });
  return id;
}

export function updateProperty(id: string, patch: Partial<Immobile>) {
  scrivi((d) => {
    const i = d.immobili.find((x) => x.id === id);
    if (i) Object.assign(i, patch);
  });
}

export function changePrice(id: string, prezzo: number) {
  scrivi((d) => {
    const i = d.immobili.find((x) => x.id === id);
    if (!i || i.prezzo === prezzo) return;
    i.prezzo = prezzo;
    i.storicoPrezzi.push({ data: oggi(), prezzo });
  });
}

export function renewMandate(id: string, mesi: number) {
  scrivi((d) => {
    const i = d.immobili.find((x) => x.id === id);
    if (!i) return;
    const s = new Date((i.mandato.scadenza > oggi() ? i.mandato.scadenza : oggi()) + "T12:00");
    s.setMonth(s.getMonth() + mesi);
    i.mandato.scadenza = s.toISOString().slice(0, 10);
  });
}

// ======================= Match =======================

export function proposeMatches(immobileId: string, contattoIds: string[], agenteId: IdAgente) {
  scrivi((d) => {
    const i = d.immobili.find((x) => x.id === immobileId);
    for (const cid of contattoIds) {
      if (!d.esitiMatch.some((e) => e.immobileId === immobileId && e.contattoId === cid))
        d.esitiMatch.push({ immobileId, contattoId: cid, esito: "proposto", data: adessoIso() });
      d.attivita.push({ id: nuovoId("a"), contattoId: cid, immobileId, tipo: "whatsapp", data: adessoIso(), agenteId, testo: `Proposto su WhatsApp: ${i?.indirizzo ?? "immobile"}.` });
    }
  });
}

export function discardMatch(immobileId: string, contattoId: string, motivo: string) {
  scrivi((d) => void d.esitiMatch.push({ immobileId, contattoId, esito: "scartato", motivo, data: adessoIso() }));
}

// ======================= Visite =======================

export function createVisit(v: Omit<Visita, "id" | "stato">) {
  const id = nuovoId("v");
  scrivi((d) => {
    d.visite.push({ ...v, id, stato: "programmata" });
    const i = d.immobili.find((x) => x.id === v.immobileId);
    d.attivita.push({ id: nuovoId("a"), contattoId: v.contattoId, immobileId: v.immobileId, tipo: "visita", data: adessoIso(), agenteId: v.agenteId, testo: `Visita fissata in ${i?.indirizzo ?? "immobile"}.` });
  });
  return id;
}

export function moveVisit(id: string, inizio: string, durata?: number) {
  scrivi((d) => {
    const v = d.visite.find((x) => x.id === id);
    if (!v) return;
    v.inizio = inizio;
    if (durata) v.durata = durata;
  });
}

export function cancelVisit(id: string) {
  scrivi((d) => {
    const v = d.visite.find((x) => x.id === id);
    if (v) v.stato = "annullata";
  });
}

export function completeVisit(id: string, interesse: Interesse, testo: string) {
  scrivi((d) => {
    const v = d.visite.find((x) => x.id === id);
    if (!v) return;
    v.stato = "fatta";
    v.feedback = { interesse, testo };
    const i = d.immobili.find((x) => x.id === v.immobileId);
    d.attivita.push({ id: nuovoId("a"), contattoId: v.contattoId, immobileId: v.immobileId, tipo: "visita", data: adessoIso(), agenteId: v.agenteId, testo: `Visita fatta in ${i?.indirizzo}. ${testo}` });
  });
}

// ======================= Trattative =======================

export function createDeal(t: Pick<Trattativa, "immobileId" | "contattoId" | "agenteId" | "valore"> & { fase?: Fase }) {
  const id = nuovoId("t");
  scrivi((d) => {
    d.trattative.push({ ...t, id, fase: t.fase ?? "primoContatto", inFaseDal: adessoIso(), creataIl: adessoIso() });
  });
  return id;
}

export function moveDeal(id: string, fase: Fase, extra?: { motivo?: MotivoPersa; nota?: string; valore?: number }) {
  scrivi((d) => {
    const t = d.trattative.find((x) => x.id === id);
    if (!t || t.fase === fase) return;
    const i = d.immobili.find((x) => x.id === t.immobileId);
    t.fase = fase;
    t.inFaseDal = adessoIso();
    if (extra?.valore) t.valore = extra.valore;
    if (fase === "persa") {
      t.motivoPersa = extra?.motivo;
      t.notaPersa = extra?.nota;
      t.chiusaIl = adessoIso();
      if (i && i.stato === "inTrattativa" && !d.trattative.some((x) => x.id !== id && x.immobileId === i.id && !["persa", "rogito", "primoContatto", "visitaFatta"].includes(x.fase))) i.stato = "disponibile";
    } else if (fase === "rogito") {
      t.chiusaIl = adessoIso();
      if (i) i.stato = "venduto";
      d.incassi.push({ id: nuovoId("p"), data: oggi(), agenteId: t.agenteId, importo: provvigione(t.valore, i?.contratto ?? "vendita", d.impostazioni), descrizione: `Rogito ${i?.indirizzo ?? ""}`, trattativaId: t.id });
    } else {
      delete t.chiusaIl;
      delete t.motivoPersa;
      d.incassi = d.incassi.filter((p) => p.trattativaId !== t.id);
      if (i && ["proposta", "controproposta", "accettata"].includes(fase)) i.stato = "inTrattativa";
    }
    if (fase === "proposta" || fase === "controproposta") {
      d.attivita.push({ id: nuovoId("a"), contattoId: t.contattoId, immobileId: t.immobileId, tipo: "proposta" as TipoAttivita, data: adessoIso(), agenteId: t.agenteId, testo: `${fase === "proposta" ? "Proposta" : "Controproposta"} di ${t.valore.toLocaleString("it-IT")} € per ${i?.indirizzo}.` });
    }
  });
}

// ======================= Impostazioni =======================

export function updateSettings(patch: Partial<Impostazioni>) {
  scrivi((d) => void Object.assign(d.impostazioni, patch));
}

export const resetDemo = () => useStore.getState().reset();
export const undoLast = () => useStore.getState().annulla();
