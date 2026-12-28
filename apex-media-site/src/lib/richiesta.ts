/* Manda la richiesta del modulo o della videochiamata al gestionale di Apex Media, dove diventa una trattativa.
   Parte insieme all'apertura di WhatsApp: se non arriva, il contatto su WhatsApp resta valido. */
const GESTIONALE = "https://apex-gestionale.vercel.app/api/public/lead";

export type Richiesta = {
  nome: string;
  attivita: string;
  servizio?: string;
  budget?: string;
  messaggio: string;
  telefono: string;
  /** campo nascosto: lo riempiono solo i robot */
  sito_web?: string;
  videochiamata?: { giorno: string; ora: string; mezzo: string };
};

/** Vuoto va bene: il telefono è facoltativo. Stessa regola del gestionale. */
export const telefonoValido = (t: string) =>
  !t.trim() || /^\+?[\d\s./()-]{6,30}$/.test(t.trim());

export function inviaRichiesta(r: Richiesta) {
  const corpo = JSON.stringify(r);
  try {
    // text/plain: nessuna richiesta preliminare, così parte anche se la pagina va in secondo piano
    if (!navigator.sendBeacon?.(GESTIONALE, new Blob([corpo], { type: "text/plain" })))
      void fetch(GESTIONALE, { method: "POST", body: corpo, keepalive: true, credentials: "omit" }).catch(() => {});
  } catch {
    /* il modulo non deve mai bloccarsi */
  }
}

/** Come sopra, ma aspetta la conferma del gestionale: serve quando WhatsApp non si apre e questa è l'unica strada. */
export async function inviaConRisposta(r: Richiesta): Promise<boolean> {
  try {
    const risposta = await fetch(GESTIONALE, { method: "POST", body: JSON.stringify(r), credentials: "omit", signal: AbortSignal.timeout(15000) });
    return risposta.ok;
  } catch {
    return false;
  }
}
