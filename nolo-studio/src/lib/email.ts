import "server-only";

/**
 * Email con Resend (resend.com). Su Vercel: RESEND_API_KEY, EMAIL_TITOLARE (dove arrivano le richieste)
 * e, facoltativo, EMAIL_MITTENTE (es. "Nolo Studio <ciao@nolostudio.it>", dominio verificato su Resend).
 * Senza chiave l'email non parte: la richiesta resta comunque salvata nel database.
 */
export async function inviaEmail(a: string, oggetto: string, html: string, rispondiA?: string | null): Promise<boolean> {
  const chiave = process.env.RESEND_API_KEY;
  if (!chiave || !a) {
    console.info(`[email non inviata: manca RESEND_API_KEY o EMAIL_TITOLARE] oggetto=${oggetto}`);
    return false;
  }
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${chiave}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_MITTENTE || "Nolo Studio <onboarding@resend.dev>",
      to: [a],
      ...(rispondiA ? { reply_to: rispondiA } : {}),
      subject: oggetto,
      html,
    }),
  }).catch((e) => {
    console.error("Resend:", e);
    return null;
  });
  if (r && !r.ok) console.error("Resend:", r.status, await r.text());
  return !!r?.ok;
}

export const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
