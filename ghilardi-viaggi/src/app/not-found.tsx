import type { Metadata } from "next";
import Link from "next/link";
import { AGENZIA } from "@data/agenzia";

export const metadata: Metadata = { title: "Pagina non trovata", robots: { index: false, follow: false } };

export default function NonTrovata() {
  return (
    <main className="persa">
      <div className="persa-foto" aria-hidden="true" />
      <div className="persa-testo">
        <p className="eti">Errore 404</p>
        <h1>Pagina non trovata.</h1>
        <p>L&rsquo;indirizzo richiesto non esiste o è stato spostato. Il sito ha una sola pagina: il passaporto con i viaggi, il preventivo e gli appuntamenti.</p>
        <Link className="casella chiara piena" href="/">
          <span>Torna alla copertina</span>
        </Link>
        <p className="persa-nota">
          {AGENZIA.nome} · {AGENZIA.via}, {AGENZIA.citta}
        </p>
      </div>
    </main>
  );
}
