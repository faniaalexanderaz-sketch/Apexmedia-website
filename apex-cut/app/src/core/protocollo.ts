// Messaggi tra finestra e motore. Solo questi, tutti validati: niente altro passa.
import { z } from "zod";
import { Logo } from "../agente/loghi";
import type { StatoAgente } from "../motore/agente";
import type { StatoHiggsfield } from "../motore/higgsfield";
import type { StatoFilm } from "../motore/film";
import type { StatoCrea } from "../motore/crea";
import type { Progetto } from "./schema";

export const Richiesta = z.discriminatedUnion("tipo", [
  z.object({ tipo: z.literal("sistema") }),
  z.object({ tipo: z.literal("progetti.elenco") }),
  z.object({
    tipo: z.literal("progetti.nuovo"), nome: z.string().trim().min(1).max(80),
    larghezza: z.int().min(16).max(7680).optional(), altezza: z.int().min(16).max(7680).optional(),
    /** Durata in secondi. */
    secondi: z.number().min(1).max(3600).optional(),
    cliente: z.string().trim().max(60).nullable().optional(),
  }),
  z.object({ tipo: z.literal("progetti.apri"), cartella: z.string().min(1).max(1000) }),
  z.object({ tipo: z.literal("progetti.chiudi") }),
  z.object({ tipo: z.literal("comando"), comando: z.unknown(), gruppo: z.string().max(60).optional() }),
  /** Veste tutto il video con uno stile completo, in un solo passo annullabile. */
  z.object({ tipo: z.literal("stile.applica"), stile: z.string().regex(/^[a-z_]{2,30}$/) }),
  z.object({ tipo: z.literal("annulla") }),
  z.object({ tipo: z.literal("ripeti") }),
  z.object({ tipo: z.literal("media.importa"), percorsi: z.array(z.string().min(1).max(2000)).min(1).max(50) }),
  z.object({ tipo: z.literal("lavoro.annulla"), lavoro: z.string().max(40) }),
  z.object({ tipo: z.literal("esporta") }),
  z.object({ tipo: z.literal("cache.svuota") }),
  // ---------- agente ----------
  z.object({ tipo: z.literal("agente.stato") }),
  z.object({ tipo: z.literal("agente.chiedi"), testo: z.string().trim().min(1).max(4000), selezione: z.string().max(40).nullable(), fotogramma: z.int().min(0) }),
  z.object({ tipo: z.literal("agente.pausa") }),
  z.object({ tipo: z.literal("agente.riprendi") }),
  z.object({ tipo: z.literal("agente.ferma") }),
  z.object({ tipo: z.literal("agente.pulisci") }),
  z.object({ tipo: z.literal("agente.verifica") }),
  z.object({
    tipo: z.literal("agente.impostazioni"),
    modifiche: z.object({
      limiti: z.object({ perVideo: z.number().min(0).max(1000), perMese: z.number().min(0).max(10000) }),
      velocita: z.enum(["normale", "rapida", "immediata"]),
      senzaChiedere: z.boolean(),
      clienti: z.array(z.object({ nome: z.string().trim().min(1).max(60), preferenze: z.array(z.string().trim().min(1).max(160)).max(60), loghi: z.array(Logo).max(20).default([]), colore: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional() })).max(100),
    }).partial(),
  }),
  z.object({ tipo: z.literal("controlla") }),
  // ---------- Higgsfield: collegamento con l'account di Alex, saldo, una foto alla volta con costo approvato ----------
  z.object({ tipo: z.literal("higgsfield.stato") }),
  z.object({ tipo: z.literal("higgsfield.collega") }),
  z.object({ tipo: z.literal("higgsfield.annulla") }),
  z.object({ tipo: z.literal("higgsfield.scollega") }),
  z.object({ tipo: z.literal("higgsfield.saldo") }),
  z.object({ tipo: z.literal("higgsfield.foto.preventivo"), richiesta: z.string().trim().min(3).max(2000) }),
  /** Parte solo con l'identificativo di un preventivo appena mostrato: e' il clic di conferma di Alex. */
  z.object({ tipo: z.literal("higgsfield.foto.genera"), preventivo: z.string().regex(/^[0-9a-f]{16}$/) }),
  // voce del reel: elenco delle voci, costo, e generazione solo dopo il clic sul preventivo
  // tutto da solo: dall'idea al preventivo (non spende), poi il clic che genera e monta
  z.object({ tipo: z.literal("film.auto.prepara"), idea: z.string().trim().min(5).max(2000), voce: z.string().regex(/^[0-9a-f-]{36}$/) }),
  z.object({ tipo: z.literal("film.auto.vai") }),
  z.object({ tipo: z.literal("film.auto.annulla") }),
  z.object({ tipo: z.literal("film.voci") }),
  z.object({ tipo: z.literal("film.voce.preventivo"), voce: z.string().regex(/^[0-9a-f-]{36}$/) }),
  z.object({ tipo: z.literal("film.voce.genera"), preventivo: z.string().regex(/^[0-9a-f]{16}$/) }),
  // libreria musicale (solo brani di Alex) e avvisi prima di esportare
  z.object({ tipo: z.literal("musica.elenco") }),
  z.object({ tipo: z.literal("musica.aggiungi"), percorsi: z.array(z.string().min(1).max(2000)).min(1).max(30) }),
  z.object({ tipo: z.literal("musica.modifica"), id: z.string().max(20), modifiche: z.object({ titolo: z.string().min(1).max(120), genere: z.string().max(20), licenza: z.string().max(300) }).partial() }),
  z.object({ tipo: z.literal("musica.rimuovi"), id: z.string().max(20) }),
  z.object({ tipo: z.literal("musica.usa"), id: z.string().max(20) }),
  z.object({ tipo: z.literal("musica.ritmo") }),
  z.object({ tipo: z.literal("esporta.avvisi") }),
  // loghi ufficiali di un cliente: i file li sceglie Alex, l'app li copia e basta
  z.object({ tipo: z.literal("loghi.aggiungi"), cliente: z.string().min(1).max(60), percorsi: z.array(z.string().min(1).max(2000)).min(1).max(10) }),
  z.object({ tipo: z.literal("loghi.indirizzo") }),
  // voce: una registrazione per frase (i byte arrivano dal microfono della finestra), o toglierla
  z.object({ tipo: z.literal("voce.salva"), scena: z.string().regex(/^c\d+$/), audio: z.instanceof(Uint8Array).refine((a) => a.byteLength > 0 && a.byteLength <= 30 * 1024 * 1024, "Registrazione vuota o troppo lunga.") }),
  z.object({ tipo: z.literal("voce.togli"), scena: z.string().regex(/^c\d+$/).nullable() }),
  // parlato: trascrizione sul computer, modelli e dizionario personale
  z.object({ tipo: z.literal("parlato.stato") }),
  z.object({ tipo: z.literal("parlato.imposta"), modello: z.enum(["veloce", "preciso"]).optional(), dizionario: z.array(z.string().trim().min(1).max(60)).max(200).optional() }),
  z.object({ tipo: z.literal("parlato.scarica"), modello: z.enum(["veloce", "preciso"]) }),
  /** Scrive i sottotitoli in un file SRT nella cartella delle esportazioni. */
  z.object({ tipo: z.literal("sottotitoli.srt"), media: z.string().regex(/^m\d+$/).optional() }),
  // reel col motore nuovo: bozza (testo e file scelti), creazione, annullamento
  // il percorso automatico: scrivo un'idea, mi ritrovo il reel
  z.object({ tipo: z.literal("crea.stato") }),
  z.object({ tipo: z.literal("crea.vai"), idea: z.string().trim().min(1).max(2000), durata: z.union([z.literal(15), z.literal(20), z.literal(30)]), voce: z.enum(["uomo", "donna"]), cliente: z.string().trim().min(1).max(60) }),
  z.object({ tipo: z.literal("crea.conferma") }),
  z.object({ tipo: z.literal("crea.riduci") }),
  z.object({ tipo: z.literal("crea.annulla") }),
  z.object({ tipo: z.literal("crea.nuovo") }),
  z.object({ tipo: z.literal("crea.riprendi") }),
  z.object({ tipo: z.literal("crea.cambia"), testo: z.string().trim().min(1).max(600) }),
  z.object({ tipo: z.literal("crea.rifai") }),
  z.object({ tipo: z.literal("crea.scarica") }),
  z.object({ tipo: z.literal("crea.scelte"), voci: z.object({ uomo: z.string().regex(/^[0-9a-zA-Z_-]{6,64}$/).nullable().optional(), donna: z.string().regex(/^[0-9a-zA-Z_-]{6,64}$/).nullable().optional() }).optional(),
    soglia: z.number().min(0).max(100).optional(), perVideo: z.number().min(0).max(1000).optional(), perMese: z.number().min(0).max(100000).optional() }),
  z.object({ tipo: z.literal("crea.clip.aggiungi"), percorsi: z.array(z.string().min(1).max(2000)).min(1).max(40) }),
  z.object({ tipo: z.literal("crea.clip.modifica"), id: z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/), genere: z.enum(["persona", "oggetto", "luogo"]).optional(), descrizione: z.string().max(160).optional() }),
  z.object({ tipo: z.literal("crea.clip.togli"), id: z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/) }),
  z.object({ tipo: z.literal("film.stato") }),
  z.object({ tipo: z.literal("film.scrivi"), testo: z.string().max(6000).optional(), marchio: z.string().max(24).optional(), chiusura: z.string().max(22).optional() }),
  z.object({ tipo: z.literal("film.aggiungi"), cosa: z.enum(["voce", "clip", "musica", "logo"]), percorsi: z.array(z.string().min(1).max(2000)).min(1).max(24), genere: z.enum(["persona", "ambiente"]).optional() }),
  z.object({ tipo: z.literal("film.togli"), cosa: z.enum(["voce", "clip", "musica", "logo"]), indice: z.number().int().min(0).max(100).optional() }),
  z.object({ tipo: z.literal("film.genere"), indice: z.number().int().min(0).max(100), genere: z.enum(["persona", "ambiente"]) }),
  z.object({ tipo: z.literal("film.crea"), anteprima: z.boolean() }),
  z.object({ tipo: z.literal("film.annulla") }),
  z.object({ tipo: z.literal("parlato.trascrivi"), media: z.string().regex(/^m\d+$/), modello: z.enum(["veloce", "preciso"]).optional() }),
]);
export type Richiesta = z.infer<typeof Richiesta>;

export interface StatoProgetto {
  cartella: string;
  doc: Progetto;
  /** Cresce a ogni modifica: serve a ricaricare l'anteprima. */
  revisione: number;
  puoAnnullare: boolean;
  puoRipetere: boolean;
  /** Indirizzo locale dell'anteprima (solo 127.0.0.1, con codice segreto). */
  anteprima: string;
  spazio: number;
  avviso: string | null;
}

export interface Lavoro {
  id: string;
  tipo: "proxy" | "esportazione" | "trascrizione" | "modello";
  nome: string;
  stato: "in coda" | "in corso" | "finito" | "annullato" | "errore";
  /** Da 0 a 1. */
  avanzamento: number;
  messaggio: string | null;
  risultato: string | null;
}

export interface Sistema {
  piattaforma: string;
  ffmpeg: string | null;
  ffprobe: string | null;
  codificaHardware: boolean;
  discoLibero: number | null;
  cartellaProgetti: string;
}

/** Cosa serve per trascrivere e cosa c'e' gia'. I tempi sono quelli misurati su questo computer. */
export interface StatoParlato {
  /** Il programma whisper.cpp e' installato. */
  whisper: boolean;
  modello: "veloce" | "preciso";
  modelli: Record<"veloce" | "preciso", { nome: string; megabyte: number; pronto: boolean; /** Secondi impiegati per un minuto di parlato, misurati qui. */ secondiPerMinuto: number | null }>;
  dizionario: string[];
}

export interface VoceElenco { nome: string; cartella: string; modificato: number; spazio: number }

/** Errore pensato per essere letto: cosa e' successo e cosa fare. */
export interface ErroreLeggibile { messaggio: string; cosaFare: string | null }

export type Risposta =
  | { ok: true; dati: unknown }
  | { ok: false; errore: ErroreLeggibile };

export type Evento =
  | { tipo: "agente"; stato: StatoAgente }
  | { tipo: "higgsfield"; stato: StatoHiggsfield }
  | { tipo: "film"; stato: StatoFilm }
  | { tipo: "crea"; stato: StatoCrea }
  | { tipo: "stato"; stato: StatoProgetto | null }
  | { tipo: "lavori"; lavori: Lavoro[] }
  | { tipo: "motore"; attivo: boolean; messaggio: string | null };
