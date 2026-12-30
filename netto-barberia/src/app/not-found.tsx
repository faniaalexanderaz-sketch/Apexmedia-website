import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function NonTrovata() {
  return (
    <main className="vuota">
      <Link href="/" aria-label="Netto Barberia, torna alla home">
        <Logo />
      </Link>
      <h1 className="vuota-titolo">
        Questa pagina non c&apos;è.
      </h1>
      <p>L&apos;indirizzo è sbagliato o la pagina è stata spostata.</p>
      <Link href="/#prenota" className="bottone">
        Prenota un posto <span aria-hidden="true">→</span>
      </Link>
    </main>
  );
}
