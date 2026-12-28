import { indicizzabile } from "@/lib/bottega";

/* La nota [DA FAR VERIFICARE] è per noi: si vede solo in anteprima, mai sul dominio vero. */
/* Pagina di solo testo (condizioni, privacy, cookie, spedizioni). */
export function Documento({ titolo, aggiornato, verifica, children }: { titolo: string; aggiornato?: string; verifica?: string; children: React.ReactNode }) {
  return (
    <article className="contenitore pagina documento">
      <header>
        <h1 className="titolo-2">{titolo}</h1>
        {aggiornato && <p className="dato">Ultimo aggiornamento: {aggiornato}</p>}
        {verifica && !indicizzabile() && <p className="documento__verifica"><strong>[DA FAR VERIFICARE]</strong> {verifica}</p>}
      </header>
      <div className="documento__corpo">{children}</div>
    </article>
  );
}
