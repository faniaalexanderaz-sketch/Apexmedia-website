import { cambiaStato } from "@/lib/repo/sala";
import { corpo, rotta } from "@/lib/rotta";
import { ambito } from "@/lib/sessione";
export const PATCH = rotta(async (req, p) => cambiaStato(await ambito(), p.id, String((await corpo(req)).stato ?? "")));
