import { db } from "@/lib/db";
import { arrivi } from "@/lib/repo/clienti";
import { rotta } from "@/lib/rotta";
import { ambito } from "@/lib/sessione";

/** Chiamata ogni 2 secondi: dice solo se è cambiato qualcosa e chi è appena entrato. */
export const GET = rotta(async (req) => {
  const u = new URL(req.url).searchParams;
  const a = await ambito(u.get("locale"));
  const [s] = await (await db()).q<{ rev: number }>("select rev from stato where id = 1");
  return { rev: s.rev, arrivi: await arrivi(a, u.get("lungo") ? 24 * 60 : 10) };
});
