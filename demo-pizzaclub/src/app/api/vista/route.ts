import { corpo, rotta } from "@/lib/rotta";
import { Errore, scriviSessione, sessione } from "@/lib/sessione";

/** Passa tra vista Sede e vista Locale. Chi è entrato col codice del locale resta nel suo locale. */
export const POST = rotta(async (req) => {
  const s = await sessione();
  if (!s) throw new Errore(401, "Serve il codice per entrare.");
  const { ruolo } = await corpo<{ ruolo?: string }>(req);
  if (ruolo !== "sede" && ruolo !== "locale") throw new Errore(400, "Vista non valida.");
  if (ruolo === "sede" && s.massimo !== "sede") throw new Errore(403, "Con questo codice si vede solo il proprio locale.");
  await scriviSessione({ massimo: s.massimo, ruolo, locale: s.locale });
});
