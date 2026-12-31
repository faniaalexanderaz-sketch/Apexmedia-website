import { createHash, timingSafeEqual } from "node:crypto";
import { cancellaVecchi, db } from "@/lib/db";
import { rotta } from "@/lib/rotta";
import { Errore } from "@/lib/sessione";
export const maxDuration = 60;
const h = (s: string) => createHash("sha256").update(s).digest();
/* Quattro giri al giorno (vercel.json). A ogni giro va via chi è entrato da più di 16 ore: tra un giro e l'altro
   passano 6 ore, più al massimo una di ritardo di Vercel, quindi nessun dato vero arriva a 24 ore. */
export const GET = rotta(async (req) => {
  const s = process.env.CRON_SECRET;
  if (!s || !timingSafeEqual(h(req.headers.get("authorization") ?? ""), h(`Bearer ${s}`))) throw new Errore(401, "Non autorizzato.");
  return { cancellati: await cancellaVecchi(await db(), 16) };
});
