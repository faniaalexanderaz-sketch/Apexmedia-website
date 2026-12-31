import { paginaIncassi, scriviIncasso } from "@/lib/repo/sala";
import { corpo, rotta } from "@/lib/rotta";
import { ambito } from "@/lib/sessione";
const loc = (req: Request) => ambito(new URL(req.url).searchParams.get("locale"));
export const GET = rotta(async (req) => paginaIncassi(await loc(req)));
export const POST = rotta(async (req) => scriviIncasso(await loc(req), await corpo(req)));
