import { IN_APERTURA, LOCALE_ESEMPIO, nomeLocale } from "@/data/locali";
import { indirizzo } from "@/lib/codici";
import { qrSvg } from "@/lib/qr";
import { cercaCodice, codiceAttivo, revoca, simulaInstagram } from "@/lib/repo/pubblico";
import { corpo, rotta } from "@/lib/rotta";
import { ambito, Errore, soloSede } from "@/lib/sessione";

/** ?locale=somma → i QR dei tre punti. ?presenta=1 → il QR grande per la videochiamata. */
export const GET = rotta(async (req) => {
  const u = new URL(req.url);
  if (u.searchParams.get("presenta")) {
    await soloSede();
    const c = await codiceAttivo("iscrizione", LOCALE_ESEMPIO, "presenta");
    const link = indirizzo("iscrizione", c, u.origin);
    return { codice: c, link, qr: await qrSvg(link), locale: nomeLocale(LOCALE_ESEMPIO) };
  }
  const a = await ambito(u.searchParams.get("locale"));
  const l = a.unico ?? LOCALE_ESEMPIO;
  const attesa = IN_APERTURA.some((x) => x.id === l);
  const punti = attesa ? ["lista"] : ["tavolo", "cassa", "asporto"];
  return {
    locale: l, nome: nomeLocale(l), attesa,
    punti: await Promise.all(punti.map(async (p) => {
      const c = await codiceAttivo(attesa ? "attesa" : "iscrizione", l, p);
      const link = indirizzo("iscrizione", c, u.origin);
      return { punto: p, codice: c, link, qr: await qrSvg(link) };
    })),
  };
});
/** Azioni: revoca di un codice, contatto Instagram simulato. */
export const POST = rotta(async (req) => {
  const b = await corpo(req);
  if (b.azione === "revoca") {
    const c = await cercaCodice(String(b.codice ?? ""));
    if (!c) throw new Errore(404, "Codice non trovato.");
    if (c.locale_id && c.punto !== "presenta") await ambito(c.locale_id);
    else await soloSede();
    return { codice: await revoca(c.codice) };
  }
  if (b.azione === "instagram") {
    const a = await ambito(b.locale ? String(b.locale) : null);
    if (a.unico && IN_APERTURA.some((x) => x.id === a.unico)) throw new Errore(400, "Scegli un locale aperto.");
    return simulaInstagram(a.unico ?? a.locali[Math.floor(Math.random() * a.locali.length)]);
  }
  throw new Errore(400, "Azione non valida.");
});
