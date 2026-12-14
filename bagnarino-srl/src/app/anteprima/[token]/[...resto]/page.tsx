import { tokenDa } from "@/lib/contenuti";
import { PaginaNonTrovata } from "@/pagine/nonTrovata";

/* Qualsiasi altro indirizzo in anteprima: l'avviso "pagina non trovata" con le bozze */
export default async function Pagina({ params }: { params: Promise<{ token: string }> }) {
  return <PaginaNonTrovata anteprima={tokenDa((await params).token)} />;
}
