import { cercaCodice, prenota } from "@/lib/repo/pubblico";
import { corpo, rotta } from "@/lib/rotta";
import { Errore, limite } from "@/lib/sessione";
export const POST = rotta(async (req) => {
  await limite("prenotazione", 20, 10 * 60);
  const b = await corpo(req);
  const c = await cercaCodice(String(b.codice ?? ""));
  if (!c || c.tipo !== "prenotazione") throw new Errore(404, "Questo collegamento non è più attivo.");
  return prenota(b);
});
