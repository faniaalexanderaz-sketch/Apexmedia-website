import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { IDS_APERTI, LOCALE_ESEMPIO, locale as trovaLocale } from "@/data/locali";
import { db } from "./db";
import { segreto } from "./segreto";
import { adesso } from "./tempo";

export type Ruolo = "sede" | "locale";
/** `massimo` è il codice usato per entrare: chi entra col codice del locale non può mai passare alla sede. */
export type Sessione = { massimo: Ruolo; ruolo: Ruolo; locale: string; scade: number };
export type Ambito = { ruolo: Ruolo; locali: string[]; unico: string | null };

const NOME = "pizzaclub_demo";
const DURATA = 14 * 24 * 3600;

const firma = (t: string) => createHmac("sha256", segreto()).update("sessione|" + t).digest("base64url");
const uguali = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export class Errore extends Error {
  constructor(public stato: number, messaggio: string, public dati?: Record<string, unknown>) {
    super(messaggio);
  }
}

export async function sessione(): Promise<Sessione | null> {
  const v = (await cookies()).get(NOME)?.value;
  if (!v) return null;
  const [t, f] = v.split(".");
  if (!t || !f || !uguali(f, firma(t))) return null;
  try {
    const s = JSON.parse(Buffer.from(t, "base64url").toString()) as Sessione;
    return s.scade > Date.now() / 1000 ? s : null;
  } catch {
    return null;
  }
}

export async function scriviSessione(s: Omit<Sessione, "scade">) {
  const t = Buffer.from(JSON.stringify({ ...s, scade: Math.floor(Date.now() / 1000) + DURATA })).toString("base64url");
  (await cookies()).set(NOME, `${t}.${firma(t)}`, { httpOnly: true, secure: !!process.env.VERCEL, sameSite: "lax", path: "/", maxAge: DURATA });
}
export async function chiudiSessione() {
  (await cookies()).delete(NOME);
}

export function ruoloDelCodice(codice: string): Ruolo | null {
  const c = codice.trim().toLowerCase();
  const sede = process.env.CODICE_SEDE || (process.env.VERCEL ? "" : "sede");
  const loc = process.env.CODICE_LOCALE || (process.env.VERCEL ? "" : "locale");
  if (sede && uguali(c, sede.toLowerCase())) return "sede";
  if (loc && uguali(c, loc.toLowerCase())) return "locale";
  return null;
}

/** Il limite dei dati si decide qui, sul server: la vista Locale riceve solo il proprio locale, qualunque cosa chieda. */
export async function ambito(chiesto?: string | null): Promise<Ambito> {
  const s = await sessione();
  if (!s) throw new Errore(401, "Serve il codice per entrare.");
  if (s.ruolo === "locale") {
    if (chiesto && chiesto !== s.locale) throw new Errore(403, "Questa vista legge solo i dati del proprio locale.");
    return { ruolo: "locale", locali: [s.locale], unico: s.locale };
  }
  if (!chiesto || chiesto === "rete") return { ruolo: "sede", locali: IDS_APERTI, unico: null };
  if (!trovaLocale(chiesto)) throw new Errore(400, "Locale non trovato.");
  return { ruolo: "sede", locali: [chiesto], unico: chiesto };
}
export async function soloSede() {
  const a = await ambito();
  if (a.ruolo !== "sede") throw new Errore(403, "Questa azione è della sede.");
  return a;
}
export const localeVista = LOCALE_ESEMPIO;

async function impronta(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0].trim() || "locale";
  return createHmac("sha256", segreto()).update("ip|" + ip).digest("hex").slice(0, 24);
}

/** Al massimo `quanti` tentativi ogni `secondi`. L'indirizzo di chi chiama non viene salvato, solo una sua impronta. */
export async function limite(cosa: string, quanti: number, secondi: number, perChi = true) {
  const chiave = perChi ? `${cosa}|${await impronta()}` : cosa;
  const ora = adesso();
  const [r] = await (await db()).q<{ n: number }>(
    `insert into limiti (chiave, inizio, n) values ($1, $2, 1)
     on conflict (chiave) do update set n = case when limiti.inizio < $3 then 1 else limiti.n + 1 end,
       inizio = case when limiti.inizio < $3 then $2 else limiti.inizio end
     returning n`,
    [chiave, ora.toISOString(), new Date(ora.getTime() - secondi * 1000).toISOString()],
  );
  if (r.n > quanti) throw new Errore(429, "Troppi tentativi. Riprova tra qualche minuto.");
}
/** Un accesso riuscito azzera i tentativi di chi è entrato: contano solo quelli sbagliati. */
export async function azzeraLimite(cosa: string) {
  await (await db()).q("delete from limiti where chiave = $1", [`${cosa}|${await impronta()}`]);
}
