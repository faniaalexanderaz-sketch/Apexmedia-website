import { tokenDa } from "@/lib/contenuti";
import { PaginaChiSiamo, metadatiChiSiamo } from "@/pagine/chiSiamo";

/* Anteprima delle bozze: stessa pagina, con il token arrivato da ?anteprima=TOKEN (vedi next.config.ts) */
type Parametri = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Parametri) {
  return metadatiChiSiamo(tokenDa((await params).token));
}

export default async function Pagina({ params }: Parametri) {
  return <PaginaChiSiamo anteprima={tokenDa((await params).token)} />;
}
