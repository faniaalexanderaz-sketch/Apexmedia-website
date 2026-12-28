/* Misure in centimetri e viste aggiuntive: due file che oggi sono vuoti.
   - catalogo/misure.json: { "<identificativo>": { "<taglia>": { "a": altezza, "l": larghezza } } }
   - catalogo/viste.json:  { "<identificativo>": ["/foto/<nome>-2", "/foto/<nome>-3"] } (al massimo due, oltre alla principale)
   Appena si riempiono, scheda prodotto e confronto delle taglie li mostrano da soli. */
import misure from "@catalogo/misure.json";
import viste from "@catalogo/viste.json";

export type Misura = { a: number; l: number };
export function misureDi(id: string): Record<string, Misura> {
  return (misure as Record<string, Record<string, Misura>>)[id] ?? {};
}
export function visteDi(id: string): string[] {
  return ((viste as Record<string, string[]>)[id] ?? []).slice(0, 2);
}
