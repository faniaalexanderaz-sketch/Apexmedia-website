import { tokenDa } from "@/lib/contenuti";
import { PaginaProdotti, metadatiProdotti } from "@/pagine/prodotti";

/* Anteprima delle bozze: stessa pagina, con il token arrivato da ?anteprima=TOKEN (vedi next.config.ts) */
type Parametri = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Parametri) {
  return metadatiProdotti(tokenDa((await params).token));
}

export default async function Pagina({ params }: Parametri) {
  return <PaginaProdotti anteprima={tokenDa((await params).token)} />;
}
