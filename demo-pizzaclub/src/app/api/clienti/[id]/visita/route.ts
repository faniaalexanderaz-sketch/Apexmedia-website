import { annullaVisita, segnaVisita } from "@/lib/repo/clienti";
import { corpo, rotta } from "@/lib/rotta";
import { ambito } from "@/lib/sessione";
export const POST = rotta(async (req, p) => {
  const a = await ambito();
  const b = await corpo(req);
  return segnaVisita(a, p.id, String(b.locale ?? a.unico ?? ""), String(b.chiave ?? ""));
});
export const DELETE = rotta(async (req, p) => annullaVisita(await ambito(), p.id, String((await corpo(req)).visita ?? "")));
