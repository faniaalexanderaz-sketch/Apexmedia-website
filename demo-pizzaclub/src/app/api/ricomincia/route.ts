import { ricomincia } from "@/lib/db";
import { corpo, rotta } from "@/lib/rotta";
import { Errore, soloSede } from "@/lib/sessione";
export const POST = rotta(async (req) => {
  await soloSede();
  if ((await corpo(req)).conferma !== true) throw new Errore(400, "Serve la conferma.");
  await ricomincia();
});
