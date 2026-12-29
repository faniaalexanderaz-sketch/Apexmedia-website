import { NextResponse, type NextRequest } from "next/server";
import { BISCOTTO_CONFERMA, leggiConferma } from "@/lib/pacchetto/conferma";

/* La pagina di conferma del Pacchetto Partenza 2027 si apre solo dopo un invio riuscito.
   Chi ci arriva senza (link salvato, indirizzo scritto a mano) torna alla landing: così non si contano conversioni false. */
export function proxy(req: NextRequest) {
  if (leggiConferma(req.cookies.get(BISCOTTO_CONFERMA)?.value)) return NextResponse.next();
  const dove = req.nextUrl.clone();
  dove.pathname = "/pacchetto-2027";
  return NextResponse.redirect(dove, 307);
}

export const config = { matcher: ["/pacchetto-2027/grazie"] };
