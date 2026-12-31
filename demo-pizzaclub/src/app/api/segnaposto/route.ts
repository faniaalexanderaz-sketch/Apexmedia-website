import { indirizzo } from "@/lib/codici";
import { segnapostoPdf } from "@/lib/segnaposto";
import { cercaCodice } from "@/lib/repo/pubblico";
import { rotta } from "@/lib/rotta";
import { ambito, Errore } from "@/lib/sessione";
import { nomeLocale } from "@/data/locali";
export const GET = rotta(async (req) => {
  const u = new URL(req.url);
  const c = await cercaCodice(u.searchParams.get("codice") ?? "");
  if (!c || c.tipo === "prenotazione") throw new Errore(404, "Codice non trovato.");
  await ambito(c.locale_id);
  const pdf = await segnapostoPdf(c.punto, nomeLocale(c.locale_id), indirizzo("iscrizione", c.codice, u.origin));
  return new Response(Buffer.from(pdf), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="segnaposto-${c.locale_id}-${c.punto}.pdf"`, "Cache-Control": "no-store" } });
});
