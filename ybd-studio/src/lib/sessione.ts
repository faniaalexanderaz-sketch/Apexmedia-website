import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { MODALITA_DEMO, clientePerEmail, q, uno } from "./db";

/**
 * Accesso senza password: link via email valido 30 minuti, poi un cookie firmato per 30 giorni.
 * Serve AUTH_SECRET su Vercel (una frase lunga a caso). L'admin è chi entra con ADMIN_EMAIL.
 */

const COOKIE = "ybd_sessione";
const DURATA_GIORNI = 30;

function segreto() {
  const s = process.env.AUTH_SECRET;
  if (s && s.length >= 16) return s;
  if (MODALITA_DEMO || process.env.NODE_ENV !== "production") return "solo-per-prove-locali-ybd-studio";
  throw new Error("Manca AUTH_SECRET su Vercel");
}

const firma = (testo: string) => createHmac("sha256", segreto()).update(testo).digest("base64url");
const hash = (t: string) => createHash("sha256").update(t).digest("hex");

export function eAdmin(email: string | null | undefined) {
  const admin = (process.env.ADMIN_EMAIL || "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);
  return !!email && admin.includes(email.toLowerCase());
}

/** Crea il link di accesso. Restituisce il percorso da mettere nell'email. */
export async function creaLinkAccesso(email: string) {
  const token = randomBytes(32).toString("base64url");
  await q("insert into ybd_accessi (token_hash, email, scade) values ($1, $2, now() + interval '30 minutes')", [
    hash(token),
    email.toLowerCase().trim(),
  ]);
  await q("delete from ybd_accessi where scade < now() - interval '1 day'");
  return `/accedi/verifica?t=${token}`;
}

/** Usa il token (una volta sola) e restituisce l'email, o null se scaduto/già usato. */
export async function usaToken(token: string) {
  const riga = await uno<{ email: string }>(
    "update ybd_accessi set usato = true where token_hash = $1 and usato = false and scade > now() returning email",
    [hash(token)],
  );
  return riga?.email ?? null;
}

export async function apriSessione(email: string) {
  const scade = Date.now() + DURATA_GIORNI * 864e5;
  const dati = Buffer.from(`${email.toLowerCase()}|${scade}`).toString("base64url");
  (await cookies()).set(COOKIE, `${dati}.${firma(dati)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURATA_GIORNI * 86400,
  });
}

export async function chiudiSessione() {
  (await cookies()).delete(COOKIE);
}

export async function emailSessione(): Promise<string | null> {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return null;
  const [dati, f] = v.split(".");
  if (!dati || !f) return null;
  const atteso = Buffer.from(firma(dati));
  const dato = Buffer.from(f);
  if (atteso.length !== dato.length || !timingSafeEqual(atteso, dato)) return null;
  const [email, scade] = Buffer.from(dati, "base64url").toString().split("|");
  if (!email || Number(scade) < Date.now()) return null;
  return email;
}

export async function sessione() {
  const email = await emailSessione();
  if (!email) return null;
  const cliente = await clientePerEmail(email);
  return { email, cliente, admin: eAdmin(email) };
}
