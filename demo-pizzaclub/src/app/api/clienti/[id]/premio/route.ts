import { consegnaPremio } from "@/lib/repo/clienti";
import { rotta } from "@/lib/rotta";
import { ambito } from "@/lib/sessione";
export const POST = rotta(async (_req, p) => consegnaPremio(await ambito(), p.id));
