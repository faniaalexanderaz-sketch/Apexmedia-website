import { eGruppo } from "@/lib/gruppi";
import { elenco } from "@/lib/repo/clienti";
import { rotta } from "@/lib/rotta";
import { ambito } from "@/lib/sessione";
export const GET = rotta(async (req) => {
  const u = new URL(req.url).searchParams;
  const g = u.get("gruppo");
  return elenco(await ambito(u.get("locale")), eGruppo(g) ? g : "tutti", u.get("cerca") ?? "", Math.min(200, Number(u.get("pagina")) || 0));
});
