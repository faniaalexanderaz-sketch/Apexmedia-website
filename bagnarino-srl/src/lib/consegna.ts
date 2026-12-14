import "server-only";
import { COWORKING_CONFIGURATO, URL_COWORKING } from "@/lib/indirizzi";

/**
 * Consegna delle richieste all'app di gestione, sul sito del coworking:
 *   POST {SITO_COWORKING_URL}/api/srl?azione=richiesta|promemoria
 * con l'intestazione `x-revalidate-secret`. Il coworking salva, manda l'email e la notifica.
 * Serve che siano impostate sia SITO_COWORKING_URL sia REVALIDATE_SECRET; se manca una
 * delle due, o la consegna non riesce, chi chiama usa il ripiego (database ed email di qui).
 */
export const CONSEGNA_CONFIGURATA = COWORKING_CONFIGURATO && Boolean(process.env.REVALIDATE_SECRET);

export async function consegnaAlCoworking(azione: "richiesta" | "promemoria", corpo: Record<string, unknown>): Promise<{ id: string | number | null } | null> {
  if (!CONSEGNA_CONFIGURATA) return null;
  try {
    const r = await fetch(`${URL_COWORKING}/api/srl?azione=${azione}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-revalidate-secret": process.env.REVALIDATE_SECRET! },
      body: JSON.stringify(corpo),
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (!r.ok) {
      console.error(`Consegna ${azione} al coworking: risposta ${r.status}`);
      return null;
    }
    const dati = (await r.json().catch(() => null)) as { ok?: boolean; id?: string | number } | null;
    if (!dati?.ok) return null;
    return { id: dati.id ?? null };
  } catch (e) {
    console.error(`Consegna ${azione} al coworking:`, e);
    return null;
  }
}
