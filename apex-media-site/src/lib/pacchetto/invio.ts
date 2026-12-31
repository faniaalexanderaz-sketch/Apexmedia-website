import { inviaConRisposta, inviaRichiesta } from "@/lib/richiesta";
import { leggiConsenso } from "@/lib/consenso";
import { PERCORSI, PRENOTA, variante } from "@content/pacchetto-2027";
import { testoEsigenze, testoMezzo, type EsigenzaId, type MezzoId } from "@/data/videocall";
import { biscottoConferma } from "./conferma";
import { giornoDa } from "./giorni";

/* Invio della prenotazione (home e /pacchetto-2027) e della richiesta di richiamata, lato browser.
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
  mezzo?: MezzoId;
  esigenze?: EsigenzaId[];
  pagina?: "home" | "landing";
  /** Risposte del test in home: vanno solo nel gestionale */
  nota?: string;
  /** campo nascosto: lo riempiono solo i robot */
  sito_web?: string;
};

export type Esito =
  | { ok: true }
  | { ok: false; motivo: "rete" | "occupato" | "campi" | "altro"; messaggio: string; campi?: Record<string, string> };

const locale = () => /^(localhost|127\.|\[::1\])/.test(window.location.hostname);

function perGestionale(d: Dati) {
  const g = d.giorno ? giornoDa(d.giorno)?.lungo ?? d.giorno : "";
  const daHome = d.pagina === "home";
  const serve = testoEsigenze(d.esigenze ?? []);
  if (daHome)
    return {
      nome: d.nome,
      attivita: d.attivita,
      telefono: d.telefono,
      ...(serve ? { servizio: serve } : {}),
      messaggio: [`Ha prenotato la videochiamata dalla home.`, serve && `Serve: ${serve}.`, d.nota].filter(Boolean).join(" ").slice(0, 2000),
      ...(d.giorno && d.ora ? { videochiamata: { giorno: g, ora: d.ora, mezzo: testoMezzo(d.mezzo) } } : {}),
    };
  return {
    nome: d.nome,
    attivita: d.attivita,
    telefono: d.telefono,
    servizio: PRENOTA.interesse,
    messaggio:
      d.tipo === "videocall"
        ? `${PRENOTA.interesse}: ha prenotato la videochiamata dalla landing.${serve ? ` Serve: ${serve}.` : ""}`
        : `${PRENOTA.interesse}: vuole essere ricontattato al telefono.`,
    ...(d.tipo === "videocall" && d.giorno && d.ora ? { videochiamata: { giorno: g, ora: d.ora, mezzo: testoMezzo(d.mezzo) || "Videochiamata" } } : {}),
  };
}

const ERRORE_RETE = "Non siamo riusciti a inviare la richiesta. I tuoi dati sono ancora qui: riprova, oppure scrivici su WhatsApp.";

export async function invia(d: Dati): Promise<Esito> {
  let risposta: Response | null = null;
  try {
    risposta = await fetch("/api/pacchetto-2027/contatto", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...d, nota: undefined, variante: varianteCorrente(), origine: origine() }),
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
    const motivo = j?.errore === "occupato" ? "occupato" : j?.errore === "campi" ? "campi" : "altro";
    return { ok: false, motivo, messaggio: j?.messaggio ?? ERRORE_RETE, campi: j?.campi };
  }

  // Il nostro server non ha registrato la richiesta: resta il gestionale, che deve confermare di averla ricevuta.
  if (!locale() && (await inviaConRisposta(perGestionale(d)))) {
    if (d.pagina === "home") return { ok: true };
    const id = `g-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
    document.cookie = biscottoConferma(
      { id, tipo: d.tipo, ...(d.tipo === "videocall" && d.giorno && d.ora ? { giorno: d.giorno, ora: d.ora } : {}) },
      window.location.protocol === "https:",
    );
    return { ok: true };
  }
  return { ok: false, motivo: "rete", messaggio: ERRORE_RETE };
}

/** Dopo un invio riuscito: pagina di conferma. Nell'indirizzo resta solo la versione dell'annuncio. */
export function vaiAllaConferma() {
  const v = varianteCorrente();
  window.location.assign(v === "prezzo" ? PERCORSI.grazie : `${PERCORSI.grazie}?v=${v}`);
}
