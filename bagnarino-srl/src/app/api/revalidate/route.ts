import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { ETICHETTA_CACHE } from "@/lib/contenuti";

/**
 * POST /api/revalidate — lo chiama l'app di gestione quando la titolare salva: i contenuti
 * in memoria si buttano e la prossima visita rifà le pagine con quelli nuovi.
 * Protetto da REVALIDATE_SECRET (intestazione `x-revalidate-secret`), lo stesso valore
 * impostato sul sito del coworking. Senza variabile il servizio non è attivo (501).
 */
export const dynamic = "force-dynamic";

/** Confronto a tempo costante: si confrontano le impronte, così la lunghezza non conta */
function uguali(a: string, b: string): boolean {
  const impronta = (v: string) => createHash("sha256").update(v).digest();
  return timingSafeEqual(impronta(a), impronta(b));
}

export async function POST(req: Request) {
  const segreto = process.env.REVALIDATE_SECRET;
  if (!segreto) return Response.json({ ok: false, messaggio: "REVALIDATE_SECRET non impostato" }, { status: 501 });
  if (!uguali(req.headers.get("x-revalidate-secret") ?? "", segreto)) {
    return Response.json({ ok: false, messaggio: "Non autorizzato" }, { status: 401 });
  }
  // { expire: 0 }: niente contenuti vecchi nel frattempo, la prossima visita aspetta quelli nuovi
  revalidateTag(ETICHETTA_CACHE, { expire: 0 });
  return Response.json({ ok: true });
}
