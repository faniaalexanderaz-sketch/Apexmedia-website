import { inviaConRisposta, inviaRichiesta } from "@/lib/richiesta";
import { leggiConsenso } from "@/lib/consenso";
import { PERCORSI, PRENOTA, variante } from "@content/pacchetto-2027";
import { biscottoConferma } from "./conferma";
import { giornoDa } from "./giorni";

/* Invio dei moduli della landing /pacchetto-2027, lato browser.
   1. manda il contatto al nostro server (database + email);
   2. lo manda anche al gestionale di Apex, come ogni altra richiesta del sito;
   3. se il server non risponde, prova il gestionale da solo: il contatto non deve perdersi.
   Nome e telefono viaggiano solo nel corpo della richiesta, mai nell'indirizzo. */

const CAMPI = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"] as const;
const CHIAVE_ORIGINE = "p27-origine";

export type Origine = Partial<Record<(typeof CAMPI)[number], string>>;

/** Parametri dell'annuncio presenti nell'indirizzo di questa pagina. */
export function origineDaIndirizzo(): Origine {
  const q = new URLSearchParams(window.location.search);
  const o: Origine = {};
  for (const k of CAMPI) {
    const v = q.get(k)?.trim().slice(0, 300);
    if (v) o[k] = v;
  }
  return o;
}

/** Tiene i parametri dell'annuncio da una pagina all'altra: solo con il consenso, e solo finché la scheda resta aperta. */
export function ricordaOrigine() {
  const c = leggiConsenso();
  try {
    if (!c || !(c.statistiche || c.pubblicita)) return sessionStorage.removeItem(CHIAVE_ORIGINE);
    const nuova = origineDaIndirizzo();
    // Gli identificativi del clic sull'annuncio (gclid, fbclid) si tengono solo con il consenso alla pubblicità
    if (!c.pubblicita) {
      delete nuova.gclid;
      delete nuova.fbclid;
    }
    if (Object.keys(nuova).length) sessionStorage.setItem(CHIAVE_ORIGINE, JSON.stringify(nuova));
  } catch {
    /* niente memoria: restano i parametri della pagina corrente */
  }
}

function origine(): Origine {
  let salvata: Origine = {};
  try {
    salvata = JSON.parse(sessionStorage.getItem(CHIAVE_ORIGINE) ?? "{}") as Origine;
  } catch {
    /* niente */
  }
  return { ...salvata, ...origineDaIndirizzo() };
}

/** La versione dell'apertura (?v=) arrivata con l'annuncio. */
export const varianteCorrente = () => variante(new URLSearchParams(window.location.search).get("v"));

export type Dati = {
  tipo: "videocall" | "richiamata";
  nome: string;
  attivita: string;
  telefono: string;
  giorno?: string;
  ora?: string;
  /** campo nascosto: lo riempiono solo i robot */
  sito_web?: string;
};

export type Esito = { ok: true } | { ok: false; messaggio: string; campi?: Record<string, string>; occupato?: boolean };

const locale = () => /^(localhost|127\.|\[::1\])/.test(window.location.hostname);

function perGestionale(d: Dati) {
  const g = d.giorno ? giornoDa(d.giorno)?.lungo ?? d.giorno : "";
  return {
    nome: d.nome,
    attivita: d.attivita,
    telefono: d.telefono,
    servizio: PRENOTA.interesse,
    messaggio:
      d.tipo === "videocall"
        ? `${PRENOTA.interesse}: ha prenotato la videocall gratuita dalla landing.`
        : `${PRENOTA.interesse}: vuole essere ricontattato al telefono.`,
    ...(d.tipo === "videocall" && d.giorno && d.ora ? { videochiamata: { giorno: g, ora: d.ora, mezzo: "Videocall" } } : {}),
  };
}

const ERRORE_RETE = "Non siamo riusciti a inviare la richiesta. Riprova tra poco.";

export async function invia(d: Dati): Promise<Esito> {
  let risposta: Response | null = null;
  try {
    risposta = await fetch("/api/pacchetto-2027/contatto", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...d, variante: varianteCorrente(), origine: origine() }),
      credentials: "same-origin",
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    risposta = null;
  }

  if (risposta?.ok) {
    if (!d.sito_web && !locale()) inviaRichiesta(perGestionale(d));
    return { ok: true };
  }

  if (risposta && risposta.status < 500) {
    const j = (await risposta.json().catch(() => null)) as { messaggio?: string; campi?: Record<string, string>; errore?: string } | null;
    return { ok: false, messaggio: j?.messaggio ?? ERRORE_RETE, campi: j?.campi, occupato: j?.errore === "occupato" };
  }

  // Il nostro server non ha registrato la richiesta: resta il gestionale, che deve confermare di averla ricevuta.
  if (!locale() && (await inviaConRisposta(perGestionale(d)))) {
    const id = `g-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
    document.cookie = biscottoConferma(
      { id, tipo: d.tipo, ...(d.tipo === "videocall" && d.giorno && d.ora ? { giorno: d.giorno, ora: d.ora } : {}) },
      window.location.protocol === "https:",
    );
    return { ok: true };
  }
  return { ok: false, messaggio: ERRORE_RETE };
}

/** Dopo un invio riuscito: pagina di conferma. Nell'indirizzo resta solo la versione dell'annuncio. */
export function vaiAllaConferma() {
  const v = varianteCorrente();
  window.location.assign(v === "prezzo" ? PERCORSI.grazie : `${PERCORSI.grazie}?v=${v}`);
}
