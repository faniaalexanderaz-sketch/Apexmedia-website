// Il giro dell'agente: manda la richiesta a Claude, esegue gli strumenti che chiede, rimanda i risultati,
// finche' non ha finito. Qui non si tocca il documento: lo fanno gli strumenti attraverso il banco.
//
// Scelte (vedi DECISIONI.md):
// - Messages API con ciclo scritto a mano: gli strumenti girano dentro l'app, sul progetto aperto,
//   con Pausa/Ferma, un solo gruppo di annullamento e i limiti di spesa di Alex.
// - La conversazione di una richiesta cresce solo in coda (mai modificata): lo richiede il ragionamento del modello.
import Anthropic from "@anthropic-ai/sdk";
import type { ConfigAgente, RuoloModello } from "./config";
import type { Uso } from "./costi";
import { ISTRUZIONI } from "./istruzioni";
import { Fermato, perApi, usa, type Banco, type Proposta } from "./strumenti";

type Messaggio = Anthropic.Beta.BetaMessageParam;
type Risposta = Anthropic.Beta.BetaMessage;
type BloccoRisultato = Anthropic.Beta.BetaToolResultBlockParam;

/** Giri massimi di una richiesta: un montaggio da 60 secondi ne usa meno della meta'. */
export const MAX_GIRI = 40;

export type Fine =
  | "finito"
  /** Ha mostrato scelte o tavole e aspetta la risposta dell'utente. */
  | "aspetta"
  | "fermato"
  /** Raggiunto un limite di spesa. */
  | "limite"
  | "rifiutato"
  | "troppo_lungo";

export interface EsitoCiclo { fine: Fine; testo: string; proposta: Proposta | null; dettaglio: string | null }

export interface OpzioniCiclo {
  cliente: Anthropic;
  config: ConfigAgente;
  ruolo: RuoloModello;
  /** Il messaggio dell'utente gia' completo di contesto. */
  richiesta: string;
  banco: Banco;
  /** Per fermare anche la chiamata in corso. */
  segnale: AbortSignal;
  /** Aspetta se l'utente ha messo in pausa; lancia Fermato se ha premuto Ferma. */
  passo(): Promise<void>;
  /** Prima di ogni chiamata: se un limite di spesa e' raggiunto torna la frase da mostrare. */
  limite(): string | null;
  suTesto(pezzo: string): void;
  /** Dopo ogni risposta: i token usati e il modello che ha risposto davvero. */
  suUso(uso: Uso, modello: string): void;
  suFase(fase: "pensa" | "monta"): void;
  /** Conversazione gia' iniziata e interrotta da un errore: si riparte da li'. */
  riprendi?: Messaggio[];
  /** La conversazione, aggiornata a ogni passo: serve a riprendere dopo un errore di rete. */
  suMessaggi?(messaggi: Messaggio[]): void;
}

function testoDi(r: Risposta): string {
  return r.content.filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text").map((b) => b.text).join("").trim();
}

export async function giro(o: OpzioniCiclo): Promise<EsitoCiclo> {
  const ruolo = o.config.ruoli[o.ruolo];
  const strumenti = perApi();
  const messaggi: Messaggio[] = o.riprendi ? [...o.riprendi] : [{ role: "user", content: o.richiesta }];
  let proposta: Proposta | null = null;
  let scartate = 0;
  let ultimoTesto = "";

  for (let n = 0; n < MAX_GIRI; n++) {
    try { await o.passo(); } catch (e) { if (e instanceof Fermato) return { fine: "fermato", testo: ultimoTesto, proposta, dettaglio: null }; throw e; }
    const oltre = o.limite();
    if (oltre) return { fine: "limite", testo: ultimoTesto, proposta, dettaglio: oltre };

    o.suFase("pensa");
    const flusso = o.cliente.beta.messages.stream({
      model: ruolo.modello,
      max_tokens: ruolo.maxToken,
      // istruzioni e strumenti non cambiano mai: restano in cache; il punto di cache segue la coda della conversazione
      system: [{ type: "text", text: ISTRUZIONI }],
      cache_control: { type: "ephemeral" },
      tools: strumenti,
      messages: messaggi,
      thinking: { type: "adaptive" },
      output_config: { effort: ruolo.sforzo },
      // se il modello declina per le sue regole di sicurezza, la richiesta passa al modello di riserva scelto da Anthropic
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    }, { signal: o.segnale });
    flusso.on("text", (pezzo) => o.suTesto(pezzo));
    let risposta: Risposta;
    try { risposta = await flusso.finalMessage(); }
    catch (e) {
      if (o.segnale.aborted || e instanceof Anthropic.APIUserAbortError) return { fine: "fermato", testo: ultimoTesto, proposta, dettaglio: null };
      throw e;
    }
    o.suUso(risposta.usage, risposta.model);

    // risposta che non rispetta lo schema degli strumenti: si butta via tutta, senza eseguire niente, e si riprova
    if (risposta.stop_reason === "schema_enforcement_failed") {
      if (++scartate > 2) return { fine: "troppo_lungo", testo: ultimoTesto, proposta, dettaglio: "Il modello ha risposto tre volte in un formato non valido." };
      continue;
    }

    messaggi.push({ role: "assistant", content: risposta.content as Anthropic.Beta.BetaContentBlockParam[] });
    o.suMessaggi?.(messaggi);
    ultimoTesto = testoDi(risposta) || ultimoTesto;

    if (risposta.stop_reason === "refusal") return { fine: "rifiutato", testo: "", proposta, dettaglio: null };
    if (risposta.stop_reason === "max_tokens" || risposta.stop_reason === "model_context_window_exceeded") {
      // una chiamata a strumento tagliata a meta' non si esegue mai
      return { fine: "troppo_lungo", testo: ultimoTesto, proposta, dettaglio: "La risposta è stata troncata perché troppo lunga." };
    }
    if (risposta.stop_reason === "pause_turn") continue;
    if (risposta.stop_reason !== "tool_use") return { fine: proposta ? "aspetta" : "finito", testo: ultimoTesto, proposta, dettaglio: null };

    o.suFase("monta");
    const risultati: BloccoRisultato[] = [];
    let fermato = false;
    for (const blocco of risposta.content) {
      if (blocco.type !== "tool_use") continue;
      if (fermato) { risultati.push({ type: "tool_result", tool_use_id: blocco.id, content: "Non eseguito: l'utente ha fermato il lavoro.", is_error: true }); continue; }
      try {
        const r = await usa(blocco.name, blocco.input, o.banco);
        if (r.proposta) proposta = r.proposta;
        risultati.push({
          type: "tool_result", tool_use_id: blocco.id, ...(r.errore ? { is_error: true } : {}),
          content: r.immagini?.length
            ? [{ type: "text", text: r.testo }, ...r.immagini.map((dati) => ({ type: "image" as const, source: { type: "base64" as const, media_type: "image/jpeg" as const, data: dati } }))]
            : r.testo,
        });
      } catch (e) {
        if (!(e instanceof Fermato)) throw e;
        fermato = true;
        risultati.push({ type: "tool_result", tool_use_id: blocco.id, content: "Interrotto: l'utente ha fermato il lavoro.", is_error: true });
      }
    }
    // tutti i risultati di un giro in un solo messaggio
    messaggi.push({ role: "user", content: risultati });
    o.suMessaggi?.(messaggi);
    if (fermato) return { fine: "fermato", testo: ultimoTesto, proposta, dettaglio: null };
  }
  return { fine: "troppo_lungo", testo: ultimoTesto, proposta, dettaglio: "Il lavoro ha richiesto troppi passaggi: l'ho fermato per non sprecare." };
}

export interface ErroreAgente { messaggio: string; cosaFare: string; riprendibile: boolean }

/** Trasforma un errore dell'API in una frase chiara e in una cosa da fare. Mai il testo grezzo dell'errore. */
export function spiega(e: unknown): ErroreAgente {
  if (e instanceof Anthropic.APIConnectionTimeoutError) return { messaggio: "Claude non ha risposto in tempo.", cosaFare: "Premi Riprendi: riparto da dove ero arrivato.", riprendibile: true };
  if (e instanceof Anthropic.APIConnectionError) return { messaggio: "Non riesco a raggiungere Claude: sembra che manchi la connessione.", cosaFare: "Controlla Internet e premi Riprendi: riparto da dove ero arrivato.", riprendibile: true };
  if (e instanceof Anthropic.AuthenticationError) return { messaggio: "La chiave API non è valida o è stata disattivata.", cosaFare: "Apri Impostazioni, incolla una chiave nuova e premi «Verifica».", riprendibile: false };
  if (e instanceof Anthropic.PaymentRequiredError || (e instanceof Anthropic.APIError && e.type === "billing_error")) return { messaggio: "Il credito del tuo account Anthropic è finito.", cosaFare: "Ricarica il credito su console.anthropic.com (Billing), poi premi Riprendi.", riprendibile: true };
  if (e instanceof Anthropic.RateLimitError) {
    if (e.errorCode === "enforced_spend_limit_reached") return { messaggio: "Hai raggiunto il tetto di spesa mensile impostato sul tuo account Anthropic.", cosaFare: "Alzalo su console.anthropic.com (Limits) o aspetta il mese prossimo.", riprendibile: true };
    return { messaggio: "Troppe richieste a Claude in poco tempo.", cosaFare: "Aspetta un minuto e premi Riprendi.", riprendibile: true };
  }
  if (e instanceof Anthropic.PermissionDeniedError) return { messaggio: "Il tuo account Anthropic non può usare questo modello.", cosaFare: "Controlla nella console di Anthropic che il modello sia attivo per la tua chiave.", riprendibile: false };
  if (e instanceof Anthropic.NotFoundError) return { messaggio: "Il modello indicato nel file dei modelli non esiste più.", cosaFare: "Va aggiornato il file modelli.json dell'app: chiedi a Claude Code di farlo.", riprendibile: false };
  if (e instanceof Anthropic.ContentTooLargeError) return { messaggio: "La richiesta è troppo grande.", cosaFare: "Riprova con una richiesta più breve.", riprendibile: false };
  if (e instanceof Anthropic.BadRequestError) return { messaggio: "Claude ha rifiutato la richiesta perché scritta in un formato che non accetta.", cosaFare: "È un difetto dell'app, non tuo: usa «Copia dettagli errore» e incollali a Claude Code.", riprendibile: false };
  if (e instanceof Anthropic.OverloadedError || e instanceof Anthropic.InternalServerError) return { messaggio: "I server di Claude sono sovraccarichi o hanno un problema.", cosaFare: "Aspetta un minuto e premi Riprendi.", riprendibile: true };
  if (e instanceof Anthropic.APIError) return { messaggio: "Claude ha risposto con un errore.", cosaFare: "Premi Riprendi. Se succede ancora, usa «Copia dettagli errore».", riprendibile: true };
  return { messaggio: "L'agente si è fermato per un problema interno.", cosaFare: "Riprova. Se succede ancora, usa «Copia dettagli errore» e incollali a Claude Code.", riprendibile: false };
}

/** Riga per il registro degli errori: solo tipo e codice, mai il messaggio (potrebbe contenere pezzi della richiesta). */
export function perRegistro(e: unknown): string {
  if (e instanceof Anthropic.APIError) return `agente: ${e.constructor.name} stato=${e.status ?? "-"} tipo=${e.type ?? "-"} richiesta=${e.requestID ?? "-"}`;
  return `agente: ${e instanceof Error ? e.name : "errore sconosciuto"}`;
}

/** Controlla che la chiave funzioni e che il modello principale sia disponibile, senza spendere token. */
export async function verificaChiave(cliente: Anthropic, config: ConfigAgente): Promise<{ ok: true; modelli: string[] } | { ok: false; errore: ErroreAgente }> {
  try {
    const nomi: string[] = [];
    for (const ruolo of ["regia", "rapido"] as const) {
      const info = await cliente.models.retrieve(config.ruoli[ruolo].modello);
      nomi.push(info.display_name || info.id);
    }
    return { ok: true, modelli: nomi };
  } catch (e) { return { ok: false, errore: spiega(e) }; }
}
