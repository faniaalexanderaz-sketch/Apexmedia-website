import "server-only";
import { contenuti } from "@/lib/contenuti";

/**
 * Email di avviso con Resend (resend.com). Su Vercel: RESEND_API_KEY e EMAIL_MITTENTE
 * (un indirizzo del dominio nuovo, verificato su Resend). Finché il dominio non è
 * verificato si usa il mittente di prova di Resend, che consegna solo all'indirizzo
 * dell'account Resend.
 * Senza chiave l'email non parte: la richiesta resta salvata nel database.
 *
 * È il RIPIEGO: di norma le richieste si consegnano all'app di gestione (src/lib/consegna.ts)
 * ed è il coworking a mandare l'email. Destinatario: EMAIL_NOTIFICHE, poi il vecchio
 * EMAIL_DESTINATARIO, poi l'email del negozio. Ogni oggetto inizia con [Bagnarino S.r.l.].
 * `rispondiA`: l'email del cliente, quando c'è, così "Rispondi" scrive a lui.
 */
export const PREFISSO_OGGETTO = "[Bagnarino S.r.l.]";

export async function inviaEmail(oggettoSemplice: string, html: string, testo: string, rispondiA?: string | null): Promise<boolean> {
  const chiave = process.env.RESEND_API_KEY;
  const oggetto = `${PREFISSO_OGGETTO} ${oggettoSemplice}`;
  if (!chiave) {
    console.info(`[email non inviata: manca RESEND_API_KEY] ${oggetto}`);
    return false;
  }
  const a = process.env.EMAIL_NOTIFICHE || process.env.EMAIL_DESTINATARIO || (await contenuti()).comune.email;
  try {
    const r = await fetch(process.env.RESEND_API_URL || "https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${chiave}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_MITTENTE || "Sito Bagnarino <onboarding@resend.dev>",
        to: [a],
        subject: oggetto,
        html,
        text: testo,
        ...(rispondiA ? { reply_to: rispondiA } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) console.error("Resend:", r.status, await r.text());
    return r.ok;
  } catch (e) {
    console.error("Resend:", e);
    return false;
  }
}

export const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
