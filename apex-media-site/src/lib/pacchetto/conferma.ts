/* Il biscotto di conferma della landing /pacchetto-2027.
   Lo mette il server quando un contatto è arrivato davvero: senza, la pagina "grazie" rimanda alla landing.
   Dentro NON ci sono dati personali: solo il codice della conversione, il tipo e, per la videocall, giorno e ora.
   Vale un'ora e solo sotto /pacchetto-2027. */

export const BISCOTTO_CONFERMA = "p27_ok";
export const DURATA_CONFERMA = 60 * 60;

export type Conferma = {
  /** Codice unico: serve a contare la conversione una volta sola, anche se la pagina viene ricaricata */
  id: string;
  tipo: "videocall" | "richiamata";
  giorno?: string;
  ora?: string;
};

/** "codice.v.2027-01-12.1100": solo lettere, cifre, punti e trattini, così il valore passa identico da server a browser. */
export function scriviConferma(c: Conferma): string {
  return [c.id, c.tipo === "videocall" ? "v" : "r", c.giorno ?? "", (c.ora ?? "").replace(":", "")].join(".");
}

export function leggiConferma(valore: string | undefined | null): Conferma | null {
  if (!valore) return null;
  const [id, t, giorno = "", ora = ""] = valore.split(".");
  if (!id || !/^[\w-]{8,64}$/.test(id)) return null;
  if (t !== "v" && t !== "r") return null;
  if (t === "r") return { id, tipo: "richiamata" };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(giorno) || !/^\d{3,4}$/.test(ora)) return { id, tipo: "videocall" };
  return { id, tipo: "videocall", giorno, ora: `${Number(ora.slice(0, -2))}:${ora.slice(-2)}` };
}

/** Per document.cookie: lo scrive il browser solo nel percorso di riserva (server non raggiungibile, richiesta arrivata al gestionale). */
export function biscottoConferma(c: Conferma, sicuro: boolean): string {
  return `${BISCOTTO_CONFERMA}=${scriviConferma(c)}; Path=/pacchetto-2027; Max-Age=${DURATA_CONFERMA}; SameSite=Lax${sicuro ? "; Secure" : ""}`;
}
