import { NextResponse, type NextRequest } from "next/server";
import { db, schema } from "@/db";
import { PASSI_PRENOTAZIONE } from "@/lib/passi-prenotazione";
import { tabelle } from "@/lib/studio/dati";

/* =============================================================
   POST /api/track/sito — il sito Apex conta da solo le sue visite,
   i contatti (WhatsApp, modulo, email) e i passi della prenotazione. Arriva solo dal sito
   stesso, senza cookie e senza dati personali: pagina, da dove
   arriva la visita, telefono o computer. I numeri si vedono nello
   Studio, scheda Numeri.
   ============================================================= */

const EVENTI = new Set<string>(["pagina", "click_whatsapp", "form_submit", "click_email", "click_instagram", ...PASSI_PRENOTAZIONE]);
const SORGENTI = new Set(["google_ads", "google", "social", "diretto", "altro"]);
const ROBOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|vercel|monitor|curl|wget|python|axios|node-fetch/i;

export async function POST(req: NextRequest) {
  const origine = req.headers.get("origin");
  const host = req.headers.get("host") ?? "";
  if (!origine || new URL(origine).host !== host) return new NextResponse(null, { status: 403 });
  if (ROBOT.test(req.headers.get("user-agent") ?? "")) return new NextResponse(null, { status: 204 });
  let c: Record<string, unknown>;
  try { c = JSON.parse(await req.text()); } catch { return new NextResponse(null, { status: 400 }); }
  const evento = String(c.evento ?? "");
  if (!EVENTI.has(evento)) return new NextResponse(null, { status: 400 });
  const pagina = String(c.pagina ?? "/").split(/[?#]/)[0].slice(0, 200) || "/";
  if (/^\/(studio|admin|jenny|api)(\/|$)/.test(pagina)) return new NextResponse(null, { status: 204 });
  const sorgente = SORGENTI.has(String(c.sorgente)) ? String(c.sorgente) : "altro";
  try {
    await tabelle();
    await (await db()).insert(schema.sitoEventi).values({
      sito: host.replace(/^www\./, "").replace(/:\d+$/, ""), evento, pagina, sorgente,
      dispositivo: c.dispositivo === "mobile" ? "mobile" : "desktop", nuova: c.nuova === true,
    });
  } catch (e) {
    console.error("[track/sito]", e);
    return new NextResponse(null, { status: 500 });
  }
  return new NextResponse(null, { status: 204 });
}
