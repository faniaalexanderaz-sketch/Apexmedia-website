import Link from "next/link";

export default function NonTrovata() {
  return (
    <main className="non-trovata">
      <p className="occhiello">Errore 404</p>
      <h1 className="t-h2">Pagina non trovata.</h1>
      <p className="t-guida">L&apos;indirizzo non corrisponde a nessuna pagina della clinica.</p>
      <Link className="pillola" href="/">
        Torna alla pagina iniziale
      </Link>
    </main>
  );
}
