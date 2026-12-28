// Stato della finestra. Il documento vero sta nel motore: qui arriva solo una copia da mostrare.
import { create } from "zustand";
import type { Comando } from "../../core/comandi";
import type { Problema } from "../../agente/qualita";
import type { Evento, Lavoro, Sistema, StatoParlato, StatoProgetto, VoceElenco } from "../../core/protocollo";
import type { AvvisoEsportazione } from "../../agente/musica";
import type { Impostazioni, StatoAgente } from "../../motore/agente";
import type { StatoHiggsfield } from "../../motore/higgsfield";
import type { StatoFilm } from "../../motore/film";
import type { StatoCrea } from "../../motore/crea";
import type { Brano } from "../../motore/musica";
import { chiedi, scegliFile } from "./ponte";

export interface Avviso { testo: string; cosaFare: string | null; tipo: "errore" | "info"; n: number }

interface Stato {
  sistema: Sistema | null;
  elenco: VoceElenco[];
  progetto: StatoProgetto | null;
  lavori: Lavoro[];
  motoreAttivo: boolean;
  selezione: string | null;
  fotogramma: number;
  inRiproduzione: boolean;
  /** Pixel per fotogramma nella timeline. */
  zoom: number;
  avviso: Avviso | null;
  /** Stato dell'agente, come lo manda il motore. */
  agente: StatoAgente | null;
  /** La chiave c'e'? E' protetta dal Portachiavi? La chiave in se' qui non arriva mai. */
  chiave: StatoChiave | null;
  higgsfield: StatoHiggsfield | null;
  film: StatoFilm | null;
  /** Il percorso automatico: idea, costo, avanzamento, video. E' la schermata che si apre. */
  crea: StatoCrea | null;
  /** «Modifica a mano»: la schermata di prima, con progetti, timeline e pannelli. */
  manuale: boolean;
  clipAperte: boolean;
  reelAperto: boolean;
  impostazioniAperte: boolean;
  /** Presentazione: nasconde costi, nomi dei file e dati dei clienti. */
  presentazione: boolean;
  /** Semplice: solo anteprima, agente e timeline. Studio: anche libreria e proprieta'. */
  modo: "semplice" | "studio";
  /** Esito dell'ultimo controllo di qualita' chiesto a mano. */
  problemi: Problema[] | null;
  /** La libreria musicale: solo i miei brani, con licenza e ritmo. */
  musica: LibreriaMusica | null;
  /** Indirizzo da cui la finestra vede i loghi dei kit dei clienti. */
  indirizzoLoghi: string | null;
  /** Avvisi da leggere prima di esportare (brani senza licenza, loghi senza motivo). */
  avvisiEsportazione: AvvisoEsportazione[] | null;
  voceAperta: boolean;
  parlatoAperto: boolean;
}

export interface LibreriaMusica { brani: Brano[]; ascolto: string; generi: string[]; saltati?: string[] }

export interface StatoChiave { presente: boolean; protetta: boolean }

export const useStato = create<Stato>(() => ({
  sistema: null, elenco: [], progetto: null, lavori: [], motoreAttivo: true,
  selezione: null, fotogramma: 0, inRiproduzione: false, zoom: 4, avviso: null,
  agente: null, chiave: null, higgsfield: null, film: null, crea: null, manuale: false, clipAperte: false, reelAperto: false, impostazioniAperte: false, presentazione: false, modo: "semplice", problemi: null, musica: null, indirizzoLoghi: null, avvisiEsportazione: null, voceAperta: false, parlatoAperto: false,
}));

const imposta = useStato.setState;
let nAvviso = 0, nGruppo = 0;

export function avvisa(testo: string, cosaFare: string | null = null, tipo: Avviso["tipo"] = "errore"): void {
  imposta({ avviso: { testo, cosaFare, tipo, n: ++nAvviso } });
}
export const chiudiAvviso = (): void => imposta({ avviso: null });
export const nuovoGruppo = (): string => `finestra-${Date.now().toString(36)}-${++nGruppo}`;

/** Regia dell'anteprima: la registra il componente che la disegna. */
export const regia: { vai: (f: number) => void; riproduci: () => void; pausa: () => void } = { vai: () => {}, riproduci: () => {}, pausa: () => {} };

export function vaiA(f: number): void {
  const p = useStato.getState().progetto;
  if (!p) return;
  const fot = Math.max(0, Math.min(p.doc.impostazioni.durata - 1, Math.round(f)));
  imposta({ fotogramma: fot });
  regia.vai(fot);
}
export function riproduciOPausa(): void {
  if (useStato.getState().inRiproduzione) regia.pausa(); else regia.riproduci();
}

async function esegui<T>(richiesta: Parameters<typeof chiedi>[0]): Promise<T | null> {
  const r = await chiedi<T>(richiesta);
  if (!r.ok) { avvisa(r.errore.messaggio, r.errore.cosaFare); return null; }
  return r.dati;
}

/** Manda un comando di montaggio. Torna gli identificativi creati, o null se e' stato rifiutato. */
export async function comando(c: Comando, gruppo?: string): Promise<string[] | null> {
  const r = await esegui<{ creati: string[] }>({ tipo: "comando", comando: c, gruppo });
  return r ? r.creati : null;
}

export const annulla = (): Promise<unknown> => esegui({ tipo: "annulla" });
export const ripeti = (): Promise<unknown> => esegui({ tipo: "ripeti" });
/** Esporta. Se c'e' qualcosa da sapere prima (brano senza licenza, logo senza motivo) lo mostra e aspetta la mia scelta. */
export async function esporta(lostesso = false): Promise<void> {
  if (!lostesso) {
    const avvisi = await esegui<AvvisoEsportazione[]>({ tipo: "esporta.avvisi" });
    if (avvisi === null) return;
    if (avvisi.length) { imposta({ avvisiEsportazione: avvisi }); return; }
  }
  imposta({ avvisiEsportazione: null });
  await esegui({ tipo: "esporta" });
}

// ---------- loghi ----------

/** Apre la scelta dei file e mette nel kit del cliente i loghi ufficiali scelti (SVG o PNG). */
export async function aggiungiLoghi(cliente: string): Promise<void> {
  const r = await scegliFile("logo", cliente);
  if (!r.ok) return avvisa(r.errore.messaggio, r.errore.cosaFare);
  const esito = r.dati as { aggiunti: number; saltati: string[] };
  if (esito.saltati.length) avvisa(`Non ho aggiunto ${esito.saltati.length === 1 ? "un file" : `${esito.saltati.length} file`}.`, esito.saltati.join(" · "));
}

// ---------- musica ----------

export async function caricaMusica(): Promise<void> {
  const m = await esegui<LibreriaMusica>({ tipo: "musica.elenco" });
  if (m) imposta({ musica: m });
}

export async function aggiungiBrani(): Promise<void> {
  const r = await scegliFile("musica");
  if (!r.ok) return avvisa(r.errore.messaggio, r.errore.cosaFare);
  const m = r.dati as LibreriaMusica;
  imposta({ musica: m });
  if (m.saltati?.length) avvisa(`Non ho aggiunto ${m.saltati.length === 1 ? "un file" : `${m.saltati.length} file`}.`, m.saltati.join(" · "));
}

export async function modificaBrano(id: string, modifiche: Partial<Pick<Brano, "titolo" | "genere" | "licenza">>): Promise<void> {
  const m = await esegui<LibreriaMusica>({ tipo: "musica.modifica", id, modifiche });
  if (m) imposta({ musica: m });
}

export async function rimuoviBrano(id: string): Promise<void> {
  const m = await esegui<LibreriaMusica>({ tipo: "musica.rimuovi", id });
  if (m) imposta({ musica: m });
}

/** Mette il brano nel video aperto, senza passare dall'agente (non costa niente). Un Annulla lo toglie. */
export async function usaBrano(id: string): Promise<boolean> {
  const r = await esegui<{ titolo: string }>({ tipo: "musica.usa", id });
  if (r) avvisa(`Musica: «${r.titolo}»`, "Si abbassa da sola quando c'è una voce. Un Annulla la toglie.", "info");
  return r !== null;
}

// ---------- voce ----------

/** Manda al motore una registrazione fatta col microfono: la pulisce e la mette sulla sua scena. */
export async function salvaVoce(scena: string, audio: Uint8Array<ArrayBuffer>): Promise<{ secondi: number; allungata: boolean } | null> {
  return esegui({ tipo: "voce.salva", scena, audio });
}

export async function togliVoce(scena: string | null): Promise<void> {
  const r = await esegui<{ tolte: number }>({ tipo: "voce.togli", scena });
  if (r && scena === null) avvisa(r.tolte ? "Voce tolta da tutto il video" : "Non c'era nessuna voce", r.tolte ? "Le registrazioni restano nel progetto. Un Annulla la rimette." : null, "info");
}

export async function tagliSulRitmo(): Promise<void> {
  const r = await esegui<{ fatto: boolean; motivo?: string; spostati?: number }>({ tipo: "musica.ritmo" });
  if (!r) return;
  if (!r.fatto) avvisa("Tagli non spostati", r.motivo ?? null);
  else avvisa(r.spostati ? `${r.spostati} ${r.spostati === 1 ? "taglio spostato" : "tagli spostati"} sulla battuta` : "I tagli erano già sul ritmo", null, "info");
}
export const parlatoStato = (): Promise<StatoParlato | null> => esegui<StatoParlato>({ tipo: "parlato.stato" });
export const parlatoImposta = (modifiche: { modello?: "veloce" | "preciso"; dizionario?: string[] }): Promise<StatoParlato | null> => esegui<StatoParlato>({ tipo: "parlato.imposta", ...modifiche });
export const parlatoScarica = (modello: "veloce" | "preciso"): Promise<unknown> => esegui({ tipo: "parlato.scarica", modello });
export async function parlatoTrascrivi(media: string): Promise<boolean> {
  return (await esegui<{ lavoro: string }>({ tipo: "parlato.trascrivi", media })) !== null;
}

export const applicaStile = (stile: string): Promise<{ scene: number } | null> => esegui<{ scene: number }>({ tipo: "stile.applica", stile });
export const scriviSrt = (media?: string): Promise<{ percorso: string; cartelli: number } | null> => esegui<{ percorso: string; cartelli: number }>({ tipo: "sottotitoli.srt", ...(media ? { media } : {}) });

export const annullaLavoro = (lavoro: string): Promise<unknown> => esegui({ tipo: "lavoro.annulla", lavoro });

export async function aggiornaElenco(): Promise<void> {
  const e = await esegui<VoceElenco[]>({ tipo: "progetti.elenco" });
  if (e) imposta({ elenco: e });
}

/** All'apertura la timeline mostra tutto il video, da capo a fine. */
function adatta(durata: number): void {
  const larghezza = Math.max(400, window.innerWidth - 200);
  imposta({ zoom: Math.max(0.5, Math.min(20, larghezza / (durata * 1.05))), fotogramma: 0, selezione: null, inRiproduzione: false });
}

/** Un progetto con video o audio importati si apre in Studio; uno fatto di sole scene in Semplice. */
const modoPer = (p: StatoProgetto): Stato["modo"] => (Object.keys(p.doc.media).length > 0 ? "studio" : "semplice");

export async function apriProgetto(cartella: string): Promise<void> {
  const p = await esegui<StatoProgetto>({ tipo: "progetti.apri", cartella });
  if (p) { imposta({ progetto: p, modo: modoPer(p), problemi: null }); adatta(p.doc.impostazioni.durata); if (p.avviso) avvisa(p.avviso, null, "info"); }
}

export async function nuovoProgetto(nome: string, larghezza: number, altezza: number, secondi: number, cliente: string | null = null, modo: Stato["modo"] = "studio"): Promise<boolean> {
  const p = await esegui<StatoProgetto>({ tipo: "progetti.nuovo", nome, larghezza, altezza, secondi, cliente });
  if (p) { imposta({ progetto: p, modo, problemi: null }); adatta(p.doc.impostazioni.durata); }
  return p !== null;
}

// ---------- agente ----------

/** Manda una richiesta all'agente: sa cosa e' selezionato e dove sta la testina. */
export async function chiediAgente(testo: string): Promise<boolean> {
  const s = useStato.getState();
  return (await esegui({ tipo: "agente.chiedi", testo, selezione: s.selezione, fotogramma: s.fotogramma })) !== null;
}
export const pausaAgente = (): Promise<unknown> => esegui({ tipo: "agente.pausa" });
export const riprendiAgente = (): Promise<unknown> => esegui({ tipo: "agente.riprendi" });
export const fermaAgente = (): Promise<unknown> => esegui({ tipo: "agente.ferma" });
export const pulisciChat = (): Promise<unknown> => esegui({ tipo: "agente.pulisci" });
export const cambiaImpostazioni = (modifiche: Partial<Impostazioni>): Promise<unknown> => esegui({ tipo: "agente.impostazioni", modifiche });

export async function controllaVideo(): Promise<void> {
  const p = await esegui<Problema[]>({ tipo: "controlla" });
  if (p) imposta({ problemi: p });
}

export async function leggiHiggsfield(): Promise<void> {
  const r = await chiedi<StatoHiggsfield>({ tipo: "higgsfield.stato" });
  if (r.ok) imposta({ higgsfield: r.dati });
}

export async function leggiChiave(): Promise<void> {
  const r = (await window.apex.chiave.stato()) as { ok: boolean; dati?: StatoChiave };
  if (r.ok && r.dati) imposta({ chiave: r.dati });
}
/** Consegna la chiave all'app. Da qui in poi la finestra non puo' piu' rileggerla. */
export async function salvaChiave(chiave: string): Promise<{ ok: boolean; messaggio: string }> {
  const r = (await window.apex.chiave.salva(chiave)) as { ok: boolean; dati?: StatoChiave; errore?: { messaggio: string; cosaFare: string | null } };
  if (!r.ok || !r.dati) return { ok: false, messaggio: `${r.errore?.messaggio ?? "Non sono riuscito a salvare la chiave."} ${r.errore?.cosaFare ?? ""}`.trim() };
  imposta({ chiave: r.dati });
  return { ok: true, messaggio: r.dati.protetta ? "Chiave salvata e protetta dal Portachiavi." : "Chiave tenuta solo in memoria: su questo computer il Portachiavi non è disponibile, alla chiusura andrà reinserita." };
}
export async function rimuoviChiave(): Promise<void> {
  const r = (await window.apex.chiave.rimuovi()) as { ok: boolean; dati?: StatoChiave };
  if (r.ok && r.dati) imposta({ chiave: r.dati });
}
export async function verificaChiave(): Promise<{ ok: boolean; messaggio: string }> {
  const r = await chiedi<{ ok: boolean; messaggio: string; cosaFare: string | null }>({ tipo: "agente.verifica" });
  if (!r.ok) return { ok: false, messaggio: `${r.errore.messaggio} ${r.errore.cosaFare ?? ""}`.trim() };
  return { ok: r.dati.ok, messaggio: `${r.dati.messaggio} ${r.dati.cosaFare ?? ""}`.trim() };
}

/** Va al punto di una riga del registro o di un problema: testina li' e clip scelta. */
export function vaiAlPunto(clip: string | null, fotogramma: number): void {
  const doc = useStato.getState().progetto?.doc;
  if (!doc) return;
  regia.pausa();
  imposta({ selezione: clip && doc.clip[clip] ? clip : null });
  vaiA(fotogramma);
}

export async function chiudiProgetto(): Promise<void> {
  regia.pausa();
  await esegui({ tipo: "progetti.chiudi" });
  imposta({ progetto: null, selezione: null, fotogramma: 0, inRiproduzione: false, lavori: [], problemi: null });
  await aggiornaElenco();
}

export async function importaDaFinestra(): Promise<void> {
  const r = await scegliFile();
  if (!r.ok) avvisa(r.errore.messaggio, r.errore.cosaFare);
}

export async function importaPercorsi(percorsi: string[]): Promise<void> {
  if (percorsi.length) await esegui({ tipo: "media.importa", percorsi: percorsi.slice(0, 50) });
}

export async function svuotaCache(): Promise<void> {
  const liberati = await esegui<number>({ tipo: "cache.svuota" });
  if (liberati !== null) avvisa(`Cache svuotata: liberati ${(liberati / 1e6).toFixed(0)} MB.`, "Le copie leggere dei video si rifanno da sole quando servono.", "info");
}

/** Collega gli eventi che arrivano dal motore. */
export function collega(): void {
  window.apex.suEvento((dato) => {
    const e = dato as Evento;
    if (e.tipo === "stato") {
      const s = useStato.getState();
      const p = e.stato;
      imposta({
        progetto: p,
        selezione: p && s.selezione && p.doc.clip[s.selezione] ? s.selezione : null,
        fotogramma: p ? Math.min(s.fotogramma, p.doc.impostazioni.durata - 1) : 0,
      });
    } else if (e.tipo === "higgsfield") {
      imposta({ higgsfield: e.stato });
    } else if (e.tipo === "film") {
      imposta({ film: e.stato });
    } else if (e.tipo === "crea") {
      imposta({ crea: e.stato });
    } else if (e.tipo === "agente") {
      const prima = useStato.getState().agente;
      imposta({ agente: e.stato });
      // a montaggio finito il video parte da solo dall'inizio (non dopo un Ferma, un errore o una proposta da approvare)
      const lavorava = prima && (prima.fase === "monta" || prima.fase === "pensa");
      const ultimo = e.stato.messaggi[e.stato.messaggi.length - 1];
      if (lavorava && e.stato.fase === "fermo" && e.stato.azioni > 0 && ultimo?.chi === "agente" && !ultimo.proposta) {
        window.setTimeout(() => { if (useStato.getState().progetto) { vaiA(0); regia.riproduci(); } }, 400);
      }
    } else if (e.tipo === "lavori") {
      const prima = useStato.getState().lavori;
      for (const l of e.lavori) {
        const era = prima.find((x) => x.id === l.id);
        if (l.stato === "errore" && era?.stato !== "errore") avvisa(`${l.nome}: ${l.messaggio ?? "non riuscito."}`);
        if (l.stato === "finito" && era && era.stato !== "finito" && l.tipo === "esportazione") avvisa(`Video esportato: ${l.nome}`, "Lo trovi con il tasto «Mostra nel Finder» in basso.", "info");
      }
      imposta({ lavori: e.lavori });
    } else if (e.tipo === "motore") {
      imposta({ motoreAttivo: e.attivo });
      if (e.messaggio) avvisa(e.messaggio, null, e.attivo ? "info" : "errore");
    }
  });
  void esegui<Sistema>({ tipo: "sistema" }).then((s) => { if (s) imposta({ sistema: s }); });
  void esegui<StatoAgente>({ tipo: "agente.stato" }).then((a) => { if (a && !useStato.getState().agente) imposta({ agente: a }); });
  void leggiChiave();
  void caricaMusica();
  void esegui<string>({ tipo: "loghi.indirizzo" }).then((indirizzoLoghi) => { if (indirizzoLoghi) imposta({ indirizzoLoghi }); });
  void aggiornaElenco();
  void leggiCrea();
}

// ---------- il percorso automatico ----------
export async function leggiCrea(): Promise<void> {
  const r = await chiedi<StatoCrea>({ tipo: "crea.stato" });
  if (r.ok) imposta({ crea: r.dati });
}
/** Una richiesta del percorso automatico: aggiorna la schermata e dice se e' andata. */
export async function crea(richiesta: Extract<Parameters<typeof chiedi>[0], { tipo: `crea.${string}` }>): Promise<boolean> {
  const r = await esegui<StatoCrea>(richiesta);
  if (r) imposta({ crea: r });
  return r !== null;
}
/** Le clip si scelgono dalla finestra del Mac: la pagina non vede i percorsi. */
export async function scegliClip(): Promise<void> {
  const r = (await window.apex.scegliClip()) as { ok: boolean; dati?: StatoCrea & { saltate?: string[] }; errore?: { messaggio: string; cosaFare: string | null } };
  if (r.ok && r.dati) {
    imposta({ crea: r.dati });
    if (r.dati.saltate?.length) avvisa(`Non ho potuto aggiungere ${r.dati.saltate.length === 1 ? "una clip" : `${r.dati.saltate.length} clip`}.`, r.dati.saltate.slice(0, 3).join(" · "));
  } else if (!r.ok && r.errore) avvisa(r.errore.messaggio, r.errore.cosaFare);
}

// ---------- reel col motore nuovo ----------
export async function leggiFilm(): Promise<void> {
  const r = await esegui<StatoFilm>({ tipo: "film.stato" });
  if (r) imposta({ film: r });
}
export async function film(richiesta: Extract<Parameters<typeof chiedi>[0], { tipo: `film.${string}` }>): Promise<void> {
  const r = await esegui<StatoFilm>(richiesta);
  if (r) imposta({ film: r });
}
export async function scegliPerReel(cosa: "voce" | "musica" | "logo" | "persone" | "ambienti"): Promise<void> {
  const r = (await window.apex.scegliPerReel(cosa)) as { ok: boolean; dati?: StatoFilm; errore?: { messaggio: string; cosaFare: string | null } };
  if (r.ok && r.dati) imposta({ film: r.dati });
  else if (!r.ok && r.errore) avvisa(r.errore.messaggio, r.errore.cosaFare);
}

/** Richieste del reel che non cambiano lo stato da sole (elenco voci, preventivo): tornano il dato o null. */
export const chiediFilm = <T,>(richiesta: Extract<Parameters<typeof chiedi>[0], { tipo: `film.${string}` }>): Promise<T | null> => esegui<T>(richiesta);
