import { createHash, randomUUID } from "node:crypto";
import { and, eq, gte, sql } from "drizzle-orm";
import { db, modalitaDemo, schema } from "@/db";
import { tabelle } from "@/lib/studio/dati";
import { site } from "@/data/site";
import { esigenzaValida, mezzoValido, testoEsigenze, testoMezzo, type EsigenzaId, type MezzoId } from "@/data/videocall";
import { variante } from "@content/pacchetto-2027";
import { giornoDa, giornoPrenotabile, oggiRoma, orariLiberi, orarioValido } from "./giorni";

/* =============================================================
   Prenotazioni della videochiamata (home e /pacchetto-2027) e richieste di richiamata, lato server:
   controllo dei dati, salvataggio nel database, email di avviso.
   Le chiavi (database, Resend) stanno solo nelle variabili d'ambiente.
   ============================================================= */

export type Tipo = "videocall" | "richiamata";

export type Contatto = {
  tipo: Tipo;
  nome: string;
  attivita: string;
  telefono: string;
  giorno: string | null;
  ora: string | null;
  mezzo: MezzoId | null;
  esigenze: EsigenzaId[];
  /** Da dove arriva la prenotazione */
  pagina: "home" | "landing";
  variante: string | null;
  origine: Origine;
};

const CAMPI_ORIGINE = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"] as const;
export type CampoOrigine = (typeof CAMPI_ORIGINE)[number];
export type Origine = Partial<Record<CampoOrigine, string>>;

export type Errori = Partial<Record<"nome" | "attivita" | "telefono" | "quando" | "tipo", string>>;

const pulisci = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "";

/** Controlla tutto quello che arriva dal modulo. Non si fida del browser. */
export function controlla(c: Record<string, unknown>): { contatto: Contatto; errori: null } | { contatto: null; errori: Errori } {
  const errori: Errori = {};
  const tipo = c.tipo === "videocall" || c.tipo === "richiamata" ? c.tipo : null;
  if (!tipo) errori.tipo = "Richiesta non valida.";

  const nome = pulisci(c.nome, 80);
  if (nome.length < 2) errori.nome = "Scrivi il tuo nome.";

  const attivita = pulisci(c.attivita, 120);
  if (attivita.length < 2) errori.attivita = "Scrivi il nome della tua attività.";

  const telefono = pulisci(c.telefono, 30);
  const cifre = telefono.replace(/\D/g, "").length;
  if (!/^\+?[\d\s./()-]{6,30}$/.test(telefono) || cifre < 6 || cifre > 15) errori.telefono = "Scrivi un numero di telefono valido.";

  let giorno: string | null = null;
  let ora: string | null = null;
  let mezzo: MezzoId | null = null;
  if (tipo === "videocall") {
    giorno = pulisci(c.giorno, 10);
    ora = pulisci(c.ora, 5);
    // Il modulo senza JavaScript non chiede il mezzo: vale Google Meet, quello già scelto nella pagina
    mezzo = mezzoValido(c.mezzo) ? c.mezzo : "meet";
    if (!orarioValido(ora) || !giornoDa(giorno)) errori.quando = "Scegli un giorno e un orario.";
    else if (!giornoPrenotabile(giorno) || !orariLiberi(giorno, new Set()).includes(ora)) errori.quando = "Questo giorno non si può più prenotare. Scegline un altro.";
  }
  const esigenze = [...new Set((Array.isArray(c.esigenze) ? c.esigenze : []).filter(esigenzaValida))];
  const pagina = c.pagina === "home" ? "home" : "landing";

  const origine: Origine = {};
  const grezza = (c.origine && typeof c.origine === "object" ? c.origine : c) as Record<string, unknown>;
  for (const k of CAMPI_ORIGINE) {
    const v = pulisci(grezza[k], k === "gclid" || k === "fbclid" ? 300 : 150);
    if (v) origine[k] = v;
  }

  if (Object.keys(errori).length || !tipo) return { contatto: null, errori };
  // Il numero si salva compatto (solo cifre, col + davanti se c'era): così due invii dello stesso numero si riconoscono
  const compatto = (telefono.startsWith("+") ? "+" : "") + telefono.replace(/\D/g, "");
  return { contatto: { tipo, nome, attivita, telefono: compatto, giorno, ora, mezzo, esigenze, pagina, variante: pagina === "landing" ? variante(c.variante) : null, origine }, errori: null };
}

/** Impronta dell'indirizzo IP per il limite di invii: cambia ogni giorno e non si può ricondurre a una persona senza il database. */
export function improntaIp(ip: string): string {
  const oggi = new Date().toISOString().slice(0, 10);
  return createHash("sha256").update(`p27|${oggi}|${ip}`).digest("hex").slice(0, 32);
}

export const MAX_INVII_ORA = 5;

export type Esito =
  | { stato: "salvato"; id: string; nuovo: boolean }
  | { stato: "troppi" }
  | { stato: "occupato" }
  | { stato: "non-salvato"; id: string };

/** Salva il contatto. Se lo stesso numero ha appena mandato la stessa richiesta, non la raddoppia. */
export async function salva(c: Contatto, ipHash: string): Promise<Esito> {
  const id = randomUUID();
  // Su Vercel senza database la modalità demo tiene i dati solo in memoria: non vale come salvataggio.
  if (modalitaDemo() && process.env.VERCEL) return { stato: "non-salvato", id };
  try {
    await tabelle();
    const d = await db();
    const T = schema.pacchettoContatti;

    const unOraFa = new Date(Date.now() - 60 * 60_000);
    const [{ n }] = await d.select({ n: sql<number>`count(*)` }).from(T).where(and(eq(T.ipHash, ipHash), gte(T.creatoIl, unOraFa)));
    if (Number(n) >= MAX_INVII_ORA) return { stato: "troppi" };

    const dieciMinutiFa = new Date(Date.now() - 10 * 60_000);
    const uguali = await d
      .select({ id: T.conversioneId, giorno: T.giorno, ora: T.ora })
      .from(T)
      .where(and(eq(T.telefono, c.telefono), eq(T.tipo, c.tipo), gte(T.creatoIl, dieciMinutiFa)));
    const doppione = uguali.find((u) => (u.giorno ?? null) === c.giorno && (u.ora ?? null) === c.ora);
    if (doppione) return { stato: "salvato", id: doppione.id, nuovo: false };

    if (c.tipo === "videocall" && c.giorno && c.ora) {
      const presi = await d.select({ id: T.id }).from(T).where(and(eq(T.giorno, c.giorno), eq(T.ora, c.ora)));
      if (presi.length) return { stato: "occupato" };
    }

    await d.insert(T).values({
      conversioneId: id,
      tipo: c.tipo,
      nome: c.nome,
      attivita: c.attivita,
      telefono: c.telefono,
      giorno: c.giorno,
      ora: c.ora,
      mezzo: c.mezzo,
      esigenze: c.esigenze.join(",") || null,
      pagina: c.pagina,
      variante: c.variante,
      utmSource: c.origine.utm_source ?? null,
      utmMedium: c.origine.utm_medium ?? null,
      utmCampaign: c.origine.utm_campaign ?? null,
      utmContent: c.origine.utm_content ?? null,
      utmTerm: c.origine.utm_term ?? null,
      gclid: c.origine.gclid ?? null,
      fbclid: c.origine.fbclid ?? null,
      ipHash,
    });
    return { stato: "salvato", id, nuovo: true };
  } catch (e) {
    // Due persone sullo stesso orario nello stesso istante: l'indice unico ferma la seconda
    const err = e as { message?: string; cause?: { message?: string } };
    if (`${err?.message ?? ""} ${err?.cause?.message ?? ""}`.includes("pacchetto_contatti_orario_uq")) return { stato: "occupato" };
    console.error("[pacchetto-2027] salvataggio non riuscito:", (e as Error)?.message ?? e);
    return { stato: "non-salvato", id };
  }
}

/** Orari già presi nei prossimi giorni: "2027-01-12|11:00". Nessun dato personale.
    null = il database non risponde: la pagina lo dice, non fa finta che sia tutto libero. */
export async function orariPresi(): Promise<string[] | null> {
  if (modalitaDemo() && process.env.VERCEL) return null;
  try {
    await tabelle();
    const T = schema.pacchettoContatti;
    const oggi = oggiRoma();
    const righe = await (await db()).select({ giorno: T.giorno, ora: T.ora }).from(T).where(and(eq(T.tipo, "videocall"), gte(T.giorno, oggi)));
    return righe.filter((r) => r.giorno && r.ora).map((r) => `${r.giorno}|${r.ora}`);
  } catch (e) {
    console.error("[pacchetto-2027] orari:", (e as Error)?.message ?? e);
    return null;
  }
}

/* ----------------------------------------------------------- email di avviso */

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Email a studio@infoapex.eu con Resend (resend.com). Chiave in RESEND_API_KEY; mittente facoltativo in EMAIL_MITTENTE
    (es. "Apex Media <sito@infoapex.eu>", dominio verificato su Resend). Senza chiave non parte nulla. */
export async function avvisa(c: Contatto, id: string): Promise<boolean> {
  const chiave = process.env.RESEND_API_KEY;
  if (!chiave) {
    console.info("[pacchetto-2027] email di avviso non inviata: manca RESEND_API_KEY");
    return false;
  }
  const quando = c.tipo === "videocall" && c.giorno ? `${giornoDa(c.giorno)?.lungo ?? c.giorno} alle ${c.ora}` : "";
  const oggetto = c.tipo === "videocall" ? `Videochiamata prenotata: ${c.nome}, ${quando}` : `Richiesta di richiamata: ${c.nome}`;
  const origine = Object.entries(c.origine).map(([k, v]) => `${k}: ${v}`);
  const righe: [string, string][] = [
    ["Cosa", c.tipo === "videocall" ? "Videochiamata gratuita di 20 minuti" : "Vuole essere richiamato"],
    ...(quando ? ([["Quando", quando]] as [string, string][]) : []),
    ["Nome", c.nome],
    ["Attività", c.attivita],
    ["Telefono", c.telefono],
    ...(c.mezzo ? ([["Come", testoMezzo(c.mezzo)]] as [string, string][]) : []),
    ...(c.esigenze.length ? ([["Ha bisogno di", testoEsigenze(c.esigenze)]] as [string, string][]) : []),
    ["Pagina", c.pagina === "home" ? "Home" : `Pacchetto Partenza 2027 (versione ${c.variante})`],
    ["Da dove arriva", origine.length ? origine.join(" · ") : "non indicato"],
    ["Codice", id],
  ];
  const html = `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#0b0d14">
<h1 style="font-size:20px;margin:0 0 12px">${esc(oggetto)}</h1>
<table cellpadding="6" cellspacing="0" style="border-collapse:collapse">${righe
    .map(([k, v]) => `<tr><td style="border-bottom:1px solid #ddd;color:#555">${esc(k)}</td><td style="border-bottom:1px solid #ddd"><strong>${esc(v)}</strong></td></tr>`)
    .join("")}</table>
<p style="margin:16px 0 0"><a href="tel:${esc(c.telefono.replace(/[^\d+]/g, ""))}">Chiama ${esc(c.telefono)}</a></p>
</div>`;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${chiave}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_MITTENTE || "Apex Media <onboarding@resend.dev>",
        to: [process.env.EMAIL_AVVISI || site.email],
        subject: oggetto,
        html,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) console.error("[pacchetto-2027] Resend:", r.status, (await r.text()).slice(0, 300));
    return r.ok;
  } catch (e) {
    console.error("[pacchetto-2027] Resend:", (e as Error)?.message ?? e);
    return false;
  }
}
