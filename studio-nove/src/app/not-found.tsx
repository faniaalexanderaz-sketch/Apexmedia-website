import Link from "next/link";
import { Header } from "@/components/Header";
import { Piede } from "@/components/Info";
import { Titolo } from "@/components/Tipo";
import { CassettoPigro } from "@/components/Apex";

export default function NonTrovata() {
  return (
    <>
      <Header />
      <main id="contenuto" className="pagina nontrovata">
        <p className="etichetta">Errore 404 · pagina non trovata</p>
        <Titolo as="h1" className="titolo--xxl titolo--subito" parti={["Questa pagina ha bisogno di una ", { em: "piega." }]} />
        <p className="occhiello">L&apos;indirizzo è sbagliato o la pagina non c&apos;è più. Il resto della rivista è in ordine.</p>
        <Link className="bottone bottone--rame bottone--grande" href="/">
          Torna alla copertina
        </Link>
      </main>
      <Piede />
      <CassettoPigro />
    </>
  );
}
