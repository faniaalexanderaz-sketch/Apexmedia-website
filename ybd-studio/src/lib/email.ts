import "server-only";
import { SITO } from "./sito";

/**
 * Email con Resend (resend.com). Su Vercel servono:
 * RESEND_API_KEY e EMAIL_MITTENTE (es. "YBD Studio <ciao@ybdstudio.it>", dominio verificato su Resend).
 * Senza chiave le email non partono: in modalità demo il link si mostra a schermo.
 */

export const EMAIL_ATTIVE = !!process.env.RESEND_API_KEY;

export async function inviaEmail(a: string, oggetto: string, corpo: string): Promise<boolean> {
  const chiave = process.env.RESEND_API_KEY;
  if (!chiave) {
    console.info(`[email non inviata, manca RESEND_API_KEY] a=${a} oggetto=${oggetto}`);
    return false;
  }
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${chiave}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_MITTENTE || "YBD Studio <onboarding@resend.dev>",
      to: [a],
      reply_to: SITO.email,
      subject: oggetto,
      html: modello(oggetto, corpo),
    }),
  });
  if (!r.ok) console.error("Resend:", r.status, await r.text());
  return r.ok;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function bottone(testo: string, url: string) {
  return `<p style="margin:28px 0"><a href="${esc(url)}" style="display:inline-block;background:#D4FF3A;color:#16121F;font-weight:700;text-decoration:none;padding:14px 26px;border-radius:999px">${esc(testo)}</a></p>`;
}

export const p = (t: string) => `<p style="margin:0 0 14px">${esc(t)}</p>`;

function modello(titolo: string, corpo: string) {
  return `<!doctype html><html lang="it"><body style="margin:0;background:#F6F1E7;font-family:Arial,Helvetica,sans-serif;color:#16121F">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="font-size:22px;font-weight:800;letter-spacing:-0.5px;margin:0 0 28px">YBD <span style="font-weight:600">Studio</span></p>
<h1 style="font-size:26px;line-height:1.15;margin:0 0 18px">${esc(titolo)}</h1>
<div style="font-size:16px;line-height:1.55">${corpo}</div>
<p style="font-size:13px;color:#5A5366;margin-top:36px">YBD Studio · ${esc(SITO.significato)} · <a href="${SITO.url}" style="color:#5A5366">${SITO.url.replace(/^https?:\/\//, "")}</a></p>
</div></body></html>`;
}
