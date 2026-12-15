import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function NonTrovata() {
  return (
    <main className="vuota">
      <Link href="/" aria-label="Netto Barberia, torna alla home">
        <Logo />
      </Link>
      <p className="meta">Errore 404</p>
      <h1 className="vuota-titolo">
        Questa pagina
        <br />
        <em>non ha prenotato.</em>
      </h1>
      <p>L&apos;indirizzo non esiste, o lo abbiamo spostato. La poltrona invece è sempre lì.</p>
      <Link href="/#prenota" className="bottone">
        Prenota un posto <span aria-hidden="true">→</span>
      </Link>
    </main>
  );
}
