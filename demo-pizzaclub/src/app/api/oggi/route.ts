import { paginaOggi } from "@/lib/repo/sala";
import { rotta } from "@/lib/rotta";
import { ambito } from "@/lib/sessione";
export const GET = rotta(async (req) => paginaOggi(await ambito(new URL(req.url).searchParams.get("locale"))));
