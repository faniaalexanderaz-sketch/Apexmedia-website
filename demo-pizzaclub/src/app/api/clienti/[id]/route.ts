import { scheda, scriviNota } from "@/lib/repo/clienti";
import { corpo, rotta } from "@/lib/rotta";
import { ambito } from "@/lib/sessione";
const loc = (req: Request) => ambito(new URL(req.url).searchParams.get("locale"));
export const GET = rotta(async (req, p) => scheda(await loc(req), p.id));
export const PATCH = rotta(async (req, p) => scriviNota(await loc(req), p.id, String((await corpo(req)).nota ?? "")));
