import "server-only";
import { SITO } from "@/config/site";

/**
 * Email di avviso con Resend (resend.com). Su Vercel: RESEND_API_KEY e EMAIL_MITTENTE
 * (un indirizzo del dominio nuovo, verificato su Resend). Finché il dominio non è
 * verificato si usa il mittente di prova di Resend, che consegna solo all'indirizzo
 * dell'account Resend.
 * Senza chiave l'email non parte: la richiesta resta salvata nel database.
 */
export async function inviaEmail(oggetto: string, html: string, testo: string): Promise<boolean> {
  const chiave = process.env.RESEND_API_KEY;
  const a = process.env.EMAIL_DESTINATARIO || SITO.email;
  if (!chiave) {
    console.info(`[email non inviata: manca RESEND_API_KEY] ${oggetto}`);
    return false;
  }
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
