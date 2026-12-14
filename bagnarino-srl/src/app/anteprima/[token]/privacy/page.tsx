import { tokenDa } from "@/lib/contenuti";
import { PaginaPrivacy, metadatiPrivacy } from "@/pagine/privacy";

/* Anteprima delle bozze: stessa pagina, con il token arrivato da ?anteprima=TOKEN (vedi next.config.ts) */
type Parametri = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Parametri) {
  return metadatiPrivacy(tokenDa((await params).token));
}

export default async function Pagina({ params }: Parametri) {
  return <PaginaPrivacy anteprima={tokenDa((await params).token)} />;
}
