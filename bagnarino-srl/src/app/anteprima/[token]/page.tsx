import { tokenDa } from "@/lib/contenuti";
import { PaginaHome, metadatiHome } from "@/pagine/home";

/* Anteprima delle bozze: stessa pagina, con il token arrivato da ?anteprima=TOKEN (vedi next.config.ts) */
type Parametri = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Parametri) {
  return metadatiHome(tokenDa((await params).token));
}

export default async function Pagina({ params }: Parametri) {
  return <PaginaHome anteprima={tokenDa((await params).token)} />;
}
