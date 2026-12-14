import "server-only";
import { cache } from "react";
import { PIANO, PREZZI_COWORKING, SITO } from "@/config/site";
import {
  ELENCHI_PER_ID,
  FOTO_BASE,
  PREZZI_PER_ID,
  TESTI_BASE,
  TESTI_FACOLTATIVI,
  type ChiaveComune,
  type ChiaveFoto,
  type ChiaveTesto,
  type FotoBase,
  type IdElenco,
  type VoceBase,
  type VociElenco,
} from "@/content/modello";
import { riempi } from "@/content/riempi";
import { LINK_COWORKING, URL_COWORKING } from "@/lib/indirizzi";

/**
 * CONTENUTI — tutto quello che la titolare cambia dall'app di gestione (testi, foto,
 * elenchi, prezzi, dati comuni, negozio aperto o chiuso, piano del sito).
 *
 * Si leggono dal sito del coworking:
 *   GET {SITO_COWORKING_URL}/api/impostazioni?formato=contenuti&sito=srl
 * La risposta contiene solo quello che è stato cambiato: tutto il resto vale `base`
 * (src/content/modello.ts). Se l'app non risponde entro 3 secondi, o risponde male,
 * vale tutto `base`: il sito non si rompe mai per colpa dell'app.
 *
 * La lettura resta in memoria 5 minuti ed è marcata `contenuti`: quando la titolare
 * salva, l'app chiama POST /api/revalidate e le pagine si rifanno subito.
 *
 * Anteprima: `contenuti(token)` legge le bozze (mai in memoria) per le pagine aperte
 * con `?anteprima=TOKEN`.
 *
 *   const c = await contenuti();
 *   c.t("home.apertura.titolo")      testo
 *   c.foto("home.negozio.foto")      { url, alt }
 *   c.elenco("faq")                  voci visibili, nell'ordine scelto
 *   c.prezzo("calc-logos-912")       { prezzo, mostra, offerta?, offertaFino? }
 *   c.comune, c.negozio, c.coworking, c.piano
 */

export const ETICHETTA_CACHE = "contenuti";

/* ------------------------------- Tipi ------------------------------- */

/** Dati comuni ai due siti, nella forma del contratto */
export type DatiComuni = {
  telefono: string;
  telefonoE164: string;
  whatsapp: string;
  telefonoFisso: string;
  telefonoFissoE164: string;
  email: string;
  indirizzo: string;
  cap: string;
  citta: string;
  provincia: string;
  apertura: string;
  social: { instagram: string; facebook: string };
};

export type PrezzoSito = {
  /** null = prezzo mai deciso */
  prezzo: number | null;
  /** false = sul sito si scrive "Prezzo su richiesta" */
  mostra: boolean;
  /** C'è solo se l'offerta è ancora valida: è il prezzo da pagare */
  offerta?: number;
  /** Ultimo giorno dell'offerta, AAAA-MM-GG */
  offertaFino?: string;
};

export type PrezziCoworking = { mezza: number; giornata: number; carnet: number; ingressiCarnet: number; mese: number; fisso: number };
export type Numero = { visibile: string; e164: string };

/** Quello che serve ai componenti del browser (numero, WhatsApp, testi comuni) */
export type DatiBrowser = {
  testi: Record<ChiaveComune, string>;
  telefono: Numero;
  telefonoNegozio: Numero;
  whatsapp: string;
  nome: string;
  ragioneSociale: string;
  via: string;
  citta: string;
  mappaEmbed: string;
  indirizzoInRiga: string;
};

export type Contenuti = {
  /** Un testo. Con `valori` riempie i segnaposto tra graffe: c.t("…", { nome: "Anna" }) */
  t: (chiave: ChiaveTesto, valori?: Record<string, string | number>) => string;
  /** Un testo su più righe, una voce per riga (le righe vuote si saltano) */
  righe: (chiave: ChiaveTesto) => string[];
  foto: (chiave: ChiaveFoto) => FotoBase;
  /** Le voci visibili di un elenco, nell'ordine scelto dalla titolare */
  elenco: <K extends IdElenco>(id: K) => VociElenco[K][];
  prezzo: (id: string) => PrezzoSito;
  comune: DatiComuni;
  negozio: { chiuso: boolean; messaggio: string };
  coworking: PrezziCoworking;
  piano: "base" | "plus";
  isPlus: boolean;
  /** true se stiamo mostrando le bozze */
  anteprima: boolean;
  /** Quando la titolare ha salvato l'ultima volta (se l'app lo dice) */
  aggiornato: string | null;

  /* Comodità ricavate dai dati comuni */
  telefono: Numero;
  telefonoNegozio: Numero;
  /** "Corso Lamarmora 46, 15121 Alessandria" */
  indirizzoInRiga: string;
  linkTel: (n?: Numero) => string;
  /** Senza testo usa il messaggio già scritto (tutte.whatsapp.messaggio) */
  linkWhatsApp: (testo?: string) => string;
  /** Link al sito del coworking, con le UTM */
  linkCoworking: string;
  urlCoworking: string;
  mappe: { url: string; embed: string };
  /** Profili social compilati (per i dati strutturati) */
  social: string[];
  perBrowser: () => DatiBrowser;
};

/* --------------------------- Valori di base --------------------------- */

const COMUNE_BASE: DatiComuni = {
  telefono: SITO.telefono.visibile,
  telefonoE164: SITO.telefono.e164,
  whatsapp: SITO.whatsapp,
  telefonoFisso: SITO.telefonoNegozio.visibile,
  telefonoFissoE164: SITO.telefonoNegozio.e164,
  email: SITO.email,
  indirizzo: SITO.indirizzo.via,
  cap: SITO.indirizzo.cap,
  citta: SITO.indirizzo.citta,
  provincia: SITO.indirizzo.provincia,
  apertura: SITO.apertura,
  social: { instagram: "", facebook: "" },
};

const COWORKING_BASE: PrezziCoworking = {
  mezza: PREZZI_COWORKING[0].prezzo,
  giornata: PREZZI_COWORKING[1].prezzo,
  carnet: PREZZI_COWORKING[2].prezzo,
  ingressiCarnet: 10,
  mese: PREZZI_COWORKING[3].prezzo,
  fisso: PREZZI_COWORKING[4].prezzo,
};

const CHIAVI_COMUNI = Object.keys(TESTI_BASE).filter((k) => k.startsWith("tutte.")) as ChiaveComune[];

/* ------------------------- Lettura e controlli ------------------------- */

type Grezzo = Record<string, unknown>;

const oggetto = (v: unknown): Grezzo => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Grezzo) : {});
const stringa = (v: unknown): string | null => (typeof v === "string" ? v.replace(/\r\n?/g, "\n").trim() : null);
const piena = (v: unknown, base: string): string => stringa(v) || base;
const positivo = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null);

/** Una foto è buona se ha un indirizzo del sito (/foto/…) o un indirizzo https */
function fotoValida(v: unknown): FotoBase | null {
  const o = oggetto(v);
  const url = stringa(o.url);
  if (!url || !(/^\/[^/]/.test(url) || /^https:\/\/[^\s]+$/.test(url))) return null;
  return { url, alt: stringa(o.alt) ?? "" };
}

async function leggi(anteprima: string): Promise<Grezzo> {
  const indirizzo = `${URL_COWORKING}/api/impostazioni?formato=contenuti&sito=srl${anteprima ? `&anteprima=${encodeURIComponent(anteprima)}` : ""}`;
  try {
    const r = await fetch(indirizzo, {
      // le bozze non si tengono mai in memoria; i contenuti pubblicati 5 minuti, o fino al prossimo salvataggio
      ...(anteprima ? { cache: "no-store" as const } : { next: { tags: [ETICHETTA_CACHE], revalidate: 300 } }),
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(3000),
    });
    if (!r.ok) return {};
    return oggetto(await r.json());
  } catch {
    return {};
  }
}

/** Le voci di un elenco: quelle dell'app se ci sono e sono fatte bene, altrimenti quelle di base */
function voci(id: string, salvate: unknown): VoceBase[] {
  const elenco = ELENCHI_PER_ID[id];
  if (!elenco) return [];
  const daUsare: unknown[] = Array.isArray(salvate) ? salvate : elenco.base;
  const fatte: VoceBase[] = [];
  const visti = new Set<string>();
  for (const grezza of daUsare) {
    const v = oggetto(grezza);
    const idVoce = stringa(v.id);
    if (!idVoce || visti.has(idVoce) || v.visibile === false) continue;
    const base = elenco.base.find((b) => b.id === idVoce);
    const voce: VoceBase = { id: idVoce, visibile: true };
    let completa = true;
    for (const campo of elenco.campi) {
      const valore = v[campo.chiave];
      if (campo.tipo === "interruttore") {
        voce[campo.chiave] = typeof valore === "boolean" ? valore : Boolean(base?.[campo.chiave]);
      } else if (campo.tipo === "foto") {
        const foto = fotoValida(valore) ?? (base?.[campo.chiave] as FotoBase | undefined);
        if (foto) voce[campo.chiave] = foto;
        else if (campo.obbligatorio) completa = false;
      } else {
        const testo = stringa(valore) ?? "";
        if (!testo && campo.obbligatorio) completa = false;
        voce[campo.chiave] = testo;
      }
    }
    // una voce a cui manca un dato obbligatorio (una domanda senza risposta) non va online
    if (!completa) continue;
    visti.add(idVoce);
    fatte.push(voce);
    if (fatte.length >= elenco.max) break;
  }
  return fatte;
}

function componi(r: Grezzo, anteprima: boolean): Contenuti {
  const testi = oggetto(r.testi);
  const foto = oggetto(r.foto);
  const prezzi = oggetto(r.prezzi);
  const elenchi = oggetto(r.elenchi);

  /* Dati comuni */
  const cm = oggetto(r.comune);
  const sc = oggetto(cm.social);
  const comune: DatiComuni = {
    telefono: piena(cm.telefono, COMUNE_BASE.telefono),
    telefonoE164: piena(cm.telefonoE164, COMUNE_BASE.telefonoE164),
    whatsapp: piena(cm.whatsapp, COMUNE_BASE.whatsapp).replace(/\D/g, "") || COMUNE_BASE.whatsapp,
    telefonoFisso: piena(cm.telefonoFisso, COMUNE_BASE.telefonoFisso),
    telefonoFissoE164: piena(cm.telefonoFissoE164, COMUNE_BASE.telefonoFissoE164),
    email: piena(cm.email, COMUNE_BASE.email),
    indirizzo: piena(cm.indirizzo, COMUNE_BASE.indirizzo),
    cap: piena(cm.cap, COMUNE_BASE.cap),
    citta: piena(cm.citta, COMUNE_BASE.citta),
    provincia: piena(cm.provincia, COMUNE_BASE.provincia),
    apertura: piena(cm.apertura, COMUNE_BASE.apertura),
    social: { instagram: stringa(sc.instagram) ?? "", facebook: stringa(sc.facebook) ?? "" },
  };
  // un numero cambiato senza la sua versione internazionale: la ricaviamo noi
  const e164 = (visibile: string, dato: unknown, base: Numero): string => {
    const scritto = stringa(dato);
    if (scritto && /^\+\d{6,15}$/.test(scritto)) return scritto;
    if (visibile === base.visibile) return base.e164;
    const cifre = visibile.replace(/[^\d+]/g, "");
    return cifre.startsWith("+") ? cifre : `+39${cifre}`;
  };
  const telefono: Numero = { visibile: comune.telefono, e164: e164(comune.telefono, cm.telefonoE164, SITO.telefono) };
  const telefonoNegozio: Numero = { visibile: comune.telefonoFisso, e164: e164(comune.telefonoFisso, cm.telefonoFissoE164, SITO.telefonoNegozio) };
  comune.telefonoE164 = telefono.e164;
  comune.telefonoFissoE164 = telefonoNegozio.e164;

  const indirizzoInRiga = `${comune.indirizzo}, ${comune.cap} ${comune.citta}`;
  const destinazione = encodeURIComponent(`${SITO.nome}, ${indirizzoInRiga}`);

  /* Coworking e negozio */
  const cw = oggetto(r.coworking);
  const coworking: PrezziCoworking = {
    mezza: positivo(cw.mezza) ?? COWORKING_BASE.mezza,
    giornata: positivo(cw.giornata) ?? COWORKING_BASE.giornata,
    carnet: positivo(cw.carnet) ?? COWORKING_BASE.carnet,
    ingressiCarnet: positivo(cw.ingressiCarnet) ?? COWORKING_BASE.ingressiCarnet,
    mese: positivo(cw.mese) ?? COWORKING_BASE.mese,
    fisso: positivo(cw.fisso) ?? COWORKING_BASE.fisso,
  };
  const ng = oggetto(r.negozio);
  const piano = r.piano === "base" || r.piano === "plus" ? r.piano : PIANO;

  const t: Contenuti["t"] = (chiave, valori) => {
    const base = TESTI_BASE[chiave] ?? "";
    const salvato = stringa(testi[chiave]);
    // un testo cancellato torna quello di base, tranne le poche note che si possono togliere
    const testo = salvato === null ? base : salvato || (TESTI_FACOLTATIVI.has(chiave) ? "" : base);
    return valori ? riempi(testo, valori) : testo;
  };

  const memoriaElenchi = new Map<string, VoceBase[]>();
  const linkWhatsApp = (testo?: string) => `https://wa.me/${comune.whatsapp}?text=${encodeURIComponent(testo ?? t("tutte.whatsapp.messaggio"))}`;
  const mappe = {
    url: `https://www.google.com/maps/dir/?api=1&destination=${destinazione}`,
    embed: `https://www.google.com/maps?q=${destinazione}&output=embed`,
  };

  return {
    t,
    righe: (chiave) =>
      t(chiave)
        .split("\n")
        .map((riga) => riga.trim())
        .filter(Boolean),
    foto: (chiave) => fotoValida(foto[chiave]) ?? FOTO_BASE[chiave] ?? { url: "", alt: "" },
    elenco: <K extends IdElenco>(id: K) => {
      if (!memoriaElenchi.has(id)) memoriaElenchi.set(id, voci(id, elenchi[id]));
      return memoriaElenchi.get(id) as unknown as VociElenco[K][];
    },
    prezzo: (id) => {
      const base = PREZZI_PER_ID[id];
      const p = oggetto(prezzi[id]);
      const importo = positivo(p.prezzo) ?? (base && base.base > 0 ? base.base : null);
      const mostra = typeof p.mostra === "boolean" ? p.mostra : (base?.mostra ?? false);
      const offerta = positivo(p.offerta);
      const fino = stringa(p.offertaFino);
      return {
        prezzo: importo,
        mostra: mostra && importo !== null,
        // la scadenza la controlla l'app: qui basta che l'offerta sia davvero più bassa del prezzo
        ...(importo !== null && offerta !== null && offerta < importo ? { offerta, ...(fino && /^\d{4}-\d{2}-\d{2}$/.test(fino) ? { offertaFino: fino } : {}) } : {}),
      };
    },
    comune,
    negozio: { chiuso: ng.chiuso === true, messaggio: stringa(ng.messaggio) ?? "" },
    coworking,
    piano,
    isPlus: piano === "plus",
    anteprima,
    aggiornato: stringa(r.aggiornato),
    telefono,
    telefonoNegozio,
    indirizzoInRiga,
    linkTel: (n = telefono) => `tel:${n.e164}`,
    linkWhatsApp,
    linkCoworking: LINK_COWORKING,
    urlCoworking: URL_COWORKING,
    mappe,
    social: [comune.social.instagram, comune.social.facebook].filter((u) => /^https:\/\//.test(u)),
    perBrowser: () => ({
      testi: Object.fromEntries(CHIAVI_COMUNI.map((k) => [k, t(k)])) as Record<ChiaveComune, string>,
      telefono,
      telefonoNegozio,
      whatsapp: comune.whatsapp,
      nome: SITO.nome,
      ragioneSociale: SITO.ragioneSociale,
      via: comune.indirizzo,
      citta: comune.citta,
      mappaEmbed: mappe.embed,
      indirizzoInRiga,
    }),
  };
}

const conToken = cache(async (anteprima: string): Promise<Contenuti> => componi(await leggi(anteprima), anteprima !== ""));

/**
 * I contenuti del sito. Senza argomento: quelli pubblicati. Con il token dell'anteprima:
 * le bozze. Nella stessa pagina si può chiamare quante volte si vuole: legge una volta sola.
 */
export function contenuti(anteprima?: string | null): Promise<Contenuti> {
  return conToken(anteprima ? anteprima : "");
}

/** Il token arriva dall'indirizzo (/anteprima/TOKEN/…): qui torna com'era */
export function tokenDa(parametro: string): string {
  try {
    return decodeURIComponent(parametro);
  } catch {
    return parametro;
  }
}
