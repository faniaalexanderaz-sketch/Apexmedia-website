"use client";

// Layer di accesso ai dati. Tutta l'interfaccia scrive SOLO da qui.
// Oggi lavora sullo store locale (Zustand + localStorage); per un negozio vero ogni funzione di scrittura
// diventa una Server Action su Postgres con la stessa firma (resa async). Vedi README.

import { idSdiFinto, nomeFileFinto, riassumiGiornata, SPIEGAZIONE_SCARTI, type CodiceScarto } from "@/data/seed";
import { calcolaScontrino, righeFatturaDaScontrino } from "@/lib/fiscal/calcoli";
import { assegnaNumero, formattaNumero } from "@/lib/fiscal/numerazione";
import { isoData, oggi, scadenzaFineMese } from "@/lib/date";
import { useBanco } from "@/lib/store";
import type { Articolo, Chiusura, Cliente, Dati, Fattura, Giornata, Pagamento, RigaBanco, RigaFattura, Ruolo, Scontrino, Sconto, Sospeso } from "@/lib/tipi";

const scrivi = (fn: (d: Dati) => Dati | void) => useBanco.getState().aggiorna(fn);
const leggi = () => useBanco.getState().dati;
const ruolo = (): Ruolo => useBanco.getState().ruolo ?? "titolare";
export const nuovoId = (p = "x") => `${p}${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
const adesso = () => new Date().toISOString();

function log(d: Dati, azione: string, dettaglio: string, chi: Ruolo = ruolo()) {
  d.log.unshift({ id: nuovoId("l"), quando: adesso(), chi, azione, dettaglio });
  if (d.log.length > 300) d.log.length = 300;
}

// =========================================================== letture

export const scontriniDelGiorno = (d: Dati, data = oggi()) => d.scontrini.filter((s) => isoData(new Date(s.quando)) === data).sort((a, b) => a.numero - b.numero);

export const getCliente = (d: Dati, id: string) => d.clienti.find((c) => c.id === id);
export const getArticolo = (d: Dati, id?: string) => (id ? d.articoli.find((a) => a.id === id) : undefined);
export const getFattura = (d: Dati, id: string) => d.fatture.find((f) => f.id === id);

/** Tutte le giornate (storico + giorni con dettaglio), riassunte nello stesso formato. */
export function giornate(d: Dati): Giornata[] {
  const perData = new Map<string, Scontrino[]>();
  for (const s of d.scontrini) {
    const k = isoData(new Date(s.quando));
    perData.set(k, [...(perData.get(k) ?? []), s]);
  }
  const dettaglio = [...perData.entries()].map(([data, ss]) => riassumiGiornata(data, ss));
  return [...d.storico, ...dettaglio].sort((a, b) => (a.data < b.data ? -1 : 1));
}

export const chiusuraDi = (d: Dati, data = oggi()) => d.chiusure.find((c) => c.data === data);

// =========================================================== cassa

export type NuovoScontrino = {
  righe: RigaBanco[];
  scontoTotale?: Sconto;
  nota?: string;
  pagamenti: Pagamento[];
  contantiRicevuti?: number;
  resto: number;
};

export function registraScontrino(n: NuovoScontrino): Scontrino | null {
  let creato: Scontrino | null = null;
  scrivi((d) => {
    const conto = calcolaScontrino(n.righe, n.scontoTotale);
    const delGiorno = scontriniDelGiorno(d);
    const s: Scontrino = {
      id: nuovoId("s"),
      numero: (delGiorno.at(-1)?.numero ?? 0) + 1,
      quando: adesso(),
      operatore: ruolo(),
      righe: n.righe,
      scontoTotale: n.scontoTotale,
      nota: n.nota || undefined,
      pagamenti: n.pagamenti.filter((p) => p.importo > 0),
      contantiRicevuti: n.contantiRicevuti,
      resto: n.resto,
      totale: conto.totale,
    };
    d.scontrini.push(s);
    for (const r of n.righe) {
      const a = d.articoli.find((x) => x.id === r.articoloId);
      if (a) a.scorta = Math.max(0, a.scorta - r.quantita);
    }
    creato = s;
  });
  return creato;
}

export function annullaScontrino(id: string, motivo: string, approvatoDa: Ruolo) {
  scrivi((d) => {
    const s = d.scontrini.find((x) => x.id === id);
    if (!s || s.annullo) return;
    s.annullo = { quando: adesso(), da: ruolo(), approvatoDa, motivo };
    for (const r of s.righe) {
      const a = d.articoli.find((x) => x.id === r.articoloId);
      if (a) a.scorta += r.quantita;
    }
    log(d, "Annullo scontrino", `N. ${s.numero} di oggi (${(s.totale / 100).toFixed(2).replace(".", ",")} €): ${motivo}. Approvato da ${approvatoDa}.`);
  });
}

export function sospendi(s: Omit<Sospeso, "id" | "quando">) {
  scrivi((d) => {
    d.sospesi.push({ ...s, id: nuovoId("p"), quando: adesso() });
  });
}

export function riprendi(id: string): Sospeso | undefined {
  const s = leggi()?.sospesi.find((x) => x.id === id);
  scrivi((d) => {
    d.sospesi = d.sospesi.filter((x) => x.id !== id);
  });
  return s;
}

export function registraLog(azione: string, dettaglio: string) {
  scrivi((d) => log(d, azione, dettaglio));
}

// =========================================================== fatture

export function nuovaBozza(parziale: Partial<Fattura> = {}): string {
  const id = nuovoId("f");
  const data = oggi();
  scrivi((d) => {
    d.fatture.push({
      id,
      tipo: "TD01",
      anno: Number(data.slice(0, 4)),
      numero: null,
      data,
      clienteId: "",
      righe: [],
      modalita: "MP05",
      scadenza: scadenzaFineMese(data, 30),
      stato: "bozza",
      timeline: [{ stato: "bozza", quando: adesso() }],
      creata: adesso(),
      ...parziale,
    });
  });
  return id;
}

export function salvaFattura(f: Fattura) {
  scrivi((d) => {
    const i = d.fatture.findIndex((x) => x.id === f.id);
    if (i < 0) return;
    if (d.fatture[i].numero !== null && f.numero !== d.fatture[i].numero) throw new Error("Il numero di una fattura emessa non si può cambiare.");
    d.fatture[i] = { ...f, anno: f.numero === null ? Number(f.data.slice(0, 4)) : f.anno };
  });
}

export function eliminaBozza(id: string) {
  scrivi((d) => {
    const f = d.fatture.find((x) => x.id === id);
    if (!f || f.numero !== null) return; // una fattura emessa non si cancella mai
    d.fatture = d.fatture.filter((x) => x.id !== id);
    for (const s of d.scontrini) if (s.fatturaId === id) s.fatturaId = undefined;
  });
}

/** Dallo scontrino a una bozza di fattura con le stesse righe (prezzi scorporati) e totale identico. */
export function fatturaDaScontrino(scontrinoId: string): string | null {
  const d = leggi();
  const s = d?.scontrini.find((x) => x.id === scontrinoId);
  if (!d || !s) return null;
  if (s.fatturaId && d.fatture.some((f) => f.id === s.fatturaId)) return s.fatturaId;
  const t = righeFatturaDaScontrino(s.righe, s.scontoTotale, () => nuovoId("fr"));
  const metodo = s.pagamenti.some((p) => p.metodo === "carta") ? "MP08" : "MP01";
  const id = nuovaBozza({
    righe: t.righe,
    impostaFissata: t.impostaFissata,
    daScontrino: s.id,
    modalita: metodo,
    scadenza: oggi(),
    note: `Fattura riferita al documento commerciale n. ${s.numero} del ${new Date(s.quando).toLocaleDateString("it-IT")}, già pagato.`,
  });
  scrivi((dd) => {
    const sc = dd.scontrini.find((x) => x.id === scontrinoId);
    if (sc) sc.fatturaId = id;
    const f = dd.fatture.find((x) => x.id === id);
    if (f) f.incasso = { data: oggi(), importo: s.totale };
    log(dd, "Scontrino trasformato in fattura", `Scontrino n. ${s.numero} di oggi`);
  });
  return id;
}

export function notaDiCredito(fatturaId: string): string | null {
  const d = leggi();
  const f = d && getFattura(d, fatturaId);
  if (!d || !f || f.numero === null) return null;
  return nuovaBozza({
    tipo: "TD04",
    clienteId: f.clienteId,
    collegataA: f.id,
    righe: f.righe.map((r) => ({ ...r, id: nuovoId("fr") })),
    modalita: f.modalita,
    scadenza: oggi(),
    note: `Storno della fattura n. ${formattaNumero(f.anno, f.numero)} del ${f.data.split("-").reverse().join("/")}`,
  });
}

export function segnaIncassata(id: string, data: string, importo: number) {
  scrivi((d) => {
    const f = d.fatture.find((x) => x.id === id);
    if (!f) return;
    f.incasso = { data, importo };
    log(d, "Fattura incassata", `${formattaNumero(f.anno, f.numero)}: ${(importo / 100).toFixed(2).replace(".", ",")} €`);
  });
}

export function annullaIncasso(id: string) {
  scrivi((d) => {
    const f = d.fatture.find((x) => x.id === id);
    if (f) f.incasso = undefined;
  });
}

const timers = new Map<string, number[]>();
const ATTESA = { ricevuta: 1400, esito: 3600 };

/**
 * Emette (assegna il numero se è una bozza) e simula l'invio allo SdI: inviata -> consegnata / scartata /
 * mancata consegna, con ritardi finti. Circa 1 invio su 6 viene scartato (il secondo invio di ogni sei).
 * Lancia un errore se la data non rispetta la numerazione.
 */
export function inviaAlloSdi(id: string) {
  const d0 = leggi();
  const f0 = d0 && getFattura(d0, id);
  if (!d0 || !f0) return;
  if (f0.numero === null) assegnaNumero(d0.fatture, f0); // controlla prima di scrivere (lancia se non va)
  scrivi((d) => {
    const f = d.fatture.find((x) => x.id === id)!;
    const emessa = assegnaNumero(d.fatture, f);
    Object.assign(f, emessa);
    f.stato = "inviata";
    f.scarto = undefined;
    f.nomeFile = nomeFileFinto(d.negozio.piva, 2000 + d.invii);
    f.idSdi = idSdiFinto(Math.random);
    f.timeline.push({ stato: "inviata", quando: adesso(), nota: f.timeline.some((e) => e.stato === "scartata") ? "Reinviata dopo la correzione" : "File trasmesso allo SdI" });
    d.invii += 1;
    log(d, f.timeline.some((e) => e.stato === "scartata") ? "Fattura reinviata" : "Fattura emessa e inviata", formattaNumero(f.anno, f.numero));
  });
  programmaEsito(id);
}

function programmaEsito(id: string) {
  timers.get(id)?.forEach((t) => clearTimeout(t));
  const t1 = window.setTimeout(() => {
    scrivi((d) => {
      const f = d.fatture.find((x) => x.id === id);
      if (f?.stato === "inviata") f.timeline.push({ stato: "inviata", quando: adesso(), nota: "Ricevuta dallo SdI: controlli in corso" });
    });
  }, ATTESA.ricevuta);
  const t2 = window.setTimeout(() => {
    scrivi((d) => {
      const f = d.fatture.find((x) => x.id === id);
      if (!f || f.stato !== "inviata") return;
      const n = d.invii;
      if (n % 6 === 2) {
        const codici = Object.keys(SPIEGAZIONE_SCARTI) as CodiceScarto[];
        const codice = codici[Math.floor(n / 6) % 2]; // 00305 o 00311
        f.stato = "scartata";
        f.scarto = { ...SPIEGAZIONE_SCARTI[codice] };
        f.timeline.push({ stato: "scartata", quando: adesso(), nota: `Scarto ${codice}` });
        log(d, "Fattura scartata dallo SdI", `${formattaNumero(f.anno, f.numero)}: codice ${codice}`, "titolare");
      } else if (n % 11 === 7) {
        f.stato = "mancata";
        f.timeline.push({ stato: "mancata", quando: adesso(), nota: "Il canale del cliente non ha accettato il file" });
      } else {
        f.stato = "consegnata";
        f.timeline.push({ stato: "consegnata", quando: adesso(), nota: "Consegnata al cliente" });
      }
    });
    timers.delete(id);
  }, ATTESA.esito);
  timers.set(id, [t1, t2]);
}

/** Se la pagina è stata ricaricata durante un invio, l'esito arriva comunque. */
export function riprendiInvii() {
  const d = leggi();
  d?.fatture.filter((f) => f.stato === "inviata" && !timers.has(f.id)).forEach((f) => programmaEsito(f.id));
}

// =========================================================== anagrafiche

export function salvaCliente(c: Cliente): string {
  const id = c.id || nuovoId("c");
  scrivi((d) => {
    const i = d.clienti.findIndex((x) => x.id === id);
    if (i >= 0) d.clienti[i] = { ...c, id };
    else {
      d.clienti.push({ ...c, id });
      log(d, "Nuovo cliente", c.ragioneSociale);
    }
  });
  return id;
}

export function salvaArticolo(a: Articolo) {
  scrivi((d) => {
    const i = d.articoli.findIndex((x) => x.id === a.id);
    if (i >= 0) {
      const prima = d.articoli[i];
      if (prima.prezzo !== a.prezzo || prima.aliquota !== a.aliquota) log(d, "Articolo modificato", `${a.nome}: prezzo o aliquota cambiati`);
      d.articoli[i] = a;
    } else {
      d.articoli.push(a);
      log(d, "Nuovo articolo", a.nome);
    }
  });
}

// =========================================================== chiusura e impostazioni

export function chiudiGiornata(c: Omit<Chiusura, "chiusaIl" | "da">) {
  scrivi((d) => {
    d.chiusure = d.chiusure.filter((x) => x.data !== c.data);
    d.chiusure.push({ ...c, chiusaIl: adesso(), da: ruolo() });
    log(d, "Giornata chiusa", `${c.data}: differenza di cassa ${(c.differenza / 100).toFixed(2).replace(".", ",")} €`);
  });
}

export function riapriGiornata(data: string) {
  scrivi((d) => {
    d.chiusure = d.chiusure.filter((x) => x.data !== data);
    log(d, "Giornata riaperta", data);
  });
}

export function resetDemo() {
  timers.forEach((ts) => ts.forEach((t) => clearTimeout(t)));
  timers.clear();
  useBanco.getState().reset();
}

export type { RigaFattura };
