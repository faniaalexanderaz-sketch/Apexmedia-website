import Link from "next/link";

/** Testata unica: nome, tre voci, prenotazione. In home sta sopra il verde della facciata. */
export function Testata({ home = false }: { home?: boolean }) {
  return (
    <header className={`testata${home ? " testata--home" : ""}`}>
      <Link href="/" className="marchio">
        Palazzo Gaia
      </Link>
      <nav aria-label="Pagine">
        <Link href="/#camere">Camere</Link>
        <Link href="/#piano-T">Colazione</Link>
        <Link href="/#dove">Dove siamo</Link>
      </nav>
      <a className="testata-demo" href="https://infoapex.eu" target="_blank" rel="noopener">
        Demo · Apex Media
      </a>
      <Link href="/prenota" className="testata-prenota">
        Prenota
      </Link>
    </header>
  );
}
