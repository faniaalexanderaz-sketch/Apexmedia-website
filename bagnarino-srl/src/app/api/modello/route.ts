import { MODELLO } from "@/content/modello";

/**
 * GET /api/modello — l'elenco di tutto quello che si può cambiare sul sito (pagine,
 * sezioni, campi, elenchi, prezzi) con i valori di oggi. Lo legge l'app di gestione per
 * disegnare i moduli. È pubblico e fisso: cambia solo quando si pubblica una nuova
 * versione del sito.
 */
export const dynamic = "force-static";

const INTESTAZIONI = {
  "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

export function GET() {
  return Response.json(MODELLO, { headers: INTESTAZIONI });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: INTESTAZIONI });
}
