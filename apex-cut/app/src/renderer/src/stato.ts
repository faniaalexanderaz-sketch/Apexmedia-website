// Stato della finestra. Il documento vero sta nel motore: qui arriva solo una copia da mostrare.
import { create } from "zustand";
import type { Comando } from "../../core/comandi";
import type { Evento, Lavoro, Sistema, StatoProgetto, VoceElenco } from "../../core/protocollo";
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
}

export const useStato = create<Stato>(() => ({
  sistema: null, elenco: [], progetto: null, lavori: [], motoreAttivo: true,
  selezione: null, fotogramma: 0, inRiproduzione: false, zoom: 4, avviso: null,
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
export const esporta = (): Promise<unknown> => esegui({ tipo: "esporta" });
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

export async function apriProgetto(cartella: string): Promise<void> {
  const p = await esegui<StatoProgetto>({ tipo: "progetti.apri", cartella });
  if (p) { imposta({ progetto: p }); adatta(p.doc.impostazioni.durata); if (p.avviso) avvisa(p.avviso, null, "info"); }
}

export async function nuovoProgetto(nome: string, larghezza: number, altezza: number, secondi: number): Promise<void> {
  const p = await esegui<StatoProgetto>({ tipo: "progetti.nuovo", nome, larghezza, altezza, secondi });
  if (p) { imposta({ progetto: p }); adatta(p.doc.impostazioni.durata); }
}

export async function chiudiProgetto(): Promise<void> {
  regia.pausa();
  await esegui({ tipo: "progetti.chiudi" });
  imposta({ progetto: null, selezione: null, fotogramma: 0, inRiproduzione: false, lavori: [] });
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
  void aggiornaElenco();
}
