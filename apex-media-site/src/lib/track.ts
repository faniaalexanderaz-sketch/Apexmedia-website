import { track as vercelTrack } from "@vercel/analytics";
import { contaSulSito } from "@/components/VisiteSito";
import { eUnPasso } from "@/lib/passi-prenotazione";
import { EVENTO_STRUMENTI } from "@/lib/consenso";

type Props = Record<string, string | number | boolean>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

/** Nomi degli eventi di conversione tracciati nel sito. */
export type EventName =
  | "click_whatsapp"
  | "form_submit"
  | "click_email"
  | "click_instagram"
  | "click_portfolio"
  | "click_pacchetto"
  | "click_cta"
  | "test_iniziato"
  | "test_completato"
  | "videochiamata_prenotata"
  // Prenotazione e offerta (home e landing), dicembre 2026. Mai nome, telefono o testo scritto.
  | "offerta_click" // riga gialla e domanda sull'offerta
  | "prenota_click" // ogni tasto che porta alla prenotazione, con `posizione`
  | "esigenze_scelte" // primo passo della prenotazione, con le voci scelte
  | "giorno_scelto"
  | "orario_scelto"
  | "dati_iniziati"
  | "prenotazione_inviata" // il server ha risposto sì
  | "prenotazione_errore" // motivo: rete, occupato, campi, altro
  | "whatsapp_click" // insieme a click_whatsapp
  | "telefono_click" // insieme a click_telefono
  // landing /pacchetto-2027
  | "prenotazione_videocall" // conversione principale
  | "richiesta_richiamata" // conversione principale
  | "click_telefono" // conversione secondaria (come click_whatsapp)
  | "guarda_lavori" // solo osservazione
  | "apri_sito_cliente" // solo osservazione
  // landing /pacchetto-2027, dicembre 2026: partono SOLO dopo il consenso (vedi SOLO_CON_CONSENSO)
  | "scorrimento" // soglia: 50 o 90 (% della pagina)
  | "inizio_prenotazione" // tipo: videocall o richiamata
  | "prenotazione_completata" // tipo: videocall o richiamata
  | "grafico_esempio" // tasti del grafico di esempio
  | "gestionale_vista" // tasti del gestionale nel computer
  | "gestionale_tutto_schermo";

/** Eventi che non partono affatto senza consenso: nemmeno il conteggio senza cookie. */
const SOLO_CON_CONSENSO: ReadonlySet<EventName> = new Set<EventName>([
  "scorrimento",
  "inizio_prenotazione",
  "prenotazione_completata",
  "grafico_esempio",
  "gestionale_vista",
  "gestionale_tutto_schermo",
]);

/** true se la persona ha accettato almeno uno strumento (statistiche o pubblicità) e il banner lo ha acceso. */
function consensoDato() {
  if (typeof window === "undefined") return false;
  const s = window.__apexStrumenti;
  return Boolean(s && (s.analytics || s.ads || s.meta));
}

const ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "";

/** Etichette delle conversioni di Google Ads (facoltative): le dà Google Ads quando si crea la conversione.
    Senza etichetta l'evento arriva comunque a Google Analytics, da dove Google Ads lo può importare. */
const ETICHETTE_ADS: Partial<Record<EventName, string | undefined>> = {
  prenotazione_videocall: process.env.NEXT_PUBLIC_GADS_VIDEOCALL,
  richiesta_richiamata: process.env.NEXT_PUBLIC_GADS_RICHIAMATA,
  click_whatsapp: process.env.NEXT_PUBLIC_GADS_WHATSAPP,
  click_telefono: process.env.NEXT_PUBLIC_GADS_TELEFONO,
};

/** Manda l'evento a Google (Analytics e Ads) e a Meta. Senza consenso gli script non sono caricati e non parte nulla. */
function aiTag(name: EventName, props: Props, id?: string) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", name, id ? { ...props, transaction_id: id } : props);
  const etichetta = ETICHETTE_ADS[name];
  if (ADS_ID && etichetta)
    window.gtag?.("event", "conversion", { send_to: `${ADS_ID}/${etichetta}`, ...(id ? { transaction_id: id } : {}) });
  if (window.fbq) {
    const opzioni = id ? { eventID: id } : undefined;
    if (name === "form_submit" || name === "prenotazione_videocall" || name === "richiesta_richiamata")
      window.fbq("track", "Lead", props, opzioni);
    else if (name === "click_whatsapp" || name === "click_telefono") window.fbq("track", "Contact", props, opzioni);
    else window.fbq("trackCustom", name, props, opzioni);
  }
}

const passiContati = new Set<string>();

/**
 * Un solo punto d’ingresso: Vercel Analytics sempre (senza cookie);
 * GA4, Google Ads e Meta Pixel solo se sono stati caricati dopo il consenso.
 */
export function track(name: EventName, props: Props = {}) {
  if (SOLO_CON_CONSENSO.has(name) && !consensoDato()) return;
  try {
    vercelTrack(name, props);
  } catch {}
  // i contatti finiscono anche nei numeri dello Studio (scheda Numeri)
  if (name === "click_whatsapp" || name === "form_submit" || name === "click_email" || name === "click_instagram") contaSulSito(name);
  // i passi della prenotazione in home: una volta sola per visita alla pagina
  if (eUnPasso(name) && !passiContati.has(name) && typeof window !== "undefined" && window.location.pathname === "/") {
    passiContati.add(name);
    contaSulSito(name);
  }
  aiTag(name, props);
}

/**
 * Conversione principale della landing (videocall prenotata o richiamata chiesta), da contare UNA volta sola.
 * `gia` dice cosa è già stato contato per questo codice (lo ricorda il biscotto di conferma):
 * "b" = conteggio senza cookie, "t" = Google e Meta. `segna` viene chiamata a ogni passo fatto.
 * Se la persona accetta i cookie dopo, la parte "t" parte in quel momento.
 */
export function conversione(
  name: "prenotazione_videocall" | "richiesta_richiamata",
  id: string,
  gia: string,
  segna: (fatto: "b" | "t") => void,
): () => void {
  if (typeof window === "undefined") return () => {};
  if (!gia.includes("b")) {
    try {
      vercelTrack(name);
    } catch {}
    contaSulSito("form_submit");
    segna("b");
  }
  let fatto = gia.includes("t");
  const tag = () => {
    const s = window.__apexStrumenti;
    if (fatto || !s || !(s.analytics || s.ads || s.meta)) return;
    fatto = true;
    aiTag(name, {}, id);
    segna("t");
  };
  tag();
  window.addEventListener(EVENTO_STRUMENTI, tag);
  return () => window.removeEventListener(EVENTO_STRUMENTI, tag);
}
