import "server-only";
import { NextResponse } from "next/server";
import { Errore } from "./sessione";

type Contesto = { params: Promise<Record<string, string>> };
type Gestore = (req: Request, p: Record<string, string>) => Promise<unknown>;

/** Involucro di tutte le API: stessa origine per le scritture, niente cache, nessun dato personale nei registri. */
export function rotta(fn: Gestore) {
  return async (req: Request, ctx: Contesto) => {
    try {
      if (req.method !== "GET") {
        const o = req.headers.get("origin");
        const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
        if (o && new URL(o).host !== host) throw new Errore(403, "Richiesta non valida.");
      }
      const r = await fn(req, await ctx.params);
      if (r instanceof Response) return r;
      return NextResponse.json(r ?? { ok: true }, { headers: { "Cache-Control": "no-store" } });
    } catch (e) {
      if (e instanceof Errore) return NextResponse.json({ errore: e.message, ...e.dati }, { status: e.stato, headers: { "Cache-Control": "no-store" } });
      const err = e as { name?: string; code?: string };
      console.error("errore", new URL(req.url).pathname.replace(/\/[ip]\/.*/, ""), err.name, err.code ?? "");
      return NextResponse.json({ errore: "Qualcosa non ha funzionato. Riprova tra poco." }, { status: 500, headers: { "Cache-Control": "no-store" } });
    }
  };
}

export async function corpo<T = Record<string, unknown>>(req: Request): Promise<T> {
  const t = await req.text();
  if (t.length > 8000) throw new Errore(413, "Testo troppo lungo.");
  try {
    const v = JSON.parse(t || "{}");
    if (v && typeof v === "object" && !Array.isArray(v)) return v as T;
  } catch {}
  throw new Errore(400, "Richiesta non valida.");
}
